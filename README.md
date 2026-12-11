# Sacré — Panel de Administración

Panel de administración para el apostolado Sacré, una iniciativa dedicada al Sagrado Corazón de Jesús donde el propósito evangelizador prevalece sobre el modelo comercial. Permite gestionar dos catálogos de productos generales para todos los clientes y productos para clientes mayoristas bajo acuerdo comercial, clientes regulares (fieles católicos, dirigentes religiosos) y clientes mayoristas (instituciones con acuerdo comercial), órdenes, inventario incluyendo productos de fabricación propia, y clasificación por categorías. Los productos mayoristas tienen visibilidad controlada según el tipo de cliente.

## 1. Arquitectura del Proyecto

Este proyecto usa **Feature-Based Architecture**, el código se organiza por dominios de negocio (features) no por tipos de archivos. Con esta arquitectura se siguen los siguientes principios:

- **Organización por features:** Agrupa todo lo relacionado con un concepto de negocio en un solo módulo
- **Módulos aislados:** Cada feature tiene sus propios components, hooks, services y types. No dependas de archivos internos de otra feature
- **Capas bien definidas:** UI → Hooks → Services → API Client, con dependencias unidireccionales
- **Shared solo cuando es realmente compartido:** No muevas código a shared hasta que lo uses en 2+ features

### 1.1. Estructura

```
src/
├── app/              # Configuración global de la aplicación
├── features/         # Módulos de negocio (se crean según necesidad)
├── shared/           # Código reutilizable entre features
├── styles/           # Estilos globales (Tailwind, variables CSS)
├── assets/           # Imágenes, iconos, fuentes
└── main.tsx          # Entry point de la aplicación
```

## 2. Stack tecnológico

- **Frontend:** React 19 + TypeScript 7 + Vite 8
- **Estilos:** Tailwind CSS v4 (componentes UI propios, sin librerías de terceros)
- **Estado:** Zustand (estado global) + React Query (estado servidor)
- **Routing:** React Router v8
- **Formularios:** React Hook Form + Zod (validación)
- **Animaciones:** Motion (Framer Motion)
- **Iconos:** Lucide React
- **Linting:** Oxlint

## 3. Instalación

