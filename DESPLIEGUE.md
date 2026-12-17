# Despliegue en producción

Cada versión de la web es una release de GitHub. Al publicarla, GitHub construye las imágenes y las sube a GHCR. En el servidor, `./deploy.sh VERSIÓN` descarga esa versión, copia la base de datos y la arranca.

Visitante → Cloudflare (HTTPS) → nginx del servidor (HTTPS) → `127.0.0.1:8081` (contenedor web) → contenedor API → PostgreSQL de la máquina.

La guía supone Ubuntu o Debian, con nginx y PostgreSQL instalados directamente en el servidor, y Docker para las aplicaciones. El usuario `esoliupo` solo puede entrar en su propia base de datos, `db_web`.

## 1. Si ya hay una versión en marcha, guarda sus datos

Hazlo **antes** de actualizar el código. Para la API y copia la base de datos antigua:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production stop web api
```

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -Fc --no-owner --no-acl "$POSTGRES_DB"' > ~/esoliupo-antigua.dump
```

Comprueba que la copia no está vacía:

```bash
ls -lh ~/esoliupo-antigua.dump
```

No uses nunca `down -v`: borra las fotos subidas. Mantén la misma carpeta del proyecto, porque el volumen de fotos lleva su nombre.

## 2. PostgreSQL de la máquina

PostgreSQL está instalado directamente en el servidor, fuera de Docker. Los contenedores llegan a él por la red de Docker `red_apps` (`172.20.0.0/24`): PostgreSQL escucha en su puerta, `172.20.0.1`.

Si la red todavía no existe, créala:

```bash
docker network create --subnet 172.20.0.0/24 --gateway 172.20.0.1 red_apps
```

Busca los archivos de configuración de PostgreSQL:

```bash
sudo -u postgres psql -Atc 'SHOW config_file' -c 'SHOW hba_file'
```

En el primero (`postgresql.conf`), que escuche solo en la máquina y en esa red:

```
listen_addresses = 'localhost,172.20.0.1'
```

Al final del segundo (`pg_hba.conf`), permite solo a esta aplicación, solo desde esa red y solo con contraseña:

```
host    db_web      esoliupo    172.20.0.0/24    scram-sha-256
```

Al arrancar el servidor, PostgreSQL puede iniciarse antes que Docker, cuando `172.20.0.1` aún no existe. Entonces solo escucharía en `localhost` y la web no podría conectar. Para evitarlo, permite escuchar en una IP que todavía no está:

```bash
echo 'net.ipv4.ip_nonlocal_bind = 1' | sudo tee /etc/sysctl.d/90-postgres-docker.conf && sudo sysctl --system
```

Reinicia PostgreSQL:

```bash
sudo systemctl restart postgresql
```

Si usas `ufw`, deja pasar a esa red:

```bash
sudo ufw allow from 172.20.0.0/24 to 172.20.0.1 port 5432 proto tcp
```

## 3. Crear el usuario y la base de datos

Genera la contraseña de la aplicación y guárdala:

```bash
openssl rand -hex 24
```

Abre PostgreSQL:

```bash
sudo -u postgres psql
```

Dentro, ejecuta esto. `\password` pedirá la contraseña sin dejarla en el historial:

```sql
CREATE ROLE esoliupo LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE CONNECTION LIMIT 20;
\password esoliupo
CREATE DATABASE db_web OWNER esoliupo;
REVOKE ALL ON DATABASE db_web FROM PUBLIC;
```

Para cada aplicación, repite estos pasos con otro nombre, añade su línea en `pg_hba.conf` y conecta su contenedor a `red_apps`. El `REVOKE` impide que unas entren en las bases de las otras.

## 4. Recuperar los datos antiguos

Solo si hiciste el paso 1. Debe hacerse con la base nueva todavía vacía:

```bash
sudo -u postgres pg_restore --role=esoliupo -d db_web --no-owner --no-acl --exit-on-error < ~/esoliupo-antigua.dump
```

## 5. Configuración

Toda la configuración está en un único archivo, `.env`, en la raíz del proyecto. Actualiza el código y, si no existe, créalo:

```bash
cp -n .env.example .env && chmod 600 .env
```

El ejemplo ya trae los valores de producción. Cambia solo estos:

| Variable | Valor |
|---|---|
| `DATABASE_URL` | Sustituye `change-me` por la contraseña del usuario `esoliupo` del paso 3 |
| `JWT_SECRET` | Resultado de `openssl rand -hex 48`. Si ya había uno, consérvalo o se cerrarán todas las sesiones |
| `GOOGLE_CLIENT_ID` | El ID de cliente de Google. Lo usan la API y la web |
| `GMAIL_OAUTH_*` | Los del correo. Vacíos, no se envía ninguno |
| `SEED_ADMIN_PASSWORD` | Solo para una instalación nueva: resultado de `openssl rand -base64 24`. Bórrala después de crear el administrador |

Deja `APP_VERSION` vacío: lo rellena `deploy.sh`. Si una contraseña lleva `$`, ponla entre comillas simples.

