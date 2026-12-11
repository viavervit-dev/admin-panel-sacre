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
- **Frontend**: React con TypeScript + Tailwind CSS
- **API**: Python con FastAPI (en otro repositorio, este proyecto consume la API)

### Contexto
- Idioma: español de Ecuador
- Alcance geográfico: Ecuador (envíos nacionales vía Servientrega + recargo)
- Moneda: USD (Ecuador usa dólar)

## Identidad de marca y estilo visual

### Fundamento

La identidad visual de Sacré nace de la espiritualidad del Sagrado Corazón, no de convenciones de marketing. La brújula es la mansedumbre y humildad del Corazón de Jesús (Mt 11,29): el diseño debe comunicar **caridad, dignidad y serenidad**, nunca espectáculo ni urgencia comercial. En el panel de administración la identidad se *respira* (acentos, tipografía, tono), no se impone: es una herramienta de trabajo al servicio de un fin sobrenatural.

### Simbolismo cromático (raíz litúrgica)

- **Rojo vivo** — amor, sangre, sacrificio (caridad ardiente de las llamas del Corazón). Color de máximo valor devocional: se reserva para la marca (logo, momentos clave). **No** se usa como color global de interfaz ni se confunde con el rojo funcional de errores/acciones destructivas, que es un asunto de usabilidad aparte.
- **Dorado sobrio (no metálico, no estridente)** — luz divina, solemnidad, alegría. En la liturgia el dorado distingue y ennoblece: en el panel cumple ese rol como acento de acción principal y estado activo de navegación.
- **Blanco / marfil cálido** — pureza, luz. Base neutra del panel (fondos, superficies), análoga al blanco litúrgico: campo sereno sobre el que un solo acento destaca.
- **Violeta** — preparación, penitencia. No es color de la marca; podría reservarse en el futuro para codificación funcional (p. ej. distinguir el catálogo mayorista) si hace falta, nunca decorativo.
- Verdes y otros colores: solo semánticos (éxito, advertencia, información). Los estados funcionales tienen precedencia sobre la marca.

### Personalidad y estilo

- Sereno, cálido, digno, preciso. Densidad de información alta con jerarquía tranquila: espacio en blanco, tipografía antes que ornamento.
- **Tipografía**: sans moderna y neutra para datos y UI (Geist, ya instalada); un aire clásico/editorial reservado a logotipo y títulos de marca. Los tokens definitivos viven en `src/styles/`, no en este documento.
- **Iconografía**: Lucide, trazo fino, uso funcional. Nada de filigrana barroca, marcos ornamentales ni imágenes sagradas como decoración.

### Tratamiento de lo sagrado

Los productos son artículos devocionales (imágenes del Sagrado Corazón, santos, sacramentales):
- Las imágenes sagradas se muestran con respeto: sin cortes que des figuren, sin overlays que las degraden, como contenido en su tamaño digno.
- Nunca usar símbolos sagrados como mascota, emoji decorativo o adorno de UI.
- El corazón del Sagrado Corazón no se confunde con el corazón romántico/genérico.

### Tono de voz (UI)

- Español de Ecuador, claro y humano; tratamiento respetuoso, cercano sin familiaridad.
- Sin lenguaje de marketing ni urgencia artificial ("¡oferta!", cuentas regresivas, presiones de compra). Aquí no se vende: se gestiona el sostenimiento de un apostolado.
- "Sacré" siempre con tilde; mayúsculas respetuosas para referencias divinas (Dios, Jesús, Corazón de Jesús).

### Haz / No haz

| Haz | No hagas |
|---|---|
| Campos neutros cálidos con un acento dorado puntual | Fondo rojo, dorado en superficies grandes, rojo devocional en estados de error |
| Claridad y densidad de herramienta profesional | Ornamento religioso visual, "estética de estampa" |
| La marca aparece donde importa (logo, acción primaria, momentos de éxito) | La marca en cada píxel |
| Respeto visual hacia cada artículo devocional | Tratar lo sagrado como mercancía (thumbnails degradantes, emojis piadosos) |

## Arquitectura
- **Este repositorio**: Frontend del panel de administración (React + TypeScript + Tailwind)
- **API backend**: Python + FastAPI en otro repositorio (este frontend consume sus endpoints)
- **Tipo**: Admin panel (interfaz web de administración)
