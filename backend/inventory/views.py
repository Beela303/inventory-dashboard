from django.shortcuts import render
from django_filters.rest_framework import DjangoFilterBackend
from django.db import transaction
from django.db.models import F

from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, IsAdminUser, BasePermission, SAFE_METHODS
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser

from .models import Category, Product, Stock, StockMovement
from .serializers import (CategorySerializer, ProductSerializer, StockSerializer, StockMovementSerializer)
from .services import adjust_stock

class IsAdminOrReadOnly(BasePermission):
    # Authenticated users can read; only admin users can create/update/delete
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
            
        if request.method in SAFE_METHODS:
            return True
            
        return getattr(request.user, 'role', None) == "admin"

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [filters.SearchFilter]
    search_fields = ["name"]
    parser_classes = [MultiPartParser, FormParser]

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related("category").all()
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ["category"]
    
    search_fields = ["name", "sku"] 
    ordering_fields = ["name", "selling_price", "created_at"]
    ordering = ["-created_at"]
    
    def get_permissions(self):
        if self.action == "destroy":
            return [IsAdminUser()]
        return [IsAuthenticated()]


class StockViewSet(viewsets.ModelViewSet):
    queryset = Stock.objects.select_related("product").all()
    serializer_class = StockSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ["warehouse", "product"]
    search_fields = ["product__name", "product__sku"]

    @action(detail=False, methods=["get"], url_path="low-stock")
    def low(self, request):
        # Returns stock items that fell below their product reorder threshold
        low_stock = self.queryset.filter(quantity__lte=F("product__reorder_level"))
        serializer = self.get_serializer(low_stock, many=True)
        return Response(serializer.data)

class StockMovementViewSet(viewsets.ModelViewSet):
    queryset = StockMovement.objects.select_related("product", "user").all()
    serializer_class = StockMovementSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ["movement_type", "product", "warehouse"]
    ordering = ["-timestamp"]
