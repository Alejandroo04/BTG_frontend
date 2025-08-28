# BTG Frontend (BTG_frontend)

This repository contains the Angular frontend for the BTG Investment Platform.

The instructions below explain how to run the app locally, run unit tests, build a production bundle, and push the project to GitHub. They also include options to integrate the frontend with the backend in local development or CI.

## Prerequisites
- Node.js 18+ and npm
- Angular CLI (optional for local dev)
- Docker & Docker Compose (for containerized runs)

## Run locally (development)

Install dependencies:

```powershell
cd C:\path\to\BTG\BTG_frontend
npm install
```

Start the dev server:

```powershell
npm start
# or
ng serve --open
```

Open http://localhost:4200

## Unit tests

Run unit tests locally:

```powershell
npm test
```

Note: This project includes a `karma.conf.js` launcher `ChromeHeadlessNoSandbox` so tests run in CI/Docker.

## Production build

```powershell
npm run build -- --configuration production
```

The production files are generated in `dist/btg-frontend`.

## Docker (build & serve with nginx)

There is a multi-stage `Dockerfile` that runs unit tests during the build, performs the production `ng build` and then serves the static artifacts with nginx.

Build the image locally (example):

```powershell
cd C:\path\to\BTG\BTG_frontend
docker build -t btg-frontend:local .
```

Run the container:

```powershell
docker run -d -p 8080:80 btg-frontend:local
```

Open http://localhost:8080

## Integration with backend

If you run the backend via the `BTG_backend/docker-compose.yml` and it references the frontend using `build: ../BTG_frontend`, put both folders next to each other:

```
BTG/
├─ BTG_backend/
└─ BTG_frontend/
```

Alternatively, publish the frontend image to a registry and reference it with `image: <registry>/btg-frontend:tag` in the backend `docker-compose.yml`.

## Push to GitHub

```powershell
cd C:\path\to\BTG\BTG_frontend
git init
git add .
git commit -m "Initial frontend commit"
git branch -M main
git remote add origin https://github.com/<username>/<repo-frontend>.git
git push -u origin main
```

## CI suggestion

- Create a CI pipeline that runs `npm ci`, `npm test`, `ng build --configuration production`, then builds and pushes a Docker image. The pipeline should fail if tests fail.

If you want, I can create a GitHub Actions workflow that performs the above steps for you.
# BTG Pactual Investment Platform - Frontend

## 🚀 Proyecto Angular para Plataforma de Inversión BTG Pactual

Este es el frontend en Angular 17+ para la plataforma de gestión de fondos de inversión de BTG Pactual, diseñado para conectarse con el backend FastAPI.

## 📋 Características

- **Angular 17+** con standalone components
- **Angular Material** para UI moderna y responsive
- **Autenticación JWT** integrada con el backend
- **Routing con Guards** para protección de rutas
- **Roles de usuario** (USER/ADMIN) con acceso diferenciado
- **Dashboard interactivo** con estadísticas
- **Gestión completa** de fondos, suscripciones y transacciones
- **Panel de administración** para usuarios admin
- **Interceptors** para manejo de errores y autenticación
- **Responsive design** optimizado para móviles

## 🛠️ Instalación y Configuración

### Prerrequisitos

1. **Instalar Node.js**
   - Ve a: https://nodejs.org/
   - Descarga la versión LTS (recomendada)
   - Ejecuta el instalador y sigue las instrucciones
   - Reinicia tu terminal/PowerShell

2. **Verificar instalación**
   ```powershell
   node --version
   npm --version
   ```

### Instalación del proyecto

1. **Instalar dependencias**
   ```powershell
   npm install
   ```

2. **Instalar Angular CLI globalmente**
   ```powershell
   npm install -g @angular/cli@latest
   ```

3. **Verificar Angular CLI**
   ```powershell
   ng version
   ```

### Ejecutar el proyecto

1. **Asegúrate de que el backend esté corriendo**
   - Tu backend FastAPI debe estar corriendo en `http://localhost:8000`
   - Verifica que docker esté ejecutando los contenedores del backend

2. **Iniciar el servidor de desarrollo**
   ```powershell
   ng serve
   ```

3. **Abrir en el navegador**
   - Navega a: `http://localhost:4200`
   - La aplicación se recargará automáticamente al hacer cambios

## 🏗️ Estructura del Proyecto

