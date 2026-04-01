from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import F
from django_filters.rest_framework import DjangoFilterBackend
from .models import Categoria, Producto, Sucursal, Reserva
from .serializers import (
    CategoriaSerializer,
    ProductoListSerializer,
    ProductoDetailSerializer,
    SucursalSerializer,
    ReservaCreateSerializer,
    ReservaSerializer
)


class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nombre', 'descripcion']
    ordering_fields = ['nombre', 'tipo']
    ordering = ['nombre']

    def get_queryset(self):
        queryset = super().get_queryset()
        tipo = self.request.query_params.get('tipo')
        if tipo:
            queryset = queryset.filter(tipo=tipo)
        return queryset.filter(activa=True)

    def perform_destroy(self, instance):
        instance.activa = False
        instance.save()


class ProductoViewSet(viewsets.ModelViewSet):
    queryset = Producto.objects.select_related('categoria').all()
    filter_backends = [filters.SearchFilter, filters.OrderingFilter, DjangoFilterBackend]
    search_fields = ['nombre', 'sku', 'descripcion']
    ordering_fields = ['nombre', 'precio', 'fecha_creacion']
    ordering = ['-fecha_creacion']
    filterset_fields = ['categoria', 'activo', 'stock']

    def get_serializer_class(self):
        if self.action == 'list':
            return ProductoListSerializer
        return ProductoDetailSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        categoria_id = self.request.query_params.get('categoria')
        if categoria_id:
            queryset = queryset.filter(categoria_id=categoria_id)
        en_oferta = self.request.query_params.get('en_oferta')
        if en_oferta and en_oferta.lower() == 'true':
            queryset = queryset.filter(precio_oferta__isnull=False, precio_oferta__lt=F('precio'))
        return queryset.filter(activo=True)

    @action(detail=False, methods=['get'])
    def catalogo(self, request):
        categorias = Categoria.objects.filter(activa=True)
        data = []
        for cat in categorias:
            productos = self.get_queryset().filter(categoria=cat)
            data.append({
                'categoria': CategoriaSerializer(cat).data,
                'productos': ProductoListSerializer(productos, many=True).data
            })
        return Response(data)

    def perform_destroy(self, instance):
        instance.activo = False
        instance.save()


class SucursalViewSet(viewsets.ModelViewSet):
    queryset = Sucursal.objects.all()
    serializer_class = SucursalSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nombre', 'direccion']
    ordering = ['nombre']

    def get_queryset(self):
        return super().get_queryset().filter(activa=True)


class ReservaViewSet(viewsets.ModelViewSet):
    queryset = Reserva.objects.all()
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nombre_cliente', 'telefono', 'email']
    ordering = ['-fecha_creacion']

    def get_serializer_class(self):
        if self.action == 'create':
            return ReservaCreateSerializer
        return ReservaSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        reserva = serializer.save()
        return Response(
            ReservaSerializer(reserva).data,
            status=status.HTTP_201_CREATED
        )
