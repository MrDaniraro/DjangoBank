from django.db import models
from django.contrib.auth.models import AbstractUser


class Person(AbstractUser):
    phone = models.CharField(max_length=12)
    secret_word = models.CharField(max_length=20)