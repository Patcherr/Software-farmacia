# 🌐 Endpoints y OpenAPI

**Guardar en:** `.quinoto-spec/discovery/03-endpoints-and-openapi.md`

---

## 📋 Endpoints REST Detectados

### Base URL: `http://localhost:8000`

| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|----------------|
| GET | `/api/tenant/` | Información del tenant actual | Público |
| POST | `/api/token/` | Obtener JWT access token | Público |
| POST | `/api/token/refresh/` | Refrescar token JWT | Público |
| GET | `/api/v1/categorias/` | Listar categorías | Público |
| POST | `/api/v1/categorias/` | Crear categoría | JWT |
| GET | `/api/v1/categorias/{id}/` | Ver categoría | Público |
| PUT | `/api/v1/categorias/{id}/` | Actualizar categoría | JWT |
| DELETE | `/api/v1/categorias/{id}/` | Desactivar categoría (soft) | JWT |
| GET | `/api/v1/productos/` | Listar productos (paginado) | Público |
| POST | `/api/v1/productos/` | Crear producto | JWT |
| GET | `/api/v1/productos/{id}/` | Ver producto detalle | Público |
| PUT | `/api/v1/productos/{id}/` | Actualizar producto | JWT |
| DELETE | `/api/v1/productos/{id}/` | Desactivar producto (soft) | JWT |
| GET | `/api/v1/productos/catalogo/` | Catálogo agrupado por categoría | Público |
| GET | `/api/v1/sucursales/` | Listar sucursales | Público |
| POST | `/api/v1/sucursales/` | Crear sucursal | JWT |
| GET | `/api/v1/sucursales/{id}/` | Ver sucursal | Público |
| PUT | `/api/v1/sucursales/{id}/` | Actualizar sucursal | JWT |
| DELETE | `/api/v1/sucursales/{id}/` | Desactivar sucursal (soft) | JWT |
| GET | `/api/v1/reservas/` | Listar reservas | JWT |
| POST | `/api/v1/reservas/` | Crear reserva | Público |
| GET | `/api/v1/reservas/{id}/` | Ver reserva | JWT |
| PUT | `/api/v1/reservas/{id}/` | Actualizar reserva | JWT |
| DELETE | `/api/v1/reservas/{id}/` | Eliminar reserva | JWT |

---

## 🔍 Parámetros de Query Comunes

Todos los endpoints soportan:

| Parámetro | Descripción | Ejemplo |
|-----------|-------------|---------|
| `search` | Búsqueda texto libre | `?search=aspirina` |
| `ordering` | Ordenamiento | `?ordering=-precio` |
| `page` | Página (paginación) | `?page=2` |

Endpoints de productos adicionalmente soportan:
- `categoria`: Filtrar por categoría ID
- `en_oferta`: Filtrar solo ofertas (`?en_oferta=true`)
- `stock`: Filtrar por stock > 0

---

## 📄 OpenAPI/Swagger (Esquema Mínimo)

```yaml
openapi: 3.0.3
info:
  title: Software Farmacia API
  version: 1.0.0
  description: API REST para gestión de farmacia SaaS

servers:
  - url: http://localhost:8000
    description: Servidor desarrollo

paths:
  /api/tenant/:
    get:
      summary: Obtener información del tenant
      operationId: getTenant
      responses:
        '200':
          description: Información del tenant actual
          content:
            application/json:
              example:
                tenant_id: 1
                tenant_nombre: "Farmacia Central"
                tenant_schema: "farmacia_central"
                primary_color: "#00A67E"
                secondary_color: "#005941"

  /api/v1/productos/:
    get:
      summary: Listar productos
      operationId: listProductos
      parameters:
        - name: categoria
          in: query
          schema:
            type: integer
        - name: search
          in: query
          schema:
            type: string
        - name: en_oferta
          in: query
          schema:
            type: boolean
      responses:
        '200':
          description: Lista paginada de productos
          content:
            application/json:
              example:
                count: 150
                next: "http://localhost:8000/api/v1/productos/?page=2"
                previous: null
                results:
                  - id: 1
                    nombre: "Aspirina 500mg"
                    precio: "150.00"
                    precio_oferta: null
                    precio_final: "150.00"
                    en_oferta: false
                    stock: 100
                    categoria: 1
                    activo: true

  /api/v1/reservas/:
    post:
      summary: Crear reserva
      operationId: createReserva
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - sucursal_id
                - nombre_cliente
                - telefono
                - items
              properties:
                sucursal_id:
                  type: integer
                nombre_cliente:
                  type: string
                telefono:
                  type: string
                email:
                  type: string
                observaciones:
                  type: string
                items:
                  type: array
                  items:
                    type: object
                    properties:
                      producto_id:
                        type: integer
                      cantidad:
                        type: integer
            example:
              sucursal_id: 1
              nombre_cliente: "Juan Pérez"
              telefono: "3511234567"
              email: "juan@email.com"
              items:
                - producto_id: 1
                  cantidad: 2
                - producto_id: 5
                  cantidad: 1
      responses:
        '201':
          description: Reserva creada
          content:
            application/json:
              example:
                id: 42
                sucursal: 1
                nombre_cliente: "Juan Pérez"
                telefono: "3511234567"
                estado: "pendiente"
                total: "450.00"
                items:
                  - id: 1
                    producto: 1
                    cantidad: 2
                    precio_unitario: "150.00"
                    subtotal: "300.00"
```

---

## 🔐 Autenticación y Autorización

### JWT Configuration (settings.py)

```python
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(hours=1),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
}
```

### Permisos DRF

```python
REST_FRAMEWORK = {
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.AllowAny',  # ⚠️ ABIERTO
    ),
}
```

### ⚠️ Hallazgos de Seguridad

1. **Todos los endpoints permiten acceso público** (AllowAny) excepto los que implícitamente requieren JWT
2. No hay validación de permisos por rol
3. No hay rate limiting
4. CORS permite todos los orígenes en DEBUG

---

## 🧪 Recomendaciones para Pruebas de Integración

### Herramientas sugeridas

- **Postman/Insomnia**: Colección de endpoints
- **pytest + pytest-django**: Tests de API backend
- **Supertest**: Tests de integración Express (si aplica)

### Comandos de prueba

```bash
# Obtener token JWT
curl -X POST http://localhost:8000/api/token/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'

# Listar productos
curl http://localhost:8000/api/v1/productos/

# Crear reserva (sin auth)
curl -X POST http://localhost:8000/api/v1/reservas/ \
  -H "Content-Type: application/json" \
  -d '{"sucursal_id": 1, "nombre_cliente": "Test", "telefono": "3510000000", "items": [{"producto_id": 1, "cantidad": 2}]}'
```

### Áreas críticas para tests de integración

1. **Transacciones de reserva**: Verificar que se crean items correctamente
2. **Filtros de productos**: Probar `?categoria=`, `?en_oferta=true`
3. **Multi-tenant**: Aislar datos entre tenants
4. **Paginación**: Verificar `page`, `page_size`

---

*Documentado automáticamente por QuinotoSpec*