> [!IMPORTANT]
> Necesitas tener instalado [Node.js 20+ y npm](https://nodejs.org/es/download) en tu sistema operativo.

### Paso 1: Clonar el repositorio

Clona el repositorio en tu máquina local y navega al directorio del proyecto.

```txt
git clone git@github.com:viavervit-dev/admin-panel-sacre.git
cd admin-panel-sacre
```

### Paso 2: Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto tomando como plantilla `.env.example`. Este archivo contiene las variables de configuración necesarias para conectar con la API y otros servicios. Sin este archivo, el proyecto no funcionará correctamente.

```txt
cp .env.example .env
```

Luego edita el archivo `.env` con los valores apropiados para tu entorno.


### Paso 3: Instalar dependencias

Este comando instalará todas las dependencias del proyecto listadas en `package.json`.

```txt
npm install
```

### Paso 4: Iniciar servidor de desarrollo

Este comando iniciará el servidor de desarrollo de Vite con hot reload habilitado. Una vez iniciado, podrás acceder al panel en tu navegador. Cualquier cambio que hagas en el código se reflejará automáticamente sin necesidad de reiniciar el servidor.

```txt
npm run dev
```

## 4. Flujo de desarrollo con agentes

Este proyecto se desarrolla con [OpenCode](https://opencode.ai) usando un orquestador (`lead`) y subagentes especializados definidos en `.opencode/`, además de tres servidores MCP y un plugin.

**Lo que ya trae el repositorio** (llega solo con `git clone`):

- Agentes, skills y comandos en `.opencode/` con el orquestador configurado en `.opencode/opencode.jsonc`.
- Los MCP **CodeGraph** (índice de código) y **Context7** (documentación de librerías), declarados en `.opencode/opencode.jsonc`.
- El plugin **Ponytail** NO viaja con el repo: es una preferencia personal por máquina. Si lo quieres, instálalo con `opencode plugin add @dietrichgebert/ponytail` (no lo declares además en el proyecto, o se registrará dos veces).
- La validación del formato de mensajes de commit en `.githooks/commit-msg` (cero dependencias; `npm install` o el bootstrap activan `core.hooksPath`, y puede saltarse con `--no-verify`).

**Lo que es por máquina** (binarios y credenciales, no se versionan) y configura el script de bootstrap:

```txt
bash scripts/dev-setup.sh
```

El script deja las dependencias del proyecto con `npm ci`, instala **CodeGraph** (`npm i -g @colbymchenry/codegraph`, versión fijada) y construye el índice local del repo con `codegraph init`, descarga **engram** (memoria persistente) desde su release fijada con verificación de checksum e integra el flujo con `engram setup opencode`, y crea `.env` si falta. Si OpenCode CLI no está instalado, imprime el instalador oficial para ejecutarlo a mano. Los archivos de índice y memoria (`.codegraph/`, `.engram/`) quedan fuera de git.

> [!NOTE]
> `engram setup opencode` escribe en tu configuración global de OpenCode (`~/.config/opencode/`): registra el servidor MCP, copia el plugin de sesión y añade la barra de estado. Es idempotente y es la integración oficial de Engram, pero toca tu máquina, no solo el repo.

Después del script, una vez por máquina:

1. Abre una terminal nueva y ejecuta `opencode mcp list` — verifica que `codegraph`, `context7` y `engram` aparezcan conectados.
2. Configura tus credenciales de modelos: `opencode auth login` (personal, nunca se sube al repo).
3. Abre `opencode` en la raíz del proyecto: el agente por defecto debe ser `lead`.

> [!WARNING]
> `.opencode/opencode.jsonc` declara comandos locales (MCP) y plugins que se ejecutan/instalan al abrir el proyecto: trátalo como **código ejecutable** en revisiones de PR. Nunca abras con `opencode` un fork o checkout de PR de terceros sin haber revisado ese archivo.

> [!NOTE]
> Los permisos personales de bash/edición de cada desarrollador viven en su `~/.config/opencode/opencode.jsonc` y no forman parte del flujo del proyecto. Las instrucciones compartidas sí viajan versionadas en `AGENTS.md` y `PRODUCT.md`.

## 5. Comandos disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Inicia el servidor de desarrollo con hot reload. Los cambios se reflejan automáticamente sin reiniciar el servidor. |
| `npm run build` | Compila el proyecto para producción. Primero ejecuta verificación de TypeScript (`tsc -b`) y luego genera los archivos optimizados en la carpeta `dist/`. Usa este comando antes de desplegar. |
| `npm run lint` | Ejecuta Oxlint para analizar el código en busca de errores y malas prácticas. Oxlint es un linter rápido escrito en Rust que complementa las reglas de TypeScript. |
| `npm run preview` | Sirve localmente el build de producción generado por `npm run build`. Útil para probar el resultado final antes de desplegar a producción. |

## 6. Licencia

El código fuente es público bajo la **Functional Source License 1.1 (FSL-1.1-ALv2)**, con Viavervit (Ecuador) como titular de los derechos. Puedes leer, estudiar, modificar y usar el panel internamente; **no** puedes ofrecerlo como producto o servicio comercial que compita con él sin permiso expreso. Cada versión se convierte automáticamente a **Apache-2.0** dos años después de su publicación. Ver el archivo `LICENSE`.

> [!NOTE]
> FSL no es una licencia OSI (open source en sentido estricto) sino *source-available*: prioriza que el código sea público y útil sin permitir el free-riding comercial.

## 7. Colaboradores

A continuación se presentan a las personas que están aportando al desarrollo de este proyecto.

| Nombre | Enlaces | Roles |
|--------|:-------:|:-----:|
| Carlos Andres Aguirre Ariza | [GitHub](https://github.com/The-Asintota) - [LinkedIn](https://www.linkedin.com/in/carlosaguirredev/) | Backend, Frontend, Documentación, DevOps |
| Ignacio Nicolas Basilio Buracco | [GitHub](https://github.com/NachoBasilio) - [LinkedIn](https://www.linkedin.com/in/ignacio-nicolas-basilio-buracco/) | Frontend, Documentación |