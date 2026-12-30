"""Role checks to reuse in every app.

Example:
    class ReportListView(ListCreateAPIView):
        permission_classes = [IsVictim]
"""
from rest_framework.permissions import IsAuthenticated

from .models import User


class HasRole(IsAuthenticated):
    role = None

    def has_permission(self, request, view):
        return super().has_permission(request, view) and request.user.role == self.role


class IsVictim(HasRole):
    role = User.Role.VICTIM


class IsLawyer(HasRole):
    role = User.Role.LAWYER


class IsAdmin(HasRole):
    role = User.Role.ADMIN
