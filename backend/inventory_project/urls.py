"""
URL configuration for inventory_project project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from accounts.views import CustomTokenObtainPairView

from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),

    # JWT Authentication Endpoints
    # POST username/password here to receive both 'access' and 'refresh' tokens
    path("api/auth/login/", CustomTokenObtainPairView.as_view(), name="token_obtain_pair"),
    #path("api/auth/login/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    # POST the 'refresh' token here when the 60-minute access token expires
    path("api/auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    
    #apps
    path('api/inventory/', include("inventory.urls")),
    path('api/', include("sales.urls")),
]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )