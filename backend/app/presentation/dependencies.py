from fastapi import Depends
from sqlalchemy.orm import Session

from app.core import get_settings
from app.infrastructure.ai.providers import build_ai_provider
from app.infrastructure.db.repositories import (
    SqlAlchemyDetectiveRepository,
    SqlAlchemyGameRepository,
    SqlAlchemyMuseumRepository,
    SqlAlchemyPassportRepository,
    SqlAlchemyProductRepository,
)
from app.infrastructure.db.session import get_db
from app.application.use_cases.detective import DetectiveUseCase
from app.application.use_cases.game import GameUseCase
from app.application.use_cases.impact_ai import ImpactAIUseCase
from app.application.use_cases.museum import MuseumUseCase
from app.application.use_cases.passport import PassportUseCase
from app.application.use_cases.sport_advisor import SportAdvisorUseCase


def museum_use_case(db: Session = Depends(get_db)) -> MuseumUseCase:
    return MuseumUseCase(repository=SqlAlchemyMuseumRepository(db=db))


def impact_use_case(db: Session = Depends(get_db)) -> ImpactAIUseCase:
    settings = get_settings()
    provider = build_ai_provider(settings.ai_provider, settings.external_llm_api_key)
    repository = SqlAlchemyMuseumRepository(db=db)
    return ImpactAIUseCase(repository=repository, provider=provider)


def detective_use_case(db: Session = Depends(get_db)) -> DetectiveUseCase:
    return DetectiveUseCase(repository=SqlAlchemyDetectiveRepository(db=db))


def game_use_case(db: Session = Depends(get_db)) -> GameUseCase:
    return GameUseCase(repository=SqlAlchemyGameRepository(db=db))


def sport_use_case(db: Session = Depends(get_db)) -> SportAdvisorUseCase:
    return SportAdvisorUseCase(repository=SqlAlchemyProductRepository(db=db))


def passport_use_case(db: Session = Depends(get_db)) -> PassportUseCase:
    return PassportUseCase(repository=SqlAlchemyPassportRepository(db=db))
