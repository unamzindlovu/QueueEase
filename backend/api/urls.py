from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ServiceViewSet, 
    AppointmentViewSet, 
    RegisterView, 
    QueueViewSet, 
    StaffViewSet, # <-- Make sure this is imported
    AdminAnalyticsView
)

router = DefaultRouter()
router.register(r'services', ServiceViewSet, basename='service')
router.register(r'appointments', AppointmentViewSet, basename='appointment')
router.register(r'queue', QueueViewSet, basename='queue')
router.register(r'staff', StaffViewSet, basename='staff') # <-- Make sure this line is here!


urlpatterns = [
    path('', include(router.urls)),
    path('register/', RegisterView.as_view(), name='register'),
    path('analytics/', AdminAnalyticsView.as_view(), name='analytics'),
]