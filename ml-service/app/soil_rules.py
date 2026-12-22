"""Soil Health Card OCR extraction and rule-based cause analysis (Chapter 12)."""

import io
import re
from datetime import date, datetime

import pytesseract
from PIL import Image, UnidentifiedImageError

PATTERNS = {
    "ph": r"\bpH\b\D{0,20}?(\d+\.?\d*)",
    "ec": r"\bEC\b\D{0,20}?(\d+\.?\d*)",
    "oc": r"(?:Organic\s*Carbon|OC)\D{0,25}?(\d+\.?\d*)",
    "n": r"(?:Nitrogen|\bN\b)\D{0,25}?(\d+\.?\d*)",
    "p": r"(?:Phosph\w+|\bP\b)\D{0,25}?(\d+\.?\d*)",
    "k": r"(?:Potassium|\bK\b)\D{0,25}?(\d+\.?\d*)",
    "s": r"(?:Sulphur|Sulfur|\bS\b)\D{0,25}?(\d+\.?\d*)",
    "zn": r"(?:Zinc|\bZn\b)\D{0,25}?(\d+\.?\d*)",
    "fe": r"(?:Iron|\bFe\b)\D{0,25}?(\d+\.?\d*)",
    "cu": r"(?:Copper|\bCu\b)\D{0,25}?(\d+\.?\d*)",
    "mn": r"(?:Manganese|\bMn\b)\D{0,25}?(\d+\.?\d*)",
    "b": r"(?:Boron|\bB\b)\D{0,25}?(\d+\.?\d*)",
}


def parse_soil_text(text: str) -> dict[str, float]:
    found: dict[str, float] = {}
    for key, pat in PATTERNS.items():
        match = re.search(pat, text, re.IGNORECASE)
        if match:
            try:
                found[key] = float(match.group(1))
            except ValueError:
                continue
    return found


def extract_soil_from_bytes(raw: bytes, content_type: str = "") -> dict:
    images: list[Image.Image] = []
    if "pdf" in content_type.lower() or raw[:4] == b"%PDF":
        try:
            from pdf2image import convert_from_bytes

            images = convert_from_bytes(raw, first_page=1, last_page=2)
        except Exception:  # noqa: BLE001
            return {
                "values": {},
                "rawText": "",
                "confirmed": False,
                "manualFallback": True,
                "message": "PDF OCR unavailable; please enter values manually.",
            }
    else:
        try:
            img = Image.open(io.BytesIO(raw)).convert("RGB")
            images = [img]
        except (UnidentifiedImageError, OSError, ValueError):
            return {
                "values": {},
                "rawText": "",
                "confirmed": False,
                "manualFallback": True,
                "message": "Unreadable file; please enter values manually.",
            }

    texts = []
    for img in images:
        try:
            texts.append(pytesseract.image_to_string(img, lang="eng+tel"))
        except Exception:  # noqa: BLE001
            try:
                texts.append(pytesseract.image_to_string(img, lang="eng"))
            except Exception:  # noqa: BLE001
                return {
                    "values": {},
                    "rawText": "",
                    "confirmed": False,
                    "manualFallback": True,
                    "message": "OCR engine unavailable; please enter values manually.",
                }

    raw_text = "\n".join(texts).strip()
    values = parse_soil_text(raw_text)
    return {
        "values": values,
        "rawText": raw_text,
        "confirmed": False,
        "manualFallback": len(values) == 0,
    }


def analyse_crop_health(
    crop: str,
    leaf_label: str | None,
    soil_values: dict[str, float] | None,
    test_date_str: str | None,
    rules: list[dict],
    sensor_avg: dict[str, float] | None = None,
) -> dict:
    causes: list[dict[str, str]] = []
    missing_data: list[str] = []
    retest_recommended = False

    if leaf_label:
        if leaf_label == "uncertain":
            missing_data.append("Leaf photo was uncertain; retake photo or consult an agriculture officer")
        else:
            causes.append(
                {
                    "cause": f"Leaf screening indication: {leaf_label}",
                    "evidence": f"Visual leaf model output for {crop}",
                }
            )
    else:
        missing_data.append("Leaf screening result not provided")

    if test_date_str:
        try:
            parsed_date = datetime.fromisoformat(test_date_str).date()
            if (date.today() - parsed_date).days > 730:
                retest_recommended = True
                missing_data.append("Soil report is older than 2 years; re-test recommended")
        except ValueError:
            missing_data.append("Invalid soil test date")
    elif not soil_values:
        missing_data.append("Confirmed soil report not provided")

    if not rules:
        missing_data.append(f"No verified soil rules configured for {crop} yet")
    elif soil_values:
        for rule in rules:
            param = str(rule.get("parameter", "")).lower()
            low = rule.get("low")
            high = rule.get("high")
            unit = rule.get("unit", "")
            source = rule.get("source", "Reviewed rule")
            val = soil_values.get(param)
            if val is None:
                continue
            if low is not None and val < low:
                causes.append(
                    {
                        "cause": f"Possible {param.upper()} deficiency / low level",
                        "evidence": f"{param.upper()} is {val} {unit} (below {low} {unit}; source: {source})",
                    }
                )
            elif high is not None and val > high:
                causes.append(
                    {
                        "cause": f"Possible {param.upper()} excess / high level",
                        "evidence": f"{param.upper()} is {val} {unit} (above {high} {unit}; source: {source})",
                    }
                )

    if sensor_avg:
        moisture = sensor_avg.get("moisture")
        if moisture is not None and moisture < 25:
            causes.append(
                {
                    "cause": "Possible water stress",
                    "evidence": f"Recent sensor moisture average is {moisture}%",
                }
            )
    else:
        missing_data.append("Live IoT soil sensor readings not connected")

    return {
        "crop": crop,
        "causes": causes,
        "missingData": missing_data,
        "retestRecommended": retest_recommended,
        "confirmed": False,
        "disclaimer": "Possible causes based on screening and reference values only; not a confirmed diagnosis.",
    }
