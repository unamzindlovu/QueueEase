from django.db.models import Sum, Count
from rest_framework.views import APIView
from rest_framework import generics, viewsets, permissions
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.decorators import action
from datetime import datetime, timedelta, date
from .models import Service, Appointment, User, QueueEntry
from .serializers import (
    ServiceSerializer, 
    AppointmentSerializer, 
    UserSerializer, 
    QueueEntrySerializer,
    CustomTokenObtainPairSerializer
)

# This endpoint allows anyone to view services, but only admins can edit them
class ServiceViewSet(viewsets.ModelViewSet):
    queryset = Service.objects.filter(is_active=True)
    serializer_class = ServiceSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

# This endpoint handles appointments
class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'CUSTOMER':
            return Appointment.objects.filter(customer=user)
        elif user.role == 'STAFF':
            return Appointment.objects.filter(staff=user)
        return Appointment.objects.all()

    def perform_create(self, serializer):
        # Get data from the frontend
        service = serializer.validated_data['service']
        start_time = serializer.validated_data['start_time']
        date_val = serializer.validated_data['date']
        
        # Calculate end time based on service duration
        start_datetime = datetime.combine(date_val, start_time)
        end_datetime = start_datetime + timedelta(minutes=service.duration_minutes)
        
        # Save with calculated end time and logged-in user
        serializer.save(
            customer=self.request.user,
            end_time=end_datetime.time()
        )


    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        appointment = self.get_object()
        
        if appointment.status in ['CANCELLED', 'COMPLETED']:
            return Response({"error": "Cannot cancel this appointment."}, status=400)

        appointment.status = 'CANCELLED'
        appointment.cancellation_reason = request.data.get('reason', 'No reason provided')
        appointment.cancelled_by = request.user.role
        appointment.save()
        
        return Response({"message": "Appointment cancelled successfully."})

    # --- THE CHECK IN ACTION ---
    @action(detail=True, methods=['post'])
    def check_in(self, request, pk=None):
        appointment = self.get_object()
        
        # Ensure it hasn't already been checked in
        if appointment.status != 'PENDING':
            return Response({"error": "Appointment is already checked in or cancelled."}, status=400)

        # 1. Update appointment status
        appointment.status = 'CONFIRMED'
        appointment.save()

        # 2. Create the QueueEntry
        today = appointment.date
        waiting_entries = QueueEntry.objects.filter(
            appointment__date=today, 
            status='WAITING'
        )
        next_position = waiting_entries.count() + 1

        QueueEntry.objects.create(
            appointment=appointment,
            position=next_position,
            status='WAITING'
        )

        return Response({"message": "Customer successfully checked in!", "position": next_position})

# Registration endpoint
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]

# Custom JWT Login endpoint (sends role to frontend)
class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

# Queue Management
class QueueViewSet(viewsets.ModelViewSet):
    serializer_class = QueueEntrySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Only return WAITING entries for today
        return QueueEntry.objects.filter(
            status='WAITING', 
            appointment__date=date.today()
        ).order_by('position')

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        queue_entry = self.get_object()
        
        # Mark queue entry as completed
        queue_entry.status = 'COMPLETED'
        queue_entry.save()
        
        # Mark the appointment as completed too
        appointment = queue_entry.appointment
        appointment.status = 'COMPLETED'
        appointment.save()
        
        return Response({"message": "Customer service completed!"})

# Staff List (for the customer to pick from)
class StaffViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.filter(role='STAFF')
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

class AdminAnalyticsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # Security: Only let Admins see this
        if request.user.role != 'ADMIN':
            return Response({"error": "Unauthorized"}, status=403)

        # 1. Calculate Total Revenue (Only from COMPLETED appointments)
        completed_appointments = Appointment.objects.filter(status='COMPLETED')
        total_revenue = sum(apt.service.price for apt in completed_appointments)
        total_completed = completed_appointments.count()

        # 2. Count Total Appointments (All statuses)
        total_appointments = Appointment.objects.count()

        # 3. Find Top Staff (Staff with the most completed appointments)
        # We use Django's .annotate() to group by staff and count
        top_staff = Appointment.objects.filter(status='COMPLETED').values(
            'staff__username'
        ).annotate(
            completed_count=Count('id')
        ).order_by('-completed_count')[:3] # Get top 3

        return Response({
            "total_revenue": total_revenue,
            "total_appointments": total_appointments,
            "completed_appointments": total_completed,
            "top_staff": top_staff
        })