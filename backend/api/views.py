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
        service = serializer.validated_data['service']
        start_time = serializer.validated_data['start_time']
        date_val = serializer.validated_data['date']
        
        start_datetime = datetime.combine(date_val, start_time)
        end_datetime = start_datetime + timedelta(minutes=service.duration_minutes)
        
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

    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        appointment = self.get_object()
        if appointment.status != 'PENDING':
            return Response({"error": "Only pending appointments can be accepted."}, status=400)
        
        appointment.status = 'CONFIRMED'
        appointment.save()
        return Response({"message": "Appointment accepted."})

    @action(detail=True, methods=['post'])
    def decline(self, request, pk=None):
        appointment = self.get_object()
        if appointment.status != 'PENDING':
            return Response({"error": "Only pending appointments can be declined."}, status=400)
        
        appointment.status = 'CANCELLED'
        appointment.cancellation_reason = "Declined by staff"
        appointment.cancelled_by = 'STAFF'
        appointment.save()
        return Response({"message": "Appointment declined."})

    @action(detail=True, methods=['post'])
    def check_in(self, request, pk=None):
        appointment = self.get_object()
        
        if appointment.status not in ['PENDING', 'CONFIRMED']:
            return Response({"error": "This appointment is already checked in, cancelled, or completed."}, status=400)

        # 1. Update appointment status to CONFIRMED
        appointment.status = 'CONFIRMED'
        appointment.save()

        # 2. Check if a QueueEntry already exists for this appointment
        existing_entry = QueueEntry.objects.filter(appointment=appointment).first()
        
        if existing_entry:
            # If it exists and is waiting, just return the current position
            if existing_entry.status == 'WAITING':
                return Response({"message": "Already checked in.", "position": existing_entry.position})
            else:
                return Response({"error": "This appointment was already completed."}, status=400)

        # 3. Create a new QueueEntry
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

    @action(detail=True, methods=['post'])
    def rate(self, request, pk=None):
        appointment = self.get_object()
        
        if appointment.status != 'COMPLETED':
            return Response({"error": "You can only rate completed appointments."}, status=400)
        
        rating = request.data.get('rating')
        if not rating or int(rating) < 1 or int(rating) > 5:
            return Response({"error": "Rating must be between 1 and 5."}, status=400)
        
        appointment.rating = int(rating)
        appointment.save()
        return Response({"message": "Thank you for your rating!"})
    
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
        return QueueEntry.objects.filter(
            status='WAITING'
        ).order_by('position')

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        queue_entry = self.get_object()
        
        queue_entry.status = 'COMPLETED'
        queue_entry.save()
        
        appointment = queue_entry.appointment
        appointment.status = 'COMPLETED'
        appointment.save()
        
        return Response({"message": "Customer service completed!"})

# Staff List (for the customer to pick from)
class StaffViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.filter(role='STAFF', is_available=True)
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

# Admin Analytics
class AdminAnalyticsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role != 'ADMIN':
            return Response({"error": "Unauthorized"}, status=403)

        completed_appointments = Appointment.objects.filter(status='COMPLETED')
        total_revenue = sum(apt.service.price for apt in completed_appointments)
        total_completed = completed_appointments.count()
        total_appointments = Appointment.objects.count()

        top_staff = Appointment.objects.filter(status='COMPLETED').values(
            'staff__username'
        ).annotate(
            completed_count=Count('id')
        ).order_by('-completed_count')[:3]

        return Response({
            "total_revenue": total_revenue,
            "total_appointments": total_appointments,
            "completed_appointments": total_completed,
            "top_staff": top_staff
        })

# Toggle Availability (for Staff)
class ToggleAvailabilityView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if request.user.role != 'STAFF':
            return Response({"error": "Only staff can change availability."}, status=403)
        
        user = request.user
        user.is_available = not user.is_available
        user.save()
        
        return Response({"is_available": user.is_available})