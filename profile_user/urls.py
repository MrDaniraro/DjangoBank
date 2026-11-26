from django.urls import path

from profile_user.views import authorization_view, registration_view, profile

urlpatterns = [
    path('registration/', registration_view, name='registration'),
    path('authorization/', authorization_view, name='authorization'),
    path('profile/', profile, name='profile')
]
