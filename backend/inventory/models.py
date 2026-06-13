from django.db import models
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.conf import settings

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to='media/pictures/categories/', blank=True, null=True)

    def __str__(self):
        return self.name
    
    class Meta:
        verbose_name_plural = 'Categories'

class Product(models.Model):
    sku = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=200)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    cost_price = models.DecimalField(max_digits=10, decimal_places=2)
    selling_price = models.DecimalField(max_digits=10, decimal_places=2)
    reorder_level = models.PositiveIntegerField(default=10)
    image = models.ImageField(upload_to='media/pictures/products/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.sku} - {self.name}"

class Stock(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="stock_levels")
    warehouse = models.CharField(max_length=100, default='Main')
    quantity = models.IntegerField(default=0)

    """
    class Meta:
        unique_together = ('product', 'warehouse')
    """
    
    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["product", "warehouse"],
                name="unique_product_warehouse_stock"
            )
        ]

    def __str__(self):
        return f"{self.product.sku} @ {self.warehouse}: {self.quantity}"

class StockMovement(models.Model):
    MOVEMENT_TYPES = [
        ('IN', 'Stock In'),
        ('OUT', 'Stock Out'),
        ('ADJUSTMENT', 'Adjustment'),
    ]

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="movements")
    movement_type = models.CharField(max_length=20, choices=MOVEMENT_TYPES)
    quantity = models.IntegerField() # Changed to IntegerField to allow negative manual adjustments
    reason = models.CharField(max_length=200)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    warehouse = models.CharField(max_length=100, default="Main")

    def __str__(self):
        return f"{self.movement_type} {self.quantity} of {self.product.sku}"

# Signal Logic
@receiver(post_save, sender=StockMovement)
def update_stock_quantity(sender, instance, created, **kwargs):
    if not created:
        return

    stock, _ = Stock.objects.get_or_create(
        product=instance.product,
        warehouse=instance.warehouse,
        defaults={"quantity": 0}
    )

    if instance.movement_type == "IN":
        stock.quantity += instance.quantity

    elif instance.movement_type == "OUT":
        stock.quantity -= abs(instance.quantity)

    elif instance.movement_type == "ADJUSTMENT":
        stock.quantity += instance.quantity

    stock.save()
    
"""
@receiver(post_save, sender=StockMovement)
def update_stock_quantity(sender, instance, created, **kwargs):
    if created:
        stock, _ = Stock.objects.get_or_create(
            product=instance.product, 
            warehouse=instance.warehouse
        )

        if instance.movement_type == "IN":
            stock.quantity += instance.quantity
        elif instance.movement_type == "OUT":
            stock.quantity -= instance.quantity
        elif instance.movement_type == "ADJUSTMENT":
            # Adds or subtracts the relative adjustment rather than completely destroying the count
            stock.quantity += instance.quantity

        stock.save()
"""