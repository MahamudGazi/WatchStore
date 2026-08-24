from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from apps.core.permissions import IsCustomer
from .models import Review
from .serializers import ReviewSerializer
from .permissions import IsReviewOwnerOrReadOnly
from apps.orders.models import OrderItem


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [
        IsAuthenticated,
        IsCustomer,
        IsReviewOwnerOrReadOnly,
    ]

    def get_queryset(self):
        return Review.objects.all()

    def perform_create(self, serializer):
        product = serializer.validated_data["product"]

        purchased = OrderItem.objects.filter(
            order__user=self.request.user,
            order__status="Delivered",
            product=product,
        ).exists()

        if not purchased:
            raise PermissionDenied(
                "You can review only purchased products."
            )

        if Review.objects.filter(
            user=self.request.user,
            product=product,
        ).exists():
            raise PermissionDenied(
                "You already reviewed this product."
            )

        serializer.save(user=self.request.user)