Si falta algo o sigue con el valor de ejemplo, la API no arranca y dice qué es. En Google Cloud, añade `https://esoliupo.es` a los orígenes autorizados de tu ID de cliente.

En tu ordenador, el `.env` de desarrollo es distinto: `NODE_ENV=development`, la base de datos en `localhost`, `CORS_ORIGIN` y `SITE_URL` en `http://localhost:5173` y `VITE_API_URL="http://localhost:4000/api"`.

## 6. Publicar y arrancar una versión

### Acceso a las imágenes

No hace falta configurar nada en GitHub: las imágenes no llevan datos de configuración, y la web lee el ID de Google del `.env` del servidor al arrancar.

Tras la primera release aparecerán los paquetes `esoliupo-api` y `esoliupo-web` en tu perfil, en «Packages». Si son privados, en el servidor inicia sesión con un token de GitHub con permiso `read:packages`:

```bash
docker login ghcr.io -u davgarbla11
```

### Publicar una versión

En GitHub, Releases → «Draft a new release». Crea una etiqueta con la versión, por ejemplo `v1.0.0`, y pulsa «Publish release». En la pestaña Actions verás cómo se construyen las imágenes; tarda unos minutos.

Usa versiones como `v1.2.0`: la última cifra para arreglos, la del medio para novedades y la primera para cambios grandes. La versión aparece en el pie de la web.

### Desplegarla en el servidor

En el servidor solo hacen falta este repositorio (por `docker-compose.prod.yml` y `deploy.sh`) y el `.env`. Desde la carpeta del proyecto:

```bash
git pull && ./deploy.sh 1.0.0
```

El script:

1. Descarga las imágenes de esa versión. Si no existen, se para sin tocar nada.
2. Guarda una copia de la base de datos en `backups/`. Si falla, se para.
3. Apunta la versión en `APP_VERSION` del `.env` y arranca los contenedores. Las migraciones se aplican solas.
4. Comprueba que la API responde con la versión nueva.

La copia la hace `pg_dump` como usuario `postgres`, así que el script puede pedirte tu contraseña de `sudo`. El nombre de la base lo saca de `DATABASE_URL`. Si su administrador no se llama `postgres`, indícalo en `DB_ADMIN_USER` en el `.env`. Si algún día PostgreSQL pasa a un contenedor, indica su nombre en `DB_CONTAINER`.

Solo en una instalación **nueva**, crea el administrador (si ya existía, esto le cambiaría la contraseña):

```bash
docker compose -f docker-compose.prod.yml exec api node prisma/seed.js
```

### Volver a una versión anterior

```bash
./deploy.sh 1.0.0
```

Si la versión nueva cambió la base de datos, restaura antes la copia que hizo el script al desplegarla:

```bash
sudo -u postgres pg_restore -d db_web --clean --if-exists --no-owner --role=esoliupo < backups/antes-de-1.1.0-FECHA.dump
```

## 7. Cloudflare y nginx del servidor

La configuración de nginx está en `deploy/nginx/`:

| Archivo | Destino | Para qué |
|---|---|---|
| `cloudflare-realip.conf` | `/etc/nginx/conf.d/` | Tomar la IP real del visitante de Cloudflare, solo si la conexión viene de Cloudflare |
| `esoliupo-tls.conf` | `/etc/nginx/snippets/` | Cifrado y certificados, y exigir el certificado de cliente de Cloudflare |
| `00-default.conf` | `/etc/nginx/sites-available/` | Rechazar cualquier dominio que no sea uno de los tuyos |
| `esoliupo.es.conf` | `/etc/nginx/sites-available/` | La web: redirecciones, límites de peticiones y paso al contenedor |

Qué consigue:

- Solo acepta conexiones de Cloudflare: el cortafuegos filtra sus IP, y nginx exige el certificado de cliente de Cloudflare («Authenticated Origin Pulls»). Quien descubra la IP del servidor no puede saltarse Cloudflare.
- Rechaza los dominios desconocidos sin enseñar ningún certificado, y `www` redirige a `esoliupo.es`.
- Solo TLS 1.2 y 1.3, con cifrados modernos.
- Límites por IP: 10 intentos de acceso por minuto (con margen de 20) y 30 peticiones por segundo al resto de la API. Al superarlos responde 429.
- Rechaza métodos que la web no usa y rutas a archivos ocultos como `/.env` o `/.git`.
- No acepta cabeceras de IP falsas: reemplaza `X-Forwarded-For` por la IP real.

Los límites son por IP. En el campus, muchos estudiantes comparten la misma IP, así que son holgados a propósito.

### En Cloudflare

1. Comprueba que `esoliupo.es` está activo en Cloudflare y que existen dos registros A, `@` y `*`, con la IP del servidor y la nube naranja.
2. En SSL/TLS → Origin Server, pulsa «Create Certificate» para `esoliupo.es` y `*.esoliupo.es`. Copia el certificado y la clave privada: la clave solo se muestra una vez.
3. En SSL/TLS → Overview, elige **Full (strict)**.
4. Activa «Always Use HTTPS». Deja desactivados Rocket Loader, la ofuscación de correos y Web Analytics, y no uses «Cache Everything».
5. En SSL/TLS → Origin Server, activa «Authenticated Origin Pulls». Cloudflare empezará a presentar su certificado de cliente. Hazlo antes de configurar nginx, que lo exigirá.

