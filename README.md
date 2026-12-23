# Ujier App

Ujier App es una plataforma web construida con Next.js para gestionar ujieres, simpatizantes y miembros. El objetivo es simplificar el conteo de asistencia de los servicios, centralizar la administración de usuarios y generar reportes accionables para la directiva de la iglesia.

## Características destacadas

- **Autenticación y sesiones seguras** con Firebase Authentication, cookies de sesión y soporte de roles (`ujier`, `directiva`, `admin`).
- **Dashboard operativo** con módulos específicos para conteo en vivo, historial, simpatizantes, ujieres y miembros.
- **Herramientas de conteo** que permiten registrar asistentes por categoría, agrupar registros masivos y llevar control de simpatizantes, visitas y apartados.
- **Historial enriquecido** con filtros por fecha, servicio y ujier, además de exportaciones en CSV, Excel y reportes de texto detallados.
- **Gestión de ujieres y simpatizantes** con activación/desactivación, edición de perfiles y control de estados.
- **Gestión de Amigos** con CRUD completo, búsqueda y exportación a CSV.
- **Gestión de Hermanos en Restauración** con CRUD completo y búsqueda.
- **Sistema de permisos por roles** configurable: cada módulo y acción (ver, crear, editar, eliminar) se asigna por usuario, no solo por rol.
- **Experiencia PWA y mobile-first** gracias a Tailwind CSS, componentes de Radix UI y service worker para instalación y uso offline básico.
- **Arquitectura modular y escalable** con componentes reutilizables, hooks centralizados y tipado TypeScript robusto.

## Stack tecnológico

- **Framework**: Next.js 15, React 19 y TypeScript.
- **UI**: Tailwind CSS, shadcn/ui (Radix UI) y iconografía Lucide.
- **Datos y autenticación**: Firebase (cliente y Admin SDK) y Cloud Firestore.
- **Visualización**: Recharts para gráficas y XLSX para exportes avanzados.
- **Calidad**: ESLint con configuración Next.js y soporte para componentes accesibles.
- **Arquitectura**: Componentes genéricos, hooks compartidos y módulos Firebase especializados.

## Estructura del proyecto

```
src/
├─ __tests__/           # Tests unitarios y de integración
├─ app/                 # Rutas de Next.js para páginas y APIs
│  ├─ (auth)/           # Flujos de autenticación
│  ├─ (dashboard)/      # Módulos del panel principal
│  └─ api/              # Endpoints serverless (auth, users, health)
├─ config/              # Configuración (feature-flags)
├─ features/            # Módulos de negocio
│  ├─ amigos/           # CRUD de Amigos con exportación CSV
│  ├─ asistencia/       # Sistema de conteo y diálogos
│  ├─ he-restauracion/  # Gestión de Hermanos en Restauración
│  ├─ historial/        # Historial y reportes
│  ├─ miembros/         # Gestión de miembros
│  └─ ujieres/          # Gestión de ujieres
├─ metadata/            # Metadatos SEO por módulo
├─ middleware.ts        # Middleware de autenticación y sesión
├─ shared/              # Componentes y utilidades compartidas
│  ├─ components/       # Componentes UI reutilizables
│  ├─ contexts/         # Contextos de React (usuario, tema)
│  ├─ firebase/         # Módulos Firebase especializados
│  ├─ hooks/            # Hooks genéricos (useSearch, usePermisos, etc.)
│  ├─ types/            # Tipos centralizados (roles, permisos)
│  ├─ ui/               # Componentes UI base (shadcn/ui)
│  └─ lib/              # Utilidades y helpers
└─ types/               # Tipos específicos (Amigos)
docs/                   # Documentación de usuario
public/
├─ manifest.json        # Configuración PWA
├─ sw.js                # Service worker personalizado
└─ robots.txt           # Reglas para crawlers
scripts/
├─ backup-firestore.ts     # Guarda la base de datos en un archivo
├─ create-admin-user.ts    # Crea un administrador o le devuelve el acceso
├─ move-password-hashes.ts # Mueve las contraseñas cifradas a una colección privada
└─ restore-firestore.ts    # Restaura un archivo de backup
```

## Requisitos previos

- Node.js 18.18 o superior (recomendado 20 LTS).
- pnpm 10+ (gestor de paquetes del proyecto; si tenés Corepack, `corepack enable` toma la versión fijada en `package.json`).
- Cuenta y proyecto en Firebase con Authentication y Firestore habilitados.

## Variables de entorno

Configura un archivo `.env.local` en la raíz del proyecto con los valores reales de tu proyecto Firebase.

```
# Firebase cliente (expuestos en el frontend)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase Admin (solo servidor)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=          # Usa \n para saltos de línea
FIREBASE_SERVICE_ACCOUNT_BASE64= # Alternativa base64 al bloque anterior
```

> Solo necesitas definir uno de los mecanismos de credenciales para el Admin SDK: o bien `FIREBASE_PRIVATE_KEY` + `FIREBASE_CLIENT_EMAIL` + `FIREBASE_PROJECT_ID`, o el JSON completo codificado en `FIREBASE_SERVICE_ACCOUNT_BASE64`.

## Instalación y uso

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd ser-ujier
   ```
2. **Instalar dependencias**

   Este proyecto usa **pnpm** como gestor de paquetes (fijado en el campo
   `packageManager` de `package.json`). Es el mismo que usa el despliegue, así
   que no mezcles npm o yarn: `pnpm-lock.yaml` es el único lockfile del repo.

   ```bash
   pnpm install
   ```

3. **Configurar variables** en `.env.local` con los valores de Firebase.
4. **Arrancar el entorno de desarrollo**
   ```bash
   pnpm dev
   ```
5. **Abrir la aplicación** en `http://localhost:3000`.

