from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework import generics
from .serializers import RegisterSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from apps.core.throttles import LoginRateThrottle


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            "id": request.user.id,
            "username": request.user.username,
            "email": request.user.email,
        })

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    
class LoginView(TokenObtainPairView):
    throttle_classes = [LoginRateThrottle]