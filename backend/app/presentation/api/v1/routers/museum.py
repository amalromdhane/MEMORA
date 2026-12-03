from fastapi import APIRouter, Depends, Query

from app.domain.entities import MuseumSearchFilters
from app.presentation.dependencies import museum_use_case
from app.presentation.schemas import ExhibitionResponse, InnovationResponse, TimelineResponse
from app.application.use_cases.museum import MuseumUseCase

router = APIRouter()


@router.get("/exhibitions", response_model=list[ExhibitionResponse])
def list_exhibitions(
    category_id: int | None = None,
    query: str | None = None,
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    uc: MuseumUseCase = Depends(museum_use_case),
) -> list[dict]:
    return uc.list_exhibitions(MuseumSearchFilters(category_id=category_id, query=query), limit=limit, offset=offset)


@router.get("/innovations", response_model=list[InnovationResponse])
def list_innovations(
    category_id: int | None = None,
    timeline_year: int | None = None,
    query: str | None = None,
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    uc: MuseumUseCase = Depends(museum_use_case),
) -> list[dict]:
    return uc.list_innovations(
        MuseumSearchFilters(category_id=category_id, timeline_year=timeline_year, query=query),
        limit=limit,
        offset=offset,
    )


@router.get("/timeline", response_model=list[TimelineResponse])
def list_timeline(uc: MuseumUseCase = Depends(museum_use_case)) -> list[dict]:
    return uc.list_timeline()
