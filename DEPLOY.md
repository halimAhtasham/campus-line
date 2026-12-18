# Putting Campus Line online for free

One web service (website + API, built from the `Dockerfile`) and one MySQL-compatible database.

- Web: Render, free web service
- Database: TiDB Cloud Starter, free

Free plans change. Check both pricing pages before you start.

## 1. Database (TiDB Cloud)

1. Create an account and a **Starter** instance. Pick a region near your users, such as Singapore.
2. In its SQL editor run: `CREATE DATABASE university_bus;`
3. Open **Connect** and note the host, port, user and password.

## 2. Code (GitHub)

Create a **private** repository and push this folder:

```
git init
git add .
git commit -m "Campus Line"
git branch -M main
git remote add origin <your repository address>
git push -u origin main
```

Before pushing, run `git status` after `git add .` and make sure `application-local.properties`
and `.ui-backup` are **not** listed. They hold passwords.

## 3. Web service (Render)

1. New > Web Service, connect the repository. Language: **Docker**. Instance type: **Free**.
2. Add these environment variables:

| Name | Value |
|---|---|
| `DB_URL` | `jdbc:mysql://HOST:4000/university_bus?sslMode=VERIFY_IDENTITY` |
| `DB_USER` | the TiDB user |
| `SPRING_DATASOURCE_PASSWORD` | the TiDB password |
| `SPRING_PROFILES_ACTIVE` | `prod` (already set in the Dockerfile; makes the session cookie HTTPS-only) |
| `APP_ADMIN_PASSWORD` | a new, strong password for `admin`, **at least 10 characters** (first start only; with a shorter one no admin is created) |

3. Deploy. Render gives you an `https://...onrender.com` address.

## 4. After the first start

1. Open `/login`, sign in as `admin`, and check the dashboard loads.
2. Add your buses, then routes, then schedules.
3. Set `DB_SCHEMA_MODE` to `validate` so the app no longer changes the tables by itself.
   Set it back to `update` if a later version adds a field.
4. Remove `APP_ADMIN_PASSWORD`.
5. Use a database user that can only touch `university_bus`, not an account-wide admin.
6. Run the security check against the new site (read-only mode, never `--stress` on the live site):
   `python scripts/security-check.py https://YOUR-SITE admin YOUR-PASSWORD`

See `SECURITY.md` for what is protected and the known limits.

## Running it on your own computer

Nothing changes: start the backend with `.\mvnw.cmd spring-boot:run`, then `npm run dev` in `frontend`.
