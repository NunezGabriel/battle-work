# Battle Work

App para registrar a qué trabajos postulas y seguir en qué fase va cada proceso.

## Levantarla

Solo necesitas Docker Desktop abierto.

```powershell
docker compose up -d --build
```

Abre <http://localhost:4200> y crea tu cuenta.

La primera vez en otra computadora, antes copia `.env.example` a `.env` y pon tus propios valores.

## Otros comandos

| Para | Comando |
|---|---|
| Ver si todo está sano | `docker compose ps` |
| Ver los registros del backend | `docker compose logs -f backend` |
| Apagar (los datos se conservan) | `docker compose down` |
| Apagar y **borrar todos los datos** | `docker compose down -v` |

Después de cambiar código, vuelve a correr `docker compose up -d --build`. Los tests del backend se ejecutan en ese paso: si fallan, no se construye.

## Publicarla en internet (Render + Neon)

La base va en Neon. El backend (Docker) y el frontend (sitio estático) van en Render, y los crea `render.yaml`. Sigue este orden: la migración necesita que la base de Neon esté vacía.

1. **Neon:** crea un proyecto con Postgres 18 en la región AWS US East 1 (N. Virginia). En **Connect**, copia la cadena de conexión con la contraseña visible.
2. **Tus datos:** con la app local encendida, corre esto y pega la cadena. Solo lee tu base local y al final te dice qué pedirá Render.
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts\migrar-a-neon.ps1
   ```
3. **GitHub:** sube esta carpeta a un repositorio privado.
4. **Render:** New > Blueprint, elige el repositorio y escribe `DB_HOST` y `DB_PASSWORD`.
5. **Revisa la dirección del backend:** si `battle-work-api` no quedó en `https://battle-work-api.onrender.com`, pon la dirección real en `destination`, dentro de `render.yaml`, y súbelo.

Después, cada `git push` vuelve a publicar la app. La base local y la de Neon quedan separadas: lo que registres en una no aparece en la otra.

Si el script dice que la base de Neon ya tiene tablas, es porque el backend arrancó antes o porque ya la migraste. No la pisa: para repetir la carga hay que borrar esa base en Neon y crearla otra vez con el mismo nombre.

## Cómo está armado

| Carpeta | Qué es |
|---|---|
| `frontend/` | Angular 22, servido por nginx, que también reenvía `/api` al backend |
| `backend/` | API con Spring Boot 4.2 y Java 25 |
| `render.yaml` | Qué servicios crea Render |
| `scripts/` | Migración de la base local a Neon |
| `docs/DECISIONS.md` | Por qué está hecho así |

La base de datos es PostgreSQL 18. Desde tu computadora te conectas a `localhost:5433`, base y usuario `battlework`, con la `DB_PASSWORD` de tu `.env`. Esa contraseña se fija la primera vez que se crea la base: si luego la cambias en `.env`, también hay que cambiarla dentro de Postgres.

## Dónde tocar el diseño

- **Colores de cada fase:** `frontend/src/stages.css`
- **Verde principal, sombras y tipografías:** `frontend/src/styles.css`
- **Dibujo de los emblemas pentagonales:** `frontend/src/app/shared/emblem.svg.html`
- **Efecto cromo de las cards:** `frontend/src/app/pages/applications/application-card.css`
