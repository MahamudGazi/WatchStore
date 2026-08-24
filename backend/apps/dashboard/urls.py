from django.urls import path
from .views import (
    dashboard_stats,
    monthly_sales,
    recent_activity,
    recent_orders,
    top_products,
    revenue_analytics,
    low_stock_products,
    order_status_summary,
    recent_orders,
    top_customers,
    inventory,
    update_inventory,

    admin_orders,
    admin_order_detail,
    update_order_status,
)
from apps.products.models import Product

urlpatterns = [
    path("stats/", dashboard_stats),
    path("monthly-sales/", monthly_sales),
    path("top-products/", top_products),
    path("revenue/", revenue_analytics),
    path("recent-orders/", recent_orders),
    path("low-stock-products/", low_stock_products),
    path("order-status/", order_status_summary),
    path("top-customers/", top_customers),
    path("inventory/", inventory),
    path("inventory/<int:id>/", update_inventory),
    path("recent-activity/", recent_activity),
    path("orders/", admin_orders),
    path("orders/<int:id>/", admin_order_detail),
    path("orders/<int:id>/update_status/", update_order_status),
]


