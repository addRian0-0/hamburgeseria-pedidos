# Guía: subir el proyecto a GitHub y activar las pruebas automáticas

Esta guía es para que tú hagas todo el proceso en GitHub. Sigue los pasos en orden.

## 0. Antes de empezar

Instala, si no los tienes:

- **Node.js 22 LTS**: https://nodejs.org (comprueba con `node -v`)
- **Git**: https://git-scm.com (comprueba con `git --version`)
- **VS Code**: https://code.visualstudio.com

Configura tu nombre en Git (solo una vez por computadora):

```bash
git config --global user.name "Tu Nombre"
git config --global user.email "tu-correo@ejemplo.com"
git config --global init.defaultBranch main
```

## 1. Descomprimir y probar en tu computadora

1. Descomprime `hamburgueseria-pedidos.zip` y abre la carpeta en VS Code.
2. Abre la terminal de VS Code (Ctrl + `) y ejecuta:

```bash
npm install
npm run test:unit
```

Deben pasar 52 pruebas. Luego `npm test` corre también las de integración
(la primera vez descarga MongoDB, ten paciencia).

## 2. Crear la base de datos en MongoDB Atlas

1. Entra a https://cloud.mongodb.com y crea una cuenta.
2. Crea un cluster **M0 (Free)**.
3. En **Database Access** crea un usuario con contraseña (guárdala).
4. En **Network Access** agrega `0.0.0.0/0` (necesario para que Vercel se conecte).
5. En **Database > Connect > Drivers** copia la cadena de conexión.
6. Copia `.env.example` como `.env.local` y pega la cadena en `MONGODB_URI`.
   Agrega el nombre de la base antes del `?`, por ejemplo `...mongodb.net/hamburgueseria?retryWrites=...`
7. En `JWT_SECRET` pon una cadena larga. Puedes generar una con:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

8. Carga el menú y los usuarios, y arranca la app:

```bash
npm run seed
npm run dev
```

Abre http://localhost:3000 y entra con `admin` / `admin123`. En otra ventana
(o en modo incógnito) entra con `cocinero` / `cocina123` y prueba el ciclo completo.

> `.env.local` **nunca** se sube a GitHub: ya está en `.gitignore`.

## 3. Crear el repositorio en GitHub

1. En https://github.com/new crea un repositorio llamado `hamburgueseria-pedidos`.
2. **No** marques "Add a README", ni .gitignore, ni licencia (ya vienen en el proyecto).
3. Puede ser privado; luego agregas a tu equipo en **Settings > Collaborators**.

## 4. Primer commit y push

En la terminal, dentro de la carpeta del proyecto:

```bash
git init
git add .
git status                 # revisa que NO aparezcan .env.local ni node_modules
git commit -m "Base del proyecto: Next.js, MongoDB, login por rol y pruebas"
git remote add origin https://github.com/TU-USUARIO/hamburgueseria-pedidos.git
git push -u origin main
```

La primera vez te pedirá iniciar sesión en GitHub (se abre el navegador).

## 5. Ver las pruebas automáticas (GitHub Actions)

1. En tu repositorio abre la pestaña **Actions**.
2. Verás el flujo **CI** corriendo: lint, pruebas, auditoría de dependencias y build.
3. Si sale ✅ verde, todo pasó. Si sale ❌, entra al paso que falló para ver el error.

Esto se repite solo en cada `git push` y en cada Pull Request. Las capturas de esta
pestaña sirven como evidencia para el reporte de ejecución y de regresión.

## 6. Registrar defectos con GitHub Issues

1. Ve a **Issues > Labels** y crea la etiqueta `defecto` (color rojo).
   Opcional: `severidad: crítica`, `severidad: alta`, etc.
2. En **Issues > New issue** elige **Reporte de defecto**: ya trae los campos
   (caso de prueba, RF, severidad, pasos, esperado, obtenido, evidencia).
3. Cuando el Desarrollador lo corrija, en el mensaje del commit escribe `Fix #N`
   (N = número del issue). GitHub lo cierra solo y queda ligado al cambio.

## 7. Trabajo en equipo (recomendado)

Para cada cambio, crea una rama, súbela y abre un Pull Request:

```bash
git checkout -b feature/tickets
# ...haces cambios...
git add .
git commit -m "Agrega impresión de tickets (RF-XX)"
git push -u origin feature/tickets
```

En GitHub aparece el botón **Compare & pull request**. Las pruebas corren en el PR
y, si pasan, lo fusionas a `main`.

## 8. Desplegar en Vercel

1. Entra a https://vercel.com con tu cuenta de GitHub.
2. **Add New > Project** e importa `hamburgueseria-pedidos`.
3. En **Environment Variables** agrega `MONGODB_URI` y `JWT_SECRET` (los mismos de `.env.local`).
4. **Deploy**. Cada push a `main` vuelve a desplegar automáticamente.
