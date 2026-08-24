from django.db import models
from django.utils.text import slugify
from config import settings

from apps.brands.models import Brand
from apps.categories.models import Category


class Product(models.Model):
    brand = models.ForeignKey(
        Brand,
        on_delete=models.CASCADE,
        related_name="products"
    )

    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="products"
    )

    name = models.CharField(max_length=200)

    slug = models.SlugField(
        unique=True,
        blank=True
    )

    sku = models.CharField(
        max_length=50,
        unique=True
    )

    short_description = models.CharField(
        max_length=300
    )

    description = models.TextField()

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    discount_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True
    )

    stock = models.PositiveIntegerField(default=0)

    thumbnail = models.ImageField(
        upload_to="products/",
        blank=True,
        null=True
    )

    @property
    def stock_status(self):
        if self.stock > 10:
            return "In Stock"
        elif self.stock > 0:
            return "Low Stock"
        return "Out of Stock"

    is_featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    views_count = models.PositiveIntegerField(default=0)
    is_flash_sale = models.BooleanField(default=False)





    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)

        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class ProductImage(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="images"
    )

    image = models.ImageField(
        upload_to="products/gallery/"
    )

    alt_text = models.CharField(
        max_length=255,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.product.name} Image"


class RecentlyViewed(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="recently_viewed_products"
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="recent_views"
    )

    viewed_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        ordering = ["-viewed_at"]
        unique_together = ("user", "product")

    def __str__(self):
        return f"{self.user} viewed {self.product}"
    
    
    
#     from uuid import uuid4

# from django.db import models
# from django.utils.text import slugify
# from config import settings

# from apps.brands.models import Brand
# from apps.categories.models import Category


# class Product(models.Model):
#     brand = models.ForeignKey(
#         Brand,
#         on_delete=models.CASCADE,
#         related_name="products",
#     )

#     category = models.ForeignKey(
#         Category,
#         on_delete=models.CASCADE,
#         related_name="products",
#     )

#     name = models.CharField(max_length=200)

#     slug = models.SlugField(
#         unique=True,
#         blank=True,
#     )

#     sku = models.CharField(
#         max_length=50,
#         unique=True,
#     )

#     short_description = models.CharField(
#         max_length=300,
#     )

#     description = models.TextField()

#     price = models.DecimalField(
#         max_digits=10,
#         decimal_places=2,
#     )

#     discount_price = models.DecimalField(
#         max_digits=10,
#         decimal_places=2,
#         null=True,
#         blank=True,
#     )

#     stock = models.PositiveIntegerField(default=0)

#     thumbnail = models.ImageField(
#         upload_to="products/",
#         null=True,
#         blank=True,
#     )

#     is_featured = models.BooleanField(default=False)

#     is_active = models.BooleanField(default=True)

#     created_at = models.DateTimeField(auto_now_add=True)

#     updated_at = models.DateTimeField(auto_now=True)

#     class Meta:
#         ordering = ["-created_at"]

#         indexes = [
#             models.Index(fields=["slug"]),
#             models.Index(fields=["sku"]),
#             models.Index(fields=["price"]),
#             models.Index(fields=["category"]),
#             models.Index(fields=["brand"]),
#             models.Index(fields=["is_active"]),
#             models.Index(fields=["is_featured"]),
#         ]

#     def save(self, *args, **kwargs):
#         if not self.slug:
#             base_slug = slugify(self.name)
#             slug = base_slug

#             while Product.objects.filter(slug=slug).exclude(pk=self.pk).exists():
#                 slug = f"{base_slug}-{uuid4().hex[:6]}"

#             self.slug = slug

#         super().save(*args, **kwargs)

#     @property
#     def final_price(self):
#         return self.discount_price or self.price

#     @property
#     def is_in_stock(self):
#         return self.stock > 0

#     def __str__(self):
#         return self.name


# class ProductImage(models.Model):
#     product = models.ForeignKey(
#         Product,
#         on_delete=models.CASCADE,
#         related_name="images",
#     )

#     image = models.ImageField(
#         upload_to="products/gallery/",
#     )

#     alt_text = models.CharField(
#         max_length=255,
#         blank=True,
#     )

#     created_at = models.DateTimeField(
#         auto_now_add=True,
#     )

#     class Meta:
#         ordering = ["id"]

#     def __str__(self):
#         return f"{self.product.name} Image"


# class RecentlyViewed(models.Model):
#     user = models.ForeignKey(
#         settings.AUTH_USER_MODEL,
#         on_delete=models.CASCADE,
#         related_name="recently_viewed_products",
#     )

#     product = models.ForeignKey(
#         Product,
#         on_delete=models.CASCADE,
#         related_name="recent_views",
#     )

#     viewed_at = models.DateTimeField(
#         auto_now=True,
#     )

#     class Meta:
#         ordering = ["-viewed_at"]

#         constraints = [
#             models.UniqueConstraint(
#                 fields=["user", "product"],
#                 name="unique_recently_viewed_product",
#             )
#         ]

#         indexes = [
#             models.Index(fields=["user"]),
#             models.Index(fields=["product"]),
#             models.Index(fields=["viewed_at"]),
#         ]

#     def __str__(self):
#         return f"{self.user} viewed {self.product}"