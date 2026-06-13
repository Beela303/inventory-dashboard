from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Sale
from .serializers import SaleSerializer

class SaleViewSet(viewsets.ModelViewSet):
    serializer_class = SaleSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def get_queryset(self):
        user = self.request.user
        
        # Base queryset optimized with prefetch_related to load nested items and products instantly
        queryset = Sale.objects.all().prefetch_related("items__product")
        
        # Staff can view all sales records; regular users only see their own
        if user.is_staff:
            return queryset
        return queryset.filter(user=user)

    def perform_create(self, serializer):
        # Automatically assign the logged-in user to the sale record
        serializer.save(user=self.request.user)
