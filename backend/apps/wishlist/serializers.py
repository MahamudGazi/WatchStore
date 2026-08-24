from rest_framework import serializers
from .models import Wishlist


class WishlistSerializer(serializers.ModelSerializer):
    product_name = serializers.ReadOnlyField(
        source="product.name"
    )

    product_price = serializers.ReadOnlyField(
        source="product.price"
    )

    class Meta:
        model = Wishlist
        fields = "__all__"
        read_only_fields = ("user",)