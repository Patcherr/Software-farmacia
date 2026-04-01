from django_tenants.utils import get_tenant
from shared.models import Client, Domain


def tenant_context(request):
    tenant = None
    
    if hasattr(request, 'tenant') and request.tenant:
        tenant = request.tenant
    else:
        host = request.get_host().split(':')[0]
        if host == 'localhost' or host == '127.0.0.1':
            tenant = Client.objects.filter(is_active=True).first()
            if not tenant:
                domain = Domain.objects.filter(is_primary=True).first()
                if domain:
                    tenant = domain.tenant
        else:
            try:
                domain = Domain.objects.get(domain=host)
                tenant = domain.tenant
            except Domain.DoesNotExist:
                pass
    
    if tenant:
        return {
            'tenant_id': tenant.id,
            'tenant_nombre': tenant.nombre,
            'tenant_schema': tenant.schema_name,
            'tenant_logo': request.build_absolute_uri(tenant.logo.url) if tenant.logo else None,
            'primary_color': tenant.primary_color,
            'secondary_color': tenant.secondary_color,
        }
    
    return {
        'tenant_id': None,
        'tenant_nombre': 'Farmacia',
        'tenant_schema': None,
        'tenant_logo': None,
        'primary_color': '#00A67E',
        'secondary_color': '#005941',
    }
