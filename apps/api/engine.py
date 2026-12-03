import math
from typing import Any

from .data_loader import PATHWAYS, RESIDUES


MAX_PROCESSOR_DISTANCE_KM = 50
PRESETS: dict[str, dict[str, float]] = {
    "income": {"suitability": 0.22, "value": 0.3, "climate": 0.13, "effort": 0.08, "time": 0.08, "logistics": 0.12, "safety": 0.07},
    "effort": {"suitability": 0.22, "value": 0.1, "climate": 0.1, "effort": 0.24, "time": 0.16, "logistics": 0.12, "safety": 0.06},
    "climate": {"suitability": 0.2, "value": 0.12, "climate": 0.32, "effort": 0.08, "time": 0.08, "logistics": 0.1, "safety": 0.1},
}


def _bounded(value: float, low: float, high: float) -> float:
    return max(low, min(high, value if math.isfinite(value) else low))


def _avoided_emission_range(residue: dict[str, Any], pathway: dict[str, Any]) -> dict[str, float]:
    burn_factor = residue["burn_emission_factors"]["co2e_kg_per_tonne"]
    pathway_factor = pathway["co2e_emission_factor_kg_per_tonne"]
    return {
        "min": max(0, burn_factor - pathway_factor * 1.1),
        "max": max(0, burn_factor - pathway_factor * 0.9),
    }


def _filter_reason(pathway: dict[str, Any], residue: dict[str, Any], data: dict[str, Any]) -> str | None:
    quantity = data["quantityKg"]
    if not math.isfinite(quantity) or quantity <= 0:
        return "Enter a quantity above zero to compare pathways."
    if quantity < pathway["requirements"]["min_quantity_kg"]:
        return f"Needs at least {pathway['requirements']['min_quantity_kg']} kg for a practical batch."
    if data["moisturePct"] > pathway["requirements"]["max_moisture"]:
        return f"Moisture is above this pathway's {pathway['requirements']['max_moisture']}% planning limit."
    if pathway["id"] == "fodder" and not residue["safeFeed"]:
        return "This residue is not marked safe for feed; confirm with a livestock adviser."
    if pathway["requirements"]["needs_processor"] and data.get("processorsAvailable") is False:
        return "This route needs a nearby processor, but none is available."
    if pathway["requirements"]["needs_processor"] and data["distanceKm"] > MAX_PROCESSOR_DISTANCE_KM:
        return f"No processor is within the {MAX_PROCESSOR_DISTANCE_KM} km planning radius."
    if data.get("daysToNextSowing") is not None and pathway["time_to_product_days"] > data["daysToNextSowing"]:
        return "The time to product exceeds the days remaining before the next sowing."
    return None


def _candidate_values(pathway: dict[str, Any], residue: dict[str, Any], data: dict[str, Any]) -> dict[str, float]:
    midpoint = lambda minimum, maximum: (minimum + maximum) / 2
    requirements = pathway["requirements"]
    fit = _bounded(0.9 - abs(data["moisturePct"] - requirements["max_moisture"] * 0.55) / 120, 0.25, 1)
    value = midpoint(pathway["value_inr_per_tonne"]["min"], pathway["value_inr_per_tonne"]["max"])
    climate = sum(_avoided_emission_range(residue, pathway).values()) / 2
    distance = data["distanceKm"] if requirements["needs_processor"] else 0
    safety = 0.1 if pathway["id"] == "fodder" and residue["safeFeed"] else 1 if pathway["id"] == "fodder" else 0
    return {
        "suitability": fit,
        "value": math.log1p(value),
        "climate": climate / 1000,
        "effort": 1 - _bounded((pathway["capex_level"] + pathway["labour_level"]) / 10, 0, 1),
        "time": 1 - _bounded(pathway["time_to_product_days"] / 60, 0, 1),
        "logistics": 1 - _bounded(distance / MAX_PROCESSOR_DISTANCE_KM, 0, 1),
        "safety": 1 - safety,
    }


def _topsis(candidates: list[dict[str, Any]], preset: str) -> dict[str, dict[str, Any]]:
    weights = PRESETS[preset]
    criteria = list(weights)
    magnitudes = {
        key: math.sqrt(sum(candidate["values"][key] ** 2 for candidate in candidates))
        for key in criteria
    }
    normalized = [
        {key: (candidate["values"][key] / magnitudes[key] * weights[key] if magnitudes[key] else 0) for key in criteria}
        for candidate in candidates
    ]
    best = {key: max(row[key] for row in normalized) for key in criteria}
    worst = {key: min(row[key] for row in normalized) for key in criteria}
    output = {}
    for candidate, row in zip(candidates, normalized):
        positive = math.sqrt(sum((row[key] - best[key]) ** 2 for key in criteria))
        negative = math.sqrt(sum((row[key] - worst[key]) ** 2 for key in criteria))
        score = 1 if positive + negative == 0 else negative / (positive + negative)
        total = sum(row.values()) or 1
        contributions = {key: round(row[key] / total * 100) for key in criteria}
        output[candidate["pathway"]["id"]] = {"score": score, "contributions": contributions}
    return output


