# Hamburguesería · Sistema de pedidos

Aplicación web para registrar y atender pedidos de una hamburguesería, con dos paneles
(administrador y cocinero) que trabajan sobre la misma información.

Proyecto Integrador de Ingeniería de Pruebas · IPN UPIICSA · 6NM63.

## Tecnologías

Next.js 16 (frontend + API) · JavaScript · Tailwind CSS · MongoDB Atlas + Mongoose ·
JWT + bcryptjs · Jest + mongodb-memory-server · GitHub Actions · Vercel

## Requisitos

- Node.js 22 LTS
- Una base de datos en MongoDB Atlas (el plan gratuito M0 basta)

## Instalación

```bash
npm install
cp .env.example .env.local     # en Windows: copy .env.example .env.local
# edita .env.local con tu MONGODB_URI y un JWT_SECRET largo
npm run seed                   # carga el menú y crea los usuarios admin y cocinero
npm run dev                    # abre http://localhost:3000
```

Usuarios iniciales (cámbialos en `.env.local` antes del seed):

| Usuario    | Contraseña  | Panel   |
|------------|-------------|---------|
| `admin`    | `admin123`  | /admin  |
| `cocinero` | `cocina123` | /cocina |

## Scripts

| Comando                 | Qué hace                                         |
|-------------------------|--------------------------------------------------|
| `npm run dev`           | Servidor de desarrollo                           |
| `npm test`              | Todas las pruebas (unidad + integración)         |
| `npm run test:unit`     | Solo pruebas de unidad (no necesitan MongoDB)    |
| `npm run test:coverage` | Pruebas con reporte de cobertura en `coverage/`  |
| `npm run lint`          | Revisión de estilo con ESLint                    |
| `npm run seed`          | Carga el menú y los usuarios                     |
| `npm run seed:prod`     | Igual, con `.env.production.local` y contraseñas seguras |
| `npm run cambiar-password -- <usuario> <nueva>` | Cambia una contraseña |
| `npm run build`         | Compilación de producción                        |

Las pruebas de integración levantan un MongoDB temporal en memoria; la primera vez descargan
el binario de MongoDB (~100 MB), así que tardan un poco más.

## Producción

Ver [PRODUCCION.md](PRODUCCION.md). `GET /api/salud` indica si la app y la base de datos responden.

## Estructura

```
src/
  app/
    page.js                    Login
    admin/                     Panel del administrador
    cocina/                    Panel del cocinero
    api/
      auth/login|logout|me     Sesión con JWT en cookie httpOnly
      productos                Menú
      pedidos                  Crear y listar pedidos
      pedidos/[id]/estado      Cambiar el estado de un pedido
      reportes                 Ventas totales, por periodo y por día (solo admin)
    admin/reportes/            Pantalla del reporte de ventas
  lib/
    constantes.js              Roles, formas de pago, estados y transiciones
    pedidos.js                 Cálculo de importes y validaciones (sin BD)
    servicioPedidos.js         Lógica de pedidos y reporte de ventas con BD
    carrito.js                 Carrito del administrador (líneas personalizadas)
    reportes.js                Agrupación de ventas por día (zona horaria CDMX)
    auth.js                    Contraseñas, JWT y control de roles
  models/                      Usuario, Producto, Pedido, Contador (folios)
  data/menu.js                 Menú que carga el seed
  components/                  Tickets, riel de navegación, encabezado de cocina y dibujo de la hamburguesa
  lib/tiempo.js                Minutos de espera y semáforo (a tiempo, demorado, urgente)
__tests__/
  unit/                        Pruebas de unidad y seguridad
  integration/                 Pruebas de integración con MongoDB en memoria
.github/
  workflows/ci.yml             Lint, pruebas, auditoría y build en cada push
  ISSUE_TEMPLATE/defecto.yml   Plantilla para registrar defectos
```

## Ciclo de un pedido

```
pendiente ──(cocinero: enviar al parrillero)──▶ en_preparacion ──(cocinero: pedido listo)──▶ listo ──(admin: entregado)──▶ entregado
    │                                                │
    └──────────────(admin: cancelar)─────────────────┴──▶ cancelado
```

Cada cambio queda en `historial` con fecha y usuario, para la trazabilidad.
El panel del administrador consulta los pedidos cada 5 segundos y muestra un aviso cuando uno pasa a "listo".

## Menú

- **Hamburguesas:** Clásica, con Tocino, Hawaiana, de Pollo, de Atún, Doble y Especial. La base lleva
  queso, lechuga, jitomate, cebolla, pepinillos y aderezos (catsup, mayonesa, mostaza); cada ingrediente se puede quitar.
  Los chiles (en vinagre, toreados o chipotle) se agregan sin costo.
- **Papas y más:** papas a la francesa, papas especiales (con queso cheddar, tocino y jalapeños), papas curly y aros de cebolla.
- **Bebidas:** refresco, agua de sabor y malteada.

Los precios son simulados. Para cambiarlos, edita `src/data/menu.js` y vuelve a correr `npm run seed`.

## Pantallas

- **Caja (admin):** menú por categorías, orden tipo ticket a la derecha, forma de pago y botón
  "Confirmar y enviar a cocina". Al confirmar aparece el **número de pedido** en grande para dárselo
  al cliente y se imprimen los tickets. "En curso" muestra los pedidos en columnas
  (pendiente, en preparación, listo).
- **Cocina:** pantalla oscura con comandas en dos columnas (nuevas y en la plancha). Cada comanda
  marca los minutos de espera en verde (menos de 10), amarillo (10 a 19) o rojo (20 o más).
- **Reporte de ventas:** totales del periodo, ticket promedio, forma de pago, histórico y ventas por día.

## Personalizar productos

Cada producto del menú tiene `ingredientes` (los que se pueden **quitar**, sin costo) y `extras`
(los que se pueden **agregar**, con precio). Están en `src/data/menu.js`. Al tomar el pedido, cada
hamburguesa se agrega como una línea propia, y ahí se marcan los ingredientes que se quitan y los extras.
El servidor valida que solo se quiten ingredientes del producto y solo se agreguen extras permitidos,
y calcula el precio de los extras con el catálogo. Los cambios se ven en cocina y en los dos tickets.

## Tickets

Al confirmar un pedido se abre el diálogo de impresión del navegador (`window.print`) con dos
hojas: el ticket del cliente (productos, importe y forma de pago) y el de cocina (folio,
productos y especificaciones, sin precios). El botón "Imprimir tickets" de cada pedido en curso
permite reimprimirlos. El formato está pensado para papel térmico de 80 mm, pero funciona con
cualquier impresora o con "Guardar como PDF".

## Reporte de ventas

En el panel del administrador, el botón "Reporte de ventas" abre `/admin/reportes`. Muestra las
ventas del periodo elegido (con atajos para hoy, últimos 7 días y este mes), el desglose por día y
por forma de pago, y las ventas totales históricas. Solo se cuentan los pedidos **entregados**, y
el día se calcula con la hora de la Ciudad de México.
