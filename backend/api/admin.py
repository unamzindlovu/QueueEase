from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Service, StaffAvailability, Appointment, QueueEntry

class CustomUserAdmin(UserAdmin):
    # This tells the admin panel to show our custom fields
    fieldsets = UserAdmin.fieldsets + (
        (None, {'fields': ('role', 'specialty', 'bio')}),
    )
    # This shows them in the user list
    list_display = ('username', 'email', 'role', 'specialty', 'is_staff')

admin.site.register(User, CustomUserAdmin)
admin.site.register(Service)
admin.site.register(StaffAvailability)
admin.site.register(Appointment)
admin.site.register(QueueEntry)