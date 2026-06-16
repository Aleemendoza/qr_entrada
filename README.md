# EtherTickets MVP

MVP completo para vender entradas online con Mercado Pago, emitir tickets con QR unico y validar ingresos desde el navegador del celular.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL para Supabase
- Mercado Pago Checkout Pro
- Resend para email

## Flujos cubiertos

- Admin crea evento y tipos de entrada
- Publicacion de landing publica
- Comprador crea orden y es redirigido a Mercado Pago
- Webhook verifica pago aprobado e implementa idempotencia
- Generacion de tickets con token QR opaco
- Pantalla de ticket con QR visible
- Validador autenticado escanea o pega token manualmente
- Ticket pasa a `USED` y registra auditoria
- Reintento devuelve `already_used`

## Variables de entorno

Usar [.env.example](C:\Users\cecil\OneDrive\Documents\qr entrada\.env.example) como base.

## Setup local

1. Instalar dependencias: `npm install`
2. Generar cliente Prisma: `npm run db:generate`
3. Ejecutar migraciones: `npm run db:migrate`
4. Cargar seed: `npm run db:seed`
5. Levantar la app: `npm run dev`

## Usuarios seed

- Super admin: `owner@ethertickets.local` / `admin1234`
- Admin cliente: `admin@boxeo.local` / `admin1234`
- Validador: `puerta@boxeo.local` / `admin1234`

## Endpoints clave

- `POST /api/admin/events`
- `PATCH /api/admin/events/:id/publish`
- `POST /api/orders`
- `GET /api/mercadopago/payment-methods`
- `POST /api/webhooks/mercadopago`
- `POST /api/validator/validate`
- `GET /api/validator/search`

## Reglas implementadas

- No se emiten tickets por redirect del checkout
- El webhook es idempotente
- El stock se controla antes de crear la preferencia
- Las ordenes `PENDING` reservan stock por 15 minutos
- El QR usa token opaco no predecible
- El validador solo puede validar eventos asignados
- Hay modo manual para contingencia

## Deploy sugerido

1. Crear base PostgreSQL en Supabase
2. Configurar variables en Vercel
3. Configurar webhook de Mercado Pago apuntando a `/api/webhooks/mercadopago`
4. Configurar dominio y correo remitente en Resend
5. Ejecutar migraciones en produccion

## Testing

- `npm test`

Los tests incluidos cubren reglas de estado de pago y normalizacion de token QR. El siguiente paso recomendado es agregar Playwright con sandbox de Mercado Pago para los escenarios E2E reales.
