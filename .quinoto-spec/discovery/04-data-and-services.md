# 💾 Datos y Servicios

**Guardar en:** `.quinoto-spec/discovery/04-data-and-services.md`

---

## 🗄️ Base de Datos

### Motor y Configuración

| Aspecto | Valor |
|---------|-------|
| **Motor** | PostgreSQL 16 (Alpine) |
| **Host** | localhost:5433 |
| **Usuario** | postgres |
| **Contraseña** | postgres |
| **Base** | farmacia_saas |
| **Admin UI** | pgAdmin4 (localhost:5050) |

### Esquema: Public Schema (Multi-tenant)

Tablas del esquema `public` (compartido entre tenants):

| Tabla | Propósito |
|-------|-----------|
| `clients` | Registro de tenants (farmacias) |
| `domains` | Dominios asociados a cada tenant |

**Modelo Client** (`shared/models.py`):
```python
class Client(TenantMixin):
    nombre = CharField(max_length=255)
    paid_until = DateField(null=True, blank=True)
    on_trial = BooleanField(default=True)
    logo = ImageField(upload_to='logos/')
    primary_color = CharField(max_length=7, default='#00A67E')
    secondary_color = CharField(max_length=7, default='#005941')
    telefono = CharField(max_length=20)
    email = EmailField()
    direccion = TextField()
```

### Esquema: Tenant (core)

Tablas del esquema de tenant (ej. `farmacia_central`):

| Tabla | Propósito |
|-------|-----------|
| `core_categoria` | Categorías de productos |
| `core_producto` | Catálogo de productos |
| `core_sucursal` | Sucursales de la farmacia |
| `core_stocksucursal` | Stock por producto/sucursal |
| `core_reserva` | Reservas de clientes |
| `core_reservaitem` | Items de cada reserva |

**Modelo Categoria**:
```python
class Categoria(models.Model):
    nombre = CharField(max_length=100)
    tipo = CharField(choices=TIPOS)  # perfumeria, farmacia, cuidado_personal, suplementos
    descripcion = TextField(blank=True)
    activa = BooleanField(default=True)
```

**Modelo Producto**:
```python
class Producto(models.Model):
    categoria = ForeignKey(Categoria)
    nombre = CharField(max_length=255)
    descripcion = TextField
    precio = DecimalField(max_digits=10, decimal_places=2)
    precio_oferta = DecimalField(null=True, blank=True)
    stock = PositiveIntegerField(default=0)
    stock_minimo = PositiveIntegerField(default=5)
    imagen = ImageField(upload_to='productos/')
    sku = CharField(max_length=50, blank=True)
    atributos = JSONField(default=dict)  # Atributos dinámicos
    activo = BooleanField(default=True)
```

**Modelo Reserva**:
```python
class Reserva(models.Model):
    sucursal = ForeignKey(Sucursal)
    nombre_cliente = CharField(max_length=255)
    telefono = CharField(max_length=20)
    email = EmailField(blank=True)
    observaciones = TextField(blank=True)
    estado = CharField(choices=ESTADOS)  # pendiente, confirmada, cancelada, completada
    total = DecimalField(max_digits=10, decimal_places=2)
```

---

## 🔗 Servicios Externos Integrados

| Servicio | Propósito | Estado |
|----------|-----------|--------|
| **django-tenants** | Multi-tenant PostgreSQL | ✅ Integrado |
| **PostgreSQL 16** | Base de datos principal | ✅ Contenedor Docker |
| **pgAdmin4** | Administración DB (web) | ✅ Contenedor Docker |
| **JWT (simplejwt)** | Autenticación tokens | ✅ Integrado |
| **CORS Headers** | Control CORS | ✅ Integrado |

### ⚠️ Sin integraciones externas detectadas

- Sin APIs de terceros (MercadoPago, servicios de envío, etc.)
- Sin servicios de email/SMS configurados
- Sin CDN para assets estáticos

---

## 🗂️ Estado Global (Frontend)

### Carrito (Zustand)

```typescript
// frontend/src/context/CarritoContext.ts
interface CarritoItem {
  producto: Producto
  cantidad: number
}

// Estado global del carrito
// Funciones: agregar, eliminar, actualizar cantidad, total
```

### Tenant (React Context)

```typescript
// frontend/src/context/TenantContext.tsx
interface Tenant {
  tenant_id: number | null
  tenant_nombre: string | null
  tenant_schema: string | null
  primary_color: string
  secondary_color: string
}
```

---

## 📜 Scripts de Migración y Seeds

### Comandos Django

```bash
# Crear migrations
python manage.py makemigrations

# Aplicar migrations
python manage.py migrate

# Aplicar migrations a un tenant específico
python manage.py migrate_schemas --shared
python manage.py migrate_schemas

# Crear tenant inicial
python manage.py create_tenant --name="Farmacia Central" --domain="localhost"
```

### Seeds/Datos Iniciales

⚠️ **No se detectaron scripts de seeds** en el proyecto. Los datos deben crearse:
- Manualmente vía admin Django (`/admin/`)
- Manualmente vía API endpoints

---

## 📊 Modelos de Datos (Resumen)

```
┌──────────────┐       ┌──────────────┐
│  Categoria   │       │   Producto   │
├──────────────┤       ├──────────────┤
│ id           │──1:N──│ categoria_id │
│ nombre       │       │ id           │
│ tipo         │       │ nombre       │
│ activa       │       │ precio       │
└──────────────┘       │ precio_oferta│
                        │ stock        │
                        │ sku          │
                        └──────────────┘

┌──────────────┐       ┌──────────────┐
│   Sucursal   │       │ StockSucursal│
├──────────────┤       ├──────────────┤
│ id           │──1:N──│ sucursal_id  │
│ nombre       │       │ producto_id  │
│ direccion    │       │ cantidad     │
│ activa       │       └──────────────┘
└──────────────┘

┌──────────────┐       ┌──────────────┐
│   Reserva    │       │  ReservaItem │
├──────────────┤       ├──────────────┤
│ id           │──1:N──│ reserva_id   │
│ sucursal_id  │       │ producto_id   │
│ nombre_cliente       │ cantidad     │
│ telefono     │       │ precio_unit  │
│ estado       │       │ subtotal     │
│ total        │       └──────────────┘
└──────────────┘
```

---

*Documentado automáticamente por QuinotoSpec*