from pathlib import Path
from decouple import config
import environ
import os




LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,

    "formatters": {
        "standard": {
            "format": "[{asctime}] {levelname} {name}: {message}",
            "style": "{",
        },
    },

    "handlers": {
        "info_file": {
            "level": "INFO",
            "class": "logging.FileHandler",
            "filename": "logs/info.log",
            "formatter": "standard",
        },

        "warning_file": {
            "level": "WARNING",
            "class": "logging.FileHandler",
            "filename": "logs/warning.log",
            "formatter": "standard",
        },

        "error_file": {
            "level": "ERROR",
            "class": "logging.FileHandler",
            "filename": "logs/error.log",
            "formatter": "standard",
        },
    },

    "loggers": {
        "django": {
            "handlers": [
                "info_file",
                "warning_file",
                "error_file",
            ],
            "level": "INFO",
            "propagate": True,
        },
    },
}
# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

env = environ.Env()

environ.Env.read_env(
    os.path.join(BASE_DIR, ".env")
)

SECRET_KEY = env("SECRET_KEY")
DEBUG = config("DEBUG", cast=bool, default=False)

ALLOWED_HOSTS = []

# Application definition
INSTALLED_APPS = [
    "jazzmin",

    "django_filters",
    "drf_spectacular",
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

     # Third Party
    'rest_framework',
    'corsheaders',
    "rest_framework_simplejwt.token_blacklist",

    # Local
    "apps.accounts",
    "apps.brands",
    "apps.categories",
    "apps.products",
    "apps.cart",
    "apps.wishlist",
    "apps.orders",
    "apps.coupons",
    "apps.payments",
    "apps.invoices",
    "apps.reviews",
    "apps.shipping",
    


]


JAZZMIN_SETTINGS = {
    "site_title": "Watch Store Admin",
    "site_header": "Watch Store",
    "site_brand": "Watch Store",

    "welcome_sign": "Welcome to Watch Store Dashboard",

    "site_logo": "images/logo.png",

    "copyright": "© 2026 Mahamud Gazi",

    "show_sidebar": True,
    "navigation_expanded": True,

    "search_model": [
        "products.Product",
        "orders.Order",
        "accounts.User",
        "reviews.Review",
    ],

    "order_with_respect_to": [
        "products",
        "orders",
        "shipping",
        "payments",
        "cart",
        "wishlist",
        "reviews",
        "brands",
        "categories",
        "coupons",
        "accounts",
    ],

    "icons": {
        "auth.user": "fas fa-user",
        "auth.Group": "fas fa-users",

        "accounts.User": "fas fa-user-circle",

        "products.Product": "fas fa-box-open",
        "brands.Brand": "fas fa-tags",
        "categories.Category": "fas fa-list",

        "orders.Order": "fas fa-shopping-cart",

        "cart.Cart": "fas fa-shopping-basket",

        "wishlist.Wishlist": "fas fa-heart",

        "payments.Payment": "fas fa-credit-card",

        "shipping.ShippingAddress": "fas fa-map-marker-alt",
        "shipping.ShippingCharge": "fas fa-truck",

        "reviews.Review": "fas fa-star",

        "coupons.Coupon": "fas fa-ticket-alt",

        "invoices.Invoice": "fas fa-file-invoice",
    },
}

JAZZMIN_UI_TWEAKS = {
    "theme": "darkly",
    "dark_mode_theme": "darkly",

    "navbar": "navbar-dark navbar-primary",

    "brand_colour": "navbar-primary",

    "accent": "accent-primary",

    "sidebar": "sidebar-dark-primary",

    "sidebar_nav_small_text": False,

    "sidebar_nav_compact_style": False,

    "sidebar_nav_child_indent": True,

    "sidebar_disable_expand": False,

    "button_classes": {
        "primary": "btn-primary",
        "secondary": "btn-outline-secondary",
        "info": "btn-info",
        "warning": "btn-warning",
        "danger": "btn-danger",
        "success": "btn-success",
    },
}


MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / "templates",],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'


# Database
# https://docs.djangoproject.com/en/6.0/ref/settings/#databases

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.mysql",
        "NAME": config("DB_NAME"),
        "USER": config("DB_USER"),
        "PASSWORD": config("DB_PASSWORD"),
        "HOST": config("DB_HOST"),
        "PORT": config("DB_PORT"),
    }
}


EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"

EMAIL_HOST = "smtp.gmail.com"
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = env("EMAIL_HOST_USER")
EMAIL_HOST_PASSWORD = env("EMAIL_HOST_PASSWORD")
DEFAULT_FROM_EMAIL = f"WatchStore <{EMAIL_HOST_USER}>"


# Password validation
# https://docs.djangoproject.com/en/6.0/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


# Internationalization
# https://docs.djangoproject.com/en/6.0/topics/i18n/

LANGUAGE_CODE = 'en-us'

TIME_ZONE = 'UTC'

USE_I18N = True

USE_TZ = True



# SSLCommerz Settings
SSL_SANDBOX = True

SSL_STORE_ID = config("STORE_ID", default="testbox")
SSL_STORE_PASSWORD = config("STORE_PASSWORD", default="qwerty")


# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/6.0/howto/static-files/

STATIC_URL = 'static/'

CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
]

AUTH_USER_MODEL = "accounts.User"

from datetime import timedelta

REST_FRAMEWORK = {
    "DEFAULT_SCHEMA_CLASS":
    "drf_spectacular.openapi.AutoSchema",
    
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),
    
    "EXCEPTION_HANDLER": "apps.core.exceptions.custom_exception_handler",
    "DEFAULT_PAGINATION_CLASS": "apps.core.pagination.StandardResultsSetPagination",
    "PAGE_SIZE": 10,
    
    
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ],
    
    
    
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ],

    "DEFAULT_THROTTLE_RATES": {
        "anon": "100/hour",
        "user": "1000/hour",
        "login": "5/min",
    },
}

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(days=30),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
}

SPECTACULAR_SETTINGS = {
    "TITLE": "WatchStore API",
    "DESCRIPTION": "Luxury WatchStore Backend API",
    "VERSION": "1.0.0",
}


MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"