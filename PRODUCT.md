# Sacré — Panel de Administración

## Usuario primario

**Administradores y operadores del apostolado Sacré** que gestionan la tienda virtual desde un panel de administración. Su trabajo incluye:

- Gestionar **dos catálogos de productos**:
  - **Productos generales**: visibles para todos los clientes en la tienda pública
  - **Productos mayoristas**: exclusivos, asociados a clientes mayoristas específicos
- Administrar **dos tipos de clientes**:
  - **Clientes regulares**: fieles católicos, dirigentes religiosos, personas de buena voluntad que compran productos estándar
  - **Clientes mayoristas**: instituciones o personas con acuerdo comercial que acceden a productos mayoristas bajo pedido
- Clasificar productos por categorías
- Procesar y dar seguimiento a órdenes
- Administrar inventario (incluyendo productos de fabricación propia)
- Atender consultas y gestionar relaciones con clientes mayoristas

## Qué hace posible

El admin panel hace posible la operación de la tienda virtual Sacré, que a su vez **sostiene económicamente el apostolado** dedicado al Sagrado Corazón de Jesús.

**Sacré** (del francés "sagrado") es un apostolado autosustentable con dos líneas de negocio:

1. **Tienda pública**: productos generales accesibles para todos los clientes
2. **Venta mayorista**: productos exclusivos comercializados bajo acuerdo comercial con clientes específicos

**Características diferenciales**:
- No es una tienda religiosa genérica: es una iniciativa apostólica donde el propósito evangelizador > el modelo comercial
- **Fabricación propia**: algunos productos son elaborados por Sacré (aplica tanto a productos generales como mayoristas)
- **Productos exclusivos**: los productos mayoristas solo se venden a clientes específicos bajo acuerdo
- **Curaduría doctrinal**: cada producto está alineado al propósito del apostolado
- **Clasificación por categorías**: los productos se organizan por categorías

## Restricciones duraderas

### Doctrinales
- Alineación total con la doctrina de la Iglesia Católica
- Todo contenido debe reflejar el propósito apostólico
- Nada que contradiga el alineamiento de Sacré puede usarse en el proyecto
- Sacré siempre lleva tilde en la E

### Modelo de negocio
- Dos catálogos claramente separados: general y mayorista
- Productos mayoristas solo visibles para clientes mayoristas asociados
- Productos exclusivos requieren acuerdo comercial
- Fabricación propia distingue algunos productos (origen "Sacré" vs. terceros)
- Clasificación por categorías (definición pendiente)

### Stack tecnológico
- **Frontend**: React con TypeScript + Tailwind CSS + shadcn/ui
- **API**: Python con FastAPI (en otro repositorio, este proyecto consume la API)

### Contexto
- Idioma: español de Ecuador
- Alcance geográfico: Ecuador (envíos nacionales vía Servientrega + recargo)
- Moneda: USD (Ecuador usa dólar)

## Arquitectura
- **Este repositorio**: Frontend del panel de administración (React + TypeScript + Tailwind)
- **API backend**: Python + FastAPI en otro repositorio (este frontend consume sus endpoints)
- **Tipo**: Admin panel (interfaz web de administración)
