# 🏗️ Arquitectura del Sistema

**Guardar en:** `.quinoto-spec/discovery/02-architecture.md`

---

## 📐 Visión General de la Arquitectura

El proyecto sigue una **arquitectura monolítica con separación frontend/backend** y soporte multi-tenant a nivel de base de datos.

### Capas Identificadas

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Pages     │  │ Components  │  │  Context/State     │  │
│  │  (App Dir)  │  │  (React)    │  │  (Zustand)         │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTP/REST
┌────────────────────────────┴────────────────────────────────┐
│                    BACKEND (Django REST)                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Views     │  │ Serializers │  │    Middleware      │  │
│  │(ViewSets)  │  │  (DRF)      │  │ (CORS, JWT, Tenant)│  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│  ┌─────────────┐  ┌─────────────┐                           │
│  │   Models    │  │   Utils     │                           │
│  │  (Django)   │  │  (JWT)      │                           │
│  └─────────────┘  └─────────────┘                           │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────┴────────────────────────────────┐
│                  DATOS (PostgreSQL + django-tenants)        │
│  ┌─────────────────────┐  ┌─────────────────────────────┐  │
│  │ Public Schema       │  │ Tenant Schemas              │  │
│  │ (Client, Domain)    │  │ (core: productos, reservas) │  │
│  └─────────────────────┘  └─────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 Diagrama de Secuencia: Flujo de Datos Principal

### Flujo: Solicitar productos por categoría

```mermaid
sequenceDiagram
    participant User as Usuario
    participant Frontend as Next.js (3000)
    participant API as Django REST (8000)
    participant DB as PostgreSQL

    User->>Frontend: /productos?categoria=1
    Frontend->>API: GET /api/v1/productos/?categoria=1
    API->>DB: SELECT * FROM productos WHERE categoria_id=1
    DB-->>API: [productos]
    API-->>Frontend: {results: [...], count: n}
    Frontend-->>User: Render lista productos
```

### Flujo: Crear reserva de productos

```mermaid
sequenceDiagram
    participant User as Usuario
    participant Frontend as Next.js
    participant API as Django REST
    participant DB as PostgreSQL

    User->>Frontend: Selecciona productos → "Reservar"
    Frontend->>API: POST /api/v1/reservas/ {items: [...], sucursal_id, cliente}
    API->>API: ReservaCreateSerializer.validate()
    API->>DB: BEGIN TRANSACTION
    API->>DB: INSERT INTO reserva (...)
    API->>DB: INSERT INTO reservaitem (por cada producto)
    DB-->>API: reserva creada con ID
    API-->>Frontend: {id: 1, estado: "pendiente", ...}
    Frontend-->>User: "Reserva confirmada #1"
```

### Flujo: Multi-tenant (selección de tenant)

```mermaid
sequenceDiagram
    participant User as Usuario
    participant Frontend as Next.js
    participant API as Django REST
    participant DB as PostgreSQL

    User->>Frontend: Accede a app
    Frontend->>API: GET /api/tenant/
    API->>DB: SELECT * FROM public.client WHERE schema_name=request.host
    DB-->>API: {tenant_id, tenant_nombre, ...}
    API-->>Frontend: {tenant_id, tenant_nombre, primary_color, ...}
    Frontend->>Frontend: Aplica theming (colors)
    Frontend->>API: GET /api/v1/productos/ (usando header X-Tenant-ID implícito)
    API->>DB: SET search_path TO tenant_schema
    DB-->>API: datos del tenant
    API-->>Frontend: productos específicos del tenant
```

---

## 🎨 Patrones de Diseño Observados

| Patrón | Ubicación | Descripción |
|--------|-----------|-------------|
| **Model-View-Serializer** | `core/views.py` + `core/serializers.py` | DRF ViewSets con Serializers para transformación de datos |
| **Soft Delete** | Modelos (`activo`, `activa`) | Desactivación lógica en lugar de borrado físico |
| **Properties** | Modelos (`precio_final`, `en_oferta`) | Lógica de negocio encapsulada en el modelo |
| **Context API** | Frontend (`TenantContext`, `CarritoContext`) | Estado global React |
| **Service Client** | `frontend/src/lib/api.ts` | Abstracción de llamadas HTTP |

---

## 🔗 Componentes Reutilizables

### Backend
- **Serializers DRF**: `CategoriaSerializer`, `ProductoListSerializer`, `ReservaSerializer`
- **Filters**: Search, Ordering, DjangoFilterBackend
- **Utils**: `jwt.py` para generación de tokens

### Frontend
- **API Client** (`lib/api.ts`): Funciones reutilizables `fetchApi`, `getProductos`, `getCategorias`, etc.
- **Components**: `ProductoCard`, `Header`, `Footer`
- **Contexts**: `TenantContext`, `CarritoContext`
- **Types**: Interfaces compartidas en `types/index.ts`

---

## 📦 Integraciones Internas

| Integración | Propósito |
|-------------|-----------|
| django-tenants | Multi-tenant a nivel de schema PostgreSQL |
| djangorestframework-simplejwt | Autenticación JWT |
| django-cors-headers | Control de CORS |
| Zustand | Estado global del carrito |

---

## 🏢 Estructura de Módulos

```
backend/
├── config/              # Configuración Django
│   ├── settings.py      # Settings principales
│   ├── urls.py          # URL routing
│   └── wsgi.py          # WSGI app
├── core/                # App principal (tenant)
│   ├── models.py        # Domain models
│   ├── views.py         # API endpoints
│   ├── serializers.py   # DTOs
│   ├── urls.py          # (pendiente verificar)
│   └── admin.py         # Admin Django
└── shared/              # App shared (multi-tenant)
    └── models.py        # Client, Domain
```

```
frontend/src/
├── app/                 # Next.js App Router
│   ├── page.tsx         # Home
│   ├── productos/       # Catálogo productos
│   └── carrito/         # Carrito compras
├── components/          # Componentes UI
├── context/            # React Contexts
├── lib/                 # Utilidades (API)
└── types/               # TypeScript types
```

---

*Documentado automáticamente por QuinotoSpec*