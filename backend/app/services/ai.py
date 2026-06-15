import base64
import json
from dataclasses import dataclass
from colorsys import rgb_to_hsv
from openai import APIError, AuthenticationError, AsyncOpenAI, BadRequestError, RateLimitError
from PIL import Image
from app.core.config import settings


@dataclass
class Analysis:
    plant_type: str
    disease_name: str | None
    confidence: float
    healthy: bool
    symptoms: list[str]
    causes: list[str]
    prevention: list[str]
    treatments: list[str]


async def analyze_plant_image(image_path: str) -> Analysis:
    if settings.openai_api_key:
        try:
            return await analyze_with_openai(image_path)
        except AuthenticationError:
            return Analysis(
                plant_type="Unknown",
                disease_name="Invalid OpenAI API key",
                confidence=0.0,
                healthy=False,
                symptoms=["The backend could not authenticate with OpenAI."],
                causes=["OPENAI_API_KEY in the .env file is missing, copied incorrectly, or not an active secret key."],
                prevention=["Create a new key at platform.openai.com/api-keys and paste only the key value."],
                treatments=["The app is using free local analysis instead. For higher accuracy, configure a valid AI provider later."]
            )
        except RateLimitError as exc:
            return local_plant_analysis(image_path, note=getattr(exc, "message", "OpenAI quota or billing issue."))
        except BadRequestError as exc:
            return local_plant_analysis(image_path, note=getattr(exc, "message", "OpenAI request issue."))
        except APIError as exc:
            return local_plant_analysis(image_path, note=getattr(exc, "message", "AI provider error."))

    return local_plant_analysis(image_path)


def local_plant_analysis(image_path: str, note: str | None = None) -> Analysis:
    with Image.open(image_path) as source:
        image = source.convert("RGB")
        image.thumbnail((320, 320))
        pixels = list(image.getdata())

    total = max(len(pixels), 1)
    green = yellow = brown = dark_spots = pale = background = 0

    for red, green_value, blue in pixels:
        hue, saturation, value = rgb_to_hsv(red / 255, green_value / 255, blue / 255)
        hue_degrees = hue * 360
        if saturation < 0.12 and value > 0.72:
            background += 1
        if 55 <= hue_degrees <= 165 and saturation > 0.18 and value > 0.18:
            green += 1
        if 35 <= hue_degrees < 65 and saturation > 0.25 and value > 0.35:
            yellow += 1
        if 10 <= hue_degrees < 45 and saturation > 0.2 and value < 0.65:
            brown += 1
        if value < 0.22:
            dark_spots += 1
        if 45 <= hue_degrees <= 110 and saturation < 0.28 and 0.45 < value < 0.85:
            pale += 1

    green_ratio = green / total
    yellow_ratio = yellow / total
    brown_ratio = brown / total
    dark_ratio = dark_spots / total
    pale_ratio = pale / total
    background_ratio = background / total
    stress_ratio = yellow_ratio + brown_ratio + dark_ratio + pale_ratio
    plant_type = "Leafy plant" if green_ratio > 0.12 else "Unknown plant"

    if green_ratio < 0.08:
        return Analysis(
            plant_type="Unknown",
            disease_name="Unable to identify plant clearly",
            confidence=0.25,
            healthy=False,
            symptoms=["The image does not show enough clear green leaf area for reliable local analysis."],
            causes=["Photo may be too dark, too close, blurry, or not centered on the leaf."],
            prevention=["Take a bright, focused photo of one affected leaf with the plant filling most of the frame."],
            treatments=["Retake the photo. This free mode works best with clear leaf images."]
        )

    if background_ratio > 0.78 or green_ratio < 0.08:
        return Analysis(
            plant_type="Unknown",
            disease_name="Plant not clearly visible",
            confidence=0.22,
            healthy=False,
            symptoms=["The photo does not contain enough visible leaf area for analysis."],
            causes=["The plant may be too small in the frame, blurred, shadowed, or mixed with too much background."],
            prevention=["Retake the image in daylight with one leaf filling most of the frame."],
            treatments=["Use a closer, clearer image before making treatment decisions."]
        )

    if brown_ratio > 0.10 and dark_ratio > 0.04:
        disease_name = "Possible fungal leaf spot"
        symptoms = ["Brown patches and dark spots were detected.", "This pattern can appear with fungal spotting or damaged leaf tissue."]
        healthy = False
        confidence = 0.64
        prevention = ["Remove badly spotted leaves", "Improve airflow", "Avoid overhead watering", "Keep infected leaves away from soil"]
        treatments = ["Use a crop-safe fungicide if spotting spreads", "Disinfect tools after pruning", "Monitor new growth for fresh spots"]
    elif yellow_ratio > 0.16 and brown_ratio < 0.08:
        disease_name = "Possible yellowing or nutrient stress"
        symptoms = ["Large yellow areas were detected.", "Yellowing may come from watering stress, low nutrients, or older leaves."]
        healthy = False
        confidence = 0.58
        prevention = ["Check soil moisture before watering", "Avoid waterlogging", "Inspect the underside of leaves for pests"]
        treatments = ["Adjust watering schedule", "Use balanced fertilizer suitable for the crop", "Remove fully yellow dead leaves"]
    elif pale_ratio > 0.14:
        disease_name = "Possible chlorosis"
        symptoms = ["Pale green areas were detected.", "The leaf may be losing color while still remaining mostly intact."]
        healthy = False
        confidence = 0.54
        prevention = ["Maintain regular feeding", "Check soil pH if yellowing continues", "Ensure the plant gets suitable sunlight"]
        treatments = ["Apply crop-appropriate micronutrients if needed", "Check for root stress", "Monitor younger leaves for improvement"]
    elif dark_ratio > 0.12:
        disease_name = "Possible dark lesion or shadowed damage"
        symptoms = ["Many dark areas were detected.", "This may be leaf damage, heavy spotting, or poor lighting."]
        healthy = False
        confidence = 0.5
        prevention = ["Retake the photo in brighter light", "Inspect whether dark marks are physical spots or shadows"]
        treatments = ["Remove damaged tissue if spots are real", "Keep leaves dry and improve ventilation"]
    elif stress_ratio > 0.08:
        disease_name = "Mild leaf stress suspected"
        symptoms = ["Some discoloration was detected.", "The plant may need closer inspection over the next few days."]
        healthy = False
        confidence = 0.48
        prevention = ["Keep watering consistent", "Inspect leaves twice weekly", "Improve airflow around the plant"]
        treatments = ["Remove only severely affected leaves", "Avoid strong chemical treatment unless symptoms spread"]
    else:
        disease_name = None
        symptoms = ["Leaf color appears mostly green in local analysis."]
        healthy = True
        confidence = 0.62
        prevention = ["Continue regular inspection", "Water at soil level", "Keep leaves dry when possible"]
        treatments = ["No immediate treatment needed", "Retake a scan if spots, yellowing, or wilting appears"]

    causes = [
        "Possible fungal infection, watering stress, pests, nutrient imbalance, or natural leaf aging.",
        "Leaf discoloration and dark patches can spread faster in humid conditions or when leaves stay wet."
    ]
    return Analysis(
        plant_type=plant_type,
        disease_name=disease_name,
        confidence=confidence,
        healthy=healthy,
        symptoms=symptoms,
        causes=causes,
        prevention=prevention,
        treatments=treatments
    )


