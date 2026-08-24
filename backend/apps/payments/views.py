from rest_framework import viewsets
from rest_framework.decorators import api_view, parser_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.parsers import (
    JSONParser,
    FormParser,
    MultiPartParser,
    BaseParser,
)

from apps.invoices.models import Invoice
from apps.orders.models import Order

from .models import Payment
from .serializers import PaymentSerializer
from .services import validate_payment


class PlainTextParser(BaseParser):
    media_type = "text/plain"

    def parse(self, stream, media_type=None, parser_context=None):
        return stream.read().decode("utf-8")


class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Payment.objects.filter(
            order__user=self.request.user
        )


# @api_view(["POST"])
# @parser_classes([
#     FormParser,
#     MultiPartParser,
#     JSONParser,
#     PlainTextParser,
# ])
# def payment_success(request):

#     print("========== PAYMENT SUCCESS ==========")
#     print("CONTENT TYPE:", request.content_type)
#     print("RAW BODY:", request.body)
#     print("DATA:", request.data)

#     val_id = request.data.get("val_id")
#     tran_id = request.data.get("tran_id")

#     if not val_id or not tran_id:
#         return Response(
#             {
#                 "success": False,
#                 "error": "val_id and tran_id are required",
#             },
#             status=400,
#         )

#     try:
#         order = Order.objects.get(
#             order_number=tran_id
#         )
#     except Order.DoesNotExist:
#         return Response(
#             {
#                 "success": False,
#                 "error": "Order not found",
#             },
#             status=404,
#         )

#     try:
#         payment = order.payment
#     except Payment.DoesNotExist:
#         return Response(
#             {
#                 "success": False,
#                 "error": "Payment record not found",
#             },
#             status=404,
#         )

#     # Prevent duplicate processing
#     if payment.status == "Success":
#         return Response({
#             "success": True,
#             "message": "Payment already completed",
#         })

#     # SSLCommerz validation
#     validation = validate_payment(val_id)

#     print("========== SSL VALIDATION ==========")
#     print(validation)

#     if validation.get("status") not in [
#         "VALID",
#         "VALIDATED",
#     ]:
#         payment.status = "Failed"
#         payment.save(update_fields=["status"])

#         return Response(
#             {
#                 "success": False,
#                 "error": "Payment validation failed",
#                 "validation": validation,
#             },
#             status=400,
#         )

#     # Transaction ID check
#     if validation.get("tran_id") != order.order_number:
#         return Response(
#             {
#                 "success": False,
#                 "error": "Transaction ID mismatch",
#             },
#             status=400,
#         )

#     # Amount check
#     try:
#         validated_amount = float(
#             validation.get("amount")
#         )
#         order_amount = float(
#             order.grand_total
#         )
#     except (TypeError, ValueError):
#         return Response(
#             {
#                 "success": False,
#                 "error": "Invalid payment amount",
#             },
#             status=400,
#         )

#     if validated_amount != order_amount:
#         return Response(
#             {
#                 "success": False,
#                 "error": "Payment amount mismatch",
#             },
#             status=400,
#         )

#     # Payment update
#     payment.status = "Success"
#     payment.transaction_id = validation.get(
#         "bank_tran_id"
#     )
#     payment.save()

#     # Order update
#     order.status = "Confirmed"
#     order.save()

#     # Reduce stock
#     for item in order.items.all():
#         product = item.product
#         product.stock -= item.quantity
#         product.save()

#     # Invoice
#     Invoice.objects.get_or_create(
#         order=order,
#         defaults={
#             "invoice_number": f"INV-{order.order_number}"
#         },
#     )

#     return Response({
#         "success": True,
#         "message": "Payment Successful",
#         "order_number": order.order_number,
#     })


