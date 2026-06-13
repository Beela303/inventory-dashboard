from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser

# Register your models here.

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    list_display = ["id", "username", "email", "role", "is_staff"]
    
    # Allows editing the role column inside user profile configuration screens
    fieldsets = UserAdmin.fieldsets + (
        ("Job Assignment", {"fields": ("role",)}),
    )
