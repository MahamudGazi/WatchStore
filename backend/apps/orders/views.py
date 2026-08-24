from decimal import Decimal
from datetime import timedelta
import logging
from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.db import transaction
from django.db.models import Sum
from django.shortcuts import get_object_or_404
from django.template.loader import render_to_string
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import (
    IsAuthenticated,
    IsAdminUser,)
from rest_framework.response import Response
from apps.cart.models import Cart
from apps.invoices.models import Invoice
from apps.invoices.utils import generate_invoice_pdf
from apps.payments.models import Payment
from apps.payments.services import create_ssl_session
from apps.shipping.models import ShippingAddress
from apps.shipping.serializers import (ShippingAddressSerializer,)
from .models import (Order, OrderItem, OrderStatusHistory, ReturnRequest, Refund, PAYMENT,)
from .serializers import (OrderSerializer, OrderStatusHistorySerializer, ReturnRequestSerializer, RefundSerializer,)
from apps.core.responses import (success_response, error_response,)

logger = logging.getLogger(__name__)

class OrderViewSet(viewsets.ModelViewSet):

    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_client_ip(self, request):

        x_forwarded_for = request.META.get(
            "HTTP_X_FORWARDED_FOR"
        )

        if x_forwarded_for:
            return x_forwarded_for.split(",")[0].strip()

        return request.META.get("REMOTE_ADDR")



    def get_queryset(self):

        if self.request.user.is_staff:
            return (
                Order.objects
                .select_related(
                    "user",
                    "shipping_address",
                )
                .prefetch_related(
                    "items",
                    "status_history",
                )
                .order_by("-created_at")
            )

        return (
            Order.objects
            .filter(user=self.request.user)
            .select_related(
                "shipping_address",
            )
            .prefetch_related(
                "items",
                "status_history",
            )
            .order_by("-created_at")
        )

    def perform_create(self, serializer):

        serializer.save(
            user=self.request.user
        )

    @action(
        detail=True,
        methods=["get"],
    )
    def history(self, request, pk=None):

        order = self.get_object()

        history = (
            order.status_history
            .select_related("changed_by")
            .all()
        )

        serializer = OrderStatusHistorySerializer(
            history,
            many=True,
        )

        return success_response(
            data={
                "order_number": order.order_number,
                "current_status": order.status,
                "timeline": serializer.data,
            },
            message="Order history fetched successfully.",
        )

    @action(
        detail=False,
        methods=["post"],
    )
    @transaction.atomic
    def checkout(self, request):

        shipping_address_id = request.data.get(
            "shipping_address_id"
        )

        if not shipping_address_id:
            return error_response(
                message="Shipping address is required.",
                status=400,
            )

        shipping = ShippingAddress.objects.filter(
            id=shipping_address_id,
            user=request.user,
        ).first()

        if not shipping:
            return error_response(
                message="Shipping address not found.",
                status=400,
            )

        cart_items = (
            Cart.objects
            .filter(user=request.user)
            .select_related("product")
        )

        if not cart_items.exists():
            return error_response(
                message="Cart is empty.",
                status=400,
            )

        payment_method = request.data.get(
            "payment_method",
            "COD",
        )

        if payment_method not in dict(PAYMENT):
            return error_response(
                message="Invalid payment method.",
                status=400,
            )

        # ---------------------------------------------
        # CHECK STOCK FIRST
        # ---------------------------------------------

        for item in cart_items:

            if item.product.stock < item.quantity:

                return error_response(
                    message=(
                        f"Only {item.product.stock} "
                        f"items available for "
                        f"{item.product.name}."
                    ),
                    status=400,
                )

        # ---------------------------------------------
        # CREATE ORDER
        # ---------------------------------------------

        order = Order.objects.create(
            user=request.user,
            shipping_address=shipping,
            payment_method=payment_method,
            ip_address=self.get_client_ip(request),
        )

        total = Decimal("0.00")

        OrderStatusHistory.objects.create(
            order=order,
            status="Pending",
            remarks="Order placed successfully",
            changed_by=request.user,
        )

        # ---------------------------------------------
        # ORDER ITEMS
        # ---------------------------------------------

        for item in cart_items:

            product = item.product

            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=item.quantity,
                price=product.price,
            )

            product.stock -= item.quantity

            product.save(
                update_fields=["stock"]
            )

            total += (
                product.price *
                item.quantity
            )

        # ---------------------------------------------
        # TOTAL
        # ---------------------------------------------

        delivery_charge = Decimal("80.00")

        order.total_price = total
        order.delivery_charge = delivery_charge
        order.grand_total = (
            total + delivery_charge
        )

        order.save(
            update_fields=[
                "total_price",
                "delivery_charge",
                "grand_total",
            ]
        )

        # ---------------------------------------------
        # PAYMENT
        # ---------------------------------------------

        Payment.objects.create(
            order=order,
            method=order.payment_method,
            amount=order.grand_total,
        )

        # ---------------------------------------------
        # INVOICE
        # ---------------------------------------------

        invoice = Invoice.objects.create(
            order=order
        )

        # ---------------------------------------------
        # SSL COMMERZ
        # ---------------------------------------------

        ssl = None
        payment_url = None

        if payment_method != "COD":

            ssl = create_ssl_session(order)

            if not ssl:
                return error_response(
                    message="Payment gateway error.",
                    status=400,
                )

            if ssl.get("status") != "SUCCESS":

                logger.error(
                    "Payment failed for order %s",
                    order.order_number,
                )

                return error_response(
                    message=ssl.get(
                        "failedreason",
                        "Payment gateway error.",
                    ),
                    status=400,
                )

            payment_url = ssl.get(
                "GatewayPageURL"
            )

        # ---------------------------------------------
        # EMAIL
        # ---------------------------------------------

        try:

            html_content = render_to_string(
                "emails/order_confirmation.html",
                {
                    "user": request.user,
                    "order": order,
                    "invoice": invoice,
                    "items": order.items.all(),
                },
            )

            email = EmailMultiAlternatives(
                subject=(
                    "Order Confirmation - WatchStore"
                ),
                body=(
                    "Your email client does not "
                    "support HTML."
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                to=[request.user.email],
            )

            email.attach_alternative(
                html_content,
                "text/html",
            )

            pdf = generate_invoice_pdf(
                invoice
            )

            email.attach(
                filename=(
                    f"{invoice.invoice_number}.pdf"
                ),
                content=pdf,
                mimetype="application/pdf",
            )

            email.send(
                fail_silently=True
            )

        except Exception as exc:

            logger.exception(
                "Order email failed: %s",
                exc,
            )

        # ---------------------------------------------
        # CLEAR CART
        # ---------------------------------------------

        cart_items.delete()

        return success_response(
            data={
                "payment_url": payment_url,
                "order_number": order.order_number,
                "grand_total": order.grand_total,
            },
            message="Order placed successfully.",
            status=201,
        )

    @action(
        detail=False,
        methods=["get"],
        url_path=(
            r"track/(?P<order_number>[^/.]+)"
        ),
    )
    def track(
        self,
        request,
        order_number=None,
    ):

        order = get_object_or_404(
            Order.objects.select_related(
                "shipping_address"
            ),
            order_number=order_number,
            user=request.user,
        )

        history = (
            order.status_history
            .select_related("changed_by")
            .all()
        )

        history_data = []

        for item in history:

            history_data.append(
                {
                    "status": item.status,
                    "remarks": item.remarks,
                    "changed_by": (
                        item.changed_by.username
                        if item.changed_by
                        else None
                    ),
                    "changed_at": item.changed_at,
                }
            )

        status_progress = {
            "Pending": 10,
            "Processing": 40,
            "Shipped": 75,
            "Delivered": 100,
            "Cancelled": 0,
        }

        progress = status_progress.get(
            order.status,
            0,
        )

        stages = [
            {
                "title": "Pending",
                "completed": order.status in [
                    "Pending",
                    "Processing",
                    "Shipped",
                    "Delivered",
                ],
            },
            {
                "title": "Processing",
                "completed": order.status in [
                    "Processing",
                    "Shipped",
                    "Delivered",
                ],
            },
            {
                "title": "Shipped",
                "completed": order.status in [
                    "Shipped",
                    "Delivered",
                ],
            },
            {
                "title": "Delivered",
                "completed": (
                    order.status == "Delivered"
                ),
            },
        ]

        estimated_delivery = (
            order.created_at +
            timedelta(days=5)
        ).strftime("%d-%m-%Y")

        payment_status = None

        try:
            payment_status = order.payment.status
        except Exception:
            payment_status = None

        return success_response(
            data={
                "order_number": order.order_number,
                "current_status": order.status,
                "progress": progress,
                "estimated_delivery": (
                    estimated_delivery
                ),
                "payment_method": (
                    order.payment_method
                ),
                "payment_status": payment_status,
                "grand_total": order.grand_total,
                "created_at": order.created_at,
                "stages": stages,
                "timeline": history_data,
            },
            message=(
                "Order tracking fetched successfully."
            ),
        )

    @action(
        detail=True,
        methods=["post"],
    )
    def cancel(self, request, pk=None):

        order = self.get_object()

        if order.status not in [
            "Pending",
            "Processing",
        ]:

            return error_response(
                message=(
                    "Order cannot be cancelled."
                ),
                status=400,
            )

        for item in order.items.select_related(
            "product"
        ):

            item.product.stock += item.quantity

            item.product.save(
                update_fields=["stock"]
            )

        order.status = "Cancelled"

        order.save(
            update_fields=["status"]
        )

        OrderStatusHistory.objects.create(
            order=order,
            status="Cancelled",
            remarks="Cancelled by customer",
            changed_by=request.user,
        )

        return success_response(
            message=(
                "Order cancelled successfully."
            )
        )

    @action(
        detail=True,
        methods=["post"],
        permission_classes=[IsAdminUser],
    )
    def update_status(self, request, pk=None):

        order = self.get_object()

        new_status = request.data.get("status")

        remarks = request.data.get(
            "remarks",
            "",
        ).strip()

        valid_status = [
            "Pending",
            "Confirmed",
            "Processing",
            "Shipped",
            "Out for Delivery",
            "Delivered",
            "Cancelled",
        ]

        if new_status not in valid_status:
            return Response(
                {
                    "error": "Invalid order status."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        current_status = order.status

        if new_status == current_status:
            return Response(
                {
                    "error": (
                        f"Order is already "
                        f"{current_status}."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        order.status = new_status

        order.save(
            update_fields=["status"]
        )

        OrderStatusHistory.objects.create(
            order=order,
            status=new_status,
            remarks=(
                remarks
                or f"Status changed to {new_status}"
            ),
            changed_by=request.user,
        )

        return success_response(
            data={
                "order_number": order.order_number,
                "status": order.status,
            },
            message="Order status updated successfully.",
        )
        


        # -------------------------------------------------
        # RETURN REQUEST
        # -------------------------------------------------

    @action(
        detail=True,
        methods=["post"],
    )
    def return_request(
        self,
        request,
        pk=None,
    ):

        order = self.get_object()
        if order.status != "Delivered":

            return error_response(
                message=(
                    "Only delivered orders "
                    "can be returned."
                ),
                status=400,
            )

        if hasattr(order, "return_request"):

            return error_response(
                message=(
                    "Return request already exists."
                ),
                status=400,
            )

        serializer = ReturnRequestSerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        serializer.save(
            order=order
        )

        return success_response(
            data=serializer.data,
            message=(
                "Return request submitted "
                "successfully."
            ),
        )

        # -------------------------------------------------
        # APPROVE RETURN
        # -------------------------------------------------

    @action(
        detail=True,
        methods=["post"],
        permission_classes=[IsAdminUser],
    )
    def approve_return(
        self,
        request,
        pk=None,
    ):

        order = self.get_object()

        if not hasattr(
            order,
                "return_request",
            ):

                return error_response(
                    message=(
                        "Return request not found."
                    ),
                    status=404,
                )

        return_request = (
                order.return_request
            )

        if hasattr(
                return_request,
                "refund",
            ):

            return error_response(
                message=(
                    "Refund already exists."
                ),
                status=400,
            )

        return_request.status = "Approved"

        return_request.save(
            update_fields=["status"]
        )

        refund = Refund.objects.create(
            return_request=return_request,
            amount=order.grand_total,
            status="Completed",
            refunded_at=timezone.now(),
        )

        serializer = RefundSerializer(
            refund
        )

        return success_response(
            data=serializer.data,
            message=(
                "Return request approved "
                "successfully."
            ),
        )

        # -------------------------------------------------
        # REJECT RETURN
        # -------------------------------------------------

    @action(
        detail=True,
        methods=["post"],
        permission_classes=[IsAdminUser],
    )
    def reject_return(
        self,
        request,
        pk=None,
    ):

        order = self.get_object()

        if not hasattr(
            order,
            "return_request",
        ):

            return error_response(
                message=(
                    "Return request not found."
                ),
                status=404,
            )

        return_request = (
            order.return_request
        )

        return_request.status = "Rejected"

        return_request.save(
            update_fields=["status"]
        )

        return success_response(
            message=(
                "Return request rejected "
                "successfully."
            )
        )

        # -------------------------------------------------
        # REFUNDS
        # -------------------------------------------------

    @action(
        detail=False,
        methods=["get"],
        permission_classes=[IsAdminUser],
    )
    def refunds(
        self,
        request,
    ):

        refunds = (
            Refund.objects
            .select_related(
                "return_request",
                "return_request__order",
            )
            .order_by("-id")
         )

        serializer = RefundSerializer(
            refunds,
            many=True,
        )

        return success_response(
            data=serializer.data,
            message=(
                "Refund list fetched successfully."
            ),
        )

        # -------------------------------------------------
        # PENDING RETURNS
        # -------------------------------------------------

    @action(
        detail=False,
        methods=["get"],
        permission_classes=[IsAdminUser],
    )
    def pending_returns(
        self,
        request,
    ):

        returns = (
            ReturnRequest.objects
            .filter(status="Pending")
            .select_related("order")
            .order_by("-created_at")
        )

        serializer = ReturnRequestSerializer(
            returns,
            many=True,
        )

        return success_response(
            data=serializer.data,
            message=(
                "Pending returns fetched successfully."
            ),
        )

        # -------------------------------------------------
        # REFUND SUMMARY
        # -------------------------------------------------

    @action(
        detail=False,
        methods=["get"],
        permission_classes=[IsAdminUser],
    )
    def refund_summary(
        self,
            request,
    ):

        total = Refund.objects.count()

        completed = Refund.objects.filter(
            status="Completed"
        ).count()

        pending = Refund.objects.filter(
            status="Pending"
        ).count()

        rejected = Refund.objects.filter(
            status="Rejected"
        ).count()

        total_amount = (
            Refund.objects
            .filter(status="Completed")
            .aggregate(
                total=Sum("amount")
            )
            .get("total")
            or Decimal("0.00")
        )

        return success_response(
            data={
                "total_refunds": total,
                "completed": completed,
                "pending": pending,
                "rejected": rejected,
                "total_amount": total_amount,
            },
            message=(
                "Refund summary fetched successfully."
            ),
        )

        # -------------------------------------------------
        # MY ORDERS
        # -------------------------------------------------

    @action(
        detail=False,
        methods=["get"],
        url_path="my_orders",
    )
    def my_orders(
        self,
        request,
    ):

        orders = (
            Order.objects
            .filter(user=request.user)
            .prefetch_related(
                "items",
                "status_history",
            )
            .order_by("-created_at")
        )

        serializer = self.get_serializer(
            orders,
            many=True,
        )

        return success_response(
            data=serializer.data,
            message="My orders fetched successfully.",
        )

        # -------------------------------------------------
        # ADMIN ORDERS
        # -------------------------------------------------

    @action(
        detail=False,
        methods=["get"],
        permission_classes=[IsAdminUser],
        url_path="admin-orders",
    )
    def admin_orders(
        self,
        request,
    ):

        orders = (
            Order.objects
            .select_related(
                "user",
                "shipping_address",
            )
            .prefetch_related(
                "items",
                "status_history",
            )
            .order_by("-created_at")
        )

        serializer = self.get_serializer(
            orders,
            many=True,
        )

        return success_response(
            data=serializer.data,
            message=(
                "Admin orders fetched successfully."
            ),
        )

    @action(
        detail=False,
        methods=["get"],
        permission_classes=[IsAdminUser],
        url_path="admin-customers",
    )
    def admin_customers(self, request):

        from django.contrib.auth import get_user_model

        User = get_user_model()

        customers = User.objects.filter(
            is_staff=False
        ).order_by("-date_joined")

        data = []

        for customer in customers:

            orders = Order.objects.filter(
                user=customer
            )

            total_orders = orders.count()

            total_spent = (
                orders
                .filter(
                    status="Delivered"
                )
                .aggregate(
                    total=Sum("grand_total")
                )
                .get("total")
                or Decimal("0.00")
            )

            data.append({
                "id": customer.id,
                "username": customer.username,
                "email": customer.email,
                "first_name": customer.first_name,
                "last_name": customer.last_name,
                "date_joined": customer.date_joined,
                "total_orders": total_orders,
                "total_spent": total_spent,
            })

        return success_response(
            data=data,
            message="Admin customers fetched successfully.",
        )

class ShippingAddressViewSet(viewsets.ModelViewSet):
    serializer_class = (
        ShippingAddressSerializer
    )

    permission_classes = [
        IsAuthenticated
    ]

    def get_queryset(self):

        return ShippingAddress.objects.filter(
            user=self.request.user
        )

    def perform_create(
        self,
        serializer,
    ):

        serializer.save(
            user=self.request.user
        )