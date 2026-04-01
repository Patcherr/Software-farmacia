from django.contrib import admin
from .models import Categoria, Producto, Sucursal, StockSucursal, Reserva, ReservaItem


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'tipo', 'activa')
    list_filter = ('tipo', 'activa')
    search_fields = ('nombre',)


@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'categoria', 'precio', 'precio_oferta', 'stock', 'activo')
    list_filter = ('categoria', 'activo')
    search_fields = ('nombre', 'sku')
    list_editable = ('precio', 'precio_oferta', 'stock', 'activo')


@admin.register(Sucursal)
class SucursalAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'direccion', 'telefono', 'activa')
    list_filter = ('activa',)
    search_fields = ('nombre', 'direccion')


@admin.register(StockSucursal)
class StockSucursalAdmin(admin.ModelAdmin):
    list_display = ('producto', 'sucursal', 'cantidad', 'stock_minimo')
    list_filter = ('sucursal',)


@admin.register(Reserva)
class ReservaAdmin(admin.ModelAdmin):
    list_display = ('id', 'nombre_cliente', 'sucursal', 'estado', 'total', 'fecha_creacion')
    list_filter = ('estado', 'sucursal', 'fecha_creacion')
    search_fields = ('nombre_cliente', 'telefono', 'email')
    readonly_fields = ('total', 'fecha_creacion', 'fecha_actualizacion')


@admin.register(ReservaItem)
class ReservaItemAdmin(admin.ModelAdmin):
    list_display = ('reserva', 'producto', 'cantidad', 'precio_unitario', 'subtotal')
