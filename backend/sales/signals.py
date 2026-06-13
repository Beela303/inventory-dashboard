from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import SaleItem
from inventory.models import StockMovement

@receiver(post_save, sender=SaleItem)
def create_stock_movement(sender, instance, created, **kwargs):
    if created:
        StockMovement.objects.create(
            product=instance.product,
            movement_type="OUT",
            quantity=instance.quantity,
            user=instance.sale.user,
            reason=f"Sale #{instance.sale.id}"
        )