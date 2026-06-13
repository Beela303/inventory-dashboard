from rest_framework import serializers
from .models import Sale, SaleItem
from inventory.models import StockMovement, Stock  # Imported to handle stock logic

class SaleItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.ReadOnlyField()  # Maps directly to the model's @property

    class Meta:
        model = SaleItem
        fields = ["id", "product", "quantity", "unit_price", "subtotal"]
        read_only_fields = ["unit_price"]  # Set from product price during creation

class SaleSerializer(serializers.ModelSerializer):
    user = serializers.CharField(source='user.username', read_only=True)
    items = SaleItemSerializer(many=True)

    class Meta:
        model = Sale
        fields = ["id", "user", "total_amount", "payment_method", "created_at", "notes", "items"]
        read_only_fields = ["id", "user", "created_at", "total_amount"]

    def create(self, validated_data):
        items_data = validated_data.pop("items")
        sale = Sale.objects.create(**validated_data)
        total = 0

        for item_data in items_data:
            product = item_data["product"]
            quantity = item_data["quantity"]
            unit_price = product.selling_price  # Dynamically fetches the current price from Product model
            
            # SaleItem line item
            SaleItem.objects.create(
                sale=sale, 
                product=product, 
                quantity=quantity, 
                unit_price = product.selling_price
            )
            
            # Automatically record inventory reduction
            StockMovement.objects.create(
                product=product,
                movement_type="OUT",
                quantity=quantity,
                reason=f"Deducted for Sale #{sale.id}"
            )

            """
            adjust_stock(
                product_id=product.id,
                warehouse="Main",
                qty_change=-quantity,
                movement_type="OUT",
                reason=f"Deducted for Sale #{sale.id}",
                user=sale.user
            )"""
            
            # Add to the running running total cost
            total += quantity * unit_price

        # Save total amount to the parent Sale record
        sale.total_amount = total
        sale.save()
        return sale
