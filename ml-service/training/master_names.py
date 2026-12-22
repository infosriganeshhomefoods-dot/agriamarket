"""Canonical master names and unit conversion helpers for Andhra Pradesh mandis."""

CROP_MAP = {
    "tomato": "Tomato",
    "tamatar": "Tomato",
    "onion": "Onion",
    "pyaz": "Onion",
    "chilli": "Chilli",
    "chillies": "Chilli",
    "red chilli": "Chilli",
    "dry chillies": "Chilli",
    "paddy": "Paddy",
    "paddy(dhan)(common)": "Paddy",
    "rice": "Paddy",
    "maize": "Maize",
    "corn": "Maize",
}

MARKET_MAP = {
    "madanapalle": ("Madanapalle", "Annamayya"),
    "kurnool": ("Kurnool", "Kurnool"),
    "guntur": ("Guntur", "Guntur"),
    "vijayawada": ("Vijayawada", "NTR"),
    "tenali": ("Tenali", "Guntur"),
    "tadepalligudem": ("Tadepalligudem", "West Godavari"),
    "anantapur": ("Anantapur", "Anantapur"),
    "rajahmundry": ("Rajahmundry", "East Godavari"),
}

SUPPORTED_CROPS = sorted(set(CROP_MAP.values()))


def normalize_crop(raw: str) -> str | None:
    if not isinstance(raw, str):
        return None
    key = raw.strip().lower()
    return CROP_MAP.get(key)


def normalize_market(raw: str) -> tuple[str, str]:
    if not isinstance(raw, str):
        return ("Unknown", "Unknown")
    cleaned = raw.strip()
    key = cleaned.lower()
    if key in MARKET_MAP:
        return MARKET_MAP[key]
    return (cleaned.title(), cleaned.title())


def to_rs_per_quintal(value: float, unit: str = "quintal") -> float:
    """Convert price to Rs per quintal (100 kg)."""
    u = (unit or "quintal").strip().lower()
    if u in ("kg", "kilogram", "rs/kg"):
        return float(value) * 100.0
    if u in ("ton", "tonne", "mt"):
        return float(value) / 10.0
    return float(value)
