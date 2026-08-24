from django.db.models import Sum
from rest_framework.decorators import api_view
from rest_framework.permissions import IsAdminUser
from rest_framework.decorators import permission_classes
from rest_framework.response import Response
from apps.orders.models import Order
from apps.accounts.models import User
from apps.payments.models import Payment
from apps.invoices.models import Invoice
from django.db.models import Count, Sum, F
from django.db.models.functions import TruncMonth
from apps.orders.models import OrderItem
from django.utils import timezone
from datetime import timedelta
from apps.products.models import Product
from django.shortcuts import get_object_or_404
from apps.orders.models import Order, OrderStatusHistory




@api_view(["GET"])
@permission_classes([IsAdminUser])
def dashboard_stats(request):

    total_orders = Order.objects.count()

    pending_orders = Order.objects.filter(
        status="Pending"
    ).count()

    delivered_orders = Order.objects.filter(
        status="Delivered"
    ).count()

    total_products = Product.objects.count()

    total_customers = User.objects.filter(
        is_staff=False
    ).count()

    revenue = (
        Order.objects.filter(status="Delivered")
        .aggregate(total=Sum("grand_total"))
        .get("total")
        or 0
    )

    return Response({
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "delivered_orders": delivered_orders,
        "total_products": total_products,
        "total_customers": total_customers,
        "revenue": revenue,
    })
@api_view(["GET"])
@permission_classes([IsAdminUser])
def monthly_sales(request):

    sales = (
        Order.objects.filter(status="Delivered")
        .annotate(month=TruncMonth("created_at"))
        .values("month")
        .annotate(
            revenue=Sum("grand_total")
        )
        .order_by("month")
    )

    return Response(sales)

@api_view(["GET"])
@permission_classes([IsAdminUser])
def top_products(request):

    products = (
        OrderItem.objects
        .values(name=F("product__name"))
        .annotate(
            sold=Sum("quantity")
        )
        .order_by("-sold")[:10]
    )
    return Response(products)

@api_view(["GET"])
@permission_classes([IsAdminUser])
def revenue_analytics(request):

    today = timezone.now()

    today_revenue = (
        Order.objects.filter(
            status="Paid",
            created_at__date=today.date(),
        ).aggregate(
            total=Sum("grand_total")
        )["total"] or 0
    )

    last_7_days = (
        Order.objects.filter(
            status="Paid",
            created_at__gte=today - timedelta(days=7),
        ).aggregate(
            total=Sum("grand_total")
        )["total"] or 0
    )

    last_30_days = (
        Order.objects.filter(
            status="Paid",
            created_at__gte=today - timedelta(days=30),
        ).aggregate(
            total=Sum("grand_total")
        )["total"] or 0
    )

    last_6_months = (
        Order.objects.filter(
            status="Paid",
            created_at__gte=timezone.now() - timedelta(days=180)
        ).aggregate(
            total=Sum("grand_total")
        )["total"] or 0
    )

    last_year = (
        Order.objects.filter(
            status="Paid",
            created_at__gte=timezone.now() - timedelta(days=365)
        ).aggregate(
            total=Sum("grand_total")
        )["total"] or 0
    )
    
    total_revenue = (
        Order.objects.filter(
            status="Paid"
        ).aggregate(
            total=Sum("grand_total")
        )["total"] or 0
    )

    return Response({
        "today": today_revenue,
        "last_7_days": last_7_days,
        "last_30_days": last_30_days,
        "last_6_months": last_6_months,
        "last_year": last_year,
        "total_revenue": total_revenue,
    })
    
    

@api_view(["GET"])
@permission_classes([IsAdminUser])
def low_stock_products(request):

    products = (
        Product.objects.filter(
            stock__lte=5,
            is_active=True
        )
        .values(
            "id",
            "name",
            "stock",
        )
    )

    return Response(products)

@api_view(["GET"])
@permission_classes([IsAdminUser])
def recent_orders(request):

    orders = (
        Order.objects
        .select_related("user")
        .order_by("-created_at")[:10]
        .values(
            "id",
            "user__username",
            "grand_total",
            "status",
            "created_at",
        )
    )

    return Response(orders)


@api_view(["GET"])
@permission_classes([IsAdminUser])
def order_status_summary(request):

    summary = (
        Order.objects
        .values("status")
        .annotate(
            total=Count("id")
        )
    )
    return Response(summary)


@api_view(["GET"])
@permission_classes([IsAdminUser])
def top_customers(request):

    customers = (
        Order.objects.filter(status="Delivered")
        .values(username=F("user__username"))
        .annotate(
            orders=Count("id"),
            spent=Sum("grand_total")
        )
        .order_by("-spent")[:10]
    )

    return Response(customers)

@api_view(["GET"])
@permission_classes([IsAdminUser])
def inventory(request):

    products = Product.objects.all().values(
        "id",
        "name",
        "brand",
        "category__name",
        "sku",
        "price",
        "stock",
        "is_active",
    )

    data = []

    for product in products:

        stock = product["stock"] or 0

        if stock == 0:
            status = "Out of Stock"

        elif stock <= 5:
            status = "Low Stock"

        else:
            status = "In Stock"

        data.append({
            "id": product["id"],
            "name": product["name"],
            "brand": product["brand"],
            "category": product["category__name"],
            "sku": product["sku"],
            "price": product["price"],
            "stock": stock,
            "status": status,
            "is_active": product["is_active"],
        })

    return Response(data)