### En el servidor

**1. Certificados.** Guarda el certificado y la clave de Cloudflare, y descarga su autoridad para los certificados de cliente:

```bash
sudo install -d -m 700 /etc/ssl/cloudflare
```

```bash
sudo nano /etc/ssl/cloudflare/esoliupo.es.pem
```

```bash
sudo nano /etc/ssl/cloudflare/esoliupo.es.key
```

```bash
sudo curl -fsSo /etc/ssl/cloudflare/authenticated_origin_pull_ca.pem https://developers.cloudflare.com/ssl/static/authenticated_origin_pull_ca.pem
```

```bash
sudo chmod 600 /etc/ssl/cloudflare/*
```

**2. Copia los archivos y quita el sitio de ejemplo de nginx**, que también quiere ser el sitio por defecto:

```bash
cd /opt/esoliupo-web/deploy/nginx && sudo cp cloudflare-realip.conf /etc/nginx/conf.d/ && sudo install -D -m 644 esoliupo-tls.conf /etc/nginx/snippets/esoliupo-tls.conf && sudo cp 00-default.conf esoliupo.es.conf /etc/nginx/sites-available/
```

```bash
sudo rm -f /etc/nginx/sites-enabled/default && sudo ln -sf /etc/nginx/sites-available/00-default.conf /etc/nginx/sites-available/esoliupo.es.conf /etc/nginx/sites-enabled/
```

**3. Comprueba y aplica.** `http2 on` necesita nginx 1.25.1 o posterior (`nginx -v`):

```bash
sudo nginx -t && sudo systemctl reload nginx
```

**4. Comprueba la web** abriendo `https://esoliupo.es`. Si da un error 400, «Authenticated Origin Pulls» no está activado en Cloudflare.

Las IP de Cloudflare cambian muy de vez en cuando. Revisa una vez al año que `cloudflare-realip.conf` y los conjuntos de tu cortafuegos coinciden con la [lista oficial](https://www.cloudflare.com/ips/).

## 8. Copias de seguridad

Prueba primero a mano y guarda copias también fuera del servidor:

```bash
sudo install -d -m 700 /var/backups/esoliupo
```

En `sudo crontab -e`, cada noche y conservando 14 días:

```cron
30 3 * * * su postgres -c 'pg_dump -Fc db_web' > /var/backups/esoliupo/bd-$(date +\%F).dump && find /var/backups/esoliupo -name 'bd-*.dump' -mtime +14 -delete
```

Las fotos están en el volumen de Docker terminado en `_uploads`; inclúyelo en tus copias.

## 9. Datos legales y RGPD

Los datos de la asociación que aparecen en las páginas legales están en `frontend/src/config/site.ts`. Si cambian, edítalos y vuelve a construir el contenedor.

Si cambias los textos de forma relevante, actualiza la fecha en ese archivo y `LEGAL_VERSION` en `api/lib/legal.js`: los socios tendrán que aceptarlos de nuevo al entrar.

La política promete conservar los datos 12 meses como máximo. Revísalo cada mes: sin `--apply` solo muestra lo que se borraría.

```bash
docker compose -f docker-compose.prod.yml exec api node scripts/privacy-cleanup.js
```

Si alguien pide suprimir sus datos (hay un mes para responder), su cuenta debe estar dada de baja:

```bash
docker compose -f docker-compose.prod.yml exec api node scripts/erase-user.js correo@ejemplo.com
```

Añade `--apply` a cualquiera de los dos para borrar de verdad. No se puede deshacer, y las copias de seguridad los conservan hasta que caducan.

También quedan tareas fuera de la web: aceptar el contrato de encargado del tratamiento del hosting, de Google Workspace y de Cloudflare, guardar un registro de actividades de tratamiento y que alguien con conocimientos jurídicos revise los textos.

## 10. Aparecer en Google

1. Con la web abierta y en HTTPS, entra en [Google Search Console](https://search.google.com/search-console) y añade la propiedad de dominio `esoliupo.es`.
2. Copia el registro TXT que te da y añádelo en el DNS de Cloudflare. Después pulsa «Verificar».
3. En «Sitemaps», envía `https://esoliupo.es/sitemap.xml`.
4. En «Inspección de URLs», pide la indexación de la portada y de `/actividades`.

Suele tardar entre unos días y varias semanas. El modo mantenimiento debe estar desactivado.

## Actualizar más adelante

Publica una release nueva y, en el servidor, ejecuta `git pull && ./deploy.sh` con su versión. Para ver errores:

```bash
docker compose -f docker-compose.prod.yml logs --tail 100 api
```

Las copias de `backups/` no se borran solas. Elimina de vez en cuando las antiguas.

## Cuando todo funcione

La base antigua sigue en su contenedor y en su volumen `_pgdata`. Déjala unos días como respaldo y bórrala después.
