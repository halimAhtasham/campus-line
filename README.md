# Campus Line

An unofficial, student-facing university bus schedule board. A student picks a destination, sees which buses leave next, and taps one bus to see its full details. Transport staff use a small admin panel to keep buses, routes and departure times up to date.

This is an independent project. It is not an official university app and uses no university logo.

## Screenshots

*(Sample data, shown at a set time of 6:50 AM.)*

### Student page

| Desktop | Mobile |
|---|---|
| ![Student page on desktop](docs/screenshots/student-desktop.png) | ![Student page on mobile](docs/screenshots/student-mobile.png) |

### Admin panel

| Login | Dashboard |
|---|---|
| ![Admin login](docs/screenshots/admin-login.png) | ![Admin dashboard](docs/screenshots/admin-dashboard.png) |

| Buses | Schedules, with the time picker |
|---|---|
| ![Bus management](docs/screenshots/admin-buses.png) | ![Schedule management](docs/screenshots/admin-schedules.png) |

## Features

**For students**
- A "From University Campus" board with a searchable destination picker.
- A "Next bus at ... in N min" banner with a progress bar.
- Big, glanceable cards: departure time, destination, bus number and name. Tap one to open the full details (route, start, destination, bus).
- Earlier buses are tucked behind a "Show earlier buses" button.
- Light blue theme, works on phones, a small animated city-traffic header scene.

**For admins**
- Dashboard with counts of buses, routes and schedules.
- Add, edit and delete buses, routes and schedules.
- Searchable dropdowns and a scrolling hour/minute time picker.
- Change your own password, add other admins, reset or delete them.
- A bus or route that a schedule still uses cannot be deleted. Duplicate bus numbers are refused.

## How it works

```
Browser (React)  ->  /api/*  ->  Spring Boot  ->  MySQL
```

- The React site and the API are served from the same address, so there is no cross-origin setup in production. In development, Vite forwards `/api` to the backend.
- `GET /api/schedules` is the only public endpoint. Everything else needs an admin session.

| Path | Purpose |
|---|---|
| `src/main/java/com/university/bus/` | Backend: controllers, services, repositories, security |
| `src/main/resources/` | `application.properties`, `application-prod.properties` |
| `frontend/src/pages/` | Student page and admin pages |
| `frontend/src/components/` | Shared pieces: search select, time picker, loader, header art |
| `scripts/security-check.py` | Repeatable security checks against a running server |
| `Dockerfile` | Builds the site and API into one image for hosting |

## Tech stack
- **Backend:** Spring Boot 4, Java 21, Spring Security, Spring Data JPA, MySQL
- **Frontend:** React 19, React Router 7, Vite
- **Hosting (free):** Render (Docker) and TiDB Cloud Starter (MySQL-compatible)

## Run locally

You need Java 21, Node.js and MySQL.

1. Create a MySQL database: `CREATE DATABASE university_bus;`
2. Create `application-local.properties` in the project root. It is git-ignored, so keep your secrets there:
   ```
   spring.datasource.password=YOUR_DB_PASSWORD
   app.admin.password=AT_LEAST_10_CHARACTERS
   ```
3. Start the backend (port 8080): `./mvnw spring-boot:run`
4. Start the website (port 5173): `cd frontend && npm install && npm run dev`
5. Open http://localhost:5173. The admin login is at `/login`, user `admin`, with the password from step 2.

The admin account is created only on the first start with an empty database, and only if `app.admin.password` is at least 10 characters.

## Configuration

| Setting | Meaning |
|---|---|
| `DB_URL`, `DB_USER`, `SPRING_DATASOURCE_PASSWORD` | Database connection |
| `APP_ADMIN_PASSWORD` | Password for the first admin (first start only) |
| `DB_SCHEMA_MODE` | `update` (default) or `validate` once the tables exist |
| `CORS_ORIGINS` | Extra allowed origins, normally empty |
| `PORT` | Server port, set by the host |
| `SPRING_PROFILES_ACTIVE` | `prod` makes the session cookie HTTPS-only |

## Security
- Cookie session login (HttpOnly, SameSite=Strict, Secure in production, 30 minutes), with CSRF protection on every change.
- Per-IP rate limits: 20 logins, 60 admin changes, 300 API reads and 600 page loads per minute. Eight wrong passwords block an address for 15 minutes.
- Passwords of 10 to 72 characters, stored as bcrypt hashes. Input length limits. No error details are returned.
- Content-Security-Policy and other security headers. Admin pages are not indexed.

Details and known limits are in [SECURITY.md](SECURITY.md). To check a running server:

```
python scripts/security-check.py <base-url> <admin-user> <admin-password>
```

Do not use the `--stress` option on a live site.

## Deploy for free
Step-by-step instructions for Render and TiDB Cloud are in [DEPLOY.md](DEPLOY.md).

## Credits
The truck loader is from Uiverse.io by vinodjangid07 (MIT License): https://uiverse.io/vinodjangid07/popular-owl-27
