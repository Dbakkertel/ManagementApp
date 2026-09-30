---
name: Vergaderen · Velserduin
description: De Vergadertafel — warm Zorgbalans-roze werkblad met drie banen voor agenda, acties en besluiten
colors:
  ground: "#fbf6f4"
  ground-deep: "#f3eae7"
  surface: "#ffffff"
  ink: "#2a1f24"
  ink-soft: "#5f5157"
  ink-faint: "#736469"
  line: "#ece1de"
  line-strong: "#d8cac6"
  rose: "#ed1c58"
  rose-deep: "#c8114a"
  rose-soft: "#fde3eb"
  rose-wash: "#fff4f7"
  plum: "#7a1b4c"
  plum-deep: "#3b1229"
  plum-soft: "#f4e2eb"
  blush: "#fbe7ee"
  blush-dim: "#d9aebf"
  danger: "#b4451f"
  danger-soft: "#fbe6dc"
  ok: "#276a44"
  ok-soft: "#e1f0e6"
  cat-personeel: "#8a5a2b"
  cat-bewoners: "#2a6e60"
  cat-facilitair: "#4e6491"
  cat-financieel: "#5f6238"
  cat-organisatie: "#8a4b7a"
  cat-projecten: "#5b4e8c"
  cat-overig: "#6e6259"
typography:
  display:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  row:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.35
  label:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    letterSpacing: "0.08em"
  pdf:
    fontFamily: "Geist"
    fontSize: "10.5px"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  focus: "6px"
  md: "0.5rem"
  lg: "0.625rem"
  xl: "0.75rem"
  "2xl": "1rem"
  "3xl": "1.5rem"
spacing:
  xs: "0.375rem"
  sm: "0.625rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.rose-deep}"
    textColor: "#ffffff"
    rounded: "{rounded.xl}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.rose}"
  button-dark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.blush}"
    rounded: "{rounded.xl}"
    padding: "10px 20px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "8px 16px"
  lane:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.2xl}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "10px 14px"
---

# Design System: Vergaderen · Velserduin

## Overview

**Creative North Star: "De Vergadertafel"**

