from rest_framework import serializers
from .models import User, Service, StaffAvailability, Appointment, QueueEntry

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role', 'first_name', 'last_name']

class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = '__all__'

class StaffAvailabilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = StaffAvailability
        fields = '__all__'

class AppointmentSerializer(serializers.ModelSerializer):
    service_name = serializers.ReadOnlyField(source='service.name')
    staff_name = serializers.ReadOnlyField(source='staff.username')
    class Meta:
        model = Appointment
        fields = '__all__'
        read_only_fields = ['reference_code', 'status', 'customer'] # Add 'end_time' here

class QueueEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = QueueEntry
        fields = '__all__'