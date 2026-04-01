# 📋 Resumen Ejecutivo del Proyecto

**Guardar en:** `.quinoto-spec/discovery/01-overview.md`

---

## 🏥 Descripción del Sistema

**Software Farmacia SaaS** es un sistema de gestión para farmacias desarrollado con arquitectura multi-tenant. Permite gestionar productos, categorías, sucursales, reservas de medicamentos y control de stock por sucursal.

### Contexto

- **Sector**: Retail / Farmacia
- **Modelo de Negocio**: SaaS (Multi-tenant)
- **Usuarios objetivo**: Farmacias locales con múltiples sucursales

---

## 📂 Estructura del Repositorio

```
Software-farmacia/
├── .github/                    # (vacío, sin workflows)
├── .quinoto-spec/             # Configuración QuinotoSpec
├── backend/                   # Django API REST
│   ├── config/                # Settings, URLs, WSGI/ASGI
│   ├── core/                  # Modelos, Views, Serializers
│   ├── shared/               # Modelos multi-tenant (Client, Domain)
│   ├── venv/                  # Entorno virtual Python
│   ├── manage.py
│   └── requirements.txt      # (pendiente verificar)
├── frontend/                  # Next.js 14 App
│   ├── src/
│   │   ├── app/               # Pages (Next.js App Router)
│   │   ├── components/        # Componentes React
│   │   ├── context/           # Contextos (Tenant, Carrito)
│   │   ├── lib/               # API client
│   │   └── types/             # TypeScript interfaces
│   ├── package.json
│   ├── tailwind.config.ts
│   └── tsconfig.json
├── docker-compose.yml         # PostgreSQL + pgAdmin
└── README.md
```

---

## 🚀 Comandos para Ejecutar

### Backend (Django)

```bash
# Activar entorno virtual
cd backend
source venv/Scripts/activate   # Linux/Mac
call venv\Scripts\activate.bat # Windows

# Migraciones
python manage.py migrate

# Servidor desarrollo
python manage.py runserver 8000
```

### Frontend (Next.js)

```bash
cd frontend
npm run dev
# Servidor: http://localhost:3000
```

### Base de Datos (Docker)

```bash
docker-compose up -d
# PostgreSQL: localhost:5433
# pgAdmin: http://localhost:5050 (admin@farmacia.com / admin)
```

---

## 📋 Pre-requisitos

- Python 3.11+
- Node.js 18+
- Docker Desktop
- npm o bun (gestor de paquetes)

---

## ⚠️ Riesgos y Puntos Críticos Identificados

| # | Riesgo | Severidad |
|---|--------|-----------|
| 1 | Sin tests automatizados | ALTA |
| 2 | CORS demasiado permisivo en producción | ALTA |
| 3 | Secret key con valor por defecto inseguro | ALTA |
| 4 | Sin CI/CD configurado | MEDIA |
| 5 | Sin documentación de despliegues | MEDIA |
| 6 | Autenticación DRF开放 (AllowAny) | MEDIA |
| 7 | Sin validación de entrada en endpoints | MEDIA |
| 8 | No hay gestión de errores centralizada | BAJA |

---

*Documentado automáticamente por QuinotoSpec*