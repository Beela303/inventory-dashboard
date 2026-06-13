from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CategoryViewSet, ProductViewSet, StockViewSet, StockMovementViewSet

# Initialize the router for inventory endpoints
router = DefaultRouter()
router.register(r"categories", CategoryViewSet, basename="category")
router.register(r"products", ProductViewSet, basename="product")
router.register(r"stock", StockViewSet, basename="stock")
router.register(r"stock-movements", StockMovementViewSet, basename="stockmovement")

# Use include() to embed the router paths inside the standard list
urlpatterns = [
    path("", include(router.urls)),
]