```
src/
├── app/
│   ├── core/                    # Servicios core, guards, interceptors
│   │   ├── guards/              # Guards de autenticación y autorización
│   │   ├── interceptors/        # Interceptors HTTP
│   │   ├── models/              # Interfaces y tipos TypeScript
│   │   └── services/            # Servicios para API calls
│   ├── features/                # Componentes de funcionalidades
│   │   ├── auth/                # Login y registro
│   │   ├── dashboard/           # Dashboard principal
│   │   ├── funds/               # Gestión de fondos
│   │   ├── subscriptions/       # Gestión de suscripciones
│   │   ├── transactions/        # Historial de transacciones
│   │   └── admin/               # Panel de administración
│   ├── shared/                  # Componentes compartidos
│   ├── app.component.ts         # Componente principal
│   └── app.routes.ts            # Configuración de rutas
├── styles.scss                 # Estilos globales
└── index.html                  # Página principal
```

## 🔐 Configuración de Autenticación

El frontend está configurado para conectarse con tu backend FastAPI:

- **URL del backend:** `http://localhost:8000/api/v1`
- **Autenticación:** JWT Bearer Token
- **Almacenamiento:** LocalStorage para tokens
- **Interceptors:** Manejo automático de tokens y errores

## 👤 Roles de Usuario

### USER (Cliente)
- Dashboard personal con balance y estadísticas
- Ver catálogo de fondos disponibles
- Suscribirse a fondos
- Cancelar suscripciones
- Ver historial de transacciones

### ADMIN (Administrador)
- Todas las funcionalidades de USER
- Gestión de clientes
- Gestión de fondos (crear, editar)
- Gestión de usuarios
- Estadísticas globales

## 🎨 Componentes Principales

### 1. Autenticación
- **Login:** Formulario de inicio de sesión
- **Register:** Registro de nuevos usuarios

### 2. Dashboard
- Resumen de balance del cliente
- Estadísticas de inversiones
- Suscripciones activas
- Transacciones recientes

### 3. Fondos
- Catálogo de fondos disponibles
- Filtros por categoría (FPV, FIC)
- Modal de suscripción
- Validación de monto mínimo

### 4. Suscripciones
- Lista de suscripciones activas
- Opción de cancelación
- Historial de suscripciones

### 5. Transacciones
- Historial completo de transacciones
- Filtros por tipo y fecha
- Paginación
- Detalles de cada transacción

### 6. Administración (Solo Admin)
- Gestión de clientes
- Gestión de fondos
- Gestión de usuarios

## 🌐 API Integration

El frontend se conecta con estos endpoints del backend:

### Autenticación
- `POST /auth/login` - Inicio de sesión
- `POST /auth/register` - Registro
- `GET /auth/me` - Perfil del usuario

### Clientes
- `GET /clientes/{id}/saldo` - Balance del cliente
- `GET /clientes/{id}` - Información del cliente

### Fondos
- `GET /fondos/` - Lista de fondos
- `POST /fondos/` - Crear fondo (admin)

### Suscripciones
- `POST /subscriptions/clientes/{id}/suscribir` - Suscribirse
- `POST /subscriptions/clientes/{id}/cancelar` - Cancelar
- `GET /subscriptions/clientes/{id}` - Ver suscripciones

### Transacciones
- `GET /transactions/clientes/{id}/transacciones` - Historial

## 🎯 Próximos Pasos

Una vez que tengas Node.js instalado y el proyecto corriendo:

1. **Crear componentes faltantes** (los cargaré automáticamente)
2. **Probar la conexión** con tu backend
3. **Personalizar estilos** según tu preferencia
4. **Agregar validaciones** adicionales si es necesario

## 🔧 Scripts Disponibles

- `ng serve` - Servidor de desarrollo
- `ng build` - Build para producción
- `ng test` - Ejecutar tests
- `ng lint` - Linter de código

## 📱 Responsive Design

La aplicación está optimizada para:
- **Desktop** (1200px+)
- **Tablet** (768px - 1199px)
- **Mobile** (< 768px)

## 🎨 Temas y Colores

Colores principales de BTG:
- **Primario:** #1e3a8a (Azul BTG)
- **Secundario:** #3b82f6 (Azul claro)
- **Acento:** #10b981 (Verde)
- **Advertencia:** #ef4444 (Rojo)

---

## ⚠️ Importante

**Antes de continuar, instala Node.js y ejecuta:**
```powershell
npm install
ng serve
```

¡Una vez que tengas esto funcionando, podemos continuar creando todos los componentes restantes!
