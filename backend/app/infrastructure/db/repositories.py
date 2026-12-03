from collections.abc import Sequence

from sqlalchemy import Select, desc, func, or_, select
from sqlalchemy.orm import Session

from app.domain.errors import NotFoundError
from app.domain.repositories import (
    DetectiveRepository,
    GameRepository,
    ImpactRepository,
    MuseumRepository,
    PassportRepository,
    ProductRepository,
)
from app.infrastructure.db.models import (
    AchievementModel,
    CategoryModel,
    CommitmentModel,
    DetectiveAnswerModel,
    DetectiveQuestionModel,
    DetectiveSessionModel,
    ExhibitionModel,
    GameScoreModel,
    InnovationModel,
    PassportActivityModel,
    ProductModel,
    TimelineEventModel,
    VisitorActivityModel,
    VisitorModel,
)


def _serialize_exhibition(item: ExhibitionModel) -> dict:
    return {
        "id": item.id,
        "title": item.title,
        "description": item.description,
        "category": item.category.name if item.category else None,
    }


def _serialize_innovation(item: InnovationModel) -> dict:
    return {
        "id": item.id,
        "title": item.title,
        "summary": item.summary,
        "category": item.category.name if item.category else None,
        "timeline_year": item.timeline_year,
    }


class SqlAlchemyMuseumRepository(MuseumRepository, ImpactRepository):
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_exhibitions(self, *, category_id: int | None, query: str | None, limit: int, offset: int) -> Sequence[dict]:
        statement: Select[tuple[ExhibitionModel]] = select(ExhibitionModel).join(CategoryModel)
        if category_id:
            statement = statement.where(ExhibitionModel.category_id == category_id)
        if query:
            pattern = f"%{query}%"
            statement = statement.where(or_(ExhibitionModel.title.ilike(pattern), ExhibitionModel.description.ilike(pattern)))
        rows = self.db.scalars(statement.limit(limit).offset(offset)).all()
        return [_serialize_exhibition(item) for item in rows]

    def list_innovations(self, *, category_id: int | None, timeline_year: int | None, query: str | None, limit: int, offset: int) -> Sequence[dict]:
        statement: Select[tuple[InnovationModel]] = select(InnovationModel).join(CategoryModel)
        if category_id:
            statement = statement.where(InnovationModel.category_id == category_id)
        if timeline_year:
            statement = statement.where(InnovationModel.timeline_year == timeline_year)
        if query:
            pattern = f"%{query}%"
            statement = statement.where(or_(InnovationModel.title.ilike(pattern), InnovationModel.summary.ilike(pattern)))
        rows = self.db.scalars(statement.limit(limit).offset(offset)).all()
        return [_serialize_innovation(item) for item in rows]

    def list_timeline(self) -> Sequence[dict]:
        rows = self.db.scalars(select(TimelineEventModel).order_by(TimelineEventModel.year.asc())).all()
        return [{"id": item.id, "year": item.year, "title": item.title, "description": item.description} for item in rows]

    def knowledge_fragments(self, question: str) -> Sequence[dict]:
        pattern = f"%{question}%"
        innovations = self.db.scalars(
            select(InnovationModel).where(or_(InnovationModel.title.ilike(pattern), InnovationModel.summary.ilike(pattern))).limit(3)
        ).all()
        exhibitions = self.db.scalars(
            select(ExhibitionModel).where(or_(ExhibitionModel.title.ilike(pattern), ExhibitionModel.description.ilike(pattern))).limit(3)
        ).all()
        fragments = [{"source": f"Innovation:{item.id}", "text": item.summary} for item in innovations]
        fragments.extend([{"source": f"Exhibition:{item.id}", "text": item.description} for item in exhibitions])
        return fragments


class SqlAlchemyDetectiveRepository(DetectiveRepository):
    def __init__(self, db: Session) -> None:
        self.db = db

    def start_session(self) -> dict:
        session = DetectiveSessionModel()
        self.db.add(session)
        self.db.commit()
        self.db.refresh(session)
        return {"id": session.id, "created_at": session.created_at}

    def submit_answer(self, session_id: int, question_id: int, answer: str) -> None:
        session = self.db.get(DetectiveSessionModel, session_id)
        question = self.db.get(DetectiveQuestionModel, question_id)
        if not session or not question:
            raise NotFoundError("Session or question not found")
        self.db.add(DetectiveAnswerModel(session_id=session_id, question_id=question_id, answer=answer))
        self.db.commit()

    def session_answers(self, session_id: int) -> Sequence[dict]:
        rows = self.db.scalars(select(DetectiveAnswerModel).where(DetectiveAnswerModel.session_id == session_id)).all()
        return [{"question_id": row.question_id, "answer": row.answer} for row in rows]

    def list_questions(self) -> Sequence[dict]:
        rows = self.db.scalars(select(DetectiveQuestionModel)).all()
        return [{"id": row.id, "text": row.text} for row in rows]


