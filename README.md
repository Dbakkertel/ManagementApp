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

## Een tweede vergadering

Elke vergadering is een eigen Vercel-project met een eigen Supabase-database, op dezelfde code uit deze repo. Een verbetering die je pusht, komt automatisch in alle vergaderingen.

1. **Supabase**: maak een nieuw project en voer `supabase/schema.sql` uit in de SQL-editor.
2. **Vercel**: Add New → Project → importeer deze repo nog een keer, met een andere projectnaam (die bepaalt de link, bijv. `teamoverleg-velserduin.vercel.app`).
3. Zet bij dat project deze environment variables:

| Variabele | Voorbeeld |
|---|---|
| `VITE_SUPABASE_URL` | URL van het nieuwe Supabase-project |
| `VITE_SUPABASE_ANON_KEY` | anon key van het nieuwe Supabase-project |
| `VITE_APP_NAME` | Teamoverleg Velserduin |
| `VITE_MEETING_TITLE` | Teamoverleg |
| `VITE_GROUP` | het team (in zinnen als "Wat het team heeft vastgesteld") |
| `VITE_APP_SUBTITLE` | optioneel, standaard "Actie- & besluitenlijst" |

4. Deploy. Bij de eerste keer openen start de lege database met alleen de agenda-indeling, zonder voorbeelddata.

Zonder deze variabelen is de app de MT-versie van Velserduin, zoals het bestaande project.
