# Decisions

## 1. Angular + Spring Boot + PostgreSQL, todo en Docker Compose
- **Date:** 2026-12-22
- **Decision:** Tres contenedores: `frontend` (nginx con Angular 22), `backend` (Spring Boot 4.2, Java 25) y `db` (PostgreSQL 18). Se compila dentro de Docker.
- **Why:** Todo se levanta con un solo comando, sin instalar Java, Maven ni Postgres en la computadora.
- **Trade-off:** Cada cambio de código pide reconstruir la imagen (`docker compose up -d --build`); no hay recarga en vivo.

## 2. nginx sirve el front y reenvía `/api` al backend
- **Date:** 2026-12-22
- **Decision:** El navegador solo habla con `localhost:4200`; el puerto del backend no se publica.
- **Why:** Un solo origen: no hace falta configurar CORS y hay menos puertos expuestos.
- **Trade-off:** Para llamar a la API desde Postman hay que pasar por `http://localhost:4200/api`.

## 3. Login con JWT guardado en localStorage
- **Date:** 2026-12-22
- **Decision:** Correo y contraseña (BCrypt); la API responde con un token firmado que dura 7 días.
- **Why:** Es simple y el backend no guarda sesiones.
- **Trade-off:** Un token no se puede anular antes de que venza, y un script malicioso en la página podría leerlo. Si la app se publica en internet, conviene pasar a una cookie HttpOnly y limitar los intentos de login.

## 4. Se guarda una fecha por fase, no un historial de movimientos
- **Date:** 2026-12-22
- **Decision:** La tabla `application_stages` tiene como máximo una fecha por fase. Al retroceder de fase se borran las fechas de las posteriores.
- **Why:** Alimenta la línea de tiempo y las métricas, y un clic equivocado se corrige sin ensuciar los promedios.
- **Trade-off:** No queda registro de que una postulación avanzó y luego retrocedió.

## 5. El avance promedio es la posición media en las siete fases
- **Date:** 2026-12-22
- **Decision:** "En la mira" vale 0% y "Contratado" 100%, con pasos iguales entre fases; se promedian todas las postulaciones.
- **Why:** Da un solo número fácil de entender para "qué tan lejos llego".
- **Trade-off:** Supone que cada paso cuesta lo mismo. Además, como no existe una fase de rechazo, las postulaciones que ya no avanzan siguen contando en la fase donde se quedaron.

## 6. Flyway maneja las tablas
- **Date:** 2026-12-22
- **Decision:** El esquema está en `backend/src/main/resources/db/migration`; Hibernate solo lo valida.
- **Why:** Los cambios de base de datos quedan versionados y se aplican solos al levantar, sin perder datos.
- **Trade-off:** Cada cambio de tabla necesita un archivo nuevo (`V2__...sql`); los ya aplicados no se editan.

## 7. "Descartada" es un estado aparte, no una octava fase
- **Date:** 2026-12-22
- **Decision:** Se guarda como una fecha (`discarded_on`) y la postulación conserva la fase a la que llegó. Mientras está descartada no se puede mover; al retomarla vuelve a esa misma fase.
- **Why:** Un rechazo puede llegar en cualquier fase, así que no tiene un lugar fijo en la línea. Además se sigue viendo hasta dónde llegó.
- **Trade-off:** Las descartadas cuentan en el avance promedio (decisión 5) con la fase que alcanzaron, así que un rechazo no baja el número. No se distingue entre "me rechazaron" y "nunca respondieron".

## 8. Publicada con Render y Neon, los dos en su plan gratis
- **Date:** 2026-12-22
- **Decision:** La base va en Neon y el backend en Render con Docker. El frontend va en Render como sitio estático, no como contenedor, y reenvía `/api` al backend. Los dos servicios se definen en `render.yaml`.
- **Why:** Un sitio estático no se duerme ni gasta las horas gratis. Un contenedor con nginx se dormiría igual que el backend, y habría que esperar a los dos.
- **Trade-off:** El backend se duerme tras 15 minutos sin uso, y la primera visita espera a que despierte; la app muestra un aviso. En local el frontend sigue en Docker, así que las cabeceras y rutas de `nginx.conf` se repiten en `render.yaml`.

## 9. El backend arranca con una caché de clases (AOT) hecha en el build
- **Date:** 2026-12-22
- **Decision:** El Dockerfile hace un arranque de ensayo sin base de datos y guarda `app.aot`; además se usa solo el compilador rápido de Java (`TieredStopAtLevel=1`).
- **Why:** Con los 0.1 CPU del plan gratis, el arranque medido en local bajó de 117 a 29 segundos.
- **Trade-off:** La imagen pesa unos 140 MB más y Java optimiza menos el código, algo que con pocos usuarios no se nota. Con un plan pagado conviene quitar `TieredStopAtLevel=1`.