Para generar una build de producción ejecuta `pnpm build` y luego `pnpm start`.

## Componentes y Hooks Clave

### Componentes Reutilizables

- **SelectableListDialog**: Componente genérico para selección de items con búsqueda, filtrado y selección múltiple
- **CounterCard**: Tarjeta para mostrar contadores con acciones
- **BulkCountDialog**: Diálogo para conteo masivo
- **BottomNavigation**: Navegación inferior responsiva con acceso rápido a módulos
- **PWA Components**: `InstallPrompt`, `PWAUpdatePrompt`, `PWARegister` para experiencia de instalación
- **ThemeProvider**: Proveedor de tema claro/oscuro

### Hooks Compartidos

- **useFirebaseCRUD**: Hook genérico para operaciones CRUD con Firebase
- **usePermisos**: Hook para verificar permisos por módulo y acción (ver, crear, editar, eliminar)
- **useModulePermissions**: Hook simplificado por módulo (`canView`, `canCreate`, `canEdit`, `canDelete`)
- **useSearch**: Hook de búsqueda con filtrado en tiempo real
- **useDebounce**: Hook para manejar delayed updates
- **useAsyncAction**: Hook para manejar estados de carga en acciones asíncronas

### Sistema de Roles y Permisos

- **Permisos granulares**: cada módulo (amigos, heRestauracion, miembros, historial, usuarios) tiene permisos independientes de ver, crear, editar y eliminar.
- **Roles base**: `admin`, `directiva`, `ujier` — el admin tiene todos los permisos; los demás roles son configurables por módulo.
- **Persistencia**: los permisos personalizados se guardan en Firestore y se sincronizan en tiempo real.

### Módulos Firebase

- **permisos.ts**: Gestión de permisos por usuario
- **simpatizantes.ts**: CRUD operations para simpatizantes
- **miembros.ts**: CRUD operations para miembros
- **historial.ts**: CRUD operations para historial
- **usuarios.ts**: CRUD operations para usuarios con autenticación

## Scripts disponibles

- `pnpm dev`: levanta el servidor de desarrollo de Next.js.
- `pnpm build`: crea la compilación optimizada.
- `pnpm start`: ejecuta la build previa en modo producción.
- `pnpm lint`: ejecuta ESLint sobre el proyecto.
- `pnpm test`: ejecuta la suite de Jest.
- `pnpm check`: corre formato, lint y type-check en conjunto.
- `scripts/create-admin-user.ts`: crea un administrador, o le devuelve el acceso a uno que ya existe. Lee la contraseña de `ADMIN_PASSWORD`; el uso está en el encabezado del archivo.
- `scripts/move-password-hashes.ts`: mueve las contraseñas cifradas de `usuarios` a `credenciales`. Sin `--execute` solo muestra cuántas movería.

> Si prefieres otra herramienta para ejecutar TypeScript (por ejemplo `ts-node`), ajústala en los comandos anteriores.

Copias de seguridad:

- `scripts/backup-firestore.ts`: guarda todas las colecciones en un archivo JSON (`pnpm dlx tsx --env-file=.env scripts/backup-firestore.ts`). Tiene datos personales: guárdalo fuera del repositorio.
- `scripts/restore-firestore.ts`: muestra lo que restauraría de un backup. Solo escribe con `--execute` y `--project <id>`, y el proyecto tiene que ser el de las credenciales.

## Flujos clave

- **Autenticación y roles**: el middleware valida cookies de sesión y restringe acceso según el rol. Las rutas API bajo `src/app/api/auth` manejan login, verificación de sesión y cierre.
- **Conteo de asistencia**: el módulo de conteo permite registrar asistentes por categoría, efectuar cargas masivas y sincronizar con Firestore en tiempo real.
- **Historial y reportes**: ofrece filtros avanzados, estadísticas agregadas y exportaciones (CSV, Excel, texto) generadas en el cliente.
- **Gestión de ujieres y simpatizantes**: interfaces para listar, editar y cambiar estado de servicio de cada ujier o simpatizante.
- **Notificaciones**: se apoya en `sonner` para toasts y feedback inmediato en cada operación.

## Consejos para despliegue

- Configura tus variables de entorno en la plataforma de hosting (Vercel, Cloud Run, etc.).
- Asegúrate de que el dominio de producción esté agregado a Firebase Authentication.
- Habilita Firestore y revisa las reglas en `firestore.rules` antes de desplegar. `pnpm test:rules` las prueba por colección y rol en el emulador (necesita Java 25 o superior).
- Vercel soporta automáticamente las rutas de API de Next.js; en otros entornos asegúrate de tener Node 18+ y soporte para funciones serverless o servidor Node dedicado.

## Contribuciones

¡Toda mejora es bienvenida! Abre un issue o envía un pull request con contexto claro, pasos de prueba y capturas si aplican.

## Licencia

Este proyecto está licenciado bajo **MIT**. Consulta el archivo `LICENSE` para más información.

**Uso comercial**: Si utilizas este proyecto en un producto o servicio comercial, agradecemos — aunque no es un requisito legal — que incluyas una atribución visible al repositorio original: [https://github.com/tuusuario/ser-ujier](https://github.com/tuusuario/ser-ujier). La licencia MIT ya exige conservar el copyright y el texto de la licencia en cualquier redistribución; este es solo un gesto adicional para apoyar el proyecto.
