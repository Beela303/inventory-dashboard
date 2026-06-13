from django.contrib import admin
from .models import Sale, SaleItem

class SaleItemInline(admin.TabularInline):
    model = SaleItem
    extra = 1 # Shows 1 empty row by default to add an item
    fields = ["product", "quantity", "unit_price"]
    
    # Optional: If you want unit_price to be optional in the admin form 
    # so you don't have to look up the product price manually:
    def get_formset(self, request, obj=None, **kwargs):
        formset = super().get_formset(request, obj, **kwargs)
        formset.form.base_fields['unit_price'].required = False
        return formset

@admin.register(Sale)
class SaleAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "total_amount", "payment_method", "created_at"]
    list_filter = ["payment_method", "created_at"]
    search_fields = ["user__username", "id"]
    
    # This embeds the SaleItems directly inside the Sale creation page
    inlines = [SaleItemInline]

    def save_model(self, request, obj, form, change):
        # Automatically assign the logged-in admin user if none is specified
        if not obj.user:
            obj.user = request.user
        super().save_model(request, obj, form, change)

    def save_formset(self, request, form, formset, change):
        """
        This customizes the save process to automatically fetch product prices 
        and calculate the total_amount right inside the Django Admin panel.
        """
        # Save the line items first
        instances = formset.save(commit=False)
        
        # Handle deleted items in the admin interface
        for obj in formset.deleted_objects:
            obj.delete()

        total = 0
        for instance in instances:
            # If unit_price wasn't typed in, pull it directly from the Product model
            if not instance.unit_price and instance.product:
                instance.unit_price = instance.product.price
                
            instance.save()
            total += instance.quantity * instance.unit_price

        # Update the parent sale total and save it
        sale = form.instance
        sale.total_amount = total
        sale.save()
