#!/usr/bin/env python3
"""Build data/missouri-zips.json from official Census Bureau files.

Sources (downloaded on demand into /tmp/missouri-zip-sources):
- 2024 ZCTA Gazetteer, internal points:
  https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_zcta_national.zip
- 2020 ZCTA-to-county relationship file:
  https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_county20_natl.txt
- 2020 ZCTA-to-place relationship file:
  https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_place20_natl.txt
- 2024 county adjacency file:
  https://www2.census.gov/geo/docs/reference/county_adjacency/county_adjacency2024.txt

A ZIP is included when the 2020 relationship file shows land overlap with at least
one Missouri county or St. Louis City (state FIPS 29). Counties are ordered by
overlapping land area, largest first. The city label is the Census place with the
largest land overlap; if the ZCTA overlaps no place, the primary county display
name from data/counties.json is used. Coordinates are the Gazetteer internal point,
rounded to 4 decimal places.

Place labels drop only the Census legal suffix (city, town, village, CDP). No
place name is invented.
"""

from __future__ import annotations

import csv
import io
import json
import urllib.request
import zipfile
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path("/tmp/missouri-zip-sources")
OUT = ROOT / "data" / "missouri-zips.json"

SOURCES = {
    "gaz_zcta.zip": "https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_zcta_national.zip",
    "zcta_county.txt": "https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_county20_natl.txt",
    "zcta_place.txt": "https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_place20_natl.txt",
    "county_adjacency.txt": "https://www2.census.gov/geo/docs/reference/county_adjacency/county_adjacency2024.txt",
}

PLACE_SUFFIXES = (" city", " town", " village", " CDP")


def fetch(name: str) -> Path:
    CACHE.mkdir(parents=True, exist_ok=True)
    dest = CACHE / name
    if dest.exists() and dest.stat().st_size > 0:
        return dest
    print(f"downloading {SOURCES[name]}")
    with urllib.request.urlopen(SOURCES[name], timeout=120) as response:
        dest.write_bytes(response.read())
    return dest


def county_lookup() -> dict[str, dict]:
    counties = json.loads((ROOT / "data" / "counties.json").read_text())
    by_census_name = {}
    for county in counties:
        if county["id"] == "st-louis-city":
            by_census_name["St. Louis city"] = county
        else:
            by_census_name[county["name"]] = county
    if len(by_census_name) != 115:
        raise SystemExit(f"expected 115 county name keys, found {len(by_census_name)}")
    return by_census_name


def place_label(namelsad: str) -> str:
    for suffix in PLACE_SUFFIXES:
        if namelsad.endswith(suffix):
            return namelsad[: -len(suffix)]
    return namelsad


def load_gazetteer() -> dict[str, tuple[float, float]]:
    archive = fetch("gaz_zcta.zip")
    points = {}
    with zipfile.ZipFile(archive) as zipped:
        name = zipped.namelist()[0]
        with zipped.open(name) as raw:
            text = io.TextIOWrapper(raw, encoding="utf-8")
            reader = csv.DictReader(text, delimiter="\t")
            reader.fieldnames = [field.strip() for field in reader.fieldnames or []]
            for row in reader:
                zip_code = row["GEOID"].strip()
                points[zip_code] = (float(row["INTPTLAT"]), float(row["INTPTLONG"]))
    return points


def load_missouri_counties(by_name: dict[str, dict]) -> dict[str, list[tuple[str, int]]]:
    path = fetch("zcta_county.txt")
    overlaps: dict[str, list[tuple[str, int]]] = defaultdict(list)
    with path.open(newline="", encoding="utf-8") as handle:
        reader = csv.DictReader(handle, delimiter="|")
        for row in reader:
            geoid = (row.get("GEOID_COUNTY_20") or "").strip()
            zip_code = (row.get("GEOID_ZCTA5_20") or "").strip()
            if not zip_code or not geoid.startswith("29"):
                continue
            census_name = (row.get("NAMELSAD_COUNTY_20") or "").strip()
            county = by_name.get(census_name)
            if not county:
                raise SystemExit(f"no counties.json match for Census county {census_name!r}")
            land = int(row.get("AREALAND_PART") or 0)
            overlaps[zip_code].append((county["id"], land))
    ordered = {}
    for zip_code, rows in overlaps.items():
        rows.sort(key=lambda item: (-item[1], item[0]))
        seen = []
        for county_id, _land in rows:
            if county_id not in seen:
                seen.append(county_id)
        ordered[zip_code] = seen
    return ordered


