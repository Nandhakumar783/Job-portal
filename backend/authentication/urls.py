from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    CustomTokenObtainPairView,
    RegisterView,
    get_current_user,
    update_profile,
    change_password,
)

urlpatterns = [
    path('login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('register/', RegisterView.as_view(), name='register'),
    path('me/', get_current_user, name='current_user'),
    path('profile/', update_profile, name='update_profile'),
    path('change-password/', change_password, name='change_password'),
]
