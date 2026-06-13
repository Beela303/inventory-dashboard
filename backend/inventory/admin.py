from django.contrib import admin
from .models import Category, Product, Stock, StockMovement

#admin.site.register([Stock])

# Category with the inline history attached (Now it is defined!)
@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["id", "name", "description"]
    search_fields = ["id", "name"]

# inline table FIRST so ProductAdmin can see it
class StockMovementInline(admin.TabularInline):
    model = StockMovement
    extra = 0  
    readonly_fields = ["movement_type", "quantity", "reason", "user", "timestamp", "warehouse"] 
    can_delete = False  

# Product with the inline history attached (Now it is defined!)
@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["id", "sku", "name", "category", "selling_price", "created_at"]
    list_filter = ["category", "selling_price"]
    search_fields = ["id", "sku", "name", "category__name"]
    inlines = [StockMovementInline]

# Register Stock independently
@admin.register(Stock)
class StockAdmin(admin.ModelAdmin):
    list_display = ["product__name", "quantity", "warehouse"]
    list_filter = ["product__name", "quantity"]
    search_fields = ["product__name", "quantity"]

# 4. Register StockMovement independently
@admin.register(StockMovement)
class StockMovementAdmin(admin.ModelAdmin):
    list_display = ["id", "product", "movement_type", "quantity", "timestamp"]
    list_filter = ["movement_type", "timestamp"]
    search_fields = ["product__name", "reason"]
