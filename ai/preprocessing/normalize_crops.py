CROP_ALIASES = {
    "dry chillies": "chilli",
    "dry chilli": "chilli",
    "chillies": "chilli",
    "red chilli": "chilli",
    "chilli": "chilli",
    "tomato": "tomato",
    "onion": "onion",
    "paddy(dhan)(common)": "paddy",
    "paddy(dhan)": "paddy",
    "paddy(common)": "paddy",
    "paddy(fine/superfine/grade a)": "paddy",
    "paddy": "paddy",
    "maize": "maize",
}


def normalize_crop_name(raw_crop: str) -> str:
    cleaned = " ".join(str(raw_crop or "").strip().lower().split())
    return CROP_ALIASES.get(cleaned, cleaned)
