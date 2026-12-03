from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class RecommendationRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    residue_id: str = Field(alias="residueId")
    location: str | None = None
    quantity_kg: float = Field(alias="quantityKg", ge=0)
    moisture_pct: float = Field(alias="moisturePct", ge=0, le=100)
    distance_km: float = Field(alias="distanceKm", ge=0)
    processors_available: bool | None = Field(default=None, alias="processorsAvailable")
    days_to_next_sowing: int | None = Field(default=None, ge=0, alias="daysToNextSowing")
    preset: Literal["income", "effort", "climate"] = "income"
    photo_hint: str | None = Field(default=None, alias="photoHint")


class ClassifyRequest(BaseModel):
    residue_id: str | None = Field(default=None, alias="residueId")
    description: str = ""
    metadata: dict[str, str | float | bool] = Field(default_factory=dict)


class ImpactRequest(BaseModel):
    residue_id: str = Field(alias="residueId")
    pathway_id: str = Field(alias="pathwayId")
    quantity_tonnes: float = Field(alias="quantityTonnes", ge=0)
