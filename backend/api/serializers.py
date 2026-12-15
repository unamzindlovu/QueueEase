from rest_framework import serializers
from .models import User, Service, StaffAvailability, Appointment, QueueEntry
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.db.models import Avg

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    average_rating = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'first_name', 'last_name', 'role', 'specialty', 'bio', 'average_rating']
        extra_kwargs = {
            'role': {'read_only': True}
        }

    def get_average_rating(self, obj):
        if obj.role == 'STAFF':
            avg = obj.appointments_as_staff.filter(rating__isnull=False).aggregate(avg_rating=Avg('rating'))['avg_rating']
            return round(avg, 1) if avg else None
        return None

    def create(self, validated_data):
        # Hash the password securely
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            password=validated_data['password'],
            role='CUSTOMER'
        )
        return user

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
    queue_position = serializers.ReadOnlyField(source='queueentry.position')
    class Meta:
        model = Appointment
        fields = '__all__'
        read_only_fields = ['reference_code', 'status', 'customer', 'end_time'] 


class QueueEntrySerializer(serializers.ModelSerializer):
    customer_name = serializers.ReadOnlyField(source='appointment.customer.username')
    service_name = serializers.ReadOnlyField(source='appointment.service.name')
    reference_code = serializers.ReadOnlyField(source='appointment.reference_code')

    class Meta:
        model = QueueEntry
        fields = '__all__'

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        # Add the user's role to the response
        data['role'] = self.user.role
        return data