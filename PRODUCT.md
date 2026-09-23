# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Vite + React + TypeScript + Tailwind CSS v4, react-router, framer-motion, lucide-react. Gekozen voor snelle localhost-ontwikkeling en een schone migratiepad naar Supabase (datalaag is een repository-abstractie over localStorage, later 1-op-1 te vervangen door Supabase-queries).

## Users

Het managementteam (MT) van zorglocatie Velserduin (Zorgbalans). Primaire gebruiker: de voorzitter/notulist die vergaderingen voorbereidt, live leidt en afrondt. Secundair: MT-leden die tussen vergaderingen door acties bijwerken en notulen teruglezen. Gebruikt op laptop tijdens het overleg (scherm vaak gedeeld/geprojecteerd) en tussendoor op kantoor.

## Product Purpose

Vervangt een verouderde statische actie- en besluitenlijst (https://actie-besluitenlijst.onrender.com). De nieuwe app maakt van het MT-overleg een interactief proces: vergaderingen starten met een agenda, per agendapunt live bespreken/notuleren, acties en besluiten direct vastleggen, en afronden met een automatisch gegenereerde, mooie notule per agendapunt en actie. Succes = het MT gebruikt de app live tijdens elk overleg en niemand hoeft achteraf nog handmatig notulen uit te werken.

## Positioning

Geen losse actielijst en geen los notuleerdocument, maar één doorlopende cyclus: agenda → live vergadering → notule → bijgewerkte actielijst. De notule schrijft zichzelf terwijl je vergadert.

## Operating Context

- Vast MT-overleg (~1x per maand) met een vaste basisagenda: Opening & mededelingen, Personeel & Organisatie, Bewoners & Cliëntenzorg, Facilitair & Huisvesting, Financieel, Organisatiebrede zaken, Projecten, Overig, Rondvraag & sluiting.
- **Kernlogica (vastgesteld 18-09-2026):** *agendapunten* zijn de onderwerpen waar de vergadering langs loopt; ze blijven op de doorlopende agenda staan tot ze zijn afgehandeld. Tijdens de vergadering rollen daaruit *actiepunten* (door, deadline, status Open / In uitvoering / Afgerond, opmerkingen) en *besluitpunten* (datum, onderbouwing). Acties en besluiten vormen samen de actie- en besluitenlijst, het centrale overzicht. Per vergadering blijft een notule over, gegroepeerd per agendaonderdeel.
- Bestaande data leeft nu in de oude app; wordt later gemigreerd naar Supabase.

## Capabilities and Constraints

- Fase 1 (dit werk): volledig werkend op localhost met localStorage-persistentie en realistische seed-data uit het oude domein.
- Fase 2 (besloten, nog niet gebouwd): Supabase als database; datalaag moet daarop voorbereid zijn.
- Nederlandstalige interface; terminologie van het MT aanhouden (actie, besluit, agendapunt, notule, "Door").
- Expliciete eis van de gebruiker: mag totaal niet lijken op of werken als de oude app.

## Brand Commitments

- Zorgbalans-huisstijl (van zorgbalans.nl, 18-09-2026): primair roze #ED1C58, secundair magenta #B30066, blush #FFF4F7. Gebruiker wil "licht roze maar warm"; roze is een scherp accent, geen vlakvulling.
- Gekozen UI-concept: **"De Vergadertafel"** — één werkblad zonder zijbalk met drie banen (Agenda | Acties | Besluiten); de agendabaan wordt tijdens de vergadering de runner. Eerdere richtingen (warm ivoor + dennengroen, Forest-zijbalk) zijn bewust verlaten.
- Eén strakke sans (Geist), geen serif. Toon: logisch, duidelijk, overzichtelijk, warm, modern; animaties doelgericht en voelbaar.

## Evidence on Hand

- Live oude app met echte items en categorieën (bekeken 16-09-2026). Seed-data mag hierop gebaseerd worden.
- Geen logo/huisstijlbestanden aangeleverd. Geen echte notulen als voorbeeld — notule-opmaak is te ontwerpen. [Aanname, gelabeld: naam "Velserduin" mag in de app gebruikt worden.]

## Product Principles

1. De vergadering is het hart: alles (acties, besluiten, notulen) ontstaat in of voedt de vergadermodus.
2. Nul dubbel werk: wat live wordt vastgelegd, is meteen de notule én de bijgewerkte actielijst.
3. Kalm en scanbaar: dagelijks gereedschap, geen showroom; hiërarchie boven decoratie.
4. Projecteerbaar: leesbaar op een gedeeld scherm vanaf een paar meter afstand.
5. Data-laag blijft verwisselbaar (localStorage nu, Supabase straks) zonder UI-wijzigingen.
