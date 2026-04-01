# 🛠️ Stack Profile: Software Farmacia SaaS

**Guardar en:** `.quinoto-spec/discovery/00-stack-profile.md`

---

## 🏗️ Core Technologies

| Capa | Tecnología | Versión |
|------|------------|---------|
| **Backend** | Python | 3.11+ |
| **Framework** | Django | 5.0+ |
| **ORM** | Django ORM + django-tenants | Latest |
| **API** | Django REST Framework | 3.14+ |
| **Frontend** | TypeScript | 5.4.5 |
| **Framework Frontend** | Next.js | 14.2.3 |
| **Gestión Estado** | Zustand | 4.5.2 |
| **Estilos** | Tailwind CSS | 3.4.3 |
| **Base de Datos** | PostgreSQL | 16-alpine |

## 🧪 Quality & Testing

| Herramienta | Propósito |
|-------------|------------|
| pytest | Test runner backend (pendiente verificar configuración) |
| Jest/Vitest | No detectado en el proyecto |
| next lint | Linting del frontend |

## 🚢 Infrastructure & DevOps

| Componente | Tecnología |
|------------|------------|
| Contenedores | Docker + docker-compose |
| Base de datos | PostgreSQL 16 (Alpine) |
| Admin DB | pgAdmin4 |
| CI/CD | No detectado (sin GitHub Actions) |

## 📦 Dependencias Backend Principales

```python
django==5.0+
djangorestframework==3.14+
django-tenants==3.5+
django-filter==2.4+
djangorestframework-simplejwt==5.3+
django-cors-headers==4.3+
psycopg2-binary==2.9+
python-dotenv==1.0+
```

## 📝 Coding Standards (Detectados)

- **Arquitectura Multi-tenant**: Implementada con `django-tenants` (schema por cliente)
- **Service Layer**: No detectado explícitamente; lógica en views
- **Patrón Repository**: No detectado
- **API RESTful**: DRF ViewSets con Serializers
- **JWT Authentication**: SimpleJWT configurado
- **Modelos con propiedades**: Uso de `@property` para lógica de negocio (ej. `precio_final`, `en_oferta`)
- **Soft Deletes**: En modelos (campo `activo`/`activa` en lugar de delete físico)
- **Frontend**: Componentes React con hooks, Zustand para estado global, Next.js App Router

## ⚠️ Hallazgos de Stack

1. **Sin tests automatizados**: No se detectaron archivos de test en backend ni frontend
2. **Sin CI/CD**: No hay workflows de GitHub Actions ni otras pipelines
3. **CORS demasiado permisivo**: `CORS_ALLOW_ALL_ORIGINS = True` en producción
4. **Secret key hardcodeada fallback**: `'django-insecure-change-in-production'`
5. **Auth开放的**: `AllowAny` por defecto en DRF

---

*Documentado automáticamente por QuinotoSpec*