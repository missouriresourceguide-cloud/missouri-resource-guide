#!/usr/bin/env python3
"""Write taxonomy, counties, and verified seed records. Sources are public pages checked 2026-12-11."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "data"
VERIFIED = "2026-12-11"

TAXONOMY = {
    "categories": [
        {
            "id": "basic-need",
            "name": "Basic Need",
            "summary": "Food, shelter, rides, utilities, clothing, and meals.",
            "subcategories": [
                {"id": "food", "name": "Food"},
                {"id": "housing-homeless-support", "name": "Housing & Homeless Support"},
                {"id": "transportation", "name": "Transportation"},
                {"id": "utility-assistance", "name": "Utility Assistance"},
                {"id": "clothing", "name": "Clothing"},
                {"id": "meal-services", "name": "Meal Services"},
                {"id": "hygiene-diapers-household", "name": "Hygiene, Diapers & Household Essentials"},
                {"id": "phone-internet-access", "name": "Phone & Internet Access"},
            ],
        },
        {
            "id": "family-community",
            "name": "Family & Community",
            "summary": "Safety, child care, community help, parenting, records, and civic life.",
            "subcategories": [
                {"id": "emergency-safety-services", "name": "Emergency & Safety Services"},
                {"id": "child-care", "name": "Child Care"},
                {"id": "community-resources", "name": "Community Resources"},
                {"id": "parenting-assistance", "name": "Parenting Assistance"},
                {"id": "vital-records", "name": "Vital Records"},
                {"id": "volunteer-civic-engagement", "name": "Volunteer & Civic Engagement"},
                {"id": "domestic-violence-services", "name": "Domestic Violence Services"},
                {"id": "immigration-multicultural-services", "name": "Immigration & Multicultural Services"},
                {"id": "disaster-relief", "name": "Disaster Relief"},
                {"id": "foster-kinship-care", "name": "Foster & Kinship Care Support"},
            ],
        },
        {
            "id": "health-wellbeing",
            "name": "Health & Wellbeing",
            "summary": "Health care, mental health, disability, recovery, and daily care.",
            "subcategories": [
                {"id": "disability", "name": "Disability"},
                {"id": "healthcare", "name": "Healthcare"},
                {"id": "mental-health", "name": "Mental Health"},
                {"id": "rehabilitation", "name": "Rehabilitation"},
                {"id": "substance-use-support", "name": "Substance Use Support"},
                {"id": "dental-vision", "name": "Dental/Vision"},
                {"id": "prescription-medication", "name": "Prescription & Medication Assistance"},
                {"id": "maternal-prenatal", "name": "Maternal & Prenatal Care"},
            ],
        },
        {
            "id": "special-populations",
            "name": "Special Populations",
            "summary": "Re-entry, veterans, and LGBTQ+ support.",
            "subcategories": [
                {"id": "criminal-reentry", "name": "Criminal Re-Entry"},
                {"id": "veterans-services", "name": "Veterans Services"},
                {"id": "lgbtq-support", "name": "LGBTQ+ Support"},
            ],
        },
        {
            "id": "work-finance",
            "name": "Work & Finance",
            "summary": "Jobs, money help, legal aid, unemployment, learning, and small business.",
            "subcategories": [
                {"id": "employment", "name": "Employment"},
                {"id": "financial", "name": "Financial"},
                {"id": "legal", "name": "Legal"},
                {"id": "unemployment", "name": "Unemployment"},
                {"id": "adult-education-learning", "name": "Adult Education & Learning"},
                {"id": "small-business-entrepreneurship", "name": "Small Business/Entrepreneurship"},
                {"id": "benefits-navigation-tax", "name": "Benefits Navigation & Free Tax Help"},
            ],
        },
        {
            "id": "youth-education",
            "name": "Youth & Education",
            "summary": "Schools, youth homelessness, youth services, and foster youth.",
            "subcategories": [
                {"id": "education", "name": "Education"},
                {"id": "youth-homelessness", "name": "Youth Homelessness"},
                {"id": "youth-services", "name": "Youth Services"},
                {"id": "foster-youth-chafee", "name": "Foster Youth & Independent Living (Chafee)"},
            ],
        },
        {
            "id": "senior-resources",
            "name": "Senior Resources",
            "summary": "Aging services, Medicare counseling, caregiving, and elder protection.",
            "subcategories": [
                {"id": "senior-living", "name": "Senior Living"},
                {"id": "medicare-help", "name": "Medicare Help"},
                {"id": "in-home-caregiver", "name": "In-Home Care & Caregiver Support"},
                {"id": "elder-protection-ombudsman", "name": "Elder Protection & Ombudsman"},
            ],
        },
    ]
}

# name, county seat, kind, explicit slug or None
RAW_COUNTIES = [
    ("Adair", "Kirksville", "county", None),
    ("Andrew", "Savannah", "county", None),
    ("Atchison", "Rock Port", "county", None),
    ("Audrain", "Mexico", "county", None),
    ("Barry", "Cassville", "county", None),
    ("Barton", "Lamar", "county", None),
    ("Bates", "Butler", "county", None),
    ("Benton", "Warsaw", "county", None),
    ("Bollinger", "Marble Hill", "county", None),
    ("Boone", "Columbia", "county", None),
    ("Buchanan", "St. Joseph", "county", None),
    ("Butler", "Poplar Bluff", "county", None),
    ("Caldwell", "Kingston", "county", None),
    ("Callaway", "Fulton", "county", None),
    ("Camden", "Camdenton", "county", None),
    ("Cape Girardeau", "Jackson", "county", None),
    ("Carroll", "Carrollton", "county", None),
    ("Carter", "Van Buren", "county", None),
    ("Cass", "Harrisonville", "county", None),
    ("Cedar", "Stockton", "county", None),
    ("Chariton", "Keytesville", "county", None),
    ("Christian", "Ozark", "county", None),
    ("Clark", "Kahoka", "county", None),
    ("Clay", "Liberty", "county", None),
    ("Clinton", "Plattsburg", "county", None),
    ("Cole", "Jefferson City", "county", None),
    ("Cooper", "Boonville", "county", None),
    ("Crawford", "Steelville", "county", None),
    ("Dade", "Greenfield", "county", None),
    ("Dallas", "Buffalo", "county", None),
    ("Daviess", "Gallatin", "county", None),
    ("DeKalb", "Maysville", "county", None),
    ("Dent", "Salem", "county", None),
    ("Douglas", "Ava", "county", None),
    ("Dunklin", "Kennett", "county", None),
    ("Franklin", "Union", "county", None),
    ("Gasconade", "Hermann", "county", None),
    ("Gentry", "Albany", "county", None),
    ("Greene", "Springfield", "county", None),
    ("Grundy", "Trenton", "county", None),
    ("Harrison", "Bethany", "county", None),
    ("Henry", "Clinton", "county", None),
    ("Hickory", "Hermitage", "county", None),
    ("Holt", "Oregon", "county", None),
    ("Howard", "Fayette", "county", None),
    ("Howell", "West Plains", "county", None),
    ("Iron", "Ironton", "county", None),
    ("Jackson", "Independence", "county", None),
    ("Jasper", "Carthage", "county", None),
    ("Jefferson", "Hillsboro", "county", None),
    ("Johnson", "Warrensburg", "county", None),
    ("Knox", "Edina", "county", None),
    ("Laclede", "Lebanon", "county", None),
    ("Lafayette", "Lexington", "county", None),
    ("Lawrence", "Mount Vernon", "county", None),
    ("Lewis", "Monticello", "county", None),
    ("Lincoln", "Troy", "county", None),
    ("Linn", "Linneus", "county", None),
    ("Livingston", "Chillicothe", "county", None),
    ("Macon", "Macon", "county", None),
    ("Madison", "Fredericktown", "county", None),
    ("Maries", "Vienna", "county", None),
    ("Marion", "Palmyra", "county", None),
    ("McDonald", "Pineville", "county", None),
    ("Mercer", "Princeton", "county", None),
    ("Miller", "Tuscumbia", "county", None),
    ("Mississippi", "Charleston", "county", None),
    ("Moniteau", "California", "county", None),
    ("Monroe", "Paris", "county", None),
    ("Montgomery", "Montgomery City", "county", None),
    ("Morgan", "Versailles", "county", None),
    ("New Madrid", "New Madrid", "county", None),
    ("Newton", "Neosho", "county", None),
    ("Nodaway", "Maryville", "county", None),
    ("Oregon", "Alton", "county", None),
    ("Osage", "Linn", "county", None),
    ("Ozark", "Gainesville", "county", None),
    ("Pemiscot", "Caruthersville", "county", None),
    ("Perry", "Perryville", "county", None),
    ("Pettis", "Sedalia", "county", None),
    ("Phelps", "Rolla", "county", None),
    ("Pike", "Bowling Green", "county", None),
    ("Platte", "Platte City", "county", None),
    ("Polk", "Bolivar", "county", None),
    ("Pulaski", "Waynesville", "county", None),
    ("Putnam", "Unionville", "county", None),
    ("Ralls", "New London", "county", None),
    ("Randolph", "Huntsville", "county", None),
    ("Ray", "Richmond", "county", None),
    ("Reynolds", "Centerville", "county", None),
    ("Ripley", "Doniphan", "county", None),
    ("St. Charles", "St. Charles", "county", "st-charles"),
    ("St. Clair", "Osceola", "county", "st-clair"),
    ("St. Francois", "Farmington", "county", "st-francois"),
    ("Ste. Genevieve", "Ste. Genevieve", "county", "ste-genevieve"),
    ("St. Louis County", "Clayton", "county", "st-louis-county"),
    ("St. Louis City", "St. Louis", "independent-city", "st-louis-city"),
    ("Saline", "Marshall", "county", None),
    ("Schuyler", "Lancaster", "county", None),
    ("Scotland", "Memphis", "county", None),
    ("Scott", "Benton", "county", None),
    ("Shannon", "Eminence", "county", None),
    ("Shelby", "Shelbyville", "county", None),
    ("Stoddard", "Bloomfield", "county", None),
    ("Stone", "Galena", "county", None),
    ("Sullivan", "Milan", "county", None),
    ("Taney", "Forsyth", "county", None),
    ("Texas", "Houston", "county", None),
    ("Vernon", "Nevada", "county", None),
    ("Warren", "Warrenton", "county", None),
    ("Washington", "Potosi", "county", None),
    ("Wayne", "Greenville", "county", None),
    ("Webster", "Marshfield", "county", None),
    ("Worth", "Grant City", "county", None),
    ("Wright", "Hartville", "county", None),
]


def slugify(name: str) -> str:
    return (
        name.lower()
        .replace(".", "")
        .replace("'", "")
        .replace(" ", "-")
    )


def counties() -> list[dict]:
    rows = []
    for name, seat, kind, explicit in RAW_COUNTIES:
        display = name if kind == "independent-city" or name.endswith(" County") else f"{name} County"
        sid = explicit or slugify(name)
        aliases = []
        if name.startswith("St.") or name.startswith("Ste."):
            aliases.append(name.replace("St.", "Saint").replace("Ste.", "Sainte"))
            aliases.append(name.replace(".", ""))
        rows.append(
            {
                "id": sid,
                "name": display,
                "shortName": name,
                "seat": seat,
                "kind": kind,
                "aliases": aliases,
            }
        )
    return rows


COUNTY_IDS = {c["id"] for c in counties()}


def ids(names: list[str]) -> list[str]:
    out = []
    for name in names:
        if name in ("St. Louis City",):
            sid = "st-louis-city"
        elif name in ("St. Louis", "St. Louis County"):
            sid = "st-louis-county"
        elif name == "Ste. Genevieve":
            sid = "ste-genevieve"
        elif name == "St. Francois":
            sid = "st-francois"
        elif name == "St. Charles":
            sid = "st-charles"
        elif name == "St. Clair":
            sid = "st-clair"
        elif name == "DeKalb":
            sid = "dekalb"
        else:
            sid = slugify(name)
        if sid not in COUNTY_IDS:
            raise SystemExit(f"Unknown county {name} -> {sid}")
        out.append(sid)
    return out


LSEM = ids(
    [
        "Adair",
        "Clark",
        "Franklin",
        "Jefferson",
        "Knox",
        "Lewis",
        "Lincoln",
        "Macon",
        "Marion",
        "Monroe",
        "Montgomery",
        "Pike",
        "Ralls",
        "Schuyler",
        "Scotland",
        "Shelby",
        "St. Charles",
        "St. Louis City",
        "St. Louis County",
        "Warren",
        "Washington",
    ]
)
LAWMO = ids(
    [
        "Andrew",
        "Atchison",
        "Barton",
        "Bates",
        "Benton",
        "Buchanan",
        "Caldwell",
        "Camden",
        "Carroll",
        "Cass",
        "Clay",
        "Clinton",
        "Daviess",
        "DeKalb",
        "Gentry",
        "Grundy",
        "Harrison",
        "Henry",
        "Hickory",
        "Holt",
        "Jackson",
        "Jasper",
        "Johnson",
        "Lafayette",
        "Linn",
        "Livingston",
        "McDonald",
        "Mercer",
        "Morgan",
        "Newton",
        "Nodaway",
        "Pettis",
        "Platte",
        "Putnam",
        "Ray",
        "Saline",
        "St. Clair",
        "Sullivan",
        "Vernon",
        "Worth",
    ]
)
MMLS = ids(
    [
        "Audrain",
        "Boone",
        "Callaway",
        "Chariton",
        "Cole",
        "Cooper",
        "Howard",
        "Miller",
        "Moniteau",
        "Osage",
        "Randolph",
    ]
)
LSSM = ids(
    [
        "Barry",
        "Cedar",
        "Christian",
        "Dade",
        "Dallas",
        "Douglas",
        "Greene",
        "Laclede",
        "Lawrence",
        "Ozark",
        "Polk",
        "Stone",
        "Taney",
        "Webster",
        "Wright",
        "Bollinger",
        "Butler",
        "Cape Girardeau",
        "Carter",
        "Dunklin",
        "Mississippi",
        "Madison",
        "New Madrid",
        "Pemiscot",
        "Perry",
        "Ripley",
        "Scott",
        "St. Francois",
        "Ste. Genevieve",
        "Stoddard",
        "Crawford",
        "Dent",
        "Gasconade",
        "Howell",
        "Iron",
        "Maries",
        "Oregon",
        "Phelps",
        "Pulaski",
        "Reynolds",
        "Shannon",
        "Texas",
        "Wayne",
    ]
)
OFH = ids(
    [
        "Barry",
        "Barton",
        "Cedar",
        "Christian",
        "Dade",
        "Dallas",
        "Dent",
        "Douglas",
        "Greene",
        "Hickory",
        "Howell",
        "Jasper",
        "Laclede",
        "Lawrence",
        "McDonald",
        "Newton",
        "Oregon",
        "Ozark",
        "Polk",
        "Pulaski",
        "Shannon",
        "St. Clair",
        "Stone",
        "Taney",
        "Texas",
        "Vernon",
        "Webster",
        "Wright",
    ]
)
HARVESTERS = ids(
    [
        "Bates",
        "Carroll",
        "Cass",
        "Clay",
        "Henry",
        "Jackson",
        "Johnson",
        "Lafayette",
        "Platte",
        "Ray",
    ]
)
STL_FOOD = ids(
    [
        "Crawford",
        "Franklin",
        "Gasconade",
        "Iron",
        "Jefferson",
        "Lincoln",
        "Montgomery",
        "Pike",
        "St. Charles",
        "St. Francois",
        "St. Louis County",
        "St. Louis City",
        "Warren",
        "Washington",
    ]
)
CENTRAL_FOOD = ids(
    [
        "Adair",
        "Audrain",
        "Benton",
        "Boone",
        "Callaway",
        "Camden",
        "Chariton",
        "Clark",
        "Cole",
        "Cooper",
        "Howard",
        "Knox",
        "Lewis",
        "Linn",
        "Macon",
        "Maries",
        "Marion",
        "Miller",
        "Moniteau",
        "Monroe",
        "Morgan",
        "Osage",
        "Pettis",
        "Phelps",
        "Putnam",
        "Ralls",
        "Randolph",
        "Saline",
        "Schuyler",
        "Scotland",
        "Shelby",
        "Sullivan",
    ]
)
BURRELL = ids(
    [
        "Greene",
        "Polk",
        "Taney",
        "Christian",
        "Webster",
        "Boone",
        "Cooper",
        "Pettis",
        "Carroll",
        "Saline",
        "Randolph",
        "Morgan",
    ]
)


def check_partition() -> None:
    groups = {"lsem": set(LSEM), "lawmo": set(LAWMO), "mmls": set(MMLS), "lssm": set(LSSM)}
    for a, sa in groups.items():
        for b, sb in groups.items():
            if a < b and sa & sb:
                raise SystemExit(f"Legal aid overlap {a}/{b}: {sorted(sa & sb)}")
    union = set().union(*groups.values())
    missing = COUNTY_IDS - union
    extra = union - COUNTY_IDS
    if missing or extra or len(union) != 115:
        raise SystemExit(f"Legal aid coverage missing={sorted(missing)} extra={sorted(extra)} n={len(union)}")
    for label, rows, n in (
        ("ofh", OFH, 28),
        ("harvesters", HARVESTERS, 10),
        ("stl", STL_FOOD, 14),
        ("central", CENTRAL_FOOD, 32),
        ("lsem", LSEM, 21),
        ("lawmo", LAWMO, 40),
        ("mmls", MMLS, 11),
        ("lssm", LSSM, 43),
        ("burrell", BURRELL, 12),
    ):
        if len(rows) != n or len(set(rows)) != n:
            raise SystemExit(f"{label} expected {n} unique, got {len(rows)} / {len(set(rows))}")


organizations: list[dict] = []
locations: list[dict] = []
programs: list[dict] = []


def org(**kwargs: object) -> None:
    organizations.append(
        {
            "description": None,
            "phone": None,
            "email": None,
            "website": None,
            "status": "verified",
            "lastVerified": VERIFIED,
            **kwargs,
        }
    )


def loc(**kwargs: object) -> None:
    locations.append(
        {
            "name": None,
            "address": None,
            "countyId": None,
            "hours": None,
            "accessibility": None,
            "transit": None,
            **kwargs,
        }
    )


def cls(category: str, subcategory: str) -> dict[str, str]:
    return {"category": category, "subcategory": subcategory}


def prog(**kwargs: object) -> None:
    programs.append(
        {
            "additionalClassifications": [],
            "locationIds": [],
            "phone": None,
            "email": None,
            "website": None,
            "hours": None,
            "servicesProvided": None,
            "populationsServed": None,
            "ageRequirements": None,
            "eligibility": None,
            "incomeRequirements": None,
            "cost": None,
            "costType": "not-listed",
            "requiredDocumentation": None,
            "applicationProcedures": None,
            "referralRequirements": None,
            "availability": "not-listed",
            "accessibility": None,
            "languages": None,
            "transportation": None,
            "lastVerified": VERIFIED,
            "status": "verified",
            "keywords": [],
            "sameDayHelp": False,
            "sameDayLabel": None,
            **kwargs,
        }
    )


def coverage(
    scope: str,
    counties: list[str] | None = None,
    label: str | None = None,
    virtual: bool = False,
) -> dict:
    rows = list(counties or [])
    if scope == "counties":
        scope = "local" if len(rows) <= 1 else "regional"
    if scope not in {"local", "regional", "statewide", "federal"}:
        raise SystemExit(f"Bad coverage scope {scope}")
    return {"scope": scope, "counties": rows, "label": label, "virtual": virtual}


def build() -> None:
    check_partition()
    if len(counties()) != 115:
        raise SystemExit(f"Expected 115 jurisdictions, got {len(counties())}")
    kinds = {}
    for c in counties():
        kinds[c["kind"]] = kinds.get(c["kind"], 0) + 1
    if kinds != {"county": 114, "independent-city": 1}:
        raise SystemExit(kinds)

    org(
        id="dss",
        name="Missouri Department of Social Services",
        description="State department that administers family support, child welfare, MO HealthNet, and youth services.",
        phone="855-373-4636",
        website="https://dss.mo.gov",
    )
    org(
        id="dese",
        name="Missouri Department of Elementary and Secondary Education",
        description="State education department, including adult education and vocational rehabilitation.",
        phone="(573) 751-4212",
        website="https://dese.mo.gov",
    )
    org(
        id="dhss",
        name="Missouri Department of Health and Senior Services",
        description="State health department. The Bureau of Vital Records issues Missouri birth and death certificates.",
        website="https://health.mo.gov",
    )
    org(
        id="dmh",
        name="Missouri Department of Mental Health",
        description="State department for mental illness, substance use, and developmental disabilities.",
        website="https://dmh.mo.gov/",
    )
    org(
        id="doc",
        name="Missouri Department of Corrections",
        description="State corrections department. Its website lists reentry services among department programs.",
        website="https://doc.mo.gov/",
    )
    org(
        id="dolir",
        name="Missouri Department of Labor and Industrial Relations",
        description="State labor department. The Division of Employment Security administers unemployment insurance.",
        website="https://labor.mo.gov/des",
    )
    org(
        id="feeding-missouri",
        name="Feeding Missouri",
        description="Coalition of the six Missouri food banks.",
        phone="(573) 801-0329",
        website="https://feedingmissouri.org/",
    )
    org(
        id="mhdc",
        name="Missouri Housing Development Commission",
        description="Missouri's state housing finance agency.",
        phone="(816) 759-6600",
        website="https://mhdc.com/",
    )
    org(
        id="ship",
        name="Missouri SHIP",
        description="Missouri's official State Health Insurance Assistance Program. Formerly Missouri CLAIM.",
        phone="800-390-3330",
        website="https://www.missouriship.org/",
    )
    org(
        id="mvc",
        name="Missouri Veterans Commission",
        description="State veterans commission. The site lists veterans homes, cemeteries, and benefits information.",
        phone="1-866-VET-INFO",
        website="https://mvc.dps.mo.gov/",
    )
    org(
        id="sos",
        name="Missouri Secretary of State",
        description="Office that administers the Safe at Home address confidentiality program.",
        phone="(866) 509-1409",
        website="https://www.sos.mo.gov/business/safeathome",
    )
    org(
        id="poison",
        name="Missouri Poison Center",
        description="Poison help line and education program for Missouri.",
        phone="1-800-222-1222",
        email="missouripoisoncenter@ssmhealth.com",
        website="https://missouripoisoncenter.org/",
    )
    org(
        id="lifeline-988",
        name="988 Suicide & Crisis Lifeline",
        description="National mental health crisis line. The Missouri Department of Social Services tells Missourians they can call, text, or chat 988.",
        phone="988",
        website="https://988lifeline.org/",
    )
    org(
        id="ndvh",
        name="National Domestic Violence Hotline",
        description="National hotline for people experiencing domestic violence. The Missouri Coalition Against Domestic and Sexual Violence publishes this number for survivors.",
        phone="1-800-799-7233",
        website="https://www.thehotline.org/",
    )
    org(
        id="mcadsv",
        name="Missouri Coalition Against Domestic and Sexual Violence",
        description="Statewide coalition. Its contact page directs survivors to a local program or to the National Domestic Violence Hotline.",
        phone="(573) 634-4161",
        website="https://www.mocadsv.org/",
    )
    org(
        id="cca",
        name="Child Care Aware of Missouri",
        description="Missouri child care resource organization. The site lists a child care referral service.",
        phone="314-535-1458",
        website="https://mo.childcareaware.org/",
    )
    org(
        id="pat",
        name="Parents as Teachers",
        description="Evidence-based home-visiting model. The national center is in St. Louis and publishes a Find Programs tool for local affiliates.",
        phone="(866) 728-4968",
        website="https://parentsasteachers.org/",
    )
    org(
        id="sbdc",
        name="Missouri Small Business Development Center",
        description="Statewide small-business advising network hosted with the University of Missouri and funded in part by the U.S. Small Business Administration.",
        website="https://sbdc.missouri.edu/",
    )
    org(
        id="promo",
        name="PROMO",
        description="Missouri's statewide LGBTQ+ public policy and advocacy organization.",
        website="https://promomissouri.org/",
    )
    org(
        id="ma4",
        name="Missouri Association of Area Agencies on Aging",
        description="Statewide association for Missouri's ten Area Agencies on Aging.",
        phone="1-800-235-5503",
        email="info@ma4web.org",
        website="https://www.ma4web.org/",
    )
    org(
        id="oats",
        name="OATS Transit",
        description="Nonprofit rural public transportation provider in Missouri since 1971.",
        phone="1-888-875-6287",
        website="https://www.oatstransit.org/",
    )
    org(
        id="lsem",
        name="Legal Services of Eastern Missouri",
        description="Nonprofit civil legal aid for eligible people in eastern Missouri.",
        phone="314-534-4200",
        website="https://lsem.org/",
    )
    org(
        id="lawmo",
        name="Legal Aid of Western Missouri",
        description="Nonprofit civil legal aid for counties listed by the Missouri Legal Services directory.",
        phone="816-474-6750",
        website="https://www.lawmo.org/",
    )
    org(
        id="mmls",
        name="Mid-Missouri Legal Services",
        description="Nonprofit civil legal aid for mid-Missouri counties listed by the Missouri Legal Services directory.",
        phone="573-442-0116",
        website="https://www.mmls.org/",
    )
    org(
        id="lssm",
        name="Legal Services of Southern Missouri",
        description="Nonprofit civil legal aid for southern Missouri counties listed by the Missouri Legal Services directory.",
        phone="417-881-0533",
        website="https://www.lsosm.org/",
    )
    org(
        id="ofh",
        name="Ozarks Food Harvest",
        description="Feeding America food bank for southwest Missouri.",
        phone="(417) 865-3411",
        website="https://ozarksfoodharvest.org/",
    )
    org(
        id="harvesters",
        name="Harvesters Community Food Network",
        description="Regional food bank serving northwestern Missouri and northeastern Kansas.",
        phone="(816) 929-3000",
        website="https://www.harvesters.org/",
    )
    org(
        id="stl-foodbank",
        name="St. Louis Area Foodbank",
        description="Feeding America food bank for the St. Louis region.",
        phone="(314) 292-6262",
        website="https://www.stlfoodbank.org/",
    )
    org(
        id="central-foodbank",
        name="The Food Bank for Central & Northeast Missouri",
        description="Food bank for central and northeast Missouri. The Department of Social Services links to its food locator.",
        website="https://sharefoodbringhope.org/programs/food-locator/",
    )
    org(
        id="pac",
        name="Pantry for Adair County",
        description="Food pantry for Adair County residents and a partner agency of The Food Bank for Central & Northeast Missouri, as described by the Department of Social Services.",
        website="https://www.pacfood.org/",
    )
    org(
        id="kitchen",
        name="The Kitchen, Inc.",
        description="Springfield organization working on homelessness through shelter, housing, veteran, and youth programs.",
        phone="(417) 837-1500",
        website="https://thekitcheninc.org/",
    )
    org(
        id="harmony",
        name="Harmony House",
        description="Springfield domestic violence shelter and advocacy organization.",
        phone="417-864-7233",
        website="https://www.myharmonyhouse.org/",
    )
    org(
        id="cpo",
        name="Community Partnership of the Ozarks",
        description="Springfield partnership that builds programs for children, families, and neighborhoods.",
        phone="(417) 888-2020",
        email="info@cpozarks.org",
        website="https://www.cpozarks.org/",
    )
    org(
        id="burrell",
        name="Burrell Behavioral Health",
        description="Behavioral health provider with published locations in southwest and central Missouri.",
        website="https://www.burrellcenter.com/",
    )
    org(
        id="vac",
        name="Voluntary Action Center",
        description="Boone County resource center for basic and emergency needs.",
        phone="573-874-2273",
        email="vac@vacmo.org",
        website="https://www.vacmo.org/",
    )
    org(
        id="restart",
        name="reStart, Inc.",
        description="Kansas City shelter and housing provider for children, families, individuals, and veterans.",
        phone="(816) 472-5664",
        website="https://www.restartinc.org/",
    )
    org(
        id="hope-house",
        name="Hope House",
        description="Kansas City domestic violence shelter and supportive services.",
        phone="816-461-4673",
        website="https://www.hopehouse.net/",
    )
    org(
        id="st-patrick",
        name="St. Patrick Center",
        description="St. Louis nonprofit, a ministry of Catholic Charities of the Archdiocese of St. Louis, focused on homelessness.",
        phone="314-802-0700",
        website="https://www.stpatrickcenter.org/",
    )
    org(
        id="iistl",
        name="International Institute of St. Louis",
        description="Immigrant and refugee service organization in St. Louis, with refugee case management and employment services in Springfield.",
        phone="314-773-9090",
        website="https://www.iistl.org/",
    )
    org(
        id="caastlc",
        name="Community Action Agency of St. Louis County",
        description="Community action agency serving St. Louis County with utility, housing, employment, food, and related programs.",
        phone="(314) 863-0015",
        email="info@caastlc.org",
        website="https://www.caastlc.org/",
    )
    org(
        id="united-way-211",
        name="United Way 211",
        description="Information and referral line. The Missouri Department of Social Services tells residents to dial 211.",
        phone="211",
        website="https://dss.mo.gov/helpful-resources",
    )

    loc(id="loc-fsd-mail", organizationId="dss", name="Family Support Division mailing address", address="Family Support Division, P.O. Box 2700, Jefferson City, MO 65102", countyId="cole", hours="Monday–Friday, 8:00 a.m.–5:00 p.m.", accessibility="Relay Missouri: 711. TTY/TDD numbers are published on the SNAP page: 1-800-735-2966 and 1-800-735-2466.", transit=None)
    loc(id="loc-dese", organizationId="dese", name="DESE main office", address="205 Jefferson St., Jefferson City, MO 65101", countyId="cole", hours=None, accessibility=None, transit=None)
    loc(id="loc-vital", organizationId="dhss", name="Bureau of Vital Records", address="930 Wildwood Drive, Jefferson City, MO 65109", countyId="cole", hours="Telephone support: Monday–Friday, 9 a.m.–4 p.m. Central, excluding state and federal holidays. Email support: Monday–Friday, 8 a.m.–5 p.m. Central.", accessibility=None, transit=None)
    loc(id="loc-feeding", organizationId="feeding-missouri", name="Feeding Missouri office", address="2306 Bluff Creek Drive, Columbia, MO 65201", countyId="boone")
    loc(id="loc-mhdc", organizationId="mhdc", name="MHDC office", address="1201 Walnut Street, Suite 1800, Kansas City, MO 64106", countyId="jackson")
    loc(id="loc-mcadsv", organizationId="mcadsv", name="MCADSV office", address="217 Oscar Dr., Suite A, Jefferson City, MO 65101", countyId="cole")
    loc(id="loc-sos", organizationId="sos", name="Secretary of State", address="600 West Main Street, Jefferson City, MO 65101", countyId="cole")
    loc(id="loc-cca", organizationId="cca", name="Child Care Aware of Missouri", address="955 Executive Parkway Drive, Suite 106, St. Louis, MO 63141", countyId="st-louis-county", accessibility="TTY: dial 711 or 800-735-2966.")
    loc(id="loc-pat", organizationId="pat", name="Parents as Teachers National Center", address="6 Cityplace Drive, Suite 100, St. Louis, MO 63141", countyId="st-louis-county")
    loc(id="loc-lsem", organizationId="lsem", name="St. Louis office", address="701 Market Street, Suite 1100, St. Louis, MO 63101", countyId="st-louis-city", accessibility="The website says interpreters are provided.")
    loc(id="loc-lawmo", organizationId="lawmo", name="Kansas City central office", address="4001 Dr. Martin Luther King, Jr. Blvd., Suite 300, Kansas City, MO 64130", countyId="jackson")
    loc(id="loc-mmls", organizationId="mmls", name="Columbia office", address="117 North Garth, Columbia, MO 65203", countyId="boone")
    loc(id="loc-lssm", organizationId="lssm", name="Springfield office", address="3130 S. Delaware, Springfield, MO 65804", countyId="greene")
    loc(id="loc-ofh", organizationId="ofh", name="O'Reilly Center for Hunger Relief", address="2810 N. Cedarbrook Ave., Springfield, MO 65803", countyId="greene")
    loc(id="loc-harvesters", organizationId="harvesters", name="Kansas City warehouse", address="3801 Topping Avenue, Kansas City, MO 64129", countyId="jackson", hours="8 a.m. to 4 p.m.")
    loc(id="loc-stlfood", organizationId="stl-foodbank", name="St. Louis Area Foodbank", address="70 Corporate Woods Dr., Bridgeton, MO 63044", countyId="st-louis-county")
    loc(id="loc-kitchen", organizationId="kitchen", name="O'Reilly Family Campus", address="730 N Glenstone Ave., Springfield, MO 65802", countyId="greene")
    loc(id="loc-one-door", organizationId="kitchen", name="One Door at New Day", address="809 N Campbell Ave., Springfield, MO", countyId="greene", hours="Monday–Friday, 9 a.m.–5 p.m. Closed the first Friday of each month.")
    loc(id="loc-oreilly-hope", organizationId="kitchen", name="O'Reilly Center for Hope", address="1518 E Dale St., Springfield, MO", countyId="greene", hours="Monday–Friday, 9 a.m.–5 p.m. Closed the first Friday of each month.")
    loc(id="loc-harmony", organizationId="harmony", name="Harmony House", address="3404 E Ridgeview, Springfield, MO 65804", countyId="greene")
    loc(id="loc-cpo", organizationId="cpo", name="Community Partnership of the Ozarks", address="330 N. Jefferson Ave., Springfield, MO 65806", countyId="greene")
    loc(id="loc-vac", organizationId="vac", name="VAC Resource Center", address="1300 Bowling St., Columbia, MO 65201", countyId="boone")
    loc(id="loc-restart", organizationId="restart", name="reStart main shelter", address="918 East 9th Street, Kansas City, MO 64106", countyId="jackson")
    loc(id="loc-patrick", organizationId="st-patrick", name="St. Patrick Center", address="800 N. Tucker Blvd., St. Louis, MO 63101", countyId="st-louis-city", hours="Monday–Friday, 8:00 a.m.–4:30 p.m.")
    loc(id="loc-iistl", organizationId="iistl", name="International Institute of St. Louis", address="3401 Arsenal St., St. Louis, MO 63118", countyId="st-louis-city")
    loc(id="loc-caa", organizationId="caastlc", name="CAASTLC main office", address="2709 Woodson Rd., Overland, MO 63114", countyId="st-louis-county", hours="Monday–Friday, 8 a.m.–5 p.m. Tuesday and Thursday, 5 p.m.–7 p.m. for registered class participants only.")
    loc(id="loc-des", organizationId="dolir", name="Division of Employment Security mailing address", address="Division of Employment Security, P.O. Box 59, Jefferson City, MO 65104-0059", countyId="cole")

    prog(
        id="united-way-211",
        organizationId="united-way-211",
        name="211 information and referral",
        description="Dial 211 for help finding health and human-services resources such as food, housing, utilities, mental health, and disaster relief. The Missouri Department of Social Services publishes this instruction for Missourians.",
        primaryCategory="family-community",
        primarySubcategory="community-resources",
        coverage=coverage("statewide"),
        phone="211",
        website="https://dss.mo.gov/helpful-resources",
        servicesProvided="Information and referral for health and human services.",
        applicationProcedures="Dial 211.",
        availability="phone-online",
        sourceUrl="https://dss.mo.gov/helpful-resources",
        keywords=["211", "united way", "information and referral"],
    )
    prog(
        id="fsd-snap",
        organizationId="dss",
        name="SNAP food benefits",
        description="The Supplemental Nutrition Assistance Program offers a monthly benefit to help buy food. The benefit is loaded to an EBT card and cannot be withdrawn as cash. Benefit amount depends on income and household size.",
        primaryCategory="basic-need",
        primarySubcategory="food",
        locationIds=["loc-fsd-mail"],
        coverage=coverage("statewide"),
        phone="855-373-4636",
        website="https://dss.mo.gov/food-assistance/apply-for-snap",
        hours="Monday–Friday, 8:00 a.m.–5:00 p.m.",
        servicesProvided="Monthly food benefit on an EBT card. Applications can be completed online or on paper.",
        populationsServed="People living in Missouri who meet program rules.",
        eligibility="You may be eligible if you live in Missouri, have or agree to apply for a Social Security number for household members, and meet the income and resource limits on the application page.",
        incomeRequirements="Income limits depend on household size. The application page says resources generally cannot exceed $3,000, or $4,750 if someone in the household is over 60 or disabled. The home, vehicles, and certain other resources are not counted.",
        cost="The application page does not list a fee. Approved households receive a monthly food benefit.",
        requiredDocumentation="A Social Security number is requested for household members. The Family Support Division may ask for more documents after you apply.",
        applicationProcedures="Apply online at mydss.mo.gov, or mail a paper application to Family Support Division, P.O. Box 2700, Jefferson City, MO 65102, or fax it to 573-526-9400. If an interview is required and you miss the call, call 855-823-4908. For translation, call 855-373-4636 and ask for a translator.",
        referralRequirements="No professional referral is required. You can apply on your own.",
        availability="phone-online",
        accessibility="Relay Missouri: 711. TTY/TDD: 1-800-735-2966 or 1-800-735-2466.",
        languages="Translation is available by calling 855-373-4636 and asking for a translator. A Spanish application is linked from the SNAP page.",
        lastVerified=VERIFIED,
        sourceUrl="https://dss.mo.gov/food-assistance/apply-for-snap",
        keywords=["snap", "food stamps", "ebt", "food assistance"],
    )
    prog(
        id="fsd-liheap",
        organizationId="dss",
        name="LIHEAP utility assistance",
        description="The Low Income Home Energy Assistance Program may help eligible Missourians pay a home energy bill. LIHEAP also provides emergency services for people in crisis.",
        primaryCategory="basic-need",
        primarySubcategory="utility-assistance",
        locationIds=["loc-fsd-mail"],
        coverage=coverage("statewide"),
        phone="855-373-4636",
        website="https://mydss.mo.gov/utility-assistance",
        hours="Family Support Division information line: Monday–Friday, 8:00 a.m.–5:00 p.m.",
        servicesProvided="Help with home energy bills and energy-crisis services for eligible households.",
        populationsServed="Eligible Missourians who need help paying a home energy bill.",
        applicationProcedures="Start at the Family Support Division utility assistance page or call 855-373-4636.",
        referralRequirements="No professional referral is listed. Apply through Family Support Division.",
        availability="phone-online",
        accessibility="Relay Missouri: 711.",
        sourceUrl="https://mydss.mo.gov/utility-assistance",
        keywords=["liheap", "energy assistance", "utility", "heat"],
    )
    prog(
        id="mo-healthnet",
        organizationId="dss",
        name="MO HealthNet",
        description="Missouri Medicaid coverage for people who are approved for help with certain medical costs. The Department of Social Services says this coverage is different from Medicare and can help with benefits not normally covered by Medicare, such as nursing home care and personal care.",
        primaryCategory="health-wellbeing",
        primarySubcategory="healthcare",
        locationIds=["loc-fsd-mail"],
        coverage=coverage("statewide"),
        phone="855-373-4636",
        website="https://mydss.mo.gov/healthcare",
        hours="Family Support Division information line: Monday–Friday, 8:00 a.m.–5:00 p.m. The DSS toll-free page says to call this number for the MO HealthNet Service Center.",
        servicesProvided="Health coverage through Missouri Medicaid for people who qualify.",
        eligibility="Approval is required. People who used to have MO HealthNet and no longer do must apply again.",
        applicationProcedures="Apply through mydss.mo.gov or call the Family Support Division at 855-373-4636.",
        referralRequirements="No professional referral is listed.",
        availability="phone-online",
        accessibility="Relay Missouri: 711.",
        sourceUrl="https://mydss.mo.gov/healthcare",
        keywords=["medicaid", "mo healthnet", "health insurance"],
    )
    prog(
        id="fsd-temporary-assistance",
        organizationId="dss",
        name="Temporary Assistance case information",
        description="The Family Support Division publishes 800-392-1261 as the case-information line for Temporary Assistance, Supplemental Aid to the Blind, and Blind Pension.",
        primaryCategory="work-finance",
        primarySubcategory="financial",
        locationIds=["loc-fsd-mail"],
        coverage=coverage("statewide"),
        phone="800-392-1261",
        website="https://dss.mo.gov/toll",
        servicesProvided="Case information for Temporary Assistance and related cash programs.",
        applicationProcedures="Call the published case-information line, or use mydss.mo.gov for Family Support Division benefits.",
        availability="phone-online",
        sourceUrl="https://dss.mo.gov/toll",
        keywords=["temporary assistance", "tanf", "cash assistance"],
    )
    prog(
        id="child-abuse-hotline",
        organizationId="dss",
        name="Child Abuse and Neglect Hotline",
        description="Toll-free hotline to report suspected child abuse or neglect. The Children's Division says the team is available 24 hours a day, 7 days a week.",
        primaryCategory="family-community",
        primarySubcategory="emergency-safety-services",
        coverage=coverage("statewide"),
        phone="1-800-392-3738",
        website="https://dss.mo.gov/cd/can.htm",
        hours="24 hours a day, 7 days a week.",
        servicesProvided="Takes reports of suspected child abuse or neglect. Mandated reporters can also report online.",
        populationsServed="Anyone who suspects a child is being abused or neglected. Mandated reporters are encouraged to report online when they can.",
        cost="Toll-free call.",
        costType="free",
        applicationProcedures="Call 1-800-392-3738. Mandated reporters may report online. People who are hearing or speech impaired can call Relay Missouri at 1-800-735-2466 (voice) or 1-800-735-2966 (text).",
        referralRequirements="Anyone can report. A professional referral is not required.",
        availability="phone-online",
        accessibility="Relay Missouri voice 1-800-735-2466 or text 1-800-735-2966.",
        sourceUrl="https://dss.mo.gov/cd/can.htm",
        keywords=["child abuse", "neglect", "hotline", "mandated reporter"],
    )
    prog(
        id="rsb",
        organizationId="dss",
        name="Rehabilitation Services for the Blind",
        description="Services to help people who are blind or visually impaired reach personal and employment goals. RSB states that it does not handle Supplemental Aid to the Blind or Blind Pension applications; those go through MO HealthNet.",
        primaryCategory="health-wellbeing",
        primarySubcategory="disability",
        additionalClassifications=[cls("health-wellbeing", "rehabilitation")],
        coverage=coverage("statewide"),
        phone="800-592-6004",
        website="https://dss.mo.gov/fsd/rsb/",
        servicesProvided="Training and resources aimed at personal and employment success, including job assistance.",
        populationsServed="People who are blind or visually impaired.",
        applicationProcedures="A referral form can be submitted online from the Rehabilitation Services for the Blind page. The DSS toll-free list publishes 800-592-6004 for this program.",
        availability="phone-online",
        sourceUrl="https://dss.mo.gov/fsd/rsb/",
        keywords=["blind", "visual impairment", "rsb"],
    )
    prog(
        id="dys",
        organizationId="dss",
        name="Division of Youth Services",
        description="Responsible for the care and treatment of youth committed to its custody by a Missouri juvenile court.",
        primaryCategory="youth-education",
        primarySubcategory="youth-services",
        coverage=coverage("statewide"),
        phone="573-751-3324",
        email="AskDYS@dss.mo.gov",
        website="https://dss.mo.gov/dys/",
        servicesProvided="Care and treatment for youth committed to Division of Youth Services custody.",
        populationsServed="Youth committed by a Missouri juvenile court.",
        eligibility="Commitment to Division of Youth Services custody by a juvenile court.",
        referralRequirements="A juvenile court commitment is required for custody placements.",
        availability="phone-online",
        sourceUrl="https://dss.mo.gov/dys/",
        keywords=["juvenile", "youth services", "dys"],
    )
    prog(
        id="vital-records",
        organizationId="dhss",
        name="Missouri vital records",
        description="Bureau of Vital Records for Missouri birth, death, and related certificates. Email for the general public is VitalRecordsInfo@health.mo.gov.",
        primaryCategory="family-community",
        primarySubcategory="vital-records",
        locationIds=["loc-vital"],
        coverage=coverage("statewide"),
        phone="573-751-6387",
        email="VitalRecordsInfo@health.mo.gov",
        website="https://health.mo.gov/data/vitalrecords/",
        hours="Telephone support Monday–Friday, 9 a.m.–4 p.m. Central, excluding state and federal holidays.",
        servicesProvided="Vital records requests, including birth and death certificates.",
        applicationProcedures="Use the instructions on the Bureau of Vital Records website, call 573-751-6387 during telephone support hours, or email VitalRecordsInfo@health.mo.gov.",
        availability="phone-online",
        sourceUrl="https://health.mo.gov/data/vitalrecords/",
        keywords=["birth certificate", "death certificate", "vital records"],
    )
    prog(
        id="dese-main",
        organizationId="dese",
        name="Department of Elementary and Secondary Education",
        description="State agency for public education, including school programs, adult education, and vocational rehabilitation. The main office is in Jefferson City.",
        primaryCategory="youth-education",
        primarySubcategory="education",
        locationIds=["loc-dese"],
        coverage=coverage("statewide"),
        phone="(573) 751-4212",
        website="https://dese.mo.gov/",
        servicesProvided="State education administration and public information for schools and families.",
        applicationProcedures="Call the main line or use the program pages on dese.mo.gov for a specific service.",
        availability="phone-online",
        sourceUrl="https://dese.mo.gov/",
        keywords=["school", "dese", "public education"],
    )
    prog(
        id="dese-ael",
        organizationId="dese",
        name="Adult Education and Literacy",
        description="Free virtual and in-person classes for eligible Missourians in reading, language, mathematics, English language, workplace literacy, digital literacy, civics, and citizenship. Classes are taught by certified instructors and can prepare students for the Missouri High School Equivalency exam (HiSET or GED).",
        primaryCategory="work-finance",
        primarySubcategory="adult-education-learning",
        locationIds=["loc-dese"],
        coverage=coverage("statewide"),
        phone="573-751-1249",
        email="webreplyvaehotline@dese.mo.gov",
        website="https://dese.mo.gov/college-career-readiness/adult-education-literacy",
        servicesProvided="Adult education classes and high school equivalency preparation.",
        populationsServed="Eligible Missouri citizens.",
        cost="Free virtual and face-to-face classroom instruction.",
        costType="free",
        applicationProcedures="Call the Adult Education and Literacy hotline at 573-751-1249 or email webreplyvaehotline@dese.mo.gov to find classes.",
        availability="phone-online",
        sourceUrl="https://dese.mo.gov/college-career-readiness/adult-education-literacy",
        keywords=["ged", "hiset", "adult education", "literacy"],
    )
    prog(
        id="dese-vr",
        organizationId="dese",
        name="Vocational Rehabilitation",
        description="Vocational Rehabilitation helps people with disabilities prepare for, find, and keep work. Contact information is published on the DESE Vocational Rehabilitation page.",
        primaryCategory="health-wellbeing",
        primarySubcategory="rehabilitation",
        additionalClassifications=[cls("health-wellbeing", "disability")],
        locationIds=["loc-dese"],
        coverage=coverage("statewide"),
        phone="1-877-222-8963",
        email="info@vr.dese.mo.gov",
        website="https://dese.mo.gov/adult-learning-rehabilitation-services/vocational-rehabilitation",
        servicesProvided="Employment services for people with disabilities. A local office line, 573-751-3251, is also published.",
        populationsServed="People with disabilities seeking employment.",
        applicationProcedures="Call 1-877-222-8963 or 573-751-3251, or email info@vr.dese.mo.gov.",
        availability="phone-online",
        sourceUrl="https://dese.mo.gov/adult-learning-rehabilitation-services/vocational-rehabilitation",
        keywords=["vocational rehabilitation", "disability employment", "vr"],
    )
    prog(
        id="des-unemployment",
        organizationId="dolir",
        name="Unemployment insurance",
        description="The Division of Employment Security administers Missouri unemployment insurance. Benefits for eligible claimants are paid from the Missouri Unemployment Compensation Fund, which is funded by employer taxes.",
        primaryCategory="work-finance",
        primarySubcategory="unemployment",
        locationIds=["loc-des"],
        coverage=coverage("statewide"),
        phone="800-320-2519",
        website="https://labor.mo.gov/des",
        servicesProvided="File or manage an unemployment claim, check benefit eligibility, and file an appeal.",
        populationsServed="Unemployed workers who may qualify for Missouri unemployment insurance.",
        applicationProcedures="Use the worker services on labor.mo.gov/des. Claimant contact is 800-320-2519. Employer contact is a different number, 573-751-1995.",
        referralRequirements="No professional referral is listed. Workers file their own claims.",
        availability="phone-online",
        accessibility="TDD/TTY: 800-735-2966. Relay Missouri: 711.",
        sourceUrl="https://labor.mo.gov/des",
        keywords=["unemployment", "ui", "jobless"],
    )
    prog(
        id="des-career-centers",
        organizationId="dolir",
        name="Missouri Career Centers",
        description="The Division of Employment Security directs workers to find a Career Center for employment help, separate from filing an unemployment claim.",
        primaryCategory="work-finance",
        primarySubcategory="employment",
        locationIds=["loc-des"],
        coverage=coverage("statewide"),
        website="https://labor.mo.gov/des",
        servicesProvided="Career Center finder published for workers.",
        applicationProcedures="Use Find a Career Center on the Division of Employment Security website.",
        availability="phone-online",
        sourceUrl="https://labor.mo.gov/des",
        keywords=["career center", "job center", "employment"],
    )
    prog(
        id="feeding-missouri-network",
        organizationId="feeding-missouri",
        name="Statewide food bank network",
        description="Feeding Missouri is a coalition of the six Missouri food banks working to provide hunger relief in every county and in St. Louis City. The coalition says the banks distribute food through more than 1,500 community feeding programs. Use the site to find the food bank and pantry for a specific county.",
        primaryCategory="basic-need",
        primarySubcategory="food",
        locationIds=["loc-feeding"],
        coverage=coverage("statewide"),
        phone="(573) 801-0329",
        website="https://feedingmissouri.org/",
        servicesProvided="Connects people to the regional food bank and local pantry network.",
        applicationProcedures="Use Find Your Food Bank or Find Food on feedingmissouri.org. Media calls use a different number, (573) 208-1071.",
        referralRequirements="No referral is required to look up a food bank.",
        availability="phone-online",
        sourceUrl="https://feedingmissouri.org/contact/",
        keywords=["food bank", "pantry", "hunger"],
    )
    prog(
        id="mhdc-housing",
        organizationId="mhdc",
        name="Affordable housing programs",
        description="Missouri Housing Development Commission is the state housing finance agency. It finances, develops, and preserves affordable housing, and publishes homebuyer programs, a housing locator, and homelessness-related housing resources.",
        primaryCategory="basic-need",
        primarySubcategory="housing-homeless-support",
        locationIds=["loc-mhdc"],
        coverage=coverage("statewide"),
        phone="(816) 759-6600",
        website="https://mhdc.com/",
        servicesProvided="Housing finance, homebuyer programs with down-payment assistance through certified lenders, and an affordable housing locator.",
        applicationProcedures="Review homebuyer programs, the affordable housing locator, or homelessness resources on mhdc.com, or call (816) 759-6600.",
        availability="phone-online",
        sourceUrl="https://mhdc.com/",
        keywords=["affordable housing", "homebuyer", "mhdc"],
    )
    prog(
        id="ship-medicare",
        organizationId="ship",
        name="Medicare counseling",
        description="Free, unbiased, confidential Medicare counseling from Missouri's official State Health Insurance Assistance Program. Missouri SHIP is not an insurance company, does not sell plans, and does not charge. It was called Missouri CLAIM until 2023. Volunteer counselors serve communities across the state.",
        primaryCategory="senior-resources",
        primarySubcategory="medicare-help",
        coverage=coverage("statewide"),
        phone="800-390-3330",
        website="https://www.missouriship.org/",
        servicesProvided="Medicare plan counseling and education.",
        populationsServed="Missourians with Medicare.",
        cost="Free. The program does not sell anything or charge for services.",
        costType="free",
        applicationProcedures="Call 800-390-3330.",
        referralRequirements="No referral is required.",
        availability="phone-online",
        sourceUrl="https://www.missouriship.org/",
        keywords=["medicare", "claim", "ship", "insurance counseling"],
    )
    prog(
        id="mvc-veterans",
        organizationId="mvc",
        name="Veterans homes, cemeteries, and benefits",
        description="The Missouri Veterans Commission publishes information on veterans homes, veterans cemeteries, and state veterans benefits. The headquarters line is listed as 1-866-VET-INFO.",
        primaryCategory="special-populations",
        primarySubcategory="veterans-services",
        coverage=coverage("statewide"),
        phone="1-866-VET-INFO",
        website="https://mvc.dps.mo.gov/",
        servicesProvided="Veterans homes, cemeteries, and benefits guidance.",
        populationsServed="Missouri veterans and their families.",
        applicationProcedures="Call 1-866-VET-INFO (1-866-838-4636) or use the homes, cemeteries, and benefits pages on mvc.dps.mo.gov.",
        availability="phone-online",
        sourceUrl="https://mvc.dps.mo.gov/",
        keywords=["veterans", "va", "veteran home"],
    )
    prog(
        id="dmh-services",
        organizationId="dmh",
        name="Mental health, substance use, and developmental disability services",
        description="The Department of Mental Health directs people to help for mental illness, substance use, and developmental disabilities. For a suicide or mental health crisis, the department says to call, text, or chat 988.",
        primaryCategory="health-wellbeing",
        primarySubcategory="mental-health",
        additionalClassifications=[
            cls("health-wellbeing", "substance-use-support"),
            cls("health-wellbeing", "disability"),
        ],
        coverage=coverage("statewide"),
        website="https://dmh.mo.gov/",
        servicesProvided="State behavioral health, substance use, and developmental disability programs. Crisis contact is 988.",
        applicationProcedures="Use the 'How do I find help' links on dmh.mo.gov. In a crisis, call, text, or chat 988.",
        availability="phone-online",
        sourceUrl="https://dmh.mo.gov/",
        keywords=["mental health", "substance use", "developmental disability", "988"],
    )
    prog(
        id="doc-reentry",
        organizationId="doc",
        name="Reentry services",
        description="The Department of Corrections lists reentry services on its website alongside probation and parole and institutional programs.",
        primaryCategory="special-populations",
        primarySubcategory="criminal-reentry",
        coverage=coverage("statewide"),
        website="https://doc.mo.gov/",
        servicesProvided="Reentry information published by the Department of Corrections.",
        populationsServed="People connected to the Missouri Department of Corrections.",
        applicationProcedures="Start at the Reentry Services section of doc.mo.gov.",
        sourceUrl="https://doc.mo.gov/",
        keywords=["reentry", "probation", "parole"],
    )
    prog(
        id="safe-at-home",
        organizationId="sos",
        name="Safe at Home address confidentiality",
        description="Since 2007, Safe at Home has helped survivors of domestic violence, sexual assault, rape, human trafficking, stalking, or other crimes who fear future harm. The program provides a designated address to use when creating new public records so a confidential address is not disclosed.",
        primaryCategory="family-community",
        primarySubcategory="emergency-safety-services",
        additionalClassifications=[cls("family-community", "domestic-violence-services")],
        locationIds=["loc-sos"],
        coverage=coverage("statewide"),
        phone="(866) 509-1409",
        website="https://www.sos.mo.gov/business/safeathome",
        servicesProvided="Address confidentiality for eligible survivors.",
        populationsServed="Survivors of domestic violence, sexual assault, rape, human trafficking, stalking, or other crimes who fear future harm.",
        applicationProcedures="Call (866) 509-1409. The program page tells applicants to find an Application Assistant.",
        referralRequirements="Enrollment is through an Application Assistant, as described on the Safe at Home page.",
        availability="phone-online",
        sourceUrl="https://www.sos.mo.gov/business/safeathome",
        keywords=["address confidentiality", "safe at home", "stalking"],
    )
    prog(
        id="poison-help",
        organizationId="poison",
        name="Poison help line",
        description="The Missouri Poison Center says not to wait: call 1-800-222-1222 or use the live chat with a poison information specialist.",
        primaryCategory="family-community",
        primarySubcategory="emergency-safety-services",
        coverage=coverage("statewide"),
        phone="1-800-222-1222",
        email="missouripoisoncenter@ssmhealth.com",
        website="https://missouripoisoncenter.org/",
        servicesProvided="Poison information by phone and live chat. The administrative office phone published on the site is (314) 772-8300.",
        applicationProcedures="Call 1-800-222-1222 or start a live chat on missouripoisoncenter.org.",
        referralRequirements="No referral is required.",
        availability="phone-online",
        sourceUrl="https://missouripoisoncenter.org/",
        keywords=["poison", "poison control"],
    )
    prog(
        id="lifeline-988",
        organizationId="lifeline-988",
        name="988 crisis support",
        description="The 988 Lifeline says it is available 24/7/365 and that conversations are free and confidential. You can call, text, or chat. The Missouri Department of Social Services also tells Missourians to reach out to 988.",
        primaryCategory="health-wellbeing",
        primarySubcategory="mental-health",
        coverage=coverage("federal", label="National crisis line available in Missouri", virtual=True),
        phone="988",
        website="https://988lifeline.org/",
        hours="24/7/365.",
        servicesProvided="Suicide and crisis support by call, text, or chat.",
        cost="Free and confidential.",
        costType="free",
        applicationProcedures="Call or text 988, or use the chat at 988lifeline.org.",
        referralRequirements="No referral is required.",
        availability="phone-online",
        sameDayHelp=True,
        sameDayLabel="24/7 hotline",
        sourceUrl="https://988lifeline.org/",
        keywords=["988", "suicide", "crisis"],
    )
    prog(
        id="ndvh",
        organizationId="ndvh",
        name="Domestic violence hotline",
        description="The National Domestic Violence Hotline says support is free, confidential, and available 24/7. Missouri Coalition Against Domestic and Sexual Violence also publishes 1-800-799-7233.",
        primaryCategory="family-community",
        primarySubcategory="domestic-violence-services",
        coverage=coverage("federal", label="National hotline available in Missouri", virtual=True),
        phone="1-800-799-7233",
        website="https://www.thehotline.org/",
        hours="24/7.",
        servicesProvided="Confidential support for people affected by domestic violence.",
        cost="Free.",
        costType="free",
        applicationProcedures="Call 1-800-799-7233 or use thehotline.org. If you are in immediate danger, call 911.",
        referralRequirements="No referral is required.",
        availability="phone-online",
        sameDayHelp=True,
        sameDayLabel="24/7 hotline",
        sourceUrl="https://www.thehotline.org/",
        keywords=["domestic violence", "hotline", "abuse"],
    )
    prog(
        id="mcadsv",
        organizationId="mcadsv",
        name="Statewide domestic and sexual violence coalition",
        description="Missouri Coalition Against Domestic and Sexual Violence is the statewide coalition based in Jefferson City. For immediate help, its site tells people to contact a local service provider or call the National Domestic Violence Hotline at 1-800-799-7233 or the National Sexual Assault Hotline at 1-800-656-4673.",
        primaryCategory="family-community",
        primarySubcategory="domestic-violence-services",
        locationIds=["loc-mcadsv"],
        coverage=coverage("statewide"),
        phone="(573) 634-4161",
        website="https://www.mocadsv.org/",
        servicesProvided="Coalition support, training, and connections to local domestic and sexual violence programs. The office phone is (573) 634-4161.",
        applicationProcedures="For crisis help, call 1-800-799-7233. For coalition business, call (573) 634-4161 or use the contact form.",
        availability="phone-online",
        sourceUrl="https://www.mocadsv.org/contact",
        keywords=["domestic violence", "sexual assault", "coalition"],
    )
    prog(
        id="child-care-aware",
        organizationId="cca",
        name="Child care referral",
        description="Child Care Aware of Missouri publishes a child care referral service, child care subsidy information, and related family resources.",
        primaryCategory="family-community",
        primarySubcategory="child-care",
        locationIds=["loc-cca"],
        coverage=coverage("statewide"),
        phone="314-535-1458",
        website="https://mo.childcareaware.org/",
        servicesProvided="Child care referral and information about child care subsidy.",
        populationsServed="Families looking for child care in Missouri.",
        applicationProcedures="Call 314-535-1458 or use the family resources on mo.childcareaware.org.",
        availability="phone-online",
        accessibility="TTY: dial 711 or 800-735-2966.",
        sourceUrl="https://mo.childcareaware.org/",
        keywords=["child care", "daycare", "subsidy"],
    )
    prog(
        id="parents-as-teachers",
        organizationId="pat",
        name="Parents as Teachers home visiting",
        description="Parents as Teachers, headquartered in St. Louis, supports evidence-based home visiting for families with young children. Local affiliates deliver the program. The national center publishes a Find Programs tool.",
        primaryCategory="family-community",
        primarySubcategory="parenting-assistance",
        locationIds=["loc-pat"],
        coverage=coverage(
            "regional",
            label="Local affiliates across the country — confirm a Missouri program on the website",
        ),
        phone="(866) 728-4968",
        website="https://parentsasteachers.org/",
        servicesProvided="Parent education through local Parents as Teachers affiliates. The center phone is (314) 432-4330 and the toll-free line is (866) PAT4YOU.",
        populationsServed="Families with young children, where a local affiliate offers the program.",
        ageRequirements="Designed for families with young children. Local affiliates set the details.",
        applicationProcedures="Use Find Programs on parentsasteachers.org or call (866) 728-4968.",
        referralRequirements="No statewide referral requirement is listed. A local affiliate may have its own enrollment steps.",
        availability="phone-online",
        sourceUrl="https://parentsasteachers.org/",
        keywords=["home visiting", "parent education", "pat"],
    )
    prog(
        id="missouri-sbdc",
        organizationId="sbdc",
        name="Small business advising",
        description="Missouri SBDC offers advising for startups and existing businesses and tells people to find an office or specialist near them. It is funded in part through a cooperative agreement with the U.S. Small Business Administration.",
        primaryCategory="work-finance",
        primarySubcategory="small-business-entrepreneurship",
        coverage=coverage("statewide"),
        website="https://sbdc.missouri.edu/",
        servicesProvided="Business advising, training, and connections to a local SBDC office.",
        populationsServed="People starting or running a small business in Missouri.",
        applicationProcedures="Use the contact form or Find an office near you on sbdc.missouri.edu.",
        availability="phone-online",
        sourceUrl="https://sbdc.missouri.edu/",
        keywords=["small business", "sbdc", "entrepreneur"],
    )
    prog(
        id="promo",
        organizationId="promo",
        name="LGBTQ+ advocacy and community information",
        description="PROMO is Missouri's LGBTQ+ public policy and advocacy organization. Its website includes an Escape to Safety control and lists the Trevor Project (call 1-866-488-7386 or text 678-678) and Trans Lifeline (877-565-8860) for immediate support.",
        primaryCategory="special-populations",
        primarySubcategory="lgbtq-support",
        coverage=coverage("statewide"),
        website="https://promomissouri.org/",
        servicesProvided="Advocacy, community education, and links to crisis lines. Focus areas published on the site include health and wellness, transgender justice, youth and education, and older LGBTQ+ adults.",
        populationsServed="LGBTQ+ Missourians and people supporting them.",
        applicationProcedures="Use promomissouri.org. For a crisis, the site lists the Trevor Project and Trans Lifeline numbers above. In immediate danger, call 911.",
        availability="phone-online",
        sourceUrl="https://promomissouri.org/",
        keywords=["lgbtq", "transgender", "promo"],
    )
    prog(
        id="ma4-aging",
        organizationId="ma4",
        name="Area Agency on Aging finder",
        description="ma4 is the statewide association for Missouri's ten Area Agencies on Aging. Call 1-800-235-5503 to find AAA services in your area. The association says it works on caregiver support and on services that help older adults remain independent at home.",
        primaryCategory="senior-resources",
        primarySubcategory="senior-living",
        additionalClassifications=[cls("senior-resources", "in-home-caregiver")],
        coverage=coverage("statewide"),
        phone="1-800-235-5503",
        email="info@ma4web.org",
        website="https://www.ma4web.org/",
        servicesProvided="Connection to a local Area Agency on Aging. The office contact published beside the toll-free line is 573-668-8824.",
        populationsServed="Older Missourians and caregivers.",
        cost="The finder call is a toll-free number. Local AAA services vary.",
        applicationProcedures="Call 1-800-235-5503 or email info@ma4web.org.",
        referralRequirements="No referral is required to ask for the local agency.",
        availability="phone-online",
        sourceUrl="https://www.ma4web.org/",
        keywords=["area agency on aging", "senior", "aaa", "aging"],
    )
    prog(
        id="oats-transit",
        organizationId="oats",
        name="Rural public transportation",
        description="OATS Transit says it provides rural accessible public transportation for people of all ages and abilities and serves 87 counties in Missouri. The county list is on the agency's schedules, not in this directory, so confirm your county before referring.",
        primaryCategory="basic-need",
        primarySubcategory="transportation",
        coverage=coverage("regional", label="87 Missouri counties — confirm on the OATS website"),
        phone="1-888-875-6287",
        website="https://www.oatstransit.org/",
        servicesProvided="Rural public transportation and contract transportation with partner agencies.",
        populationsServed="People of all ages and abilities in counties OATS serves.",
        applicationProcedures="Call 1-888-875-6287 or check bus schedules at oatstransit.org. Relay Missouri: 711.",
        transportation="This is a transportation provider. Confirm the county is one of the 87 OATS serves.",
        accessibility="The agency describes the service as accessible public transportation. Relay Missouri: 711.",
        availability="phone-online",
        sourceUrl="https://www.oatstransit.org/",
        keywords=["bus", "ride", "oats", "transit"],
    )
    prog(
        id="lsem",
        organizationId="lsem",
        name="Civil legal aid in eastern Missouri",
        description="Free civil legal services for low-income and elderly residents in 21 eastern Missouri counties listed by Legal Services of Eastern Missouri. Common cases include housing, domestic violence, special education, public benefits, consumer issues, senior cases, and immigration. They do not handle personal injury, traffic, bankruptcy, criminal cases, or divorces unless directly related to domestic violence or abuse.",
        primaryCategory="work-finance",
        primarySubcategory="legal",
        locationIds=["loc-lsem"],
        coverage=coverage("counties", LSEM, "21 eastern Missouri counties"),
        phone="314-534-4200",
        website="https://lsem.org/",
        servicesProvided="Civil legal help, including advice or representation when a case is accepted. Toll-free line: 800-444-0514.",
        populationsServed="Low-income and elderly residents of the listed counties.",
        eligibility="The case must meet Legal Services Corporation guidelines and household income limits. Not every legal problem is accepted.",
        incomeRequirements="Household income limits set by the Legal Services Corporation.",
        cost="Services are free.",
        costType="free",
        applicationProcedures="Call 314-534-4200 or 800-444-0514, or apply online at lsem.org. People outside these counties should use lsmo.org to find another legal aid program.",
        referralRequirements="You can apply on your own. A professional may help someone apply, but a referral is not required.",
        availability="phone-online",
        accessibility="Interpreters are provided. Communications are confidential.",
        languages="Interpreters are provided. The website publishes information in several languages.",
        sourceUrl="https://lsem.org/about/faq/",
        keywords=["legal aid", "lawyer", "eviction"],
    )
    prog(
        id="lawmo",
        organizationId="lawmo",
        name="Civil legal aid in western Missouri",
        description="Legal Aid of Western Missouri accepts applications for civil legal aid. The Missouri Legal Services directory lists 40 counties for this program and gives the Kansas City office as 4001 Dr. Martin Luther King, Jr. Blvd., Suite 300, Kansas City, MO 64130.",
        primaryCategory="work-finance",
        primarySubcategory="legal",
        locationIds=["loc-lawmo"],
        coverage=coverage("counties", LAWMO, "40 counties listed by Missouri Legal Services"),
        phone="816-474-6750",
        website="https://www.lawmo.org/",
        servicesProvided="Civil legal aid. Online applications are offered for the program's service area.",
        populationsServed="People in the listed counties who are seeking civil legal aid.",
        applicationProcedures="Call 816-474-6750 or apply online. The directory also lists offices in Independence, Joplin, St. Joseph, and Warrensburg for parts of the service area.",
        availability="phone-online",
        sourceUrl="https://www.lsmo.org/page/1129/offices",
        keywords=["legal aid", "lawyer"],
    )
    prog(
        id="mmls",
        organizationId="mmls",
        name="Civil legal aid in mid-Missouri",
        description="Mid-Missouri Legal Services accepts applications in Columbia for 11 mid-Missouri counties. The Missouri Legal Services directory says this program does not accept online applications.",
        primaryCategory="work-finance",
        primarySubcategory="legal",
        locationIds=["loc-mmls"],
        coverage=coverage("counties", MMLS, "11 mid-Missouri counties"),
        phone="573-442-0116",
        website="https://www.mmls.org/",
        servicesProvided="Civil legal aid. Toll-free line: 1-800-568-4931. A Jefferson City office is also listed at 428 East Capitol Avenue, Suite 200.",
        applicationProcedures="Call 573-442-0116 or 1-800-568-4931. Online applications are not accepted.",
        availability="phone-online",
        sourceUrl="https://www.lsmo.org/page/1129/offices",
        keywords=["legal aid", "columbia", "lawyer"],
    )
    prog(
        id="lssm",
        organizationId="lssm",
        name="Civil legal aid in southern Missouri",
        description="Legal Services of Southern Missouri accepts civil legal aid applications for 43 counties. The Springfield office is the main office listed by Missouri Legal Services, and online applications are offered.",
        primaryCategory="work-finance",
        primarySubcategory="legal",
        locationIds=["loc-lssm"],
        coverage=coverage("counties", LSSM, "43 counties listed by Missouri Legal Services"),
        phone="417-881-0533",
        website="https://www.lsosm.org/",
        servicesProvided="Civil legal aid. Toll-free line: 1-800-444-4863. Additional offices are listed in Sikeston, Rolla, Cape Girardeau, and West Plains.",
        applicationProcedures="Call 417-881-0533 or 1-800-444-4863, or apply online at lsosm.org.",
        availability="phone-online",
        sourceUrl="https://www.lsmo.org/page/1129/offices",
        keywords=["legal aid", "springfield", "lawyer"],
    )
    prog(
        id="ozarks-food-harvest",
        organizationId="ofh",
        name="Southwest Missouri food bank",
        description="Ozarks Food Harvest is the Feeding America food bank for southwest Missouri. The Department of Social Services lists 28 counties for this food bank. A second phone, (417) 865-0504, is also published on the food bank website.",
        primaryCategory="basic-need",
        primarySubcategory="food",
        locationIds=["loc-ofh"],
        coverage=coverage("counties", OFH, "28 southwest Missouri counties listed by the Department of Social Services"),
        phone="(417) 865-3411",
        website="https://ozarksfoodharvest.org/",
        servicesProvided="Food distribution through partner charities, plus programs such as weekend backpacks, mobile pantries, and senior food boxes.",
        applicationProcedures="Use the Need Help information on ozarksfoodharvest.org or call (417) 865-3411. Pantry access is through partner agencies.",
        sourceUrl="https://dss.mo.gov/helpful-resources",
        keywords=["food bank", "springfield", "pantry"],
    )
    prog(
        id="harvesters",
        organizationId="harvesters",
        name="Kansas City regional food bank",
        description="Harvesters is a regional food bank. The Department of Social Services says to contact Harvesters if you live in the Kansas City area and names 10 Missouri counties. Harvesters also serves counties in Kansas, and its full bi-state area is larger than the Missouri list below.",
        primaryCategory="basic-need",
        primarySubcategory="food",
        additionalClassifications=[
            cls("basic-need", "meal-services"),
            cls("work-finance", "benefits-navigation-tax"),
        ],
        locationIds=["loc-harvesters"],
        coverage=coverage("counties", HARVESTERS, "Missouri counties named by the Department of Social Services"),
        phone="(816) 929-3000",
        website="https://www.harvesters.org/",
        hours="8 a.m. to 4 p.m.",
        servicesProvided="Food locator, SNAP assistance information, and a Meals for Kids program. Toll-free line: 877-353-6639.",
        applicationProcedures="Use the food locator on harvesters.org or call (816) 929-3000.",
        sourceUrl="https://dss.mo.gov/helpful-resources",
        keywords=["food bank", "kansas city", "meals for kids"],
    )
    prog(
        id="stl-area-foodbank",
        organizationId="stl-foodbank",
        name="St. Louis region food bank",
        description="St. Louis Area Foodbank distributes food through partner agencies. The Department of Social Services lists the St. Louis-area counties below.",
        primaryCategory="basic-need",
        primarySubcategory="food",
        locationIds=["loc-stlfood"],
        coverage=coverage("counties", STL_FOOD, "St. Louis-area counties named by the Department of Social Services"),
        phone="(314) 292-6262",
        website="https://www.stlfoodbank.org/",
        additionalClassifications=[cls("work-finance", "benefits-navigation-tax")],
        servicesProvided="Pantry locator, food distributions, and SNAP application help.",
        applicationProcedures="Use the pantry locator on stlfoodbank.org or call (314) 292-6262.",
        sourceUrl="https://dss.mo.gov/helpful-resources",
        keywords=["food bank", "st louis", "pantry"],
    )
    prog(
        id="central-food-bank",
        organizationId="central-foodbank",
        name="Central and northeast Missouri food bank",
        description="The Food Bank for Central & Northeast Missouri serves the counties listed by the Department of Social Services. A phone number was not printed on that state page, so use the food locator linked there.",
        primaryCategory="basic-need",
        primarySubcategory="food",
        coverage=coverage("counties", CENTRAL_FOOD, "Central and northeast counties named by the Department of Social Services"),
        website="https://sharefoodbringhope.org/programs/food-locator/",
        servicesProvided="Food bank distribution through local pantries.",
        applicationProcedures="Use the food locator linked from the Department of Social Services helpful-resources page.",
        sourceUrl="https://dss.mo.gov/helpful-resources",
        keywords=["food bank", "columbia", "pantry"],
    )
    prog(
        id="pantry-adair",
        organizationId="pac",
        name="Adair County food pantry",
        description="Pantry for Adair County provides food to Adair County residents who are experiencing food insecurity. The Department of Social Services identifies it as a partner agency of The Food Bank for Central & Northeast Missouri.",
        primaryCategory="basic-need",
        primarySubcategory="food",
        coverage=coverage("counties", ["adair"], "Adair County"),
        website="https://www.pacfood.org/",
        servicesProvided="Food pantry for Adair County residents.",
        populationsServed="Residents of Adair County.",
        eligibility="Adair County residents experiencing food insecurity, as described by the Department of Social Services.",
        applicationProcedures="Contact the pantry through pacfood.org. A phone number was not printed on the state resource page.",
        sourceUrl="https://dss.mo.gov/helpful-resources",
        keywords=["adair", "kirksville", "pantry"],
    )
    prog(
        id="kitchen-housing",
        organizationId="kitchen",
        name="Shelter and housing",
        description="The Kitchen, Inc. provides emergency shelter, affordable housing, and case management in Springfield. For most programs, a referral is required from One Door (individual adults) or the O'Reilly Center for Hope (families with children).",
        primaryCategory="basic-need",
        primarySubcategory="housing-homeless-support",
        locationIds=["loc-kitchen", "loc-one-door", "loc-oreilly-hope"],
        coverage=coverage("counties", ["greene"], "Springfield / Greene County campus"),
        phone="(417) 837-1500",
        website="https://thekitcheninc.org/",
        servicesProvided="Emergency shelter, affordable and community housing, and case management.",
        populationsServed="Families, individuals, youth, seniors, and veterans, through the matching Kitchen program.",
        applicationProcedures="Individual adults: One Door at New Day, 809 N Campbell Ave., Monday–Friday 9 a.m.–5 p.m., closed the first Friday of each month. Families with children: O'Reilly Center for Hope, 1518 E Dale St., same hours. Main office: (417) 837-1500.",
        referralRequirements="The Kitchen says most programs require a referral from One Door or the O'Reilly Center for Hope.",
        availability="walk-in",
        sourceUrl="https://thekitcheninc.org/contact-us/",
        keywords=["shelter", "homeless", "springfield"],
    )
    prog(
        id="kitchen-veterans",
        organizationId="kitchen",
        name="Home At Last",
        description="Home At Last is The Kitchen's program for veterans. The contact page lists a separate phone line for veterans.",
        primaryCategory="special-populations",
        primarySubcategory="veterans-services",
        additionalClassifications=[cls("basic-need", "housing-homeless-support")],
        locationIds=["loc-kitchen"],
        coverage=coverage("counties", ["greene"], "Springfield / Greene County"),
        phone="(417) 225-7410",
        website="https://thekitcheninc.org/",
        servicesProvided="Housing assistance for veterans through Home At Last.",
        populationsServed="Veterans.",
        applicationProcedures="Call Home At Last at (417) 225-7410.",
        referralRequirements="The Kitchen says most programs require a referral. Ask the veteran line which step applies.",
        availability="phone-online",
        sourceUrl="https://thekitcheninc.org/contact-us/",
        keywords=["veterans", "homeless", "springfield"],
    )
    prog(
        id="kitchen-rare-breed",
        organizationId="kitchen",
        name="Rare Breed youth services",
        description="Rare Breed is The Kitchen's program for youth ages 13 to 24. The contact page lists a youth phone line.",
        primaryCategory="youth-education",
        primarySubcategory="youth-homelessness",
        locationIds=["loc-kitchen"],
        coverage=coverage("counties", ["greene"], "Springfield / Greene County"),
        phone="(417) 865-6400",
        website="https://thekitcheninc.org/",
        servicesProvided="Youth homeless services for ages 13–24.",
        populationsServed="Youth and young adults.",
        ageRequirements="13–24 years old.",
        applicationProcedures="Call Rare Breed at (417) 865-6400.",
        referralRequirements="The Kitchen says most programs require a referral. Ask the youth line which step applies.",
        availability="phone-online",
        sourceUrl="https://thekitcheninc.org/contact-us/",
        keywords=["youth homelessness", "rare breed", "springfield"],
    )
    prog(
        id="harmony-house",
        organizationId="harmony",
        name="Domestic violence shelter and advocacy",
        description="Harmony House in Springfield provides shelter, advocacy, and education for survivors of domestic violence. The site publishes an emergency line and says to call 417-864-SAFE (7233) to speak with an advocate. The site also has a page for LGBTQ+ survivors.",
        primaryCategory="family-community",
        primarySubcategory="domestic-violence-services",
        additionalClassifications=[cls("special-populations", "lgbtq-support")],
        locationIds=["loc-harmony"],
        coverage=coverage("counties", ["greene"], "Springfield"),
        phone="417-864-7233",
        website="https://www.myharmonyhouse.org/",
        servicesProvided="Emergency shelter, outreach case management, and advocacy. Office line: 417-837-7700. Additional number published on the site: 800-831-6863.",
        populationsServed="Survivors of domestic violence and their children. The site includes information for male survivors, LGBTQ+ survivors, immigrant and refugee communities, and people with disabilities.",
        applicationProcedures="Call 417-864-7233. The website has an Escape Website control.",
        referralRequirements="No professional referral is listed. Call the emergency line.",
        availability="phone-online",
        sourceUrl="https://www.myharmonyhouse.org/",
        keywords=["domestic violence", "shelter", "springfield"],
    )
    prog(
        id="cpo",
        organizationId="cpo",
        name="Community partnership programs",
        description="Community Partnership of the Ozarks says it facilitates programs for resilient children, healthy families, and strong neighborhoods. Family work includes substance-use and violence prevention, homeless prevention, education, and crisis help. The site invites people to donate, advocate, or volunteer.",
        primaryCategory="family-community",
        primarySubcategory="community-resources",
        additionalClassifications=[cls("family-community", "volunteer-civic-engagement")],
        locationIds=["loc-cpo"],
        coverage=coverage("counties", ["greene"], "Springfield"),
        phone="(417) 888-2020",
        email="info@cpozarks.org",
        website="https://www.cpozarks.org/",
        servicesProvided="Community programs for children, families, and neighborhoods, plus volunteer opportunities.",
        applicationProcedures="Call (417) 888-2020, email info@cpozarks.org, or visit 330 N. Jefferson Ave., Springfield, MO 65806.",
        availability="phone-online",
        sourceUrl="https://www.cpozarks.org/",
        keywords=["springfield", "volunteer", "community partnership"],
    )
    prog(
        id="burrell",
        organizationId="burrell",
        name="Behavioral health care",
        description="Burrell Behavioral Health lists therapy, psychiatric services, residential services, case management, addiction recovery, and crisis intervention. Published locations include Springfield, Republic, Bolivar, Branson, Branson West, Nixa, Marshfield, Columbia, Boonville, Sedalia, Carrollton, Marshall, Moberly, and Versailles. The site says to view all locations, so this county list may be incomplete.",
        primaryCategory="health-wellbeing",
        primarySubcategory="mental-health",
        additionalClassifications=[cls("health-wellbeing", "substance-use-support")],
        coverage=coverage("counties", BURRELL, "Counties of locations named on the Burrell homepage"),
        website="https://www.burrellcenter.com/",
        servicesProvided="Outpatient and residential behavioral health care, including addiction recovery.",
        applicationProcedures="Use the contact options on burrellcenter.com. For a behavioral health crisis, Burrell tells people to call or text 988.",
        availability="not-listed",
        sourceUrl="https://www.burrellcenter.com/",
        keywords=["counseling", "addiction", "crisis", "burrell"],
    )
    prog(
        id="vac",
        organizationId="vac",
        name="Boone County resource center",
        description="Voluntary Action Center provides resources for Boone County residents who need basic and emergency help. Published services include clothing vouchers through The Wardrobe and Upscale Resale, an emergency food pantry, help with dental, medical, and vision copays, gas vouchers for work travel, and Waypoint shelter.",
        primaryCategory="family-community",
        primarySubcategory="community-resources",
        additionalClassifications=[
            cls("basic-need", "clothing"),
            cls("basic-need", "food"),
            cls("basic-need", "housing-homeless-support"),
            cls("basic-need", "transportation"),
            cls("health-wellbeing", "dental-vision"),
        ],
        locationIds=["loc-vac"],
        coverage=coverage("counties", ["boone"], "Boone County"),
        phone="573-874-2273",
        email="vac@vacmo.org",
        website="https://www.vacmo.org/",
        servicesProvided="Resource center services, emergency food, clothing vouchers, health copay help, gas vouchers, and shelter.",
        populationsServed="Boone County residents seeking basic or emergency help.",
        eligibility="Services are for Boone County residents and depend on household and funding limits. See the qualifications on vacmo.org.",
        incomeRequirements="Household and funding limits apply. The center tells people to check current qualifications.",
        cost="Help is based on available funding. The center does not list a fee on the services overview.",
        applicationProcedures="Call 573-874-2273, email vac@vacmo.org, or visit 1300 Bowling St., Columbia, MO 65201.",
        referralRequirements="No outside referral is described for the resource center. Ask the center about current intake.",
        sourceUrl="https://www.vacmo.org/services/",
        keywords=["boone", "columbia", "clothing", "dental", "shelter"],
    )
    prog(
        id="restart",
        organizationId="restart",
        name="Shelter and pathways to housing",
        description="reStart provides interim housing and supportive services in downtown Kansas City for children, families, individuals, and veterans. The shelter address is 918 East 9th Street, Kansas City, MO 64106. The site says to call 211 for emergency assistance.",
        primaryCategory="basic-need",
        primarySubcategory="housing-homeless-support",
        locationIds=["loc-restart"],
        coverage=coverage("counties", ["jackson"], "Kansas City"),
        phone="(816) 472-5664",
        website="https://www.restartinc.org/",
        servicesProvided="Interim housing and supportive services.",
        populationsServed="Children, families, individuals, and veterans facing homelessness in Kansas City.",
        applicationProcedures="Call (816) 472-5664. For other emergency assistance, the site says to call 211.",
        availability="phone-online",
        sourceUrl="https://www.restartinc.org/",
        keywords=["shelter", "kansas city", "homeless"],
    )
    prog(
        id="hope-house",
        organizationId="hope-house",
        name="Domestic violence shelter",
        description="Hope House provides safe refuge and supportive services for people affected by domestic violence in Kansas City. The site publishes a 24-hour hotline and a Hide Page control. A public shelter street address is not listed.",
        primaryCategory="family-community",
        primarySubcategory="domestic-violence-services",
        coverage=coverage("counties", ["jackson"], "Kansas City"),
        phone="816-461-4673",
        website="https://www.hopehouse.net/",
        hours="24-hour hotline.",
        servicesProvided="Shelter and supportive services for people affected by domestic violence.",
        populationsServed="People affected by domestic violence.",
        applicationProcedures="Call the 24-hour hotline at 816-461-4673. If you are in immediate danger, call 911.",
        referralRequirements="No professional referral is listed. Call the hotline.",
        availability="phone-online",
        sourceUrl="https://www.hopehouse.net/",
        keywords=["domestic violence", "kansas city", "shelter"],
    )
    prog(
        id="st-patrick-center",
        organizationId="st-patrick",
        name="Homelessness services",
        description="St. Patrick Center in St. Louis provides housing, employment, and healthcare services for people at risk of or experiencing homelessness. It is a ministry of Catholic Charities of the Archdiocese of St. Louis.",
        primaryCategory="basic-need",
        primarySubcategory="housing-homeless-support",
        locationIds=["loc-patrick"],
        coverage=coverage("counties", ["st-louis-city"], "St. Louis"),
        phone="314-802-0700",
        website="https://www.stpatrickcenter.org/",
        hours="Monday–Friday, 8:00 a.m.–4:30 p.m.",
        servicesProvided="Housing, employment, and healthcare services related to homelessness.",
        populationsServed="Individuals and families at risk of or experiencing homelessness in St. Louis.",
        applicationProcedures="Call 314-802-0700 or visit 800 N. Tucker Blvd., St. Louis, MO 63101 during posted hours.",
        availability="not-listed",
        sourceUrl="https://www.stpatrickcenter.org/",
        keywords=["st louis", "homeless", "housing"],
    )
    prog(
        id="iistl",
        organizationId="iistl",
        name="Immigrant and refugee services",
        description="The International Institute of St. Louis provides immigration assistance, resettlement, education, health and wellness, interpretation, and workforce services. The site also lists refugee case management and employment services in Springfield.",
        primaryCategory="family-community",
        primarySubcategory="immigration-multicultural-services",
        locationIds=["loc-iistl"],
        coverage=coverage("counties", ["st-louis-city", "greene"], "St. Louis and Springfield"),
        phone="314-773-9090",
        website="https://www.iistl.org/",
        servicesProvided="Immigration assistance, resettlement, English classes, interpretation, and employment services.",
        populationsServed="Immigrants, refugees, and their families.",
        applicationProcedures="Call 314-773-9090 or visit 3401 Arsenal St., St. Louis, MO 63118. Springfield services are described on the same website.",
        languages="Translation and interpretation are listed among the programs.",
        availability="phone-online",
        sourceUrl="https://www.iistl.org/",
        keywords=["immigrant", "refugee", "english classes"],
    )
    prog(
        id="caastlc",
        organizationId="caastlc",
        name="St. Louis County community action services",
        description="Community Action Agency of St. Louis County lists utility and weatherization help, housing assistance, water services, reentry and employment support, a food pantry, HiSET classes, and immigrant assistance.",
        primaryCategory="family-community",
        primarySubcategory="community-resources",
        additionalClassifications=[
            cls("basic-need", "utility-assistance"),
            cls("basic-need", "housing-homeless-support"),
            cls("basic-need", "food"),
            cls("work-finance", "employment"),
            cls("work-finance", "adult-education-learning"),
            cls("special-populations", "criminal-reentry"),
            cls("family-community", "immigration-multicultural-services"),
        ],
        locationIds=["loc-caa"],
        coverage=coverage("counties", ["st-louis-county"], "St. Louis County"),
        phone="(314) 863-0015",
        email="info@caastlc.org",
        website="https://www.caastlc.org/",
        hours="Monday–Friday, 8 a.m.–5 p.m. Tuesday and Thursday, 5 p.m.–7 p.m. for registered class participants only.",
        servicesProvided="Energy assistance, weatherization, housing, food pantry, employment, reentry, HiSET, and immigrant assistance.",
        populationsServed="People seeking community action services in St. Louis County.",
        applicationProcedures="Call (314) 863-0015, email info@caastlc.org, or visit 2709 Woodson Rd., Overland, MO 63114.",
        availability="not-listed",
        sourceUrl="https://www.caastlc.org/",
        keywords=["community action", "weatherization", "hiset", "overland"],
    )
    prog(
        id="ltc-ombudsman",
        organizationId="dhss",
        name="Long-Term Care Ombudsman",
        description="The Department of Social Services toll-free numbers page lists Missouri's Long-Term Care Ombudsman (DHSS) at 800-309-3282. Hours, eligibility, and a street address were not on that page.",
        primaryCategory="senior-resources",
        primarySubcategory="elder-protection-ombudsman",
        coverage=coverage("statewide"),
        phone="800-309-3282",
        website="https://dss.mo.gov/toll",
        servicesProvided="Long-term care ombudsman line published by the Department of Social Services.",
        applicationProcedures="Call 800-309-3282.",
        availability="phone-online",
        sourceUrl="https://dss.mo.gov/toll",
        keywords=["ombudsman", "nursing home", "elder"],
    )
    urgent = {
        "child-abuse-hotline": "24/7 hotline",
        "hope-house": "24-hour hotline",
        "harmony-house": "Emergency shelter",
        "kitchen-housing": "Emergency shelter",
    }
    for row in programs:
        if row["id"] in urgent and not row["sameDayHelp"]:
            row["sameDayHelp"] = True
            row["sameDayLabel"] = urgent[row["id"]]


NEEDS_MANUAL_CHECK = [
    {
        "name": "Missouri Job Centers / jobs.mo.gov",
        "reason": "jobs.mo.gov returned a bot challenge, so the live page text could not be verified. Career Centers are listed only from the Division of Employment Security page that was read.",
    },
    {
        "name": "WIC",
        "reason": "Women, Infants & Children appears in the Department of Health and Senior Services navigation. A program phone, eligibility page, and application steps were not captured, so no WIC record was published.",
    },
    {
        "name": "OATS Transit county list",
        "reason": "The homepage says OATS serves 87 Missouri counties but does not name them. The record stays regional and asks people to confirm a county on the OATS site.",
    },
    {
        "name": "Chafee / Older Youth program",
        "reason": "Foster youth independent living is in the taxonomy. A current official contact page was not verified in this pass, so no Chafee record was published.",
    },
]


# These four regional legal-aid seed records duplicated the county-file listings (prg-bb-legal-* plus each
# program's local office listing), so county pages showed the same provider twice. They were merged into the
# county files on 2026-12-16 and must not be written back to programs.json.
MERGED_INTO_COUNTY_FILES = {"lsem", "lawmo", "mmls", "lssm"}


def main() -> None:
    build()
    programs[:] = [program for program in programs if program["id"] not in MERGED_INTO_COUNTY_FILES]
    ROOT.mkdir(parents=True, exist_ok=True)
    (ROOT / "taxonomy.json").write_text(json.dumps(TAXONOMY, indent=2) + "\n")
    (ROOT / "counties.json").write_text(json.dumps(counties(), indent=2) + "\n")
    (ROOT / "organizations.json").write_text(json.dumps(organizations, indent=2) + "\n")
    (ROOT / "locations.json").write_text(json.dumps(locations, indent=2) + "\n")
    (ROOT / "programs.json").write_text(json.dumps(programs, indent=2) + "\n")
    (ROOT / "needs_manual_check.json").write_text(json.dumps(NEEDS_MANUAL_CHECK, indent=2) + "\n")
    print(
        f"counties={len(counties())} orgs={len(organizations)} locations={len(locations)} programs={len(programs)}"
    )


if __name__ == "__main__":
    main()
