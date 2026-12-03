from datetime import datetime

from pydantic import BaseModel, Field


class PaginationQuery(BaseModel):
    limit: int = Field(default=20, ge=1, le=100)
    offset: int = Field(default=0, ge=0)


class ExhibitionResponse(BaseModel):
    id: int
    title: str
    description: str
    category: str | None = None


class InnovationResponse(BaseModel):
    id: int
    title: str
    summary: str
    category: str | None = None
    timeline_year: int


class TimelineResponse(BaseModel):
    id: int
    year: int
    title: str
    description: str


class AskImpactRequest(BaseModel):
    question: str = Field(min_length=5, max_length=500)


class AskImpactResponse(BaseModel):
    answer: str
    sources: list[str]
    uncertainty: str
    recommendations: list[str]


class StartSessionResponse(BaseModel):
    session: dict
    questions: list[dict]
    warning: str


class SubmitDetectiveAnswerRequest(BaseModel):
    question_id: int
    answer: str = Field(min_length=1, max_length=600)


class DetectiveResultResponse(BaseModel):
    score: int
    verdict: str
    explanation: str
    limitations: str


class SubmitScoreRequest(BaseModel):
    player_name: str = Field(min_length=2, max_length=120)
    points: int = Field(ge=0, le=100000)


class ScoreResponse(BaseModel):
    id: int
    player_name: str
    points: int
    created_at: datetime


class ProductResponse(BaseModel):
    id: int
    name: str
    product_type: str
    usage: str
    skill_level: str
    size_info: str
    maintenance: str
    repairability: str
    second_life_advice: str


class ProductRecommendationRequest(BaseModel):
    product_type: str
    usage: str
    skill_level: str
    size: str


class ProductRecommendationResponse(BaseModel):
    recommendation: str
    usage: str | None = None
    skill_level: str | None = None
    maintenance: str | None = None
    repairability: str | None = None
    second_life: str | None = None
    product: ProductResponse | None = None


class VisitorCreateRequest(BaseModel):
    alias: str = Field(min_length=2, max_length=80)


class VisitorResponse(BaseModel):
    id: int
    alias: str
    points: int


class CompleteActivityRequest(BaseModel):
    activity_id: int


class CommitmentRequest(BaseModel):
    text: str = Field(min_length=5, max_length=600)


class CommitmentResponse(BaseModel):
    id: int
    text: str
    created_at: datetime


class PassportProgressResponse(BaseModel):
    visitor_alias: str
    points: int
    completed_activities: int
    achievements: list[str]
    commitments: list[str]
    updated_at: datetime
