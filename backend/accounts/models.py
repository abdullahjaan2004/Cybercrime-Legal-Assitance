from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    """Creates users with an email instead of a username."""

    def create_user(self, email, password=None, **extra):
        if not email:
            raise ValueError("Email is required")
        user = self.model(email=email.strip().lower(), **extra)
        user.set_password(password)  # stores a hash, never the real password
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra):
        extra["role"] = User.Role.ADMIN
        extra["is_staff"] = True
        extra["is_superuser"] = True
        return self.create_user(email, password, **extra)

    def get_by_natural_key(self, email):
        return self.get(email=email.strip().lower())


class User(AbstractUser):
    class Role(models.TextChoices):
        VICTIM = "victim", "Victim"
        LAWYER = "lawyer", "Lawyer"
        ADMIN = "admin", "Admin"

    username = None
    first_name = None
    last_name = None
    name = models.CharField(max_length=150)
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=10, choices=Role.choices, default=Role.VICTIM)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    objects = UserManager()

    def save(self, *args, **kwargs):
        self.email = self.email.strip().lower()  # so login ignores capitals
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.role})"

    def get_full_name(self):
        return self.name

    def get_short_name(self):
        return self.name
