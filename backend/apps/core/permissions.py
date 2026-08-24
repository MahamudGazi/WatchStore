from rest_framework.permissions import BasePermission


class IsOwner(BasePermission):
    """
    Object owner only.
    """

    def has_object_permission(self, request, view, obj):
        return obj.user == request.user


class IsAdminOrReadOnly(BasePermission):
    """
    Anyone can read.
    Only Admin can modify.
    """

    def has_permission(self, request, view):
        if request.method in (
            "GET",
            "HEAD",
            "OPTIONS",
        ):
            return True

        return (
            request.user.is_authenticated
            and request.user.is_staff
        )


class IsCustomer(BasePermission):
    """
    Logged in customer only.
    """

    def has_permission(self, request, view):
        
        return (
            request.user.is_authenticated
            and not request.user.is_staff
        )