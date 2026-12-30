"""Run with: pytest"""
import pytest
from django.core.cache import cache
from rest_framework.test import APIClient, APIRequestFactory, force_authenticate
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import User
from .permissions import IsAdmin, IsLawyer, IsVictim

pytestmark = pytest.mark.django_db
PASSWORD = "Blue-River-482"


@pytest.fixture(autouse=True)
def reset_rate_limits():
    cache.clear()


@pytest.fixture
def api():
    return APIClient()


def register(api, **changes):
    data = {"name": "Sara", "email": "sara@example.com", "role": "victim", "password": PASSWORD}
    return api.post("/api/auth/register/", {**data, **changes}, format="json")


def login(api, email="sara@example.com", password=PASSWORD):
    return api.post("/api/auth/login/", {"email": email, "password": password}, format="json")


@pytest.mark.parametrize("role", ["victim", "lawyer"])
def test_register_then_login_returns_role(api, role):
    response = register(api, role=role)
    assert response.status_code == 201
    assert "password" not in response.data
    assert login(api).data["user"]["role"] == role


def test_nobody_can_register_as_admin(api):
    assert register(api, role="admin").status_code == 400
    assert not User.objects.exists()


def test_extra_fields_cannot_give_staff_access(api):
    register(api, is_staff=True, is_superuser=True)
    user = User.objects.get()
    assert not user.is_staff and not user.is_superuser


def test_password_is_stored_as_a_hash(api):
    register(api)
    user = User.objects.get()
    assert PASSWORD not in user.password
    assert user.check_password(PASSWORD)


def test_weak_password_is_refused(api):
    response = register(api, password="12345678")
    assert response.status_code == 400
    assert "password" in response.data


def test_same_email_is_refused_even_with_capitals(api):
    register(api)
    assert register(api, email="SARA@example.com").status_code == 400


def test_login_ignores_capitals_in_email(api):
    register(api)
    assert login(api, email="Sara@Example.com").status_code == 200


def test_wrong_password_is_refused(api):
    register(api)
    assert login(api, password="wrong").status_code == 401


def test_login_is_limited_after_ten_tries(api):
    codes = [login(api, password="wrong").status_code for _ in range(11)]
    assert codes[-1] == 429


def test_me_needs_a_token(api):
    assert api.get("/api/auth/me/").status_code == 401
    register(api)
    api.credentials(HTTP_AUTHORIZATION=f"Bearer {login(api).data['access']}")
    assert api.get("/api/auth/me/").data["email"] == "sara@example.com"


def test_refresh_stops_working_after_logout(api):
    register(api)
    token = {"refresh": login(api).data["refresh"]}
    assert api.post("/api/auth/refresh/", token, format="json").status_code == 200
    assert api.post("/api/auth/logout/", token, format="json").status_code == 200
    assert api.post("/api/auth/refresh/", token, format="json").status_code == 401


@pytest.mark.parametrize("permission, allowed", [
    (IsVictim, "victim"), (IsLawyer, "lawyer"), (IsAdmin, "admin"),
])
def test_role_permissions(permission, allowed):
    class RoleView(APIView):
        permission_classes = [permission]

        def get(self, request):
            return Response()

    for role in User.Role.values:
        request = APIRequestFactory().get("/")
        force_authenticate(request, user=User(role=role))
        expected = 200 if role == allowed else 403
        assert RoleView.as_view()(request).status_code == expected
