# Missouri Resource Guide data schema

The directory is relational JSON, not one row per county.

## Files

- `taxonomy.json` — 7 categories and 44 subcategories.
- `counties.json` — 114 counties plus St. Louis City.
- `organizations.json`, `locations.json`, and `programs.json` — the shared statewide and federal catalog.
- `counties/*.json` — verified county packs. Drop a new file in this folder and the site loads it on the next start. `needs_manual_check` in those files is ignored. If the same organization, location, or program id appears in more than one file, it is kept once and the counties it serves are combined.
- `synonyms.json` — everyday words mapped to subcategory ids.
- `needs_manual_check.json` — leads that were not published because a live source was incomplete.
- `imports/*.json` — optional files produced by `scripts/csv-to-json.mjs`. The app loads them beside the seed files.

## Coverage

`coverage.scope` is one of:

- `local` — exactly one county in `coverage.counties`
- `regional` — several named counties, or a published multi-county area whose county list is not in the file (`counties` empty, `label` explains that people must confirm)
- `statewide` — shown in every county
- `federal` — national program shown in every county

`coverage.virtual` is true when the service is delivered by phone or chat rather than a visit.

## Program fields

The public profile shows 27 fields. Unconfirmed values stay `null`.

Required on every published program: `sourceUrl` (https), `lastVerified` (`YYYY-MM-DD`), and `status` (`verified`, `needs_review`, `temporarily_unavailable`, `closed`).

`sameDayHelp` is true only when the source explicitly describes a 24/7 hotline or an emergency shelter.

`costType` is `free` only when the source says the service is free. Otherwise it is `not-listed`, even if a cost sentence is stored.

## CSV import

```bash
npm run import:csv -- data/templates/your-file.csv
```

Headers are in `data/templates/resource-import-template.csv`. The script checks categories, subcategories, and county slugs. It writes `data/imports/<name>.json` and does not edit the seed files. Drop the JSON in `data/imports/` and restart the app.

Do not invent phones, websites, hours, or eligibility. Leave those columns blank.
