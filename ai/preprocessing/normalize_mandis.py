MANDI_ALIASES = {
    "guntur mirchi yard": "Guntur",
    "guntur": "Guntur",
    "madanapalle": "Madanapalle",
    "madanapalli": "Madanapalle",
    "kurnool": "Kurnool",
    "nellore": "Nellore",
    "anantapur": "Anantapur",
    "ananthapuramu": "Anantapur",
    "nizamabad": "Nizamabad",
}

DISTRICT_ALIASES = {
    "ananthapuramu": "Anantapur",
    "anantapur": "Anantapur",
    "annamayya": "Annamayya",
    "guntur": "Guntur",
    "kurnool": "Kurnool",
    "nellore": "Nellore",
    "spsr nellore": "Nellore",
    "visakhapatnam": "Visakhapatnam",
    "krishna": "Krishna",
    "east godavari": "East Godavari",
}


def normalize_mandi_name(raw_market: str) -> str:
    cleaned = " ".join(str(raw_market or "").strip().split())
    return MANDI_ALIASES.get(cleaned.lower(), cleaned)


def normalize_district_name(raw_district: str) -> str:
    cleaned = " ".join(str(raw_district or "").strip().split())
    return DISTRICT_ALIASES.get(cleaned.lower(), cleaned)
