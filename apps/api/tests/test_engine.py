from fastapi.testclient import TestClient

from apps.api.engine import calculate_impact, recommend
from apps.api.main import app


client = TestClient(app)
BASE = {"residueId": "rice-straw", "quantityKg": 5000, "moisturePct": 12, "distanceKm": 18, "processorsAvailable": True}


def test_recommendation_ranks_and_explains_pathways() -> None:
    response = client.post("/api/recommend", json=BASE)
    assert response.status_code == 200
    result = response.json()
    assert result["ranked"]
    assert result["ranked"][0]["explanations"]
    assert result["ranked"][0]["circularityScore"] in range(101)


def test_unknown_weight_preset_is_rejected() -> None:
    assert client.post("/api/recommend", json={**BASE, "preset": "unsupported"}).status_code == 422


def test_zero_quantity_has_no_safe_result() -> None:
    result = recommend({**BASE, "quantityKg": 0})
    assert result["ranked"] == []
    assert "No safe or practical option" in result["message"]


def test_unknown_residue_is_handled() -> None:
    result = recommend({**BASE, "residueId": "unknown"})
    assert result["ranked"] == []
    assert result["residue"] is None


def test_unsafe_feed_is_filtered() -> None:
    result = recommend(BASE)
    assert all(item["pathwayId"] != "fodder" for item in result["ranked"])
    assert any(item["pathwayId"] == "fodder" for item in result["filtered"])


def test_no_processors_removes_processor_routes() -> None:
    result = recommend({**BASE, "processorsAvailable": False})
    assert all(item["pathwayId"] != "processor-sale" for item in result["ranked"])


def test_impact_clamps_negative_quantity() -> None:
    result = calculate_impact({"quantityTonnes": -2, "residueId": "rice-straw", "pathwayId": "biochar"})
    assert result["valueInr"] == {"min": 0, "max": 0}
    assert result["co2eAvoidedT"] == {"min": 0, "max": 0}


def test_impact_uses_burn_minus_pathway_emissions() -> None:
    result = calculate_impact({"quantityTonnes": 1, "residueId": "rice-straw", "pathwayId": "biochar"})
    burn = result["assumptions"]["burnFactorKgPerTonne"]
    pathway = result["assumptions"]["pathwayFactorKgPerTonne"]
    assert result["co2eAvoidedT"]["min"] == round(max(0, burn - pathway * 1.1) / 1000, 2)
    assert result["co2eAvoidedT"]["max"] == round(max(0, burn - pathway * 0.9) / 1000, 2)


def test_health_and_knowledge_routes() -> None:
    assert client.get("/api/health").json()["status"] == "ok"
    payload = client.get("/api/knowledge").json()
    assert len(payload["residues"]) >= 25
    assert len(payload["processors"]) >= 40


def test_classification_is_only_a_hint() -> None:
    response = client.post("/api/classify", json={"description": "rice straw after harvest"})
    assert response.status_code == 200
    assert response.json()["hintOnly"] is True


def test_processor_location_requires_both_coordinates() -> None:
    assert client.get("/api/processors?lat=28.6").status_code == 422
