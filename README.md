# TaskFlow

TaskFlow es una aplicacion Angular standalone enfocada en arquitectura frontend tipada, SCSS propio y flujo reactivo con RxJS.

## Stack tecnologico

- Angular 20 (compatible con requisito Angular 16+)
- Componentes standalone + router funcional
- RxJS con `BehaviorSubject` para estado local
- SCSS con variables y mixins reutilizables
- Unit tests con Jasmine/Karma
- API mock con JSONPlaceholder

## Como ejecutar

```bash
npm install
npm start
```

Abrir en `http://localhost:4200`.

## Como correr tests

```bash
npm test
```

## Decisiones tecnicas principales

- Arquitectura standalone-first con `app.routes.ts`, lazy loading para dashboard (`loadChildren`) y guard/interceptor funcionales.
- Autenticacion simulada: se guarda un token fake en Base64 en `localStorage`, se decodifica y se valida `exp` en cada acceso.
- `TaskService` mapea DTOs de `/todos` a modelo tipado `Task` y enriquece con `priority` y `dueDate` deterministico.
- Manejo de errores HTTP con `retry({ count: 3, delay })` y backoff lineal (`retryCount * 300ms`).
- Estado del dashboard gestionado con flujos RxJS y `BehaviorSubject` para filtros, busqueda, orden, paginacion y acciones locales.
- Optimizaciones de render: `ChangeDetectionStrategy.OnPush`, `trackBy`, `async` pipe y rutas lazy.

## Estructura del proyecto

```text
src/
+-- app/
¦   +-- core/
¦   ¦   +-- auth/
¦   ¦   ¦   +-- auth.service.ts
¦   ¦   ¦   +-- auth.guard.ts
¦   ¦   ¦   +-- auth.interceptor.ts
¦   ¦   ¦   +-- auth.service.spec.ts
¦   ¦   +-- services/
¦   ¦       +-- task.service.ts
¦   +-- features/
¦   ¦   +-- login/
¦   ¦   ¦   +-- login.component.ts
¦   ¦   ¦   +-- login.component.html
¦   ¦   ¦   +-- login.component.scss
¦   ¦   ¦   +-- login.component.spec.ts
¦   ¦   +-- dashboard/
¦   ¦       +-- dashboard.component.ts
¦   ¦       +-- dashboard.component.html
¦   ¦       +-- dashboard.component.scss
¦   ¦       +-- dashboard.component.spec.ts
¦   ¦       +-- dashboard.routes.ts
¦   ¦       +-- components/
¦   ¦           +-- task-card/
¦   ¦           ¦   +-- task-card.component.ts
¦   ¦           ¦   +-- task-card.component.html
¦   ¦           ¦   +-- task-card.component.scss
¦   ¦           ¦   +-- task-card.component.spec.ts
¦   ¦           +-- task-filters/
¦   ¦               +-- task-filters.component.ts
¦   ¦               +-- task-filters.component.html
¦   ¦               +-- task-filters.component.scss
¦   ¦               +-- task-filters.component.spec.ts
¦   +-- shared/
¦       +-- models/
¦           +-- task.model.ts
+-- styles/
    +-- _variables.scss
    +-- _mixins.scss
```

## Respuestas del challenge

### 1) Como manejarias refresh token real con Azure AD B2C?

- Usar Authorization Code Flow + PKCE (MSAL para SPA).
- Mantener access tokens de vida corta y renovar con `acquireTokenSilent`.
- Interceptor para solicitar token vigente antes de cada request protegida.
- Si falla refresh (`interaction_required`), redirigir a login de forma controlada.
- Aplicar rotacion de refresh token y politicas de seguridad (revocacion de sesion, acceso condicional).

### 2) Que estrategia usarias para cachear respuestas de tareas?

- Cache en memoria en `TaskService` con `shareReplay(1)` + TTL.
- Invalidar cache en operaciones de escritura (toggle/edit/delete) o refresh manual.
- Extender con `IndexedDB`/`localStorage` para modo resiliente (stale-while-revalidate).
- Aprovechar ETag/If-None-Match cuando el backend lo soporte.

### 3) Como implementarias SSR y beneficios?

- Integrar Angular SSR (`ng add @angular/ssr`) y pre-render de rutas clave.
- Resolver data critica del dashboard en servidor para mejorar primer render.
- Usar `TransferState` para evitar refetch duplicado despues de hidratar.
- Beneficios: mejor TTFB/FCP percibido, mejor SEO y mejores Core Web Vitals en redes lentas.
