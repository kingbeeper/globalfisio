# GlobalFisio

Sitio web y panel de administración de citas para una clínica de fisioterapia
en el barrio de Salamanca (Madrid).

Stack:
- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **Prisma** + **PostgreSQL** (Neon / Supabase)
- **Auth.js (NextAuth v5)** con credenciales
- **Resend** para emails transaccionales (opcional)

---

## Puesta en marcha

### 1) Variables de entorno

Copia `.env.example` a `.env` y rellénalo:

```bash
cp .env.example .env
```

Mínimo necesario:

- `DATABASE_URL` — string de conexión Postgres.
  Recomendado: crea una DB gratis en [Neon](https://neon.tech) y pega la URL
  (debe terminar en `?sslmode=require`).
- `AUTH_SECRET` — clave aleatoria larga. Genera una con:
  ```bash
  npx auth secret
  ```

Opcional:

- `RESEND_API_KEY` — para enviar emails reales al paciente y al admin.
  Sin esta clave, los emails se imprimen por consola.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — credenciales iniciales del admin
  (se aplican al sembrar la DB).

### 2) Base de datos

```bash
npx prisma migrate dev --name init   # crea tablas
npm run db:seed                      # crea usuario admin + 2 citas demo
```

### 3) Desarrollo

```bash
npm run dev -- -p 3001
```

- Sitio público: http://localhost:3001
- Panel admin: http://localhost:3001/admin
  (redirige a `/login` si no hay sesión)

Credenciales por defecto (cámbialas en producción):
```
admin@globalfisio.es / Admin1234!
```

---

## Estructura

```
app/
  page.tsx                    Landing pública
  login/page.tsx              Login del admin
  admin/
    layout.tsx                Sidebar + comprobación de sesión
    page.tsx                  Dashboard con KPIs
    citas/
      page.tsx                Listado filtrable
      nueva/page.tsx          Crear cita
      [id]/page.tsx           Editar cita
  api/auth/[...nextauth]/     Endpoints de NextAuth
components/
  Header / Hero / About …     Componentes del sitio público
  admin/
    Sidebar, MobileTopbar, KpiCards, Filters,
    AppointmentRow, AppointmentForm, StatusBadge, LoginForm
lib/
  prisma.ts                   Cliente Prisma (singleton)
  validators.ts               Esquemas Zod
  actions.ts                  Server actions (CRUD + auth)
  email.ts                    Resend wrapper (con fallback a consola)
  data.ts                     Datos estáticos (servicios, testimonios, contacto)
auth.ts                       Configuración de NextAuth
middleware.ts                 Protección de /admin
prisma/
  schema.prisma               Modelos User + Appointment
  seed.ts                     Crea admin + datos demo
```

## Scripts útiles

```bash
npm run dev              # arrancar dev server
npm run build            # build de producción
npm run db:push          # sincronizar schema sin migración (rápido en dev)
npm run db:migrate       # crear migración + aplicar
npm run db:seed          # ejecutar prisma/seed.ts
npm run db:studio        # abrir Prisma Studio (UI de la DB)
```

## Cambiar la contraseña del admin

```bash
ADMIN_EMAIL=tu@email.com ADMIN_PASSWORD='nueva-segura' npm run db:seed
```

(`upsert` no sobreescribe el hash si el usuario ya existe — bórralo primero
en Prisma Studio o cambia la lógica de `prisma/seed.ts` si quieres rotación).

## Despliegue

Stack en producción: **Netlify** (web + scheduled functions) + **Neon** (Postgres) + **Resend** (email).

Variables a configurar en Netlify (Site → Settings → Environment variables):
- `DATABASE_URL` — Neon endpoint **pooled** con `pgbouncer=true&connect_timeout=15`
- `DIRECT_URL` — Neon endpoint **directo** (sin `-pooler`), usado por `prisma migrate`
- `AUTH_SECRET`
- `AUTH_URL` — la URL pública del sitio (`https://xxx.netlify.app` o tu dominio)
- `RESEND_API_KEY`, `RESEND_FROM`, `ADMIN_NOTIFY_EMAIL`
- `ANTHROPIC_API_KEY` (opcional — sin esto chat público y copiloto admin quedan deshabilitados)
- `CRON_SECRET` — token compartido entre la scheduled function y `/api/cron/reminders`

El build de Netlify ejecuta `prisma migrate deploy && next build` (definido en `package.json#scripts.build`). La función `netlify/functions/cron-reminders.mts` se ejecuta cada hora y golpea el endpoint `/api/cron/reminders` con el `CRON_SECRET`.

Primera puesta en marcha (solo la primera vez, contra la DB de producción):
```bash
DATABASE_URL=... DIRECT_URL=... npm run db:seed
```