def recommend(data: dict[str, Any]) -> dict[str, Any]:
    residue = next((item for item in RESIDUES if item["id"] == data["residueId"]), None)
    if residue is None:
        return {"residue": None, "profile": None, "ranked": [], "filtered": [], "message": "No matching residue profile. Choose a known residue or ask a local agriculture expert."}
    moisture = _bounded(data["moisturePct"], 0, 100)
    quantity_tonnes = _bounded(data["quantityKg"], 0, 9_007_199_254_740_991) / 1000
    profile = {
        "moistureClass": "dry" if moisture < 20 else "semi-dry" if moisture < 45 else "wet",
        "cnClass": "low" if residue["cn_ratio"] < 20 else "balanced" if residue["cn_ratio"] <= 40 else "high",
        "ligninClass": residue["lignin_class"],
        "calorificBand": f"{residue['calorific_mj_kg_range'][0]}-{residue['calorific_mj_kg_range'][1]} MJ/kg",
        "bulkDensityBand": "low" if residue["bulk_density_kg_m3"] < 80 else "medium" if residue["bulk_density_kg_m3"] < 140 else "high",
        "silicaFlag": residue["silica_flag"],
        "quantityTonnes": quantity_tonnes,
        "confidence": {"knowledgeBase": residue["confidence"], "userInput": 0.9, "photoHint": 0.2 if data.get("photoHint") else 0},
    }
    filtered = []
    candidates = []
    for pathway in PATHWAYS:
        reason = _filter_reason(pathway, residue, data)
        if reason:
            filtered.append({"pathwayId": pathway["id"], "reason": reason})
        else:
            candidates.append({"pathway": pathway, "values": _candidate_values(pathway, residue, data)})
    if not candidates:
        return {"residue": residue, "profile": profile, "ranked": [], "filtered": filtered,
                "message": "No safe or practical option matched these conditions. Please consult a local agriculture extension officer."}
    preset = data.get("preset", "income")
    scores = _topsis(candidates, preset)
    ranked = []
    for candidate in candidates:
        pathway = candidate["pathway"]
        values = candidate["values"]
        result = scores[pathway["id"]]
        avoided_range = _avoided_emission_range(residue, pathway)
        contributions = result["contributions"]
        top_criteria = sorted(contributions, key=lambda key: (-contributions[key], key))[:2]
        warnings = list(pathway["warnings"])
        if residue["silica_flag"] and pathway["id"] == "fodder":
            warnings.append("Silica can limit feed use; seek local advice.")
        ranked.append({
            "pathwayId": pathway["id"], "score": round(result["score"], 4),
            "suitabilityPct": round(values["suitability"] * 100),
            "circularityScore": round(_bounded(35 + result["score"] * 50 + round(min(100, values["climate"] * 100)) * 0.15, 0, 100)),
            "contributions": contributions,
            "estimatedValueInr": {"min": max(0, round(quantity_tonnes * pathway["value_inr_per_tonne"]["min"])),
                                  "max": max(0, round(quantity_tonnes * pathway["value_inr_per_tonne"]["max"]))},
            "co2eAvoidedT": {"min": max(0, round(quantity_tonnes * avoided_range["min"] / 1000, 2)),
                             "max": max(0, round(quantity_tonnes * avoided_range["max"] / 1000, 2))},
            "warnings": warnings, "nextSteps": pathway["next_steps"],
            "explanations": [f"Ranked for {preset} using TOPSIS across seven criteria.",
                             f"Strongest fit signals: {' and '.join(top_criteria)}."],
        })
    ranked.sort(key=lambda item: (-item["score"], item["pathwayId"]))
    return {"residue": residue, "profile": profile, "ranked": ranked, "filtered": filtered}


def calculate_impact(data: dict[str, Any]) -> dict[str, Any]:
    residue = next((item for item in RESIDUES if item["id"] == data["residueId"]), None)
    pathway = next((item for item in PATHWAYS if item["id"] == data["pathwayId"]), None)
    if residue is None or pathway is None:
        raise ValueError("Unknown residue or pathway.")
    quantity = _bounded(data["quantityTonnes"], 0, 9_007_199_254_740_991)
    factors = _avoided_emission_range(residue, pathway)
    return {
        "valueInr": {"min": max(0, round(quantity * pathway["value_inr_per_tonne"]["min"])),
                     "max": max(0, round(quantity * pathway["value_inr_per_tonne"]["max"]))},
        "co2eAvoidedT": {"min": max(0, round(quantity * factors["min"] / 1000, 2)),
                         "max": max(0, round(quantity * factors["max"] / 1000, 2))},
        "assumptions": {
            "burnFactorKgPerTonne": residue["burn_emission_factors"]["co2e_kg_per_tonne"],
            "pathwayFactorKgPerTonne": pathway["co2e_emission_factor_kg_per_tonne"],
            "source": "Indicative planning defaults; verify with local data.",
        },
    }