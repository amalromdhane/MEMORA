from fastapi import APIRouter, Depends, status

from app.presentation.dependencies import passport_use_case
from app.presentation.schemas import (
    CommitmentRequest,
    CommitmentResponse,
    CompleteActivityRequest,
    PassportProgressResponse,
    VisitorCreateRequest,
    VisitorResponse,
)
from app.application.use_cases.passport import PassportUseCase

router = APIRouter()


@router.post("/visitors", response_model=VisitorResponse, status_code=status.HTTP_201_CREATED)
def create_visitor(payload: VisitorCreateRequest, uc: PassportUseCase = Depends(passport_use_case)) -> dict:
    return uc.create_or_get_visitor(alias=payload.alias)


@router.post("/visitors/{visitor_id}/activities", status_code=status.HTTP_204_NO_CONTENT)
def complete_activity(visitor_id: int, payload: CompleteActivityRequest, uc: PassportUseCase = Depends(passport_use_case)) -> None:
    uc.complete_activity(visitor_id=visitor_id, activity_id=payload.activity_id)


@router.post("/visitors/{visitor_id}/commitments", response_model=CommitmentResponse, status_code=status.HTTP_201_CREATED)
def add_commitment(visitor_id: int, payload: CommitmentRequest, uc: PassportUseCase = Depends(passport_use_case)) -> dict:
    return uc.add_commitment(visitor_id=visitor_id, text=payload.text)


@router.get("/visitors/{visitor_id}/progress", response_model=PassportProgressResponse)
def progress(visitor_id: int, uc: PassportUseCase = Depends(passport_use_case)) -> dict:
    return uc.progress(visitor_id=visitor_id)
