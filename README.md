# Kira — makan first, then move

A free phone web app that logs Malaysian and Singaporean meals and shows each one as minutes of the sport you enjoy.

- **Real calories** for 83 Malaysian, Singaporean and Indonesian dishes and drinks from the Ministry of Health Malaysia calorie bank (Dec 2023), a Singapore A*STAR study and Indonesia's food composition table (TKPI 2017), plus 57 fast-food items from 8 chains. Every dish shows its source in the app.
- **Tabs by country** (Malaysia, Singapore, Indonesia) and a **Fast food** tab with one chip per chain.
- **Camera** works straight away (snap, then pick the dish). Turn on **AI photo recognition** with a free Google Gemini key (Part 2).
- **Saves on the phone.** No accounts, no server, nothing to pay for.
- Installs to the home screen and works offline.

---

## Part 1 — Put Kira online (free, about 10 minutes)

1. Go to **github.com → New repository**. Name it `kira`, set it to **Public**, and click **Create repository**.
2. On the new repo page, click **uploading an existing file**. Drag in **everything inside the `kira` folder** (including the `icons` and `supabase` folders). Click **Commit changes**.
3. Open **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. Wait 1–2 minutes. Your app is at `https://<your-github-name>.github.io/kira/`.
5. On your phone, open that link:
   - **iPhone (Safari):** Share → **Add to Home Screen**.
   - **Android (Chrome):** ⋮ menu → **Add to Home screen** / **Install app**.

That's a working app. The camera opens, you snap your plate, then tap the dish.

---

## Part 2 — Turn on AI photo recognition (free, about 15 minutes)

The AI only *names* the dish. Calories always come from Kira's own table.

**A. Get a free Gemini key**
1. Go to **aistudio.google.com/apikey** and sign in with Google.
2. Click **Create API key** and copy it. Keep it secret: never paste it into the app's files.

**B. Create the function on Supabase** (you can reuse an existing Supabase project)
1. Open your project at **supabase.com/dashboard → Edge Functions → Deploy a new function → Via Editor**.
2. Name it `identify-dish`. Replace the sample code with everything in `supabase/functions/identify-dish/index.ts`. Click **Deploy**.
3. Open the function's **Details / Settings** and turn **off** *Enforce JWT verification* (Verify JWT), so the app can call it without a login.
4. Go to **Edge Functions → Secrets** and add:
   - `GEMINI_API_KEY` = the key from step A
   - `ALLOWED_ORIGINS` = `https://<your-github-name>.github.io` (so only your site can use your key)
5. Copy the function URL. It looks like `https://abcdefgh.supabase.co/functions/v1/identify-dish`.

   *No editor option?* Use the Supabase CLI instead: `supabase functions deploy identify-dish --no-verify-jwt`, then `supabase secrets set GEMINI_API_KEY=... ALLOWED_ORIGINS=https://<your-github-name>.github.io`.

**B2. Turn on the daily limit** (10 photo guesses per phone per day)
1. In Supabase, open **SQL Editor → New query**, paste everything in `supabase/setup.sql`, and click **Run**.
2. Optional: add a secret `KIRA_DAILY_LIMIT` to change the number (default 10).

**C. Connect the app**
1. On GitHub, open `config.js`, click the pencil, and paste the URL between the quotes:
   `AI_ENDPOINT: 'https://abcdefgh.supabase.co/functions/v1/identify-dish'`
2. Commit. Within a minute or two everyone's app uses AI recognition.
   (You can also paste the URL on one phone only, under **Settings → AI photo recognition**.)

**Good to know about the free tier:** Google's free Gemini tier has daily request limits and Google may use free-tier prompts and photos to improve its products. The app tells people this before they snap. If you outgrow the free limits, add billing in Google AI Studio; the code doesn't change.

---

## Part 3 — iPhone step sync (free, already set up for this repo)

Kira is a website, so it can't read Apple Health directly. Instead an iPhone Shortcut adds up today's steps and sends the one number to the `kira-steps` function; the app fetches it whenever it opens.

1. Supabase → **SQL Editor** → paste `supabase/steps.sql` → **Run**.
2. Supabase → **Edge Functions** → **Deploy a new function** → **Via Editor**, name it `kira-steps`, paste `supabase/functions/kira-steps/index.ts`, **Deploy**. Then in its **Settings**, turn **Verify JWT** off. It reuses the `ALLOWED_ORIGINS` secret.
3. Put the function URL in `config.js` as `STEPS_ENDPOINT`.

