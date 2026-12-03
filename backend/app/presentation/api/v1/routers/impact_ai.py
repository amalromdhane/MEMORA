from fastapi import APIRouter, Depends

from app.presentation.dependencies import impact_use_case
from app.presentation.schemas import AskImpactRequest, AskImpactResponse
from app.application.use_cases.impact_ai import ImpactAIUseCase

router = APIRouter()


@router.post("/ask", response_model=AskImpactResponse)
def ask_impact(payload: AskImpactRequest, uc: ImpactAIUseCase = Depends(impact_use_case)) -> dict:
    return uc.ask(payload.question)