def load_places() -> dict[str, str]:
    path = fetch("zcta_place.txt")
    best: dict[str, tuple[int, str]] = {}
    with path.open(newline="", encoding="utf-8") as handle:
        reader = csv.DictReader(handle, delimiter="|")
        for row in reader:
            zip_code = (row.get("GEOID_ZCTA5_20") or "").strip()
            place = (row.get("NAMELSAD_PLACE_20") or "").strip()
            if not zip_code or not place:
                continue
            land = int(row.get("AREALAND_PART") or 0)
            current = best.get(zip_code)
            if current is None or land > current[0] or (land == current[0] and place < current[1]):
                best[zip_code] = (land, place_label(place))
    return {zip_code: label for zip_code, (_land, label) in best.items()}


def load_neighbors(by_name: dict[str, dict]) -> dict[str, list[str]]:
    path = fetch("county_adjacency.txt")
    id_by_geoid = {}
    # Adjacency file uses names like "Adair County, MO" and "St. Louis city, MO".
    for census_name, county in by_name.items():
        id_by_geoid[census_name] = county["id"]
    neighbors: dict[str, set[str]] = {county["id"]: set() for county in by_name.values()}
    with path.open(newline="", encoding="utf-8", errors="replace") as handle:
        reader = csv.DictReader(handle, delimiter="|")
        for row in reader:
            county_geoid = (row.get("County GEOID") or "").strip()
            neighbor_geoid = (row.get("Neighbor GEOID") or "").strip()
            if not county_geoid.startswith("29") or not neighbor_geoid.startswith("29"):
                continue
            if county_geoid == neighbor_geoid:
                continue
            county_name = (row.get("County Name") or "").replace(", MO", "").strip()
            neighbor_name = (row.get("Neighbor Name") or "").replace(", MO", "").strip()
            county_id = id_by_geoid.get(county_name)
            neighbor_id = id_by_geoid.get(neighbor_name)
            if not county_id or not neighbor_id:
                raise SystemExit(f"adjacency name not mapped: {county_name!r} / {neighbor_name!r}")
            neighbors[county_id].add(neighbor_id)
    return {county_id: sorted(values) for county_id, values in sorted(neighbors.items())}


def main() -> None:
    by_name = county_lookup()
    display = {county["id"]: county["name"] for county in by_name.values()}
    points = load_gazetteer()
    counties_for_zip = load_missouri_counties(by_name)
    places = load_places()
    neighbors = load_neighbors(by_name)

    zips = {}
    missing_coords = []
    for zip_code, county_ids in sorted(counties_for_zip.items()):
        point = points.get(zip_code)
        if not point:
            missing_coords.append(zip_code)
            continue
        lat, lng = point
        city = places.get(zip_code) or display[county_ids[0]]
        zips[zip_code] = {
            "lat": round(lat, 4),
            "lng": round(lng, 4),
            "counties": county_ids,
            "city": city,
        }

    if missing_coords:
        raise SystemExit(f"{len(missing_coords)} Missouri ZCTAs missing Gazetteer coordinates: {missing_coords[:12]}")
    if len(neighbors) != 115:
        raise SystemExit(f"expected neighbors for 115 places, found {len(neighbors)}")

    payload = {
        "sources": {
            "gazetteer": SOURCES["gaz_zcta.zip"],
            "zctaCounty": SOURCES["zcta_county.txt"],
            "zctaPlace": SOURCES["zcta_place.txt"],
            "countyAdjacency": SOURCES["county_adjacency.txt"],
            "coordinateDecimals": 4,
        },
        "zips": zips,
        "neighbors": neighbors,
    }
    OUT.write_text(json.dumps(payload, separators=(",", ":"), ensure_ascii=False))
    straddling = sum(1 for item in zips.values() if len(item["counties"]) > 1)
    print(f"wrote {OUT} zips={len(zips)} straddling={straddling} bytes={OUT.stat().st_size}")


if __name__ == "__main__":
    main()
