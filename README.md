# Vergaderen · Velserduin

Actie- en besluitenlijst voor het MT van Velserduin (Zorgbalans), gebouwd als "De Vergadertafel": één werkblad met drie banen (Agenda | Acties | Besluiten). Start een vergadering en de agendabaan wordt de runner; acties en besluiten rollen live de lijst in en de notule staat na afloop direct klaar (bewerkbaar, PDF-download).

## Starten

```bash
npm install
npm run dev
```

Draait op http://localhost:5180. Data staat voorlopig in localStorage (`src/data/store.tsx`); fase 2 is Supabase.

## Stack

Vite · React · TypeScript · Tailwind CSS v4 · framer-motion · @react-pdf/renderer

Zie `PRODUCT.md` en `DESIGN.md` voor de productafspraken en het designsysteem.
