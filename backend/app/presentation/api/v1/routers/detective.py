from fastapi import APIRouter, Depends, status

from app.presentation.dependencies import detective_use_case
from app.presentation.schemas import DetectiveResultResponse, StartSessionResponse, SubmitDetectiveAnswerRequest
from app.application.use_cases.detective import DetectiveUseCase

router = APIRouter()


@router.post("/sessions", response_model=StartSessionResponse, status_code=status.HTTP_201_CREATED)
def start_session(uc: DetectiveUseCase = Depends(detective_use_case)) -> dict:
    return uc.start_session()


@router.post("/sessions/{session_id}/answers", status_code=status.HTTP_204_NO_CONTENT)
def submit_answer(session_id: int, payload: SubmitDetectiveAnswerRequest, uc: DetectiveUseCase = Depends(detective_use_case)) -> None:
    uc.submit_answer(session_id=session_id, question_id=payload.question_id, answer=payload.answer)


@router.post("/sessions/{session_id}/finalize", response_model=DetectiveResultResponse)
def finalize(session_id: int, uc: DetectiveUseCase = Depends(detective_use_case)) -> dict:
    return uc.finalize(session_id=session_id)
