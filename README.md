# Pineapple Plots

A phone-first website for tracking leased pineapple plots: where each plot is on the map, the lease dates, the crop calendar (fertilizer, flowering spray, harvest, ratoon crops), rent, sales and costs. It works in Malayalam and English. It also works on a laptop, and can be added to a phone's home screen like an app.

## Try it without any setup

If the database keys are not set, the app runs in **demo mode** with 5 sample plots. Changes are kept only in that browser. You can also add `?demo` to the address to force demo mode.

```
npm install
npm run dev
```

## Setup (about 15 minutes, all free)

### 1. Database: Supabase
1. Sign up at https://supabase.com and create a new project (region: Mumbai). Save the database password somewhere safe.
2. Open **SQL Editor > New query**, paste everything from `supabase/schema.sql`, and press **Run**.
3. Go to **Authentication > Sign In / Providers** and turn **off** "Allow new users to sign up", so only people you add can log in.
4. Go to **Authentication > Users > Add user** and create a login (email and password) for yourself and for Appa. Tick "Auto confirm user".
5. Go to **Project Settings > API** and copy the **Project URL** and the **anon public** key. You need them in step 2.

The free plan pauses a project after a week with no visits. Opening the dashboard and pressing "Restore" wakes it up; daily use keeps it awake.

### 2. Website: Netlify
1. Sign up at https://netlify.com with your GitHub account.
2. **Add new site > Import an existing project > GitHub**, then pick `pineapple-plots`.
3. The build settings come from `netlify.toml`, so leave them as they are.
4. Under **Site configuration > Environment variables**, add:
   - `VITE_SUPABASE_URL` = the Project URL
   - `VITE_SUPABASE_ANON_KEY` = the anon public key
5. Deploy. You get a link like `https://pineapple-plots.netlify.app`. You can rename it under Site configuration.

Any change pushed to GitHub is published automatically.

### 3. On Appa's phone
Open the link in Chrome, sign in, then tap the menu (⋮) and choose **Add to Home screen**. It opens full screen like an app.

## How the crop calendar works

You enter the planting date once. Following Kerala Agricultural University advice for Mauritius pineapple, the app plans:

| Job | When |
|---|---|
| Fertilizer (N + K) | Every 2 months from month 2, up to harvest |
| Mealy bug check | About day 100 |
| Flowering spray | About 7.5 months after planting, in dry weather |
| Harvest | 132 days after the spray |
| Ratoon crops (years 2 and 3) | Spray a year after the last one; 3 fertilizer doses and a pest check before it |
| Rent | Every year on the lease start date |
| Lease reminders | 180, 90 and 30 days before the end |

When the flowering spray is ticked as done, the harvest date moves to 132 days after the real spray date. If a harvest would fall after the lease ends, the app warns you so you can ask the owner for extra months.

The harvest estimate is plant count × kg per plant (default 1.3 kg, changeable per plot), lowered to 80% and 60% in ratoon years. Weather comes from Open-Meteo (free, no key) at the plot's location. Prices are typed in by hand, because there is no reliable free feed of Vazhakulam rates.

## Built with
React, Vite, Leaflet (OpenStreetMap and Esri satellite maps), Supabase (database, login and photos) and vite-plugin-pwa. Directions open in Google Maps with a plain link, so there is no Google API key or bill.