@api_view(["POST"])
@parser_classes([
    FormParser,
    MultiPartParser,
    JSONParser,
    PlainTextParser,
])
def payment_success(request):

    print("\n========== PAYMENT SUCCESS ==========")
    print("CONTENT TYPE:", request.content_type)
    print("RAW BODY:", request.body)
    print("DATA:", request.data)

    val_id = request.data.get("val_id")
    tran_id = request.data.get("tran_id")

    if not val_id or not tran_id:
        print("❌ val_id or tran_id missing")

        return Response(
            {
                "success": False,
                "error": "val_id and tran_id are required",
            },
            status=400,
        )

    print("VAL ID:", val_id)
    print("TRAN ID:", tran_id)

    # =========================
    # GET ORDER
    # =========================

    try:
        order = Order.objects.get(
            order_number=tran_id
        )

        print("✅ ORDER FOUND:", order.order_number)

    except Order.DoesNotExist:
        print("❌ ORDER NOT FOUND")

        return Response(
            {
                "success": False,
                "error": "Order not found",
            },
            status=404,
        )

    # =========================
    # GET PAYMENT
    # =========================

    try:
        payment = order.payment

        print("✅ PAYMENT FOUND")
        print("CURRENT PAYMENT STATUS:", payment.status)

    except Payment.DoesNotExist:
        print("❌ PAYMENT RECORD NOT FOUND")

        return Response(
            {
                "success": False,
                "error": "Payment record not found",
            },
            status=404,
        )

    # =========================
    # DUPLICATE CHECK
    # =========================

    if payment.status == "Success":

        print("⚠️ PAYMENT ALREADY COMPLETED")

        return Response({
            "success": True,
            "message": "Payment already completed",
            "order_number": order.order_number,
        })

    # =========================
    # SSL VALIDATION
    # =========================

    print("\n========== START SSL VALIDATION ==========")

    validation = validate_payment(val_id)

    print("========== SSL VALIDATION RESULT ==========")
    print(validation)

    if validation.get("status") not in [
        "VALID",
        "VALIDATED",
    ]:

        print("❌ SSL VALIDATION FAILED")

        payment.status = "Failed"
        payment.save(update_fields=["status"])

        return Response(
            {
                "success": False,
                "error": "Payment validation failed",
                "validation": validation,
            },
            status=400,
        )

    print("✅ SSL VALIDATION PASSED")

    # =========================
    # TRANSACTION CHECK
    # =========================

    ssl_tran_id = validation.get("tran_id")

    print("SSL TRAN ID:", ssl_tran_id)
    print("ORDER TRAN ID:", order.order_number)

    if ssl_tran_id != order.order_number:

        print("❌ TRANSACTION ID MISMATCH")

        return Response(
            {
                "success": False,
                "error": "Transaction ID mismatch",
            },
            status=400,
        )

    print("✅ TRANSACTION ID MATCHED")

    # =========================
    # AMOUNT CHECK
    # =========================

    try:
        validated_amount = float(
            validation.get("amount")
        )

        order_amount = float(
            order.grand_total
        )

        print("SSL AMOUNT:", validated_amount)
        print("ORDER AMOUNT:", order_amount)

    except (TypeError, ValueError):

        print("❌ INVALID PAYMENT AMOUNT")

        return Response(
            {
                "success": False,
                "error": "Invalid payment amount",
            },
            status=400,
        )

    if validated_amount != order_amount:

        print("❌ PAYMENT AMOUNT MISMATCH")

        return Response(
            {
                "success": False,
                "error": "Payment amount mismatch",
            },
            status=400,
        )

    print("✅ PAYMENT AMOUNT MATCHED")

    # =========================
    # UPDATE PAYMENT
    # =========================

    payment.status = "Success"

    payment.transaction_id = validation.get(
        "bank_tran_id"
    )

    payment.save()

    print("✅ PAYMENT UPDATED")
    print(
        "BANK TRAN ID:",
        payment.transaction_id
    )

    # =========================
    # UPDATE ORDER
    # =========================

    order.status = "Confirmed"
    order.save()

    print("✅ ORDER CONFIRMED")
    print("ORDER STATUS:", order.status)

    # =========================
    # REDUCE STOCK
    # =========================

    for item in order.items.all():

        product = item.product

        print(
            "PRODUCT:",
            product.name,
        )

        print(
            "OLD STOCK:",
            product.stock,
        )

        print(
            "QUANTITY:",
            item.quantity,
        )

        product.stock -= item.quantity
        product.save()

        print(
            "NEW STOCK:",
            product.stock,
        )

    print("✅ STOCK UPDATED")

    # =========================
    # CREATE INVOICE
    # =========================

    invoice, created = Invoice.objects.get_or_create(
        order=order,
        defaults={
            "invoice_number":
                f"INV-{order.order_number}"
        },
    )

    print("✅ INVOICE READY")
    print(
        "INVOICE NUMBER:",
        invoice.invoice_number
    )
    print("INVOICE CREATED:", created)

    # =========================
    # FINAL RESPONSE
    # =========================

    print("\n========== PAYMENT COMPLETED ==========")

    return Response({
        "success": True,
        "message": "Payment Successful",
        "order_number": order.order_number,
        "transaction_id": payment.transaction_id,
        "invoice_number": invoice.invoice_number,
    })

@api_view(["POST"])
@parser_classes([
    FormParser,
    MultiPartParser,
    JSONParser,
    PlainTextParser,
])
def payment_fail(request):

    print("========== PAYMENT FAIL ==========")
    print("CONTENT TYPE:", request.content_type)
    print("DATA:", request.data)

    tran_id = request.data.get("tran_id")

    if tran_id:
        try:
            order = Order.objects.get(
                order_number=tran_id
            )

            payment = order.payment
            payment.status = "Failed"
            payment.save()

            order.status = "Cancelled"
            order.save()

        except Order.DoesNotExist:
            pass

    return Response({
        "success": False,
        "message": "Payment Failed",
    })


@api_view(["POST"])
@parser_classes([
    FormParser,
    MultiPartParser,
    JSONParser,
    PlainTextParser,
])
def payment_cancel(request):

    print("========== PAYMENT CANCEL ==========")
    print("CONTENT TYPE:", request.content_type)
    print("DATA:", request.data)

    tran_id = request.data.get("tran_id")

    if tran_id:
        try:
            order = Order.objects.get(
                order_number=tran_id
            )

            payment = order.payment
            payment.status = "Cancelled"
            payment.save()

            order.status = "Cancelled"
            order.save()

        except Order.DoesNotExist:
            pass

    return Response({
        "success": False,
        "message": "Payment Cancelled",
    })


@api_view(["POST"])
@parser_classes([
    FormParser,
    MultiPartParser,
    JSONParser,
    PlainTextParser,
])
def payment_ipn(request):

    print("========== SSL IPN ==========")
    print("CONTENT TYPE:", request.content_type)
    print("DATA:", request.data)

    return payment_success(request)