@api_view(["POST"])
@permission_classes([IsAdminUser])
def update_inventory(request, id):

    try:
        product = Product.objects.get(id=id)

    except Product.DoesNotExist:
        return Response(
            {"error": "Product not found"},
            status=404
        )

    # Stock update
    if "stock" in request.data:

        try:
            stock = int(request.data["stock"])

        except (ValueError, TypeError):
            return Response(
                {"error": "Stock must be a number"},
                status=400
            )

        if stock < 0:
            return Response(
                {"error": "Stock cannot be negative"},
                status=400
            )

        product.stock = stock

    # Active / Inactive update
    if "is_active" in request.data:

        product.is_active = bool(
            request.data["is_active"]
        )

    product.save()

    # Calculate stock status
    if product.stock == 0:
        stock_status = "Out of Stock"

    elif product.stock <= 5:
        stock_status = "Low Stock"

    else:
        stock_status = "In Stock"

    return Response({
        "message": "Product updated successfully",

        "id": product.id,

        "stock": product.stock,

        "status": stock_status,

        "is_active": product.is_active,
    })

@api_view(["GET"])
@permission_classes([IsAdminUser])
def recent_activity(request):

    activities = []

    recent_orders = (
        Order.objects
        .select_related("user")
        .order_by("-created_at")[:10]
    )

    for order in recent_orders:

        activities.append({
            "title": "New Order",
            "description": (
                f"Order #{order.id} placed by "
                f"{order.user.username}"
            ),
            "time": order.created_at,
        })

    return Response(activities)


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_orders(request):

    orders = (
        Order.objects
        .select_related("user", "shipping_address")
        .prefetch_related("items__product")
        .order_by("-created_at")
    )

    data = []

    for order in orders:
        data.append({
            "id": order.id,
            "order_number": order.order_number,
            "customer": {
                "id": order.user.id,
                "username": order.user.username,
                "email": order.user.email,
            },
            "payment_method": order.payment_method,
            "total_price": order.total_price,
            "delivery_charge": order.delivery_charge,
            "grand_total": order.grand_total,
            "status": order.status,
            "created_at": order.created_at,
            "items_count": order.items.count(),
        })

    return Response(data)


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_order_detail(request, id):

    try:
        order = (
            Order.objects
            .select_related(
                "user",
                "shipping_address",
            )
            .prefetch_related(
                "items__product",
                "status_history__changed_by",
            )
            .get(id=id)
        )

    except Order.DoesNotExist:
        return Response(
            {"error": "Order not found"},
            status=404,
        )

    data = {
        "id": order.id,
        "order_number": order.order_number,

        "customer": {
            "id": order.user.id,
            "username": order.user.username,
            "email": order.user.email,
        },

        "shipping_address": None,

        "payment_method": order.payment_method,

        "total_price": order.total_price,
        "delivery_charge": order.delivery_charge,
        "grand_total": order.grand_total,

        "status": order.status,
        "created_at": order.created_at,

        "items": [],
        "status_history": [],
    }

    if order.shipping_address:
        data["shipping_address"] = {
            "full_name": order.shipping_address.full_name,
            "phone": order.shipping_address.phone,
            "address_line": order.shipping_address.address_line,
            "city": order.shipping_address.city,
            "district": order.shipping_address.district,
            "postal_code": order.shipping_address.postal_code,
            "country": order.shipping_address.country,
        }

    for item in order.items.all():

        data["items"].append({
            "id": item.id,
            "product": item.product.name,
            "quantity": item.quantity,
            "price": item.price,
            "subtotal": item.subtotal,
        })

    for history in order.status_history.all():

        data["status_history"].append({
            "status": history.status,
            "remarks": history.remarks,
            "changed_by": (
                history.changed_by.username
                if history.changed_by
                else None
            ),
            "changed_at": history.changed_at,
        })

    return Response(data)


@api_view(["POST"])
@permission_classes([IsAdminUser])
def update_order_status(request, id):

    order = get_object_or_404(Order, id=id)

    new_status = request.data.get("status")
    remarks = request.data.get("remarks", "")

    valid_statuses = [
        choice[0]
        for choice in Order.STATUS
    ]

    if new_status not in valid_statuses:
        return Response(
            {
                "error": "Invalid order status",
                "allowed_statuses": valid_statuses,
            },
            status=400,
        )

    old_status = order.status

    order.status = new_status
    order.save(update_fields=["status"])

    OrderStatusHistory.objects.create(
        order=order,
        status=new_status,
        remarks=remarks,
        changed_by=request.user,
    )

    return Response({
        "message": "Order status updated successfully",

        "order_id": order.id,

        "order_number": order.order_number,

        "old_status": old_status,

        "status": order.status,

        "remarks": remarks,
    })


