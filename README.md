# Pineapple Plots

A phone-first web app for a pineapple farmer who leases land. It shows every leased plot on a map, counts down each lease, plans the crop jobs (fertilizer, flowering spray, harvest, ratoon crops), and keeps sales, costs and a price diary per plot. It works in Malayalam and English, on a phone or a laptop, and can be added to the phone's home screen like an app.

- **Backend:** Python 3.13, FastAPI, SQLAlchemy 2, Alembic, Pydantic 2, JWT login
- **Frontend:** React 19, Vite, Leaflet maps, installable PWA
- **Database:** SQLite on your computer, PostgreSQL in production
- **One deploy:** FastAPI serves both the API (`/api`) and the built website

## Project layout

```
backend/
  app/
    main.py            FastAPI app; serves the API and the built website
    cli.py             admin commands: create-user, seed
    core/              settings (env vars) and security (passwords, tokens)
    db/                SQLAlchemy base and session
    models/            database tables: plots, job_done, sales, expenses, prices, photos, users
    schemas/           Pydantic request and response shapes
    services/          business logic: crop calendar, dashboard, money, weather, photos
    api/
      deps.py          shared dependencies (database session, signed-in user, today)
      router.py        mounts every route under /api
      routes/          auth, plots, jobs, finance, photos, dashboard
  alembic/             database migrations
  tests/               pytest: crop calendar and API
frontend/
  src/
    api/               fetch client and one module per backend area
    auth/              login state
    i18n/              language switch and shared Malayalam/English labels
    hooks/             useApi (load + reload), useRoute (hash routes)
    components/        shared UI: nav, top bar, job row, map layers, chart, photos
    features/          one folder per screen: home, map, plots, jobs, money, auth
    lib/               dates, number formatting, map helpers
    styles/            base, layout, components
Dockerfile             builds the website and runs FastAPI in one image
docker-compose.yml     the same, with a local Postgres
render.yaml            one-click deploy to Render
```

## Run it on your computer

You need Python 3.13 and Node 22.

```bash
# 1. Backend (http://localhost:8000, API docs at /api/docs)
cd backend
python3.13 -m venv .venv
source .venv/bin/activate              # Windows: .venv\Scripts\activate
pip install -e ".[dev]"
cp .env.example .env
alembic upgrade head                   # create the tables
python -m app.cli create-user you@example.com --name "Your name"
python -m app.cli seed                 # optional: 5 sample plots
uvicorn app.main:app --reload

# 2. Frontend, in a second terminal (http://localhost:5173)
cd frontend
npm install
npm run dev
```

The Vite dev server forwards `/api` to the backend, so open http://localhost:5173 and sign in.

Run the checks:

```bash
cd backend && pytest && ruff check .
cd frontend && npm run build
```

## Put it online (free)

The app runs as one Docker service plus a Postgres database.

1. **Database:** create a free Postgres at https://neon.tech (region: Singapore or Mumbai). Copy the connection string (`postgresql://...`).
2. **App:** at https://render.com choose **New > Blueprint**, pick this repo, and paste the connection string as `DATABASE_URL`. `SECRET_KEY` is generated for you. Render builds the Dockerfile; migrations run on every start.
3. **Logins:** in Render, open the service's **Shell** and run:
   ```bash
   python -m app.cli create-user appa@example.com --name Appa
   ```
   Do the same for each family member. There is no public sign-up.
4. Open the Render link on your father's phone in Chrome, sign in, then **⋮ > Add to Home screen**.

Render's free plan sleeps after 15 minutes without visits; the first open after that takes about a minute. The $7/month plan stays awake. Any Docker host works the same way (Railway, Fly.io, a small VPS with `docker compose up`).

## News and market rates

- **News tab:** pineapple, farming-and-schemes and world-market headlines from Google News RSS (free, no key), in Malayalam or English to match the app. The backend merges a few searches per topic, removes duplicates and caches for 30 minutes. Stories open on the publisher's site.
- **Market card on the home screen:**
  - your own Vazhakulam rate from the price diary, with the change over 2 weeks
  - Kerala mandi rates for pineapple from the government Agmarknet feed on data.gov.in. This needs a free API key: register at https://data.gov.in, generate a key under My Account, and set it as `DATA_GOV_API_KEY`. Vazhakulam itself is not an Agmarknet market, so these are nearby mandis such as Aluva. Without a key, this box is hidden.
  - recent pineapple headlines that quote a per-kg rate
- **Insights:** price against its 30-day average, rent due this month, plots coming up for the flowering spray, and the most profitable plot per acre this year.

## How the crop calendar works

The planting date is entered once. `backend/app/services/crop.py` works out the jobs from Kerala Agricultural University advice for Mauritius pineapple:

| Job | When |
|---|---|
| Fertilizer (N + K) | Every 2 months from month 2, up to the first harvest |
| Mealy bug check | About day 100 |
| Flowering spray | About 7.5 months after planting (228 days), in dry weather |
| Harvest | 132 days after the spray |
| Ratoon crops, years 2 and 3 | Spray a year after the last one, with 3 fertilizer doses and a pest check before it |
| Rent | Every year on the lease start date |
| Lease reminders | 180, 90 and 30 days before the end |

Only the ticks are stored (`job_done`), so changing a plot's dates updates its whole calendar. Ticking the spray moves the harvest to 132 days after the real spray date. A harvest that falls after the lease ends is flagged so the owner can be asked for a few extra months.

The harvest estimate is plant count × kg per plant (1.3 kg by default, set per plot), at 80% and 60% in the ratoon years. Weather comes from Open-Meteo (free, no key) through the backend. Prices are typed in by hand, because there is no reliable free feed of Vazhakulam rates. Directions open Google Maps with a plain link, so there is no Google API key or bill.

## API

Every route except `/api/auth/login` and `/api/health` needs `Authorization: Bearer <token>`. Interactive docs: `/api/docs`.

| Method | Path | What it does |
|---|---|---|
| POST | /api/auth/login | email + password (form) → token |
| GET | /api/auth/me | the signed-in user |
| GET, POST | /api/plots | list (with lease status and crop stage) / create |
| GET, PUT, DELETE | /api/plots/{id} | one plot with its full calendar and money totals |
| GET | /api/jobs?ahead=14&behind=60 | jobs across all plots |
| POST, DELETE | /api/jobs/done | tick / untick a job |
| GET, POST | /api/sales, /api/expenses, /api/prices | money records (filter by `plot_id`) |
| GET | /api/money/summary?year= | income, costs, profit per plot and per acre |
| GET, POST | /api/plots/{id}/photos | list / upload (resized to 1600 px JPEG) |
| GET | /api/photos/{id} | the image |
| GET | /api/dashboard | home screen: harvest estimate, stages, this week, alerts, tip |
| GET | /api/weather?lat=&lng= | 7-day forecast |
| GET | /api/news?topic=pineapple\|farming\|world&lang=en\|ml | latest headlines |
| GET | /api/market | Kerala mandi rates and price headlines |
