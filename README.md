# Ujier App

Aplicación web para contar la asistencia a los servicios de una iglesia, llevar las listas de miembros, amigos y hermanos en restauración, y generar informes para la directiva. Funciona en el navegador y se puede instalar en el celular.

## Qué hace

- **Conteo**: registra asistentes por categoría, uno por uno, en bloque o por nombre. El conteo en curso queda guardado en el dispositivo hasta que se envía.
- **Historial**: consulta, filtra y corrige los registros guardados, con estadísticas y exportación a CSV, Excel y PDF.
- **Amigos, miembros y hermanos en restauración**: listas con búsqueda, alta, edición y baja. La de amigos se exporta a CSV.
- **Ujieres**: cuentas de quienes usan la aplicación, con su rol y sus permisos.

## Tecnologías

- **Aplicación**: Next.js 15 (App Router), React 19 y TypeScript.
- **Interfaz**: Tailwind CSS 4, componentes de shadcn/ui sobre Radix UI, iconos de Lucide y avisos con `sonner`.
- **Datos y acceso**: Cloud Firestore y Firebase Authentication, con `firebase` en el navegador y `firebase-admin` en el servidor.
- **Informes**: `recharts` para las gráficas, `exceljs` para Excel y `@react-pdf/renderer` para PDF.
- **Calidad**: ESLint, Prettier, Jest y Testing Library.

## Puesta en marcha

Hace falta Node.js 24 (la versión que usa la integración continua), pnpm 10 y un proyecto de Firebase con Authentication y Firestore habilitados. Con Corepack, `corepack enable` toma la versión de pnpm fijada en `package.json`.

1. Clonar el repositorio e instalar las dependencias:

   ```bash
   git clone https://github.com/NickGV/SerUjier.git
   cd SerUjier
   pnpm install
   ```

2. Copiar `.env.example` a `.env` y completar los valores del proyecto de Firebase:

   ```
   # Navegador (son públicos)
   NEXT_PUBLIC_FIREBASE_API_KEY=
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
   NEXT_PUBLIC_FIREBASE_APP_ID=

   # Servidor (secreto): la cuenta de servicio completa, en base64...
   FIREBASE_SERVICE_ACCOUNT_BASE64=

   # ...o sus tres datos por separado
   FIREBASE_PROJECT_ID=
   FIREBASE_CLIENT_EMAIL=
   FIREBASE_PRIVATE_KEY=
   ```

