from django.db import transaction
from rest_framework import serializers
from .models import Stock, StockMovement
from django.db.models.signals import post_save

@transaction.atomic
def adjust_stock(
    product_id,
    warehouse="Main",
    qty_change=0,
    movement_type="OUT",
    reason="",
    user=None
):
    """
    qty_change:
        positive -> stock increase
        negative -> stock decrease
    """

    stock, created = Stock.objects.select_for_update().get_or_create(
        product_id=product_id,
        warehouse=warehouse,
        defaults={"quantity": 0}
    )

    new_qty = stock.quantity + qty_change

    if new_qty < 0:
        raise serializers.ValidationError(
            {"quantity": "Not enough stock available."}
        )

    stock.quantity = new_qty
    stock.save()

    from .models import update_stock_quantity

    post_save.disconnect(
        receiver=update_stock_quantity,
        sender=StockMovement
    )

    try:
        StockMovement.objects.create(
            product_id=product_id,
            movement_type=movement_type,
            quantity=abs(qty_change),
            reason=reason,
            warehouse=warehouse,
            user=user
        )

    finally:
        post_save.connect(
            receiver=update_stock_quantity,
            sender=StockMovement
        )

    return stock