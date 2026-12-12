# Despliegue en producción

Cada versión de la web es una release de GitHub. Al publicarla, GitHub construye las imágenes y las sube a GHCR. En el servidor, `./deploy.sh VERSIÓN` descarga esa versión, copia la base de datos y la arranca.

Visitante → Cloudflare (HTTPS) → nginx del servidor (HTTPS) → `127.0.0.1:8081` (contenedor web) → contenedor API → PostgreSQL central (otro contenedor).

La guía supone Ubuntu o Debian, con nginx instalado en el servidor y PostgreSQL 17 o posterior en Docker. El usuario `esoliupo` solo puede entrar en su propia base de datos, y cada aplicación habla con PostgreSQL por su propia red privada.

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

## 2. PostgreSQL central y red privada

Crea la red privada entre esta aplicación y PostgreSQL:

```bash
docker network create --internal esoliupo-db
```

### Si PostgreSQL ya está en marcha

En su `docker-compose.yml`, añade la red a su servicio, conservando las que ya tenga. Si no tenía ninguna y otras aplicaciones lo usan, incluye también `default`:

```yaml
services:
  postgres:
    networks:
      default:
      esoliupo-db:
        aliases:
          - postgres

networks:
  esoliupo-db:
    external: true
```

Al aplicarlo con `docker compose up -d`, PostgreSQL se reinicia unos segundos.

### Si todavía no existe

Crea una carpeta fuera de este proyecto, por ejemplo `/opt/postgres`, con este `docker-compose.yml`:

```yaml
services:
  postgres:
    image: postgres:17-alpine
    container_name: postgres
    restart: unless-stopped
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?Falta POSTGRES_PASSWORD}
    volumes:
      - data:/var/lib/postgresql/data
    networks:
      esoliupo-db:
        aliases:
          - postgres
    healthcheck:
      test: ['CMD', 'pg_isready', '-U', 'postgres']
      interval: 10s
      timeout: 5s
      retries: 6

networks:
  esoliupo-db:
    external: true

volumes:
  data:
```

Dentro de esa carpeta, genera la contraseña de administrador y arráncalo:

```bash
(umask 077; echo "POSTGRES_PASSWORD=$(openssl rand -hex 24)" > .env)
```

```bash
docker compose up -d --wait
```

No publiques el puerto 5432: no hace falta. Para cada aplicación nueva, crea otra red y añádela aquí.

## 3. Crear el usuario y la base de datos

Si tu contenedor o su administrador no se llaman `postgres`, cámbialo en estos comandos. Genera la contraseña de la aplicación y guárdala:

```bash
openssl rand -hex 24
```

Abre PostgreSQL:

```bash
docker exec -it postgres psql -U postgres
```

Dentro, ejecuta esto. `\password` pedirá la contraseña sin dejarla en el historial:

```sql
CREATE ROLE esoliupo LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE CONNECTION LIMIT 20;
\password esoliupo
CREATE DATABASE esoliupo OWNER esoliupo;
REVOKE ALL ON DATABASE esoliupo FROM PUBLIC;
```

Para cada aplicación, repite estos pasos con otro nombre. El `REVOKE` impide que unas entren en las bases de las otras.

## 4. Recuperar los datos antiguos

Solo si hiciste el paso 1. Debe hacerse con la base nueva todavía vacía:

```bash
docker exec -i postgres pg_restore -U postgres --role=esoliupo -d esoliupo --no-owner --no-acl --exit-on-error < ~/esoliupo-antigua.dump
```

## 5. Configuración

Toda la configuración está en un único archivo, `.env`, en la raíz del proyecto. Actualiza el código y, si no existe, créalo:

```bash
cp -n .env.example .env && chmod 600 .env
```

Cambia estas variables. El resto puede quedarse como en el ejemplo:

| Variable | Valor |
|---|---|
| `DATABASE_URL` | `postgresql://esoliupo:CONTRASEÑA@postgres:5432/esoliupo?schema=public&connection_limit=10`, con la contraseña del paso 3 |
| `TRUST_PROXY` | `2` |
| `JWT_SECRET` | Resultado de `openssl rand -hex 48`. Si ya había uno, consérvalo o se cerrarán todas las sesiones |
| `CORS_ORIGIN` y `SITE_URL` | `https://esoliupo.org`, sin barra final |
| `VITE_API_URL` | `/api` |
| `GOOGLE_CLIENT_ID` y `VITE_GOOGLE_CLIENT_ID` | El mismo ID de cliente de Google en los dos |
| `GMAIL_OAUTH_*` | Los del correo. Vacíos, no se envía ninguno |
| `SEED_ADMIN_PASSWORD` | Solo para una instalación nueva |

Deja `APP_VERSION` vacío: lo rellena `deploy.sh`.

