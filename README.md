# Cybercrime Legal Assistance & Evidence

Starter project: register, log in and see a dashboard for your role.

| Folder | What it is |
| --- | --- |
| `backend` | Django API and database tables |
| `web` | React website |
| `docker-compose.yml` | PostgreSQL database for development |

## Run it for the first time

Install Python 3.13, Node.js 22 or newer, and Docker Desktop. Start Docker Desktop.

**1. Database** (in this folder)

```
docker compose up -d
```

**2. Backend** (first terminal)

Windows Command Prompt:

```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

On Mac or Linux, use `source venv/bin/activate` and `cp .env.example .env`.

`createsuperuser` makes your admin account. Nobody can register as an admin on the website.

**3. Website** (second terminal)

```
cd web
npm install
npm run dev
```

Open http://localhost:5173. Django's own admin site is at http://127.0.0.1:8000/admin/.

## Run it after that

1. `docker compose up -d`
2. In `backend`: `venv\Scripts\activate`, then `python manage.py runserver`
3. In `web`: `npm run dev`

After pulling a teammate's changes, also run `pip install -r requirements.txt`,
`python manage.py migrate` and `npm install`.

## Run the tests

In `backend`, with the database running:

```
pytest
```

## API

Send JSON. For APIs marked "Yes", add the header `Authorization: Bearer <access token>`.

| Method | Address | Send | Needs login |
| --- | --- | --- | --- |
| POST | `/api/auth/register/` | `name`, `email`, `password`, `role` (`victim` or `lawyer`) | No |
| POST | `/api/auth/login/` | `email`, `password` | No |
| POST | `/api/auth/refresh/` | `refresh` | No |
| POST | `/api/auth/logout/` | `refresh` | No |
| GET | `/api/auth/me/` | nothing | Yes |

Login returns `access`, `refresh` and `user`. The access token lasts 15 minutes and
the refresh token lasts 1 day.

## Where to add your module

| Member | Command (in `backend`) | First table |
| --- | --- | --- |
| Abdul Ahad | `python manage.py startapp reports` | `Report`, linked to `User` |
| Abdullah Jan | `python manage.py startapp vault` | `Evidence`, linked to `Report` |
| Muhammad Ozair | `python manage.py startapp lawyers` | `LawyerProfile`, linked to `User` |

For each new app:

1. Add its name to `INSTALLED_APPS` in `config/settings.py`.
2. Write the tables in `models.py`, then run `makemigrations` and `migrate`.
3. Add its addresses to `config/urls.py`.
4. Protect each view with `IsVictim`, `IsLawyer` or `IsAdmin` from `accounts/permissions.py`.
5. Return only the user's own records, for example `Report.objects.filter(user=request.user)`.
6. Add the page in `web/src/pages` and its route in `web/src/App.jsx`.

## Put it online with Vercel

`vercel.json` deploys the website and Django together at one address. The online
database is separate from the one on your laptop.

Run these in the main `cybercrime-app` folder:

1. `npx vercel@latest login`
2. `npx vercel@latest link` creates the project on Vercel.
3. On vercel.com, open the project, then **Storage**, and create a **Neon** Postgres
   database. Connect it to the project. This adds `DATABASE_URL` for you.
4. `npx vercel@latest env add SECRET_KEY production`, then paste a new random key.
   To make one: `python -c "import secrets; print(secrets.token_urlsafe(50))"`
5. `npx vercel@latest --prod`

After you change the code, repeat only step 5. Each deployment also updates the
online database tables.

To make an admin account for the live site, in `backend` (PowerShell):

```
$env:DATABASE_URL="paste the address from Vercel here"
.\venv\Scripts\python.exe manage.py createsuperuser
Remove-Item Env:DATABASE_URL
```

Vercel does not keep files that Django saves to disk. The evidence vault will need
separate private file storage before it can work online.

## Known limits

- New lawyers can log in straight away. Add `verification_status` to `LawyerProfile`, and
  show only verified lawyers in the directory.
- Email addresses are not confirmed, and there is no password reset yet.
- Login tokens are kept in the browser's session storage. This is simple, but a script
  injected into the page could read them. Consider HttpOnly cookies before real use.
- This setup is for development only. Before going live, set `DEBUG=False`, create a new
  `SECRET_KEY` and database password, and use HTTPS.
