# Campus Line

A student-facing university bus schedule site. Students pick a destination and see which buses leave, when, and from where. Admins manage buses, routes and schedules. This is an independent project, not an official university app.

## Stack
- **Backend:** Spring Boot 4, Java 21, Spring Security, Spring Data JPA, MySQL
- **Frontend:** React 19, React Router, Vite
- **Hosting (free):** Render (Docker) and TiDB Cloud Starter

## Run locally
1. Create a MySQL database named `university_bus`.
2. Create `application-local.properties` in the project root (it is git-ignored):
   ```
   spring.datasource.password=YOUR_DB_PASSWORD
   app.admin.password=AT_LEAST_10_CHARACTERS
   ```
3. Start the backend: `./mvnw spring-boot:run` (port 8080).
4. Start the website: `cd frontend && npm install && npm run dev` (port 5173).
5. Open http://localhost:5173. Admin login is at `/login` (user `admin`).

## Security
Cookie sessions with CSRF protection, per-IP rate limiting, strict headers and input limits. See [SECURITY.md](SECURITY.md). Run the checks with `python scripts/security-check.py <base-url> <admin-user> <admin-password>`.

## Deploy
See [DEPLOY.md](DEPLOY.md).

## Credits
Truck loader from Uiverse.io by vinodjangid07, MIT License.
