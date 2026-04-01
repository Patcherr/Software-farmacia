from django.db import models
from django_tenants.models import TenantMixin, DomainMixin


class Client(TenantMixin):
    nombre = models.CharField(max_length=255)
    paid_until = models.DateField(null=True, blank=True)
    on_trial = models.BooleanField(default=True)
    logo = models.ImageField(upload_to='logos/', blank=True, null=True)
    primary_color = models.CharField(max_length=7, default='#00A67E')
    secondary_color = models.CharField(max_length=7, default='#005941')
    telefono = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    direccion = models.TextField(blank=True)

    def __str__(self):
        return self.nombre


class Domain(DomainMixin):
    pass
