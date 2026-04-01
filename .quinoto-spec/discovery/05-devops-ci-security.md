# 🚀 DevOps, CI/CD y Seguridad

**Guardar en:** `.quinoto-spec/discovery/05-devops-ci-security.md`

---

## ⚙️ Configuración de Entorno

### Variables de Entorno (`.env`)

| Variable | Valor | ¿Sensitive? |
|----------|-------|-------------|
| `SECRET_KEY` | `django-insecure-test-key-change-in-production` | ✅ SÍ |
| `DEBUG` | `True` | ⚠️ Peligro en prod |
| `DB_NAME` | `farmacia_saas` | ❌ |
| `DB_USER` | `postgres` | ❌ |
| `DB_PASSWORD` | `postgres` | ✅ SÍ |
| `DB_HOST` | `localhost` | ❌ |
| `DB_PORT` | `5433` | ❌ |

### `.env.example` (plantilla)

```bash
SECRET_KEY=your-secret-key-here
DEBUG=False

DB_NAME=farmacia_saas
DB_USER=postgres
DB_PASSWORD=your-db-password
DB_HOST=localhost
DB_PORT=5433
```

---

## 🐳 Docker Compose

```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:16-alpine
    ports: ["5433:5432"]
    environment:
      POSTGRES_DB: farmacia_saas
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_HOST_AUTH_METHOD: trust  # ⚠️ inseguro para prod

  pgadmin:
    image: dpage/pgadmin4:latest
    ports: ["5050:80"]
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@farmacia.com
      PGADMIN_DEFAULT_PASSWORD: admin
```

### Comandos Docker

```bash
# Iniciar servicios
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener servicios
docker-compose down

# Reiniciar servicios
docker-compose restart
```

---

## ❌ Pipelines CI/CD

### Estado: NO CONFIGURADO

⚠️ **No se detectaron workflows de CI/CD** en el proyecto.

| Plataforma | Estado |
|------------|--------|
| GitHub Actions | ❌ No hay `.github/workflows/` |
| GitLab CI | ❌ No hay `.gitlab-ci.yml` |
| Jenkins | ❌ No detectado |
| CircleCI | ❌ No detectado |

### Recomendaciones para CI/CD

```yaml
# .github/workflows/ci.yml (sugerido)
name: CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - name: Install dependencies
        run: |
          cd backend
          pip install -r requirements.txt
      - name: Run tests
        run: pytest

  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
      - name: Install and lint
        run: |
          cd frontend
          npm install
          npm run lint
```

---

## 🤖 Scripts de Automatización

### Estado: NO DETECTADOS

No se encontró:
- Scripts de deployment
- Cron jobs
- Webhooks
- Tareas programadas (Celery, etc.)

---

## 🔒 Revisión de Seguridad

### ✅ Prácticas detectadas

| Práctica | Estado |
|----------|--------|
| Validación de passwords (Django) | ✅ Configurado |
| JWT con expiry | ✅ 1 hora access, 7 días refresh |
| Soft deletes | ✅ En modelos |
| Separación schemas (multi-tenant) | ✅ django-tenants |

### ⚠️ Problemas de seguridad detectados

| # | Problema | Severidad | Remedio |
|---|----------|-----------|---------|
| 1 | `CORS_ALLOW_ALL_ORIGINS = True` | ALTA | Restringir a origins específicos |
| 2 | `AllowAny` por defecto en DRF | ALTA | Implementar permisos por rol |
| 3 | SECRET_KEY con valor por defecto | ALTA | Generar key aleatoria para prod |
| 4 | `DEBUG = True` en .env | MEDIA | False en producción |
| 5 | `POSTGRES_HOST_AUTH_METHOD: trust` | ALTA | Usar autenticación por password |
| 6 | Sin rate limiting en API | MEDIA | Implementar throttle |
| 7 | Sin validación de entrada | MEDIA | Usar serializers con validaciones |
| 8 | Credenciales hardcodeadas | ALTA | Usar environment variables |

---

## 📦 Auditoría de Dependencias

### Backend (Python)

```bash
# No se encontró requirements.txt
# Instalar dependencias primero si existe
pip install safety pip-audit

# Ejecutar auditoría
pip-audit
```

### Frontend (npm)

```bash
cd frontend
npm audit
```

> **Nota**: Ejecutar estos comandos para obtener lista de vulnerabilidades.
> Por el momento, no se puede ejecutar sin el entorno configurado.

---

## 💾 Backup y Recuperación

### Estado: NO CONFIGURADO

No se detectaron estrategias de:
- Backups automatizados
- Scripts de backup
- Políticas de retención
- Planes de recuperación ante desastres (DRP)

### Recomendaciones

```bash
# Ejemplo script backup PostgreSQL
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -h localhost -U postgres -p 5433 farmacia_saas > backup_$DATE.sql

# Comprimir y mover a almacenamiento
gzip backup_$DATE.sql
aws s3 cp backup_$DATE.sql.gz s3://bucket/backups/
```

### Estrategias sugeridas

| Tipo | Frecuencia | Destino |
|------|------------|---------|
| Full backup | Diario | S3/GCS |
| Incremental | Cada hora | Disco local |
| Archivos | Mensual | cold storage |

---

## 📋 Checklist de DevOps

- [ ] Configurar CI/CD (GitHub Actions)
- [ ] Implementar audit de dependencias en CI
- [ ] Restringir CORS en producción
- [ ] Cambiar DRF permissions de AllowAny
- [ ] Generar SECRET_KEY segura
- [ ] Desactivar DEBUG en producción
- [ ] Configurar rate limiting
- [ ] Implementar estrategia de backup
- [ ] Configurar logs centralizados
- [ ] Implementar health checks

---

*Documentado automáticamente por QuinotoSpec*