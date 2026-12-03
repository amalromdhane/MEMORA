from fastapi import APIRouter, Depends, Query, status

from app.presentation.dependencies import game_use_case
from app.presentation.schemas import ScoreResponse, SubmitScoreRequest
from app.application.use_cases.game import GameUseCase

router = APIRouter()


@router.post("/scores", response_model=ScoreResponse, status_code=status.HTTP_201_CREATED)
def submit_score(payload: SubmitScoreRequest, uc: GameUseCase = Depends(game_use_case)) -> dict:
    return uc.submit_score(player_name=payload.player_name, points=payload.points)


@router.get("/leaderboard", response_model=list[dict])
def leaderboard(limit: int = Query(default=20, ge=1, le=100), uc: GameUseCase = Depends(game_use_case)) -> list[dict]:
    return uc.leaderboard(limit=limit)
