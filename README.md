# Missouri Resource Guide

A public directory for finding community resources in all 114 Missouri counties and St. Louis City.

Search starts with a place and a need. Statewide and federal programs are stored once and shown in every county. Everyday words such as “electric bill”, “food stamps”, and “diapers” map to the 44 subcategories. Professionals can build, print, copy, and share a referral list.

## Develop

```bash
npm install
npm run dev
```

`npm run build` validates the data files, then builds the Next.js app.

## Data

Seed records live in `data/`. See `data/SCHEMA.md`. Only details checked on a public page are filled in. `data/needs_manual_check.json` lists leads that were not published.

Add a spreadsheet with:

```bash
npm run import:csv -- path/to/resources.csv
```

## Verification

Every published program has `sourceUrl`, `lastVerified`, and `status`. The suggest form prepares JSON or CSV in the browser and does not send it to a server.
