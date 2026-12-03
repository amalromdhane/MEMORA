import os
import sys
from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

os.environ["DATABASE_URL"] = "sqlite+pysqlite:///:memory:"
sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.infrastructure.db.base import Base
from app.infrastructure.db.models import CategoryModel, ExhibitionModel, InnovationModel, TimelineEventModel
from app.infrastructure.db.session import get_db
from app.main import app

engine = create_engine(
    "sqlite+pysqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, class_=Session)


def override_get_db() -> Generator[Session, None, None]:
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="session", autouse=True)
def init_db() -> None:
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    category = CategoryModel(name="Climate")
    db.add(category)
    db.flush()
    db.add(
        ExhibitionModel(
            title="Test Exhibition",
            description="Test Description",
            category_id=category.id,
        )
    )
    db.add(
        InnovationModel(
            title="Test Innovation",
            summary="Sustainable textile loop",
            category_id=category.id,
            timeline_year=2030,
        )
    )
    db.add(TimelineEventModel(year=2030, title="Event", description="Event desc"))
    db.commit()
    db.close()


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