Each phone makes its own private sync code in **Settings → Step sync**, which also walks people through building the Shortcut. Only a hash of the code and the daily step totals are stored, and rows older than 60 days are deleted. Days count in Malaysia time unless the sender adds `&date=`; set a `KIRA_TIMEZONE` secret to change the default.

### Android: the Kira Steps helper app

Android has no Shortcuts app that can read Health Connect, so `android/` holds **Kira Steps**, a tiny Kotlin app that reads the daily step total from Health Connect and sends it to the same `kira-steps` function about once an hour, and whenever it's opened. It also sends yesterday's total, so late-night steps aren't lost.

- GitHub Actions (`.github/workflows/android.yml`) builds it whenever `android/` changes and publishes `kira-steps.apk` to Releases. The download link is always `https://github.com/C3PO-MY/kira/releases/latest/download/kira-steps.apk`.
- In Kira, **Settings → Step sync → Android** has the download button and a **Connect Kira Steps** button that opens the app with the sync code filled in.
- Its app ID stays `io.github.mirwanmax.kirasteps` from before the GitHub rename to C3PO-MY. Changing it would make Android treat it as a new app, so existing installs couldn't update.
- It only asks Health Connect for **Steps** (plus background access where the phone supports it).
- The signing key is in `android/keystore/` so updates install over older versions. It's public, so only install Kira Steps from this repo's Releases. To publish on the Play Store later, use a new private key.

---

## Links you can bookmark or share

The address bar follows what's on screen, so any of these work as bookmarks or shared links:

- `?log` opens Log meal. `?tab=MY`, `SG`, `ID` or `FF` opens a country or the fast-food tab, and `&chain=KFC` opens one chain.
- `?dish=nasi-lemak-bungkus&p=2&m=0&a=telur,ayam` opens Quick adjust with the portion (`p`), kuah or sweetness (`m`) and add-ons (`a`) already picked. The Share button on Quick adjust and after logging makes these for you.

Kira also remembers your last tab and how you had each dish last time. Both are saved on the phone only.

---

## Adding or fixing dishes

Open `dishes.js`. Each dish is one line:

```js
{ id: 'roti-telur', name: 'Roti Telur', aliases: ['roti telur', 'egg prata'], cat: 'bread', group: 'Mamak', icon: 'roti', serving: '1 piece · 135 g', kcal: 355, src: 'moh', ref: 'MFC' },
```

- `aliases` is what people type, including slang and typos.
- `cat` picks the portion buttons and add-ons: `main`, `bread`, `snack`, `sate`, `drink`.
- `icon` is one of: `nlag ckt nasgor kandar meegor cr laksa roti toast tt tehpeng kopi milo iced karipap kuih rice egg chicken sate bakso gado rendang tofu`.
- Only use calories from an official source, and set `src` to match.

After changing files, open `sw.js` and bump `VERSION` (e.g. `kira-v2`) so installed apps pick up the change straight away.

---

## What's next (not free-tier friendly yet)

- **Kira Steps on the Play Store** (USD 25 one-time developer fee plus Google's Health Connect review) would remove the "install unknown apps" step.
- **Accounts and syncing between phones** — your Supabase project can add this later.
- **More dishes** — the MOH calorie bank has hundreds more rows to add.

## Sources

- Ministry of Health Malaysia, Nutrition Division — *Bank Kalori* (BeSS), Dec 2023.
- Yeo P.L.Q. et al. (2021), *Energy Content and Nutrient Profiles of Frequently Consumed Meals in Singapore*, Foods 10(7):1659 (CC BY 4.0).
- HealthHub (HPB Singapore) — sugar in kopi/teh orders.
- Tabel Komposisi Pangan Indonesia 2017, Kementerian Kesehatan RI (panganku.org) — per 100 g, multiplied by a typical portion.
- McDonald's Malaysia menu pages (mcdonalds.com.my, nutrition as of Oct 2020). KFC, Marrybrown and Pizza Hut items come from the MOH calorie bank's brand rows.
- Burger King, A&W, 4Fingers and Domino's don't publish Malaysian calories. Their items are marked **Not official** in the app and use overseas or food-tracker figures (each item says which).
- Compendium of Physical Activities (2024 update) — MET values.

Kira gives estimates for general wellness, not medical advice.

© 2026 C3PO-MY (formerly mirwan-max). All rights reserved. See LICENSE.
