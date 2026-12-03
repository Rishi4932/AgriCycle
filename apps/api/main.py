import math

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from .data_loader import CROPS, DATASET, PATHWAYS, PROCESSORS, RESIDUES
from .engine import calculate_impact, recommend
from .schemas import ClassifyRequest, ImpactRequest, RecommendationRequest


app = FastAPI(title="AgriCycle API", version="1.0.0", description="Indicative agricultural residue circularity guidance.")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "mode": "indicative-demo"}


@app.get("/api/knowledge")
def knowledge() -> dict[str, object]:
    return {"crops": CROPS, "residues": RESIDUES, "pathways": PATHWAYS, "processors": PROCESSORS,
            "dataset": DATASET, "assumptions": "Indicative, synthetic and demo records; verify locally."}


@app.post("/api/recommend")
def get_recommendation(request: RecommendationRequest) -> dict[str, object]:
    return recommend(request.model_dump(by_alias=True))


@app.post("/api/classify")
def classify(request: ClassifyRequest) -> dict[str, object]:
    explicit = request.residue_id
    text = " ".join([request.description, *(str(value) for value in request.metadata.values())]).lower()
    residue = next((item for item in RESIDUES if item["id"] == explicit), None) if explicit else None
    if residue is None and explicit:
        raise HTTPException(status_code=422, detail="Unknown explicit residue id.")
    if residue is None:
        residue = next((item for item in RESIDUES if item["name_en"].lower() in text or item["id"].replace('-', ' ') in text), None)
    if residue is None:
        return {"residueId": None, "name": None, "confidence": 0.0, "source": "manual selection required", "hintOnly": True}
    return {"residueId": residue["id"], "name": residue["name_en"], "confidence": 0.95 if explicit else 0.55,
            "source": "user selection" if explicit else "text and metadata rule", "hintOnly": not bool(explicit)}


@app.get("/api/processors")
def nearby_processors(
    lat: float | None = Query(default=None, ge=-90, le=90),
    lng: float | None = Query(default=None, ge=-180, le=180),
    radius_km: float = Query(default=50, ge=0, le=500),
) -> list[dict[str, object]]:
    if (lat is None) != (lng is None):
        raise HTTPException(status_code=422, detail="Provide both lat and lng, or neither.")
    if lat is None or lng is None:
        return PROCESSORS
    matches = []
    for processor in PROCESSORS:
        lat1, lat2 = math.radians(lat), math.radians(processor["lat"])
        delta_lat = lat2 - lat1
        delta_lng = math.radians(processor["lng"] - lng)
        haversine = math.sin(delta_lat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(delta_lng / 2) ** 2
        distance = 6371 * 2 * math.atan2(math.sqrt(haversine), math.sqrt(1 - haversine))
        if distance <= radius_km:
            matches.append({**processor, "distance_km": round(distance, 1)})
    return matches


@app.post("/api/impact")
def impact(request: ImpactRequest) -> dict[str, object]:
    try:
        return calculate_impact(request.model_dump(by_alias=True))
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error