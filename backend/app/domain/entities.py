from dataclasses import dataclass
from datetime import datetime


@dataclass(slots=True)
class MuseumSearchFilters:
    category_id: int | None = None
    timeline_year: int | None = None
    query: str | None = None


@dataclass(slots=True)
class DetectiveVerdict:
    score: int
    verdict: str
    explanation: str
    limitations: str


@dataclass(slots=True)
class ProductRecommendationInput:
    product_type: str
    usage: str
    skill_level: str
    size: str


@dataclass(slots=True)
class PassportProgress:
    visitor_alias: str
    points: int
    completed_activities: int
    achievements: list[str]
    commitments: list[str]
    updated_at: datetime