`NODE_ENV` y `PORT` no hace falta cambiarlos: Docker los fija en producción. Si una contraseña lleva `$`, ponla entre comillas simples.

Si falta algo obligatorio, la API no arranca y dice qué es. En Google Cloud, añade tu dominio a los orígenes autorizados.

## 6. Publicar y arrancar una versión

### Preparar GitHub, una sola vez

1. En el repositorio, ve a Settings → Secrets and variables → Actions → **Variables** y crea `VITE_GOOGLE_CLIENT_ID` con el ID de cliente de Google. No es secreto: acaba dentro de la web.
2. Tras la primera release aparecerán los paquetes `esoliupo-api` y `esoliupo-web` en tu perfil, en «Packages». Si son privados, en el servidor inicia sesión con un token de GitHub con permiso `read:packages`:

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

Por defecto copia la base `esoliupo` del contenedor `postgres` con el usuario `postgres`. Si los tuyos se llaman de otra forma, añade `DB_CONTAINER`, `DB_ADMIN_USER` o `DB_NAME` al `.env`.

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
docker exec -i postgres pg_restore -U postgres -d esoliupo --clean --if-exists --no-owner --role=esoliupo < backups/antes-de-1.1.0-FECHA.dump
```

## 7. Cloudflare y nginx del servidor

### En Cloudflare

1. Añade `esoliupo.org` y comprueba que se copian los registros de correo (MX y TXT). Después cambia los servidores DNS donde esté registrado el dominio.
2. Crea dos registros A, `@` y `*`, con la IP del servidor y la nube naranja activada.
3. En SSL/TLS elige **Full (strict)**. En «Origin Server» crea un certificado para `esoliupo.org` y `*.esoliupo.org` e instálalo en nginx.
4. Activa «Always Use HTTPS». Deja desactivados Rocket Loader, la ofuscación de correos y Web Analytics, y no uses «Cache Everything».

### En nginx

La configuración del servidor se gestiona aparte. Para esta aplicación debe incluir lo siguiente.

La IP real de los visitantes, una vez para todas las plataformas, en `/etc/nginx/conf.d/cloudflare.conf`. Sin esto, los límites contra abusos tratarían a muchos visitantes como uno solo. Compara la lista con la [oficial](https://www.cloudflare.com/ips/):

```nginx
set_real_ip_from 173.245.48.0/20;
set_real_ip_from 103.21.244.0/22;
set_real_ip_from 103.22.200.0/22;
set_real_ip_from 103.31.4.0/22;
set_real_ip_from 141.101.64.0/18;
set_real_ip_from 108.162.192.0/18;
set_real_ip_from 190.93.240.0/20;
set_real_ip_from 188.114.96.0/20;
set_real_ip_from 197.234.240.0/22;
set_real_ip_from 198.41.128.0/17;
set_real_ip_from 162.158.0.0/15;
set_real_ip_from 104.16.0.0/13;
set_real_ip_from 104.24.0.0/14;
set_real_ip_from 172.64.0.0/13;
set_real_ip_from 131.0.72.0/22;
set_real_ip_from 2400:cb00::/32;
set_real_ip_from 2606:4700::/32;
set_real_ip_from 2803:f800::/32;
set_real_ip_from 2405:b500::/32;
set_real_ip_from 2405:8100::/32;
set_real_ip_from 2a06:98c0::/29;
set_real_ip_from 2c0f:f248::/32;
real_ip_header CF-Connecting-IP;
```

Y estas líneas en el bloque de `esoliupo.org`:

```nginx
client_max_body_size 10m;

location / {
    proxy_pass http://127.0.0.1:8081;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

No hace falta un bloque para `/api`: lo separa el nginx del contenedor. Redirige `www.esoliupo.org` a `esoliupo.org` y rechaza los subdominios que no existan, porque el `*` los acepta todos.

```bash
sudo nginx -t && sudo systemctl reload nginx
```

## 8. Copias de seguridad

Prueba primero a mano y guarda copias también fuera del servidor:

```bash
sudo install -d -m 700 /var/backups/esoliupo
```

En `sudo crontab -e`, cada noche y conservando 14 días:

```cron
30 3 * * * docker exec postgres pg_dump -U postgres -Fc esoliupo > /var/backups/esoliupo/bd-$(date +\%F).dump && find /var/backups/esoliupo -name 'bd-*.dump' -mtime +14 -delete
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

1. Con la web abierta y en HTTPS, entra en [Google Search Console](https://search.google.com/search-console) y añade la propiedad de dominio `esoliupo.org`.
2. Copia el registro TXT que te da y añádelo en el DNS de Cloudflare. Después pulsa «Verificar».
3. En «Sitemaps», envía `https://esoliupo.org/sitemap.xml`.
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
