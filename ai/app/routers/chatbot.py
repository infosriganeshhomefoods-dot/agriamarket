from typing import Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.security import verify_api_key

router = APIRouter(dependencies=[Depends(verify_api_key)])


class ChatRequest(BaseModel):
    message: str
    lang: str = "te"
    crop: Optional[str] = "chilli"


RESPONSES = {
    "forecast": {
        "te": "ధర అంచనా ఏజెంట్ (Random Forest & Quantile GB) 7 రోజుల మండి ధర పరిధిని చూపుతుంది. గమనిక: ఇది అంచనా మాత్రమే, ఖచ్చితమైన ధర హామీ కాదు. పూర్తి చార్ట్ కోసం /market లేదా /analytics చూడండి.",
        "en": "The Price Forecast Agent (Random Forest & Quantile GB) provides a 7-day mandi price range (low/mid/high), not a guaranteed price. Open /market or /analytics to inspect the trend and SHAP drivers.",
        "hi": "मूल्य पूर्वानुमान एजेंट (Random Forest और Quantile GB) 7-दिन की मंडी कीमत सीमा दिखाता है, यह गारंटीकृत कीमत नहीं है। पूरा चार्ट देखने के लिए /market या /analytics खोलें।",
    },
    "health": {
        "te": "పంట ఆరోగ్యం కోసం YOLOv8 + MobileNetV3 ఆకు ఫోటోను స్క్రీన్ చేస్తుంది (0.65 కంటే తక్కువ నమ్మకం ఉంటే అస్పష్టంగా చూపుతుంది). దయచేసి /health లో ఫోటో అప్‌లోడ్ చేసి భూసార పరీక్ష విలువలతో సరిపోల్చండి.",
        "en": "Our YOLOv8n + MobileNetV3-Large pipeline screens leaf photos (flagging < 0.65 confidence as uncertain) and combines them with Soil Health Card & IoT readings on /health. Always confirm with an agriculture officer.",
        "hi": "हमारा YOLOv8n + MobileNetV3-Large मॉडल पत्ती की तस्वीर की जांच करता है (0.65 से कम विश्वास पर अनिश्चित दिखाता है) और /health पर मिट्टी व IoT डेटा से जोड़ता है।",
    },
    "storage": {
        "te": "నిల్వ లేదా అమ్మకం నిర్ణయం కోసం /storage లోని కాలిక్యులేటర్ ఉపయోగించండి. 7 రోజులకు మించిన అంచనాలలో రిస్క్ ఎక్కువగా ఉంటుంది.",
        "en": "Use the Store-or-Sell calculator on /storage to compare today's sale vs cold storage after spoilage and storage costs. Forecasts beyond 7 days carry higher uncertainty.",
        "hi": "आज बेचने या कोल्ड स्टोरेज में रखने की तुलना करने के लिए /storage कैलकुलेटर का उपयोग करें। 7 दिनों से अधिक के अनुमान में जोखिम अधिक होता है।",
    },
    "insurance": {
        "te": "PMFBY పంట బీమా వివరాలను /insurance లో సిద్ధం చేయండి. ఇది డ్రాఫ్ట్ మాత్రమే — ప్రభుత్వ పోర్టల్ (pmfby.gov.in) లో మీరే తుది సమర్పణ చేయాలి.",
        "en": "Prepare your PMFBY insurance draft on /insurance with Telugu/English voice help. Note: drafts are never auto-submitted; you must complete submission on the official pmfby.gov.in portal.",
        "hi": "आप /insurance पर PMFBY फसल बीमा ड्राफ्ट तैयार कर सकते हैं। ध्यान दें: यह केवल ड्राफ्ट है, अंतिम सबमिशन आधिकारिक pmfby.gov.in पोर्टल पर ही करना होगा।",
    },
    "default": {
        "te": "నమస్కారం! నేను AgriMarket AI సహాయకుడిని. ధర అంచనా (/market), Power BI డేటా సైన్స్ (/analytics), YOLOv8/MobileNetV3 పంట ఆరోగ్యం (/health), నిల్వ (/storage), లేదా PMFBY బీమా (/insurance) గురించి అడగండి.",
        "en": "Hello! I am the AgriMarket AI Assistant. Ask me about 7-day price forecasts (/market), Power BI & ML metrics (/analytics), YOLOv8/MobileNetV3 leaf & soil check (/health), storage (/storage), or PMFBY insurance (/insurance).",
        "hi": "नमस्ते! मैं AgriMarket AI सहायक हूँ। आप 7-दिन के मूल्य पूर्वानुमान (/market), Power BI और ML विश्लेषण (/analytics), YOLOv8/MobileNetV3 फसल स्वास्थ्य (/health), या PMFBY बीमा (/insurance) के बारे में पूछ सकते हैं।",
    },
}


def route_intent(text: str) -> str:
    q = text.lower()
    if any(k in q for k in ["price", "forecast", "mandi", "ధర", "అంచనా", "भाव", "मंडी", "shock"]):
        return "forecast"
    if any(k in q for k in ["leaf", "soil", "disease", "yolo", "mobilenet", "ఆకు", "నేల", "పంట ఆరోగ్యం", "पत्ती", "मिट्टी"]):
        return "health"
    if any(k in q for k in ["store", "storage", "cold", "preserve", "నిల్వ", "కోల్డ్", "स्टोर", "भंडारण"]):
        return "storage"
    if any(k in q for k in ["insurance", "pmfby", "బీమా", "బీమా", "बीमा"]):
        return "insurance"
    return "default"


@router.post("/chat")
def chat_endpoint(req: ChatRequest):
    lang = req.lang if req.lang in ("te", "en", "hi") else "en"
    intent = route_intent(req.message)
    reply = RESPONSES[intent][lang]
    return {
        "lang": lang,
        "intent": intent,
        "crop": req.crop,
        "reply": reply,
        "uncertain_notice": intent in ("forecast", "health"),
    }
