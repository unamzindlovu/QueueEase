from rest_framework import generics, viewsets, permissions
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.decorators import action
from datetime import datetime, timedelta
from .models import Service, Appointment, User, QueueEntry
from .serializers import (
    ServiceSerializer, 
    AppointmentSerializer, 
    UserSerializer, 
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
        date = serializer.validated_data['date']
        
        # Calculate end time based on service duration
        start_datetime = datetime.combine(date, start_time)
        end_datetime = start_datetime + timedelta(minutes=service.duration_minutes)
        
        # Save with calculated end time and logged-in user
        serializer.save(
            customer=self.request.user,
            end_time=end_datetime.time()
        )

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
        # Get the current highest position for waiting customers today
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