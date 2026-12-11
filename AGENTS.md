# Directrices para agentes

## Tabla de Contenido
1. [Stack tecnológico](#1-stack-tecnológico)
2. [Arquitectura del Proyecto](#2-arquitectura-del-proyecto)
   - [2.1 Estructura](#21-estructura)
   - [2.2 Flujo de Dependencias](#22-flujo-de-dependencias)
   - [2.3 Routing](#23-routing)
   - [2.4 Convenciones de Nombrado](#24-convenciones-de-nombrado)
3. [Reglas de Codificación](#3-reglas-de-codificación)
   - [3.1 Idioma](#31-idioma)
   - [3.2 Manejo de Estado](#32-manejo-de-estado)
   - [3.3 Formularios](#33-formularios)
   - [3.4 Manejo de Errores](#34-manejo-de-errores)
   - [3.5 Variables de Entorno](#35-variables-de-entorno)
   - [3.6 Imports](#36-imports)
   - [3.7 Verificación](#37-verificación)

## 1. Stack tecnológico

- **Frontend:** React 19 + TypeScript 7 + Vite 8
- **Estilos:** Tailwind CSS v4
- **Componentes UI:** Propios, escritos en el repo (decisión: no usar componentes de terceros)
- **Estado:** Zustand (estado global) + React Query (estado servidor)
- **Routing:** React Router v8
- **Formularios:** React Hook Form + Zod (validación)
- **Animaciones:** Motion (Framer Motion)
- **Iconos:** Lucide React
- **Linting:** Oxlint
- **Testing:** Vitest + React Testing Library + jsdom

## 2. Arquitectura del Proyecto

Este proyecto usa **Feature-Based Architecture**, el código se organiza por dominios de negocio (features) no por tipos de archivos. Con esta arquitectura se siguen los siguientes principios:

- **Organización por features:** Agrupa todo lo relacionado con un concepto de negocio en un solo módulo
- **Módulos aislados:** Cada feature tiene sus propios components, hooks, services y types. No dependas de archivos internos de otra feature
- **Capas bien definidas:** UI → Hooks → Services → API Client, con dependencias unidireccionales
- **Shared solo cuando es realmente compartido:** No muevas código a shared hasta que lo uses en 2+ features

### 2.1. Estructura

```
src/
├── app/              # Configuración global de la aplicación
├── features/         # Módulos de negocio (se crean según necesidad)
├── shared/           # Código reutilizable entre features
├── styles/           # Estilos globales (Tailwind, variables CSS)
├── assets/           # Imágenes, iconos, fuentes
└── main.tsx          # Entry point de la aplicación
```

#### `src/app/` — Configuración global
Contiene la configuración de la aplicación, providers y el router. **No pongas lógica de negocio aquí.**

Archivos actuales:
- `app.tsx` → Componente raíz con router configuration
- `providers.tsx` → Providers globales (QueryClientProvider)

#### `src/features/` — Módulos de negocio
Cada carpeta es una feature (ej: auth, products, customers). **Se crean según necesidad.** Una feature típica contiene:

- `components/` → Componentes específicos de esta feature
- `hooks/` → Hooks personalizados de esta feature
- `api/` → React Query hooks y tipos específicos del dominio
- `index.ts` → Public API (solo exporta lo necesario)

**Regla:** Una feature no depende de archivos internos de otra feature.

#### `src/shared/` — Código verdaderamente compartido
Solo código que se usa en **2 o más features diferentes**. No muevas código aquí hasta que sea necesario.

Subdirectorios actuales:
- `api/` → Cliente HTTP (fetch) y configuración de React Query

Subdirectorios que se crean cuando se necesiten:
- `components/ui/` → Componentes de UI propios (nunca de librerías de terceros)
- `lib/` → Utilidades puras (formatDate, etc.)
- `hooks/` → Hooks genéricos (useDebounce, useMediaQuery)
- `types/` → Tipos globales

#### `src/styles/` — Estilos globales
Contiene los estilos globales de la aplicación:
- `globals.css` → Import de Tailwind, variables CSS, estilos base

#### `src/assets/` — Recursos estáticos
Imágenes, iconos SVG, fuentes y otros recursos estáticos.

### 2.2. Flujo de Dependencias

Las dependencias entre capas son **unidireccionales** para mantener el aislamiento y facilitar el testing:

```
Components → Hooks → Services/API → Shared
```

**Reglas:**

1. **Components** pueden importar:
   - Hooks de su misma feature
   - Componentes de su misma feature
   - Componentes de `shared/components/ui/`
   - Utilidades de `shared/lib/`

2. **Hooks** pueden importar:
   - Services/API de su misma feature
   - Hooks de `shared/hooks/` (si existen)
   - Utilidades de `shared/lib/`

3. **Services/API** pueden importar:
   - Cliente HTTP de `shared/api/`
   - Tipos de su misma feature
   - Tipos de `shared/types/` (si existen)

4. **Features NO pueden importar entre sí.** Si necesitas lógica compartida, muévela a `shared/`.

**Ejemplo correcto:**
```tsx
// ✅ features/products/components/ProductList.tsx
import { useProducts } from '../api/useProducts'
import { Button } from '@/shared/components/ui/button'

// ❌ features/orders/components/OrderList.tsx
import { useProducts } from '@/features/products/api/useProducts' // NO
```

### 2.3. Routing

El routing se organiza de forma **centralizada** en `src/app/app.tsx`. Cada feature exporta sus páginas y layouts, y se registran en el router principal.

**Estructura típica:**
```tsx
// src/app/app.tsx
import { createBrowserRouter } from 'react-router'
import { ProductsPage } from '@/features/products/pages/ProductsPage'
import { CustomersPage } from '@/features/customers/pages/CustomersPage'

const router = createBrowserRouter([
  { path: '/', element: <DashboardPage /> },
  { path: '/products', element: <ProductsPage /> },
  { path: '/customers', element: <CustomersPage /> },
])
```

**Convenciones:**
- Cada feature tiene una carpeta `pages/` con sus páginas principales
- Las páginas son componentes que orquestan hooks y componentes de la feature
- Las rutas usan `kebab-case` en la URL (`/product-details`, no `/productDetails`)

### 2.4. Convenciones de Nombrado

| Elemento | Convención | Ejemplo |
|----------|------------|---------|
| Features (carpetas) | `kebab-case` | `auth-users`, `product-catalog` |
| Components | `PascalCase` | `UserProfile.tsx`, `ProductCard.tsx` |
| Hooks | `camelCase` con `use` prefix | `useAuth.ts`, `useProducts.ts` |
| Services/API | `camelCase` | `getUsers.ts`, `useProducts.ts` |
| Utils | `camelCase` | `formatDate.ts`, `cn.ts` |
| Types | `PascalCase` o `camelCase` | `User.ts` (tipo) o `user.types.ts` (archivo) |
| Archivos de test | Mismo nombre + `.test` | `ProductCard.test.tsx` |

## 3. Reglas de Codificación

### 3.1. Idioma
- Código: inglés
- Comentarios en el código y documentación: español
- UI: español de Ecuador

### 3.2. Manejo de Estado

**Regla general:** Usa el nivel de estado más bajo posible.

| Tipo de estado | Cuándo usar | Ejemplo |
|----------------|-------------|---------|
| **Estado local** (`useState`) | Estado que solo un componente necesita | Form inputs, toggles, UI state |
| **Estado de feature** (contexto de feature) | Estado compartido entre componentes de la misma feature | Filtros de una tabla, wizard steps |
| **Zustand** (estado global) | Estado que múltiples features necesitan | Autenticación, tema, preferencias de usuario |
| **React Query** | Estado de servidor (API data) | Lista de productos, datos de usuario |

**Evita:**
- ❌ Estado global para datos que deberían ser locales
- ❌ useEffect para derivar estado (usa useMemo o cálculos directos)
- ❌ Múltiples fuentes de verdad para el mismo dato

**Ejemplo correcto:**
```tsx
// ✅ Estado local para UI
const [isOpen, setIsOpen] = useState(false)

// ✅ React Query para datos de servidor
const { data: products } = useProducts()

// ✅ Zustand solo para estado verdaderamente global
const { user } = useAuthStore()
```

### 3.3. Formularios

Usa **React Hook Form** + **Zod** para todos los formularios.

**Patrón estándar:**
```tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
})

type FormData = z.infer<typeof schema>

export function LoginForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = (data: FormData) => {
    // Enviar datos
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('email')} />
      {errors.email && <span>{errors.email.message}</span>}
      {/* ... */}
    </form>
  )
}
```

**Reglas:**
- Define el schema con Zod ANTES del componente
- Usa `z.infer<typeof schema>` para tipar los datos del formulario
- Valida en cliente (Zod) Y servidor
- Muestra errores de forma accesible (aria-describedby)

### 3.4. Manejo de Errores

**Capas de manejo de errores:**

1. **Error boundaries** — Capturan errores de React en el árbol de componentes
   ```tsx
   <ErrorBoundary fallback={<ErrorScreen />}>
     <App />
   </ErrorBoundary>
   ```

2. **React Query** — Maneja errores de API automáticamente
   ```tsx
   const { data, error, isError } = useProducts()
   
   if (isError) return <ErrorMessage message={error.message} />
   ```

3. **Funciones async** — Try-catch para operaciones manuales
   ```tsx
   const handleSubmit = async (data: FormData) => {
     try {
       await api.post('/login', data)
     } catch (error) {
       toast.error('Error al iniciar sesión')
     }
   }
   ```

**Reglas:**
- ❌ NUNCA dejes promesas sin catch
- ❌ NUNCA muestres errores técnicos al usuario (stack traces, etc.)
- ✅ Muestra mensajes user-friendly
- ✅ Loguea errores técnicos para debugging

### 3.5. Variables de Entorno

Vite usa `import.meta.env` para variables de entorno.

**Convenciones:**
- Prefijo `VITE_` para variables de cliente (expuestas al navegador)
- Sin prefijo para variables de servidor (solo en build time)
- Usa `.env.local` para desarrollo (no commitear)
- Usa `.env.example` como plantilla (commitear)

**Ejemplo:**
```tsx
// ✅ Correcto
const apiUrl = import.meta.env.VITE_API_URL

// ❌ Incorrecto (no funcionará)
const apiUrl = process.env.API_URL
```

**Seguridad:**
- ❌ NUNCA pongas secrets (API keys, passwords) en variables `VITE_`
- ✅ Usa variables de servidor para secrets
- ✅ Valida que las variables requeridas existan al iniciar

### 3.6. Imports

- Usa aliases: `@/shared/...`, `@/features/...`
- Importa directamente, evita barrel files (index.ts) para mejorar tree-shaking
- Agrupa imports: React → Librerías → Shared → Feature → Relativos

**Ejemplo:**
```tsx
// ✅ Correcto
import { Button } from '@/shared/components/ui/button'
import { useProducts } from '../api/useProducts'

// ❌ Evitar (barrel files)
import { Button, Input, Select } from '@/shared/components/ui'
```

### 3.7. Verificación

Antes de entregar cualquier cambio de código, estos comandos deben pasar:

```bash
npx tsc -b     # typecheck (incluye los archivos de test)
npm run lint   # oxlint
npm test       # smoke tests con Vitest
npm run build  # tsc -b + vite build
```

**Tests:** los archivos de prueba viven junto al código que prueban (`Componente.test.tsx`) y corren en jsdom con React Testing Library. Por ahora son smoke tests: comprueban que la app y sus piezas montan sin errores, no el comportamiento de negocio. La configuración global está en `src/test/setup.ts` y las variables de entorno de prueba se definen en `test.env` de `vite.config.ts`.
