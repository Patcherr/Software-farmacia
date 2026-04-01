from rest_framework import serializers
from .models import Categoria, Producto, Sucursal, Reserva, ReservaItem


class CategoriaSerializer(serializers.ModelSerializer):
    tipo_display = serializers.CharField(source='get_tipo_display', read_only=True)
    productos_count = serializers.SerializerMethodField()

    class Meta:
        model = Categoria
        fields = ['id', 'nombre', 'tipo', 'tipo_display', 'descripcion', 'activa', 'productos_count']

    def get_productos_count(self, obj):
        return obj.productos.filter(activo=True).count()


class ProductoListSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
    en_oferta = serializers.BooleanField(read_only=True)
    precio_final = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = Producto
        fields = [
            'id', 'nombre', 'categoria', 'categoria_nombre', 
            'precio', 'precio_oferta', 'precio_final', 'en_oferta',
            'stock', 'imagen', 'sku', 'activo'
        ]


class ProductoDetailSerializer(serializers.ModelSerializer):
    categoria = CategoriaSerializer(read_only=True)
    categoria_id = serializers.PrimaryKeyRelatedField(
        queryset=Categoria.objects.all(),
        source='categoria',
        write_only=True
    )
    en_oferta = serializers.BooleanField(read_only=True)
    precio_final = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = Producto
        fields = [
            'id', 'nombre', 'descripcion', 'categoria', 'categoria_id',
            'precio', 'precio_oferta', 'precio_final', 'en_oferta',
            'stock', 'stock_minimo', 'imagen', 'sku', 'atributos',
            'activo', 'fecha_creacion', 'fecha_actualizacion'
        ]
        read_only_fields = ['fecha_creacion', 'fecha_actualizacion']

    def create(self, validated_data):
        atributos_raw = validated_data.pop('atributos', {})
        if isinstance(atributos_raw, str):
            import json
            atributos_raw = json.loads(atributos_raw)
        validated_data['atributos'] = atributos_raw
        return super().create(validated_data)

    def update(self, instance, validated_data):
        atributos_raw = validated_data.pop('atributos', None)
        if atributos_raw is not None:
            if isinstance(atributos_raw, str):
                import json
                atributos_raw = json.loads(atributos_raw)
            instance.atributos = atributos_raw
        return super().update(instance, validated_data)


class SucursalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sucursal
        fields = ['id', 'nombre', 'direccion', 'telefono', 'email', 'horarios', 'activa']


class ReservaItemCreateSerializer(serializers.Serializer):
    producto_id = serializers.IntegerField()
    cantidad = serializers.IntegerField(min_value=1)


class ReservaCreateSerializer(serializers.Serializer):
    sucursal_id = serializers.IntegerField()
    nombre_cliente = serializers.CharField(max_length=255)
    telefono = serializers.CharField(max_length=20)
    email = serializers.EmailField(required=False, allow_blank=True)
    observaciones = serializers.CharField(required=False, allow_blank=True)
    items = ReservaItemCreateSerializer(many=True)

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        sucursal = Sucursal.objects.get(id=validated_data['sucursal_id'])
        
        reserva = Reserva.objects.create(sucursal=sucursal, **validated_data)
        
        total = 0
        for item_data in items_data:
            producto = Producto.objects.get(id=item_data['producto_id'])
            cantidad = item_data['cantidad']
            precio = producto.precio_final
            subtotal = precio * cantidad
            
            ReservaItem.objects.create(
                reserva=reserva,
                producto=producto,
                cantidad=cantidad,
                precio_unitario=precio,
                subtotal=subtotal
            )
            total += subtotal
        
        reserva.total = total
        reserva.save()
        
        return reserva


class ReservaSerializer(serializers.ModelSerializer):
    sucursal_nombre = serializers.CharField(source='sucursal.nombre', read_only=True)
    items = serializers.SerializerMethodField()

    class Meta:
        model = Reserva
        fields = ['id', 'sucursal', 'sucursal_nombre', 'nombre_cliente', 'telefono', 
                   'email', 'observaciones', 'estado', 'total', 'items', 'fecha_creacion']

    def get_items(self, obj):
        return ReservaItemSerializer(obj.items.all(), many=True).data


class ReservaItemSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    
    class Meta:
        model = ReservaItem
        fields = ['id', 'producto', 'producto_nombre', 'cantidad', 'precio_unitario', 'subtotal']
