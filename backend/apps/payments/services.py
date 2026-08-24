import requests
from django.conf import settings


# =========================================================
# SSLCommerz Gateway URL
# =========================================================

if settings.SSL_SANDBOX:
    BASE_URL = "https://sandbox.sslcommerz.com/gwprocess/v4/api.php"
else:
    BASE_URL = "https://securepay.sslcommerz.com/gwprocess/v4/api.php"


# =========================================================
# Create SSLCommerz Payment Session
# =========================================================

def create_ssl_session(order):

    payload = {
        # Store information
        "store_id": settings.SSL_STORE_ID,
        "store_passwd": settings.SSL_STORE_PASSWORD,

        # Transaction information
        "total_amount": str(order.grand_total),
        "currency": "BDT",
        "tran_id": order.order_number,

        # Callback URLs
        "success_url": (
            "http://127.0.0.1:8000/"
            "api/payments/success/"
        ),

        "fail_url": (
            "http://127.0.0.1:8000/"
            "api/payments/fail/"
        ),

        "cancel_url": (
            "http://127.0.0.1:8000/"
            "api/payments/cancel/"
        ),

        "ipn_url": (
            "http://127.0.0.1:8000/"
            "api/payments/ipn/"
        ),

        # Product information
        "product_name": "Watch Order",
        "product_category": "Watch",
        "product_profile": "general",

        # Customer information
        "cus_name": order.user.username,
        "cus_email": (
            order.user.email
            or "customer@example.com"
        ),
        "cus_phone": "01700000000",

        "cus_add1": "Dhaka",
        "cus_add2": "",
        "cus_city": "Dhaka",
        "cus_state": "Dhaka",
        "cus_postcode": "1207",
        "cus_country": "Bangladesh",

        # Shipping information
        "ship_name": order.user.username,
        "ship_add1": "Dhaka",
        "ship_add2": "",
        "ship_city": "Dhaka",
        "ship_state": "Dhaka",
        "ship_postcode": "1207",
        "ship_country": "Bangladesh",

        "shipping_method": "NO",
    }

    print("\n========== SSL SESSION ==========")
    print("URL:", BASE_URL)
    print("TRAN ID:", order.order_number)
    print("AMOUNT:", order.grand_total)

    try:
        response = requests.post(
            BASE_URL,
            data=payload,
            timeout=30,
        )

        print("STATUS:", response.status_code)
        print("RESPONSE:", response.text)

        response.raise_for_status()

        data = response.json()

        print("SSL DATA:", data)

        return data

    except requests.RequestException as e:
        print("SSL REQUEST ERROR:", str(e))
        raise

    except ValueError:
        print("SSL RESPONSE IS NOT JSON")
        print(response.text)
        raise


# =========================================================
# Validate SSLCommerz Payment
# =========================================================

def validate_payment(val_id):

    if settings.SSL_SANDBOX:
        url = (
            "https://sandbox.sslcommerz.com/"
            "validator/api/validationserverAPI.php"
        )
    else:
        url = (
            "https://securepay.sslcommerz.com/"
            "validator/api/validationserverAPI.php"
        )

    params = {
        "val_id": val_id,
        "store_id": settings.SSL_STORE_ID,
        "store_passwd": settings.SSL_STORE_PASSWORD,
        "v": 1,
        "format": "json",
    }

    print("\n========== SSL VALIDATION ==========")
    print("VAL ID:", val_id)
    print("URL:", url)
    print("STORE ID:", settings.SSL_STORE_ID)
    print("PARAMS:", {
        "val_id": val_id,
        "store_id": settings.SSL_STORE_ID,
        "v": 1,
        "format": "json",
    })

    try:
        response = requests.get(
            url,
            params=params,
            timeout=30,
        )

        print("VALIDATION STATUS:", response.status_code)
        print("VALIDATION URL:", response.url)
        print("VALIDATION RESPONSE:", response.text)

        response.raise_for_status()

        data = response.json()

        print("VALIDATION DATA:", data)

        return data

    except requests.RequestException as e:
        print("SSL VALIDATION ERROR:", str(e))

        if hasattr(e, "response") and e.response is not None:
            print("ERROR STATUS:", e.response.status_code)
            print("ERROR BODY:", e.response.text)

        raise

    except ValueError:
        print("VALIDATION RESPONSE IS NOT JSON")
        print(response.text)
        raise











