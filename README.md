# Vergaderen · Velserduin

Actie- en besluitenlijst voor het MT van Velserduin (Zorgbalans), gebouwd als "De Vergadertafel": één werkblad met drie banen (Agenda | Acties | Besluiten). Start een vergadering en de agendabaan wordt de runner; acties en besluiten rollen live de lijst in en de notule staat na afloop direct klaar (bewerkbaar, PDF-download).

## Starten

```bash
npm install
npm run dev
```

Draait op http://localhost:5180. Zonder Supabase-instellingen staat de data in localStorage van de browser.

## Supabase (gedeelde database)

1. Maak een Supabase-project en voer `supabase/schema.sql` uit in de SQL-editor (tabellen, toegang, realtime).
2. Zet de sleutels uit **Project Settings → API** in `.env.local` (zie `.env.example`):
   `VITE_SUPABASE_URL` en `VITE_SUPABASE_ANON_KEY`.
3. Herstart de dev-server. Bij de eerste start op een lege database wordt de lokale data (of de demodata) automatisch overgezet.

Er is bewust **geen inlogscherm**: iedereen met de link kan lezen en schrijven. Deel de link dus alleen binnen het MT. Wil je later toch inloggen, zet dan in `schema.sql` de policies op `to authenticated` en voeg Supabase Auth toe.

De datalaag zit in `src/data/persistence.ts`: dezelfde interface voor localStorage en Supabase. Wijzigingen worden als verschil per tabel weggeschreven; wijzigingen van collega's komen via realtime binnen.

## Vercel

1. Importeer deze GitHub-repo in Vercel (framework: Vite, build `npm run build`, output `dist`).
2. Zet dezelfde twee environment variables in het Vercel-project.
3. `vercel.json` regelt dat alle routes (zoals `/notulen/:id`) naar de app gaan.

## Stack

Vite · React · TypeScript · Tailwind CSS v4 · framer-motion · @react-pdf/renderer

Zie `PRODUCT.md` en `DESIGN.md` voor de productafspraken en het designsysteem.