3. Publicar `firestore.rules` en el proyecto de Firebase (ver [Reglas de Firestore](#reglas-de-firestore)).
4. Crear el primer administrador con `scripts/create-admin-user.ts` (ver [Scripts](#scripts)).
5. Iniciar la aplicación con `pnpm dev` y abrir `http://localhost:3000`.

## Comandos

| Comando              | Qué hace                                                                  |
| -------------------- | ------------------------------------------------------------------------- |
| `pnpm dev`           | Servidor de desarrollo                                                    |
| `pnpm build`         | Compilación de producción                                                 |
| `pnpm start`         | Sirve la compilación                                                      |
| `pnpm check`         | Formato, lint y tipos                                                     |
| `pnpm test`          | Pruebas                                                                   |
| `pnpm test:coverage` | Pruebas con el mínimo de cobertura que exige la integración continua      |
| `pnpm test:rules`    | Pruebas de `firestore.rules` en el emulador (necesita Java 25 o superior) |

## Estructura

```
src/
├─ app/                 # Rutas: páginas y API
│  ├─ (auth)/login/     # Inicio de sesión
│  ├─ (dashboard)/      # Páginas que piden sesión
│  └─ api/              # Sesión, cuentas de usuario y estado del servicio
├─ features/            # Un directorio por módulo
│  ├─ amigos/
│  ├─ asistencia/       # Conteo
│  ├─ he-restauracion/
│  ├─ historial/        # Registros, detalle y estadísticas
│  ├─ miembros/
│  └─ ujieres/          # Cuentas y permisos
├─ shared/              # Lo que usan varios módulos
│  ├─ components/       # Navegación, control de acceso, PWA
│  ├─ contexts/         # Usuario de la sesión
│  ├─ firebase/         # Un archivo por colección de Firestore
│  ├─ hooks/
│  ├─ lib/              # Acceso, contraseñas, exportaciones y utilidades
│  ├─ types/            # Tipos y permisos
│  └─ ui/               # Componentes base de shadcn/ui
├─ middleware.ts        # Lleva al inicio de sesión a quien no tiene una
└─ __tests__/           # Pruebas, con la misma estructura
scripts/                # Tareas de mantenimiento
firestore.rules         # Quién puede leer y escribir cada colección
docs/manual-usuario.md  # Manual para quienes usan la aplicación
```

Cada módulo se organiza igual, y su ruta en `src/app` solo muestra la página. Las excepciones son el inicio de sesión y el detalle de un amigo, que tienen su código en la ruta.

- `pages/`: la página, que solo une hooks y componentes.
- `hooks/`: carga de datos, estado y acciones.
- `components/`: lo que se ve, sin acceso a datos.
- `lib/` o `utils/`: cálculos, sin React.

En el navegador, solo `src/shared/firebase/collection.ts` llama a Firestore. El resto usa el archivo de su colección, y el lint lo exige.

## Acceso

- **Inicio de sesión**: cada persona entra con su nombre y su contraseña. El servidor compara la contraseña con la guardada, limita los intentos fallidos y abre una sesión de Firebase. La sesión dura 7 días en una cookie que el navegador no puede leer.
- **Contraseñas**: se guardan cifradas en la colección `credenciales`, que solo lee el servidor. Cambiar la contraseña de una cuenta cierra sus sesiones.
- **Roles**: `admin`, `directiva` y `ujier`. El administrador puede hacer todo. Los demás tienen los permisos de su rol, o los que se les asignen por módulo y acción (ver, crear, editar, eliminar y activar). La lista está en `src/shared/types/permisos.ts`.
- **Control**: el rol, el estado y los permisos se leen de Firestore en cada petición, tanto en el servidor como en las reglas. Un cambio vale desde la petición siguiente; una página que ya está abierta muestra los botones nuevos al volver a cargarla.
- **Cuentas**: se crean, editan y eliminan solo a través de `src/app/api/usuarios`.

## Reglas de Firestore

`firestore.rules` describe el modelo de datos y quién puede leer o escribir cada colección. `pnpm test:rules` lo prueba por colección y rol.

**Fusionar un cambio en las reglas no las publica.** Hay que publicarlas aparte. Desde la terminal, con la sesión de `firebase login` y el proyecto elegido con `--project <id>`:

```bash
pnpm dlx firebase-tools deploy --only firestore:rules --project <id>
```

`--only firestore:rules` es necesario: sin él, `firebase deploy` también publicaría `hosting`, y la app se sirve desde Vercel. También se pueden pegar en la consola de Firebase (Firestore Database → Reglas).

## Scripts

Se ejecutan con las credenciales de `.env`:

```bash
pnpm dlx tsx --env-file=.env scripts/<archivo>
```

| Archivo                   | Qué hace                                                                                                                               |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `create-admin-user.ts`    | Crea un administrador, o le devuelve el acceso a uno que ya existe. El encabezado explica cómo pasarle la contraseña                   |
| `backup-firestore.ts`     | Guarda la base de datos en un archivo JSON. Tiene datos personales: se guarda fuera del repositorio                                    |
| `restore-firestore.ts`    | Muestra lo que restauraría de un backup. Escribe solo con `--execute` y `--project <id>`, que debe ser el proyecto de las credenciales |
| `move-password-hashes.ts` | Mueve a `credenciales` las contraseñas de una base de datos anterior a esa colección. Sin `--execute` solo muestra cuántas movería     |

## Despliegue

La rama `main` se publica en Vercel. En cualquier servidor hacen falta las variables de entorno de arriba, Node.js 24 y el dominio agregado en Firebase Authentication.

## Contribuciones

¡Toda mejora es bienvenida! Abre un issue o envía un pull request con contexto claro, pasos de prueba y capturas si aplican.

## Licencia

Este proyecto está licenciado bajo **MIT**. Consulta el archivo `LICENSE` para más información.

**Uso comercial**: Si utilizas este proyecto en un producto o servicio comercial, agradecemos — aunque no es un requisito legal — que incluyas una atribución visible al repositorio original: [https://github.com/NickGV/SerUjier](https://github.com/NickGV/SerUjier). La licencia MIT ya exige conservar el copyright y el texto de la licencia en cualquier redistribución; este es solo un gesto adicional para apoyar el proyecto.
