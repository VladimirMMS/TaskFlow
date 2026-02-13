# TaskFlow

TaskFlow is an Angular standalone app focused on typed frontend architecture, custom SCSS, and reactive patterns with RxJS.

## Tech stack

- Angular 20 (compatible with Angular 16+ challenge requirement)
- Standalone components and functional router APIs
- RxJS with `BehaviorSubject` for local state
- SCSS with reusable variables and mixins
- Jasmine/Karma unit tests
- JSONPlaceholder mock API

## Run locally

```bash
npm install
npm start
```

Then open `http://localhost:4200`.

Run tests:

```bash
npm test
```

## Main implementation decisions

- Standalone-first architecture with `app.routes.ts`, lazy route for dashboard (`loadChildren`) and functional guard/interceptor.
- Simulated auth stores a fake Base64 token in `localStorage`; token is decoded and `exp` validated on each access.
- `TaskService` maps remote TODO DTOs into typed `Task` domain model and enriches with deterministic `priority` and `dueDate`.
- Retry strategy uses `retry({ count: 3, delay })` with linear backoff (`retryCount * 300ms`).
- Dashboard state uses RxJS streams and `BehaviorSubject` for filters, sorting, pagination, and local card actions.
- UI keeps performance patterns: `OnPush`, `trackBy`, `async` pipe, and lazy loading.

## Project structure

```text
src/
 +-- app/
 ¦ +-- core/
 ¦ ¦ +-- auth/
 ¦ ¦ ¦ +-- auth.service.ts
 ¦ ¦ ¦ +-- auth.guard.ts
 ¦ ¦ ¦ +-- auth.interceptor.ts
 ¦ ¦ ¦ +-- auth.service.spec.ts
 ¦ ¦ +-- services/
 ¦ ¦   +-- task.service.ts
 ¦ +-- features/
 ¦ ¦ +-- login/
 ¦ ¦ ¦ +-- login.component.ts
 ¦ ¦ +-- dashboard/
 ¦ ¦   +-- dashboard.component.ts
 ¦ ¦   +-- dashboard.routes.ts
 ¦ ¦   +-- components/
 ¦ ¦     +-- task-card/
 ¦ ¦     ¦ +-- task-card.component.ts
 ¦ ¦     ¦ +-- task-card.component.scss
 ¦ ¦     ¦ +-- task-card.component.spec.ts
 ¦ ¦     +-- task-filters/
 ¦ ¦       +-- task-filters.component.ts
 ¦ +-- shared/
 ¦   +-- models/
 ¦     +-- task.model.ts
 +-- styles/
   +-- _variables.scss
   +-- _mixins.scss
```

## Challenge questions

### 1) How would you handle real refresh token flow with Azure AD B2C?

- Use Authorization Code + PKCE with MSAL for SPA.
- Keep access token short-lived and rely on silent token acquisition (`acquireTokenSilent`) via refresh token/session cookie managed by the identity platform.
- Protect API calls with interceptor that requests fresh access token before request.
- Handle errors (`interaction_required`) with controlled redirect/popup login.
- Rotate refresh tokens server-side and enforce conditional access + revoked session handling.

### 2) Which strategy would you use to cache task responses?

- Start with in-memory cache in `TaskService` using `shareReplay(1)` and TTL invalidation.
- Add explicit cache bust triggers for mutate operations (toggle/edit/delete) and manual refresh action.
- For stronger resilience, complement with `IndexedDB`/`localStorage` snapshot and stale-while-revalidate UX.
- Add ETag/If-None-Match support when backend provides validators.

### 3) How would you implement SSR and what are the benefits?

- Add Angular SSR (`ng add @angular/ssr`) and pre-render key routes.
- Move data fetch to server render path for initial dashboard shell and critical task list state.
- Transfer state using `TransferState` to avoid duplicate client requests after hydration.
- Benefits: faster first paint, better SEO/social previews, improved Core Web Vitals on slow devices, and better perceived performance.

## Commit history

1. `chore: scaffold angular app + strict ts + scss setup`
2. `feat(auth): add login UI + AuthService fake token storage/expiry`
3. `feat(auth): add functional guard + route protection + redirect`
4. `feat(core): add auth interceptor bearer token`
5. `feat(tasks): add TaskService + retry(3) error handling`
6. `feat(dashboard): add task dashboard layout + pagination + loading state`
7. `feat(filters): add filters + search debounce + sorting`
8. `feat(ui): add TaskCardComponent OnPush + styles + events`
9. `test(auth): add AuthService unit tests`
10. `test(task-card): add TaskCardComponent unit tests`
11. `docs: add README with run steps + technical answers`
