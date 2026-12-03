from fastapi import APIRouter, Depends

from app.domain.entities import ProductRecommendationInput
from app.presentation.dependencies import sport_use_case
from app.presentation.schemas import ProductRecommendationRequest, ProductRecommendationResponse, ProductResponse
from app.application.use_cases.sport_advisor import SportAdvisorUseCase

router = APIRouter()


@router.get("/products", response_model=list[ProductResponse])
def list_products(product_type: str | None = None, uc: SportAdvisorUseCase = Depends(sport_use_case)) -> list[dict]:
    return uc.list_products(product_type=product_type)


@router.post("/recommend", response_model=ProductRecommendationResponse)
def recommend(payload: ProductRecommendationRequest, uc: SportAdvisorUseCase = Depends(sport_use_case)) -> dict:
    return uc.recommend(
        ProductRecommendationInput(
            product_type=payload.product_type,
            usage=payload.usage,
            skill_level=payload.skill_level,
            size=payload.size,
        )
    )