class SqlAlchemyGameRepository(GameRepository):
    def __init__(self, db: Session) -> None:
        self.db = db

    def submit_score(self, player_name: str, points: int) -> dict:
        score = GameScoreModel(player_name=player_name, points=points)
        self.db.add(score)
        self.db.commit()
        self.db.refresh(score)
        return {"id": score.id, "player_name": score.player_name, "points": score.points, "created_at": score.created_at}

    def leaderboard(self, limit: int = 20) -> Sequence[dict]:
        rows = self.db.scalars(select(GameScoreModel).order_by(desc(GameScoreModel.points)).limit(limit)).all()
        return [{"player_name": row.player_name, "points": row.points, "created_at": row.created_at} for row in rows]


class SqlAlchemyProductRepository(ProductRepository):
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_products(self, *, product_type: str | None = None) -> Sequence[dict]:
        statement = select(ProductModel)
        if product_type:
            statement = statement.where(ProductModel.product_type == product_type)
        rows = self.db.scalars(statement).all()
        return [
            {
                "id": row.id,
                "name": row.name,
                "product_type": row.product_type,
                "usage": row.usage,
                "skill_level": row.skill_level,
                "size_info": row.size_info,
                "maintenance": row.maintenance,
                "repairability": row.repairability,
                "second_life_advice": row.second_life_advice,
            }
            for row in rows
        ]


class SqlAlchemyPassportRepository(PassportRepository):
    def __init__(self, db: Session) -> None:
        self.db = db

    def create_or_get_visitor(self, alias: str) -> dict:
        visitor = self.db.scalar(select(VisitorModel).where(VisitorModel.alias == alias))
        if visitor:
            return {"id": visitor.id, "alias": visitor.alias, "points": visitor.points}
        visitor = VisitorModel(alias=alias, points=0)
        self.db.add(visitor)
        self.db.commit()
        self.db.refresh(visitor)
        return {"id": visitor.id, "alias": visitor.alias, "points": visitor.points}

    def complete_activity(self, visitor_id: int, activity_id: int) -> None:
        visitor = self.db.get(VisitorModel, visitor_id)
        activity = self.db.get(PassportActivityModel, activity_id)
        if not visitor or not activity:
            raise NotFoundError("Visitor or activity not found")
        exists = self.db.scalar(
            select(VisitorActivityModel).where(
                VisitorActivityModel.visitor_id == visitor_id,
                VisitorActivityModel.activity_id == activity_id,
            )
        )
        if exists:
            return
        self.db.add(VisitorActivityModel(visitor_id=visitor_id, activity_id=activity_id))
        visitor.points += activity.points
        self.db.commit()

    def add_commitment(self, visitor_id: int, text: str) -> dict:
        visitor = self.db.get(VisitorModel, visitor_id)
        if not visitor:
            raise NotFoundError("Visitor not found")
        commitment = CommitmentModel(visitor_id=visitor_id, text=text)
        self.db.add(commitment)
        self.db.commit()
        self.db.refresh(commitment)
        return {"id": commitment.id, "text": commitment.text, "created_at": commitment.created_at}

    def progress(self, visitor_id: int) -> dict:
        visitor = self.db.get(VisitorModel, visitor_id)
        if not visitor:
            raise NotFoundError("Visitor not found")
        completed_activities = self.db.scalar(
            select(func.count(VisitorActivityModel.id)).where(VisitorActivityModel.visitor_id == visitor_id)
        )
        commitments = self.db.scalars(select(CommitmentModel).where(CommitmentModel.visitor_id == visitor_id)).all()
        achievements = self.db.scalars(select(AchievementModel).where(AchievementModel.points_threshold <= visitor.points)).all()
        return {
            "visitor_alias": visitor.alias,
            "points": visitor.points,
            "completed_activities": int(completed_activities or 0),
            "achievements": [item.name for item in achievements],
            "commitments": [item.text for item in commitments],
            "updated_at": visitor.created_at,
        }
