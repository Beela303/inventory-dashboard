from rest_framework import serializers
from .models import Category, Product, Stock, StockMovement
from .services import adjust_stock # custom transactional helper

class ProductMiniSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ["id", "name", "selling_price"]

class CategorySerializer(serializers.ModelSerializer):
    products = ProductMiniSerializer(many=True, read_only=True)

    class Meta:
        model = Category
        fields = ["id", "name", "description", "image", "products"]

class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    total_stock = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id", "sku", "name", "category", "category_name", 
            "cost_price", "selling_price", "reorder_level", 
            "image", "total_stock", "created_at"
        ]
        read_only_fields = ["total_stock", "created_at"]

    def get_total_stock(self, obj):
        return sum(s.quantity for s in obj.stock_levels.all())

class StockSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_sku = serializers.CharField(source="product.sku", read_only=True)

    class Meta:
        model = Stock
        fields = ["id", "product", "product_name", "product_sku", "warehouse", "quantity"]

        validators = []

    def create(self, validated_data):
        product = validated_data["product"]
        warehouse = validated_data.get("warehouse", "Main")
        quantity = validated_data["quantity"]

        stock, created = Stock.objects.get_or_create(
            product=product,
            warehouse=warehouse,
            defaults={"quantity": 0}
        )

        stock.quantity += quantity
        stock.save()

        return stock
        
class StockMovementSerializer(serializers.ModelSerializer):
    # Automatically pulls the authenticated request.user context safely
    user = serializers.HiddenField(default=serializers.CurrentUserDefault())
    user_username = serializers.CharField(source="user.username", read_only=True)
    product_sku = serializers.CharField(source="product.sku", read_only=True)

    class Meta:
        model = StockMovement
        fields = ["id", "product", "product_sku", "movement_type", "quantity", "reason", "warehouse", "user", "user_username", "timestamp"]
        read_only_fields = ["timestamp"]

    def create(self, validated_data):
        """
        Intercepts standard creation requests and routes them through the 
        concurrency-safe business logic service layer.
        """
        qty = validated_data["quantity"]
        m_type = validated_data["movement_type"]

        if m_type == "OUT":
            qty_change = -abs(qty)
        elif m_type in ["IN", "ADJUSTMENT"]:
            qty_change = abs(qty)
        else:
            raise serializers.ValidationError({"movement_type": "Invalid movement type requested."})

        # Run transaction routine safely via the service file
        adjust_stock(
            product_id=validated_data["product"].id,
            warehouse=validated_data["warehouse"],
            qty_change=qty_change,
            movement_type=m_type,
            reason=validated_data["reason"],
            user=validated_data["user"]
        )

        # Retrieve the newly populated movement line to return to the frontend client
        return StockMovement.objects.filter(
            product=validated_data["product"],
            warehouse=validated_data["warehouse"]
        ).latest("timestamp")