async def analyze_with_openai(image_path: str) -> Analysis:
    client = AsyncOpenAI(api_key=settings.openai_api_key)
    with open(image_path, "rb") as image_file:
        image_b64 = base64.b64encode(image_file.read()).decode("utf-8")

    response = await client.chat.completions.create(
        model=settings.openai_vision_model,
        temperature=0.1,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are an agricultural plant pathology assistant. Analyze only visible plant evidence. "
                    "If the image is unclear or not a plant, say Unknown and use low confidence. "
                    "Return strict JSON with keys: plant_type, disease_name, confidence, healthy, symptoms, causes, prevention, treatments. "
                    "confidence must be between 0 and 1. symptoms, causes, prevention, treatments must be arrays of short farmer-friendly strings."
                ),
            },
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": "Analyze this plant photo for disease. Do not invent certainty."},
                    {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{image_b64}"}},
                ],
            },
        ],
        response_format={"type": "json_object"},
    )
    raw = response.choices[0].message.content or "{}"
    data = json.loads(raw)
    return Analysis(
        plant_type=str(data.get("plant_type") or "Unknown"),
        disease_name=data.get("disease_name"),
        confidence=max(0.0, min(1.0, float(data.get("confidence") or 0.0))),
        healthy=bool(data.get("healthy")),
        symptoms=list(data.get("symptoms") or []),
        causes=list(data.get("causes") or []),
        prevention=list(data.get("prevention") or []),
        treatments=list(data.get("treatments") or []),
    )


def answer_farmer_question(question: str, language: str = "en") -> str:
    q = question.lower()
    if "water" in q:
        return "Water deeply when the top 2 to 3 centimeters of soil are dry. Avoid wetting leaves to reduce fungal spread."
    if "treat" in q or "cure" in q:
        return "Remove badly affected leaves, isolate the plant if possible, improve airflow, and use a crop-safe fungicide according to label directions."
    return "The latest scan suggests checking leaf spots, yellowing, and spread pattern. Use the disease guidance panel for symptoms, causes, and treatment steps."
