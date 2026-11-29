# Despliegue a producción (Vercel + MongoDB Atlas)

Lista para pasar la app a producción. Márcala conforme avances.

## 1. Base de datos de producción en Atlas

- [ ] Usa una base **distinta** a la de desarrollo, por ejemplo `hamburgueseria` en producción y
      `hamburgueseria-dev` en tu `.env.local`. Así las pruebas no ensucian los reportes de ventas.
- [ ] En **Database Access**, crea un usuario solo para la app con el rol *Read and write to any database*
      y una contraseña generada por Atlas.
- [ ] En **Network Access**, agrega `0.0.0.0/0`. Vercel no tiene IP fija; la seguridad la da el usuario y la contraseña.

## 2. Variables de producción en tu computadora

Crea el archivo `.env.production.local` (ya está ignorado por git, **nunca** lo subas):

```bash
MONGODB_URI=mongodb+srv://USUARIO:CONTRASENA@cluster0.xxxxx.mongodb.net/hamburgueseria?retryWrites=true&w=majority
JWT_SECRET=pega-aqui-64-caracteres-aleatorios
SEED_ADMIN_PASSWORD=una-contrasena-de-10-o-mas
SEED_COCINERO_PASSWORD=otra-contrasena-de-10-o-mas
```

Genera el `JWT_SECRET` (debe ser **distinto** al de desarrollo):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 3. Cargar el menú y los usuarios en producción

```bash
npm run seed:prod
```

Se niega a correr si las contraseñas tienen menos de 10 caracteres o son las de ejemplo.
Crea los índices, carga el menú y crea los usuarios `admin` y `cocinero`.

Para cambiar una contraseña después:

```bash
npm run cambiar-password -- admin NuevaContrasenaSegura --produccion
```

## 4. Comprobar antes de subir

```bash
npm run lint
npm test
npm audit --omit=dev --audit-level=high
npm run build
```

Los cuatro deben terminar sin errores. Es lo mismo que corre GitHub Actions.

## 5. Vercel

- [ ] **Add New > Project** e importa el repositorio desde GitHub.
- [ ] En **Settings > Environment Variables**, entorno *Production*, agrega solo `MONGODB_URI` y `JWT_SECRET`
      (los mismos de `.env.production.local`). Las `SEED_*` no hacen falta en Vercel.
- [ ] Deploy.

## 6. Verificar el sitio publicado

- [ ] `https://TU-APP.vercel.app/api/salud` responde `{"ok":true,"baseDeDatos":"conectada"}`.
      Si dice `sin conexión`, revisa `MONGODB_URI` y Network Access en Atlas.
- [ ] Entra como `admin` y como `cocinero` (en otra ventana o en incógnito) y haz un pedido completo:
      crear → imprimir tickets → enviar al parrillero → listo → entregado → revisar el reporte de ventas.
- [ ] `https://TU-APP.vercel.app/admin` sin sesión te regresa al login.
- [ ] En las herramientas del navegador (F12 > Red), la respuesta de la página trae las cabeceras
      `Content-Security-Policy`, `X-Frame-Options: DENY` y `Strict-Transport-Security`. Sirven de evidencia para las pruebas de seguridad.

## Qué cambia en producción

| Aspecto | Desarrollo | Producción |
|---|---|---|
| Cookie de sesión | `Secure` desactivado (http) | `Secure` activado (solo https) |
| Content-Security-Policy | No se aplica | Solo recursos del propio sitio |
| Índices de MongoDB | Se crean al arrancar | Los crea `npm run seed:prod` |
| Contraseñas iniciales | `admin123` / `cocina123` | Obligatorio 10+ caracteres |
| Cabecera `X-Powered-By` | — | Eliminada |