Eén werkblad, geen navigatie: drie banen naast elkaar op warm crème papier — Agenda, Acties, Besluiten — zoals drie stapels op de vergadertafel. Start je de vergadering, dan wordt de agendabaan breder en verandert in de runner; wat je vastlegt rolt zichtbaar de rechterbanen in. De kleurwereld is Zorgbalans-warm: crème grond, pruim-donkere inkt in plaats van zwart, het huisstijlroze (#ED1C58) als scherp accent voor acties en de hoofdactie, pruim (#7A1B4C) voor alles wat vaststaat (besluiten, presentatiepodium). Roze is nooit vlakvulling; warmte komt uit de crème- en pruimtinten. (Kleurwereld en concept door de gebruiker gekozen op 18-09-2026.)

**Key Characteristics:**
- Drie banen, geen zijbalk; header draagt merk, overleggen-strip en de ene hoofdactie
- Roze = actie/energie, pruim = besluit/vaststaand, crème = papier
- Eén sans (Geist), zwaar en strak voor koppen, 14px semibold voor lijstrijen
- 12px-hoeken; alleen statusdots en voortgangssegmenten zijn rond
- Beweging vertelt de logica: acties en besluiten rollen vanuit de agenda naar rechts

## Colors

Warm, roze-getint palet rond twee dragers uit dezelfde familie: roze (accent) en pruim (vaststaand).

### Primary
- **Zorgbalans-roze** (#ed1c58): live-indicator, actie-iconen, "in uitvoering", voortgang, hover van de primaire knop. **Roze diep** (#c8114a) is de vulling van de primaire knop en de tekstvariant (wit erop 5,8:1; het heldere roze haalt met witte tekst de vloer niet). Vlakken: rose-soft (#fde3eb), rose-wash (#fff4f7) voor hover/selectie/"uit dit overleg".

### Secondary
- **Pruim** (#7a1b4c): besluiten (gavel-tegel, formulierrand), afrond-accent. **Pruim diep** (#3b1229): presentatiepodium en de "donkere" kaart (afrondbericht). Tekst op pruim: **Blush** (#fbe7ee), secundair **Blush dim** (#d9aebf).

### Tertiary
- **Terracotta** (#b4451f, vlak #fbe6dc): te late deadlines, destructief.
- **Groen** (#276a44, vlak #e1f0e6): uitsluitend de status Afgerond.

### Neutral
- **Crème** (#fbf6f4) paginagrond · **Crème diep** (#f3eae7) verzonken vlakken en segmentcontrols · **Wit** (#ffffff) banen en kaarten.
- **Pruim-inkt** (#2a1f24) tekst; **Inkt zacht** (#5f5157) en **Inkt vaag** (#736469, 4,9:1 op crème, ≥4,5:1 op crème diep) metadata.
- Hairlines: line (#ece1de), line-strong (#d8cac6).

### Categoriekleuren
Elk onderwerp heeft één gedempte tint die het overal herkenbaar maakt. Ze staan in de data (`Category.color`), niet in de code, zodat ze met de categorie meeverhuizen.

| Categorie | Tint |
| --- | --- |
| Personeel & Organisatie | `#8A5A2B` brons |
| Bewoners & Cliëntenzorg | `#2A6E60` zeegroen |
| Facilitair & Huisvesting | `#4E6491` leisteenblauw |
| Financieel | `#5F6238` olijf |
| Organisatiebrede zaken | `#8A4B7A` mauve |
| Projecten | `#5B4E8C` indigo |
| Overig en vaste onderdelen | `#6E6259` warm grijs |

Alle zeven zijn gedempt en halen ≥4,5:1 op crème, zodat ze als tekst kunnen dienen. Zachte vlakken via `color-mix(in srgb, <tint> 10-22%, white)` (`src/lib/category.ts`).

**Waar de tint verschijnt:** de leidende markering van een rij draagt de categorie, behalve waar status voorgaat. Agenda: bullet en groepskop. Besluiten: de icoontegel. Acties: de statusdot blijft status, dus de categorie staat als klikbare chip in de metaregel. Verder: kop van het detail-sheet (tint als vlak + chip), sectielabel in de runner, stip bij elke sectiekop in de notule, sectielabel in de presentatie (lichter gemengd voor de donkere achtergrond).

### Named Rules
**De Kleur-Is-Categorie-Regel.** Gedempte tint = welk onderwerp. Vorm van de dot = status. Terracotta = te laat. Roze en pruim blijven van het merk en van de typen (actie/besluit), nooit van een onderwerp.
**De Roze-Is-Accent-Regel.** Roze verschijnt op knoppen, iconen, dots en dunne markeringen; nooit als vlak groter dan een knop. Wat warm moet aanvoelen, krijgt crème of pruim.
**De Twee-Families-Regel.** Roze = doen (acties), pruim = vaststaan (besluiten). Nooit omgewisseld, nooit gemengd op één element.

## Typography

**Geen kleine hoofdletters** (sinds 23-09-2026): labels, groepskoppen en tags staan in normale letters, 11–13px semibold in ink-faint of de typekleur.

**Enige familie:** Geist Variable. Tabular numerals staan app-breed aan.

### Hierarchy
- **Display** (700, 2.25rem, -0.025em): notulekop; in presentatie tot 6xl.
- **Headline** (700, 1.375rem, -0.02em): huidig agendapunt op het podium van de runner, detailpaneel-titel.
- **Lane title** (700, 15px): baankoppen "Agenda / Acties / Besluiten".
- **Row** (600, 14px, lh 1.35): titels in banen.
- **Body** (400, 15px): notities, notuletekst (16px).
- **Label** (600, 11–13px, normale letters): categoriekoppen in banen, sectielabels in de runner, tags in het detailpaneel.

### Named Rules
**De Eén-Stem-Regel.** Geen tweede familie, geen italic; nadruk komt uit gewicht en kleur.

## Layout

**Schermschaal (30-09-2026):** alle maten staan in rem. De basisgrootte groeit met de schermbreedte: 100% tot 2000px, daarna vloeiend tot 125% vanaf ~2800px (ultrawide 3440 = 125%, QHD 2560 ≈ 117%). Dat werkt als inzoomen van de hele pagina; uitklapmenu's schalen mee via `rootScale()`. Nieuwe maten altijd in rem, nooit in px (behalve ringen, vervaging en schaduw).

Volledig-scherm werkblad (`h-dvh`): sticky header (64px, crème met blur) en daaronder een 3-koloms grid met verende kolombreedtes (`1.15fr 1fr 1fr` in rust, `1.55fr 1fr 1fr` tijdens de vergadering). Elke baan is een witte kaart met eigen scroll; de pagina zelf scrolt niet. Onder 1024px worden de banen tabs (Agenda/Vergadering · Acties · Besluiten). Detail opent als zwevend paneel van rechts (460px); presentatie is een fullscreen laag. Notule is de enige aparte pagina (document, max-w-3xl).

## Elevation & Depth

Kleurlagen (crème → wit) en hairlines dragen de diepte. Sinds 23-09-2026 zijn de schaduwen **neutraal en gelaagd** (zwart op lage alpha, geen pruimzweem) in drie sterktes; de live-baan krijgt een rose-soft schaal en de float-schaduw.

### Shadow Vocabulary
- **Lift** (`shadow-lift`, klein: 2px blur + 1px ring): banen in rust, knoppen, timer, QuickForm.
- **Float** (`shadow-float`, middel: zes lagen tot 24px): live-baan, actief blok in de vergadering, ⌘K, popovers, hover op primaire knop.
- **Deep** (`shadow-deep`, groot: zes lagen tot 100px): detailpaneel en gids.

## Shapes

Zachte rechthoeken: knoppen en inputs 12px, kleine controls 8-10px, banen en kaarten 16px, notulevel 24px. **Alleen statusdots en voortgangssegmenten zijn rond.** Randen zijn 1px hairlines; op pruim white/25.

## Components

### Buttons
- **Primary (roze):** rose-vlak, witte tekst, lift → float op hover, active scale 0.97 op 150ms `cubic-bezier(0.23,1,0.32,1)`.
- **Dark:** pruim-inkt vlak met blush tekst — voor "Besproken/Volgende" in de runner en geselecteerde segmenten.
- **Secondary / Ghost / Icon:** wit met hairline; tekstknop; 32px icoonknop met crème hover.

### Banen (lanes)
"Double bezel": buitenschaal in crème diep (22px hoek, 4px rand, lift-schaduw) met daarin de witte kern (18px hoek, inzet-highlight). 20px tussen de kolommen, zodat elke baan als eigen kaart leest.

De **kop draagt de identiteit van de kolom**: een 60px band in de typekleur (Agenda crème, Acties rose-wash, Besluiten plum-soft, live rose-wash) met links een 32px icoontegel in de volle typekleur (Agenda ink, Acties rose-deep, Besluiten plum, live rose-deep met radio-icoon), daarnaast titel + telling en een uitleg van één regel (11px). Rechts de Categorie|Deadline/Datum-schakelaar (glijdend wit segment) en +. Een hairline sluit de kop af. Icoon en titel blijven altijd bij elkaar; alleen de knoppen wikkelen naar een tweede regel. De rijen eronder blijven neutraal, zodat de categorietinten daar het werk doen. Elke baan scrolt zelf; de pagina nooit. Groepskoppen 13px semibold in **normale letters** met chevron en stip in de categorietint (per categorie in vaste agendavolgorde; live-groep "Uit dit overleg" in roze). Rijen 14px semibold, 12px hoek, hover rose-wash of plum-soft. De live-baan krijgt een rose-soft schaal en float-schaduw. Categorieën in de agenda zijn versleepbaar aan een handvat (Reorder, veer zonder overshoot); ingeklapt tonen ze alleen naam en telling.

**Uit dit overleg (30-09-2026).** Tijdens de vergadering staat bovenin Acties en Besluiten een eigen vak (rose-wash resp. plum-soft, 1px ring, pulserende stip, telling). Is het nog leeg, dan zegt het vak dat ook, zodat de splitsing altijd zichtbaar is. Daaronder een kop met haarlijn: "Lopende acties · N" resp. "Eerdere besluiten · N". Buiten de vergadering verdwijnt het vak en blijft de gewone groepering.

### Statusdot
Ronde 24px knop: Open = hairline-ring, In uitvoering = rose-soft met roze icoon, Afgerond = groen vinkje. Klik cyclet; hover schaalt 1.1.

### Velden: datumkiezer en keuzelijst (eigen componenten, nooit native)
`DateField` en `SelectField` (src/components/fields.tsx) vervangen elke native input. Beide openen een `Popover` in een portal (fixed, klapt om als er onder geen ruimte is, sluit op klik buiten en Esc). De datumkiezer is een Nederlandse maandkalender met snelkeuzes (Vandaag, +1 week, +2 weken, Volgend overleg, Wissen), de gekozen dag als glijdende pil (`layoutId`), en drie varianten: field (in formulieren), quiet (in spec-rijen van het detailpaneel) en chip (header, notule). De keuzelijst is een listbox met pijltjes- en Enter-bediening. Ook bevestigen gebeurt nooit native: `ConfirmDelete` is tweestaps inline, "Stoppen" bevestigt in een popover.

### QuickForm
Inline formulier binnen een baan (roze of pruim rand), autofocus, Enter = opslaan, Esc = sluiten. Vervangt elke modal. Actieformulieren hebben een toelichtingsveld (Enter = nieuwe regel, ⌘/Ctrl+Enter = opslaan).

### Het pad (agenda tijdens de vergadering)
De hele vergadering is één stapel blokken; er is geen aparte stapkaart meer. Elk blok is een stap. Dicht is het een crème regel (16px hoek) met een markering van 18px — besproken een gevulde roze cirkel met vinkje, nog te gaan een grijze ring — en de titel; besproken blokken worden lichter. Het **actieve blok groeit verend open** (spring, 450ms, geen overshoot) tot een witte kaart met float-schaduw en een 1,5px ring in de tint van zijn categorie; binnenin verschijnt met een korte blur-fade de werkplek: stapchip + categorielabel, titel, toelichting, contextblokken, notitieveld, Actie/Besluit, uitkomst en Vorige/Volgende. Klik op een dicht blok en het wordt de actieve stap; het actieve blok scrolt zichzelf bovenaan de baan (op layoutposities, niet op de getransformeerde rect). Categorieën staan als klein tussenkopje in hun tint boven hun blokken en alleen als ze vandaag punten hebben. Afronden is het laatste blok (pruimen ring). Onderaan één knop "Punt toevoegen" met categoriekeuze.

### Runner-stapkaart
Sectielabel (roze, 11px caps), agendapunt als headline, toelichting, crème notitieveld, twee halve knoppen "Actie" (rose-wash) en "Besluit" (plum-soft), uitkomst-segment ("Na dit overleg van de agenda" | "Blijft op de agenda"), navigatie met donkere "Besproken"-knop. Daaronder de hele agenda als checklist met de huidige stap in rose-wash.

Slimme contextblokken in de stap: bij Opening een samenvatting sinds het vorige overleg; bij een agendapunt "Vorige keer besproken" (uitklapbaar); bij een categorie de lopende acties van die categorie met klikbare statusdot; bij de Rondvraag "Punt voor het volgende overleg". Uitkomst-segment (Hierna van de agenda | Blijft op de agenda, default blijft).

### Roll-in (signatuur)
Nieuwe actie/besluit uit de runner mount met `x:-64, scale:0.96 → 0` op een veer (stiffness 420, damping 34) en een 2,4s wegtrekkende roze/pruim gloed op de rij.

### Detail-sheet
Zwevend paneel rechts (460px, inzet 12px, double bezel: crème-diepe schaal met blur en deep-schaduw, witte kern 18px hoek). Opent met een veer zonder overshoot (420ms), is 1:1 naar rechts te slepen en sluit op snelheid (>400) of afstand (>160) of Esc; scrim in pruim-donker 30%. Kop getint in de categoriekleur (tint 10%) met typechip (Actie roze, Besluit pruim, Agendapunt inkt) en categoriechip, titel als bewerkbaar tekstveld (22px). Daaronder een glijdende statusselector (`layoutId`), spec-rijen (label 12px links, waarde rechts, hairline eronder) met DateField/SelectField in quiet-variant, toelichting, opmerkingen-tijdlijn (datum als chip bewerkbaar, tekst inline bewerkbaar, verwijderen bij hover), herkomst (agendapunt, overleg) en slimme acties: Afronden/Heropenen, "Op de agenda zetten", "Actie hiervan maken". Onderaan aanmaakdatum en tweestaps verwijderen.

### Gekoppelde focus
Klik op een categorie (focusknop bij een groep, of een categoriechip op een rij) en alle drie de banen filteren op dat onderwerp. Onder de header verschijnt een strip in de tint (9%) met naam, stip en tellingen (agendapunten, open acties waarvan te laat, besluiten) en "Focus opheffen · Esc". In de agenda verdwijnen de vaste onderdelen; in Acties en Besluiten klapt de gefocuste groep automatisch open. Esc sluit eerst het detailpaneel, dan de focus.

### Overleggen-paneel
Knop "Overleggen · N" in de header (in plaats van losse datumknopjes) opent een zwevend paneel rechts in dezelfde schil als het detailpaneel. Alle afgeronde overleggen, nieuwste boven, per maand gegroepeerd; per regel een datumtegel (dag groot, maand klein), titel, tijd en duur, besproken/totaal en de tellingen acties (roze) en besluiten (pruim). Klik opent de notule; bij hover verschijnt tweestaps verwijderen (acties en besluiten blijven op de lijst, alleen de koppeling verdwijnt). Esc of naar rechts slepen sluit.

### Gids
"Zo werkt de vergadertafel": kaart in double bezel (28px hoek, deep-schaduw) op een pruim-donkere scrim met blur, vier genummerde stappen in een 2-koloms grid die met stagger (70ms) en blur-fade verschijnen. Opent automatisch bij het eerste bezoek (`tafel.guide.seen`) en daarna via het ?-icoon in de header.

### Presentatie
Fullscreen plum-deep, blush tekst, roze voortgang; agendapunt op displayschaal met de eruit gerolde besluiten/acties als white/10 kaarten. Pijltjestoetsen en ESC.

### Notule
Eén bewerkbaar document per overleg, gegroepeerd per agendaonderdeel (gekleurde dot per categorie). Alles klikbaar om te bewerken; acties en besluiten als rose/pruim kaarten met tweestaps verwijderen. **Opmerkingen uit het overleg:** een opmerking die tijdens de vergadering bij een actie wordt geschreven (detail-sheet, of automatisch 'Afgerond.' bij het afvinken) krijgt de vergadering-id en komt in de notule: onder de eigen actie als die uit dit overleg rolde, anders in een crème blok "Lopende acties · bijgewerkt in dit overleg" binnen het onderdeel van zijn categorie. Opmerkingen staan achter een dunne roze linkerlijn, zijn inline bewerkbaar en gaan mee in de tekstkopie en de PDF. De kop telt ze mee ("1 lopende actie bijgewerkt"). Export: directe PDF-download (@react-pdf/renderer, Geist), geen printdialoog.

## Do's and Don'ts

> 23-09-2026: de makeover "Eén vel papier" (geen kaarten, haarlijnen, nummering) is uitgeprobeerd en door Nick afgewezen als onduidelijker. Gehouden: normale letters i.p.v. kleine hoofdletters en de neutrale gelaagde schaduwen. De drie kaarten met gekleurde koppen zijn de herkenbaarheid van de banen; niet opnieuw wegnemen.

### Do:
- **Do** laat alles wat uit de vergadering rolt zichtbaar naar rechts bewegen; die beweging ís de uitleg van de app.
- **Do** gebruik pruim-inkt (#2a1f24) als donkerste kleur; nooit puur zwart.
- **Do** houd micro-interacties op 150ms met de sterke ease-out en veren alleen voor het roll-in-moment.
- **Do** geef elke baan een lege staat met icoon, één zin en hoe je hem vult.

### Don't:
- **Don't** voeg een zijbalk of losse pagina's toe; de tafel is het product, alleen de notule is een pagina.
- **Don't** gebruik roze als vlak groter dan een knop, en nooit pastelroze achtergronden over hele schermen.
- **Don't** introduceer pills buiten statusdots/voortgang, een tweede lettertype of italic.
- **Don't** open modals; QuickForm (inline), drawer (detail) en ⌘K zijn de enige overlays.
EOF
echo docs written
- Kleine hoofdletters (uppercase + tracking) voor labels — normale letters, semibold, in faint of typekleur.
- Native date-inputs, selects of confirm-popups — altijd de eigen velden en inline bevestiging.
