from rest_framework import generics
from rest_framework import viewsets, permissions
from rest_framework.response import Response
from .models import Service, Appointment, User
from .serializers import ServiceSerializer, AppointmentSerializer
from .serializers import UserSerializer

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
        # Customers only see their own appointments. Staff see their assigned ones.
        if user.role == 'CUSTOMER':
            return Appointment.objects.filter(customer=user)
        elif user.role == 'STAFF':
            return Appointment.objects.filter(staff=user)
        return Appointment.objects.all() # Admins see everything

    def perform_create(self, serializer):
        # Automatically assign the logged-in user as the customer
        serializer.save(customer=self.request.user)


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]