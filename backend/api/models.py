from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    ROLE_CHOICES = (
        ('CUSTOMER', 'Customer'),
        ('STAFF', 'Staff'),
        ('ADMIN', 'Admin'),
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='CUSTOMER')

    specialty = models.CharField(max_length=100, blank=True, null=True, help_text="e.g., Fades, Braids, Colouring")
    bio = models.TextField(blank=True, null=True)
        # Add this to the User model
    is_available = models.BooleanField(default=True, help_text="Toggle off if staff is unavailable for bookings today")
    

    def __str__(self):
        return f"{self.username} ({self.role})"

class Service(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    duration_minutes = models.PositiveIntegerField(help_text="Duration in minutes")
    price = models.DecimalField(max_digits=8, decimal_places=2)
    is_active = models.BooleanField(default=True)
    image_url = models.URLField(blank=True, null=True, help_text="URL for service image") 

    def __str__(self):
        return self.name

class StaffAvailability(models.Model):
    staff = models.ForeignKey(User, on_delete=models.CASCADE, limit_choices_to={'role': 'STAFF'})
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()

    def __str__(self):
        return f"{self.staff.username} - {self.date} ({self.start_time} to {self.end_time})"

    class Meta:
        # This fixes the "Staff availabilys" typo in the admin panel
        verbose_name_plural = "Staff Availabilities"

class Appointment(models.Model):
    cancellation_reason = models.TextField(blank=True, null=True)
    cancelled_by = models.CharField(max_length=10, blank=True, null=True) # 'CUSTOMER' or 'STAFF'
    STATUS_CHOICES = (
        ('PENDING', 'Pending'),
        ('CONFIRMED', 'Confirmed'),
        ('CANCELLED', 'Cancelled'),
        ('COMPLETED', 'Completed'),
    )
    
    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='appointments_as_customer', limit_choices_to={'role': 'CUSTOMER'})
    staff = models.ForeignKey(User, on_delete=models.CASCADE, related_name='appointments_as_staff', limit_choices_to={'role': 'STAFF'})
    service = models.ForeignKey(Service, on_delete=models.CASCADE)
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='PENDING')
    reference_code = models.CharField(max_length=20, unique=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    rating = models.PositiveIntegerField(null=True, blank=True, help_text="Rating from 1 to 5 given by customer")

    def save(self, *args, **kwargs):
        if not self.reference_code:
            import random
            import string
            self.reference_code = "QE-" + ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.reference_code} - {self.customer.username} with {self.staff.username}"

    class Meta:
        unique_together = ('staff', 'date', 'start_time')

class QueueEntry(models.Model):
    STATUS_CHOICES = (
        ('WAITING', 'Waiting'),
        ('IN_PROGRESS', 'In Progress'),
        ('COMPLETED', 'Completed'),
    )
    appointment = models.OneToOneField(Appointment, on_delete=models.CASCADE)
    position = models.PositiveIntegerField()
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='WAITING')
    checked_in_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Queue #{self.position} for {self.appointment.reference_code}"