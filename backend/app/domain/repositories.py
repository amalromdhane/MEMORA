from abc import ABC, abstractmethod
from collections.abc import Sequence


class MuseumRepository(ABC):
    @abstractmethod
    def list_exhibitions(self, *, category_id: int | None, query: str | None, limit: int, offset: int) -> Sequence[dict]:
        raise NotImplementedError

    @abstractmethod
    def list_innovations(self, *, category_id: int | None, timeline_year: int | None, query: str | None, limit: int, offset: int) -> Sequence[dict]:
        raise NotImplementedError

    @abstractmethod
    def list_timeline(self) -> Sequence[dict]:
        raise NotImplementedError


class ImpactRepository(ABC):
    @abstractmethod
    def knowledge_fragments(self, question: str) -> Sequence[dict]:
        raise NotImplementedError


class AICopilotProvider(ABC):
    @abstractmethod
    def answer(self, *, question: str, context: Sequence[dict]) -> dict:
        raise NotImplementedError


class DetectiveRepository(ABC):
    @abstractmethod
    def start_session(self) -> dict:
        raise NotImplementedError

    @abstractmethod
    def submit_answer(self, session_id: int, question_id: int, answer: str) -> None:
        raise NotImplementedError

    @abstractmethod
    def session_answers(self, session_id: int) -> Sequence[dict]:
        raise NotImplementedError

    @abstractmethod
    def list_questions(self) -> Sequence[dict]:
        raise NotImplementedError


class GameRepository(ABC):
    @abstractmethod
    def submit_score(self, player_name: str, points: int) -> dict:
        raise NotImplementedError

    @abstractmethod
    def leaderboard(self, limit: int = 20) -> Sequence[dict]:
        raise NotImplementedError


class ProductRepository(ABC):
    @abstractmethod
    def list_products(self, *, product_type: str | None = None) -> Sequence[dict]:
        raise NotImplementedError


class PassportRepository(ABC):
    @abstractmethod
    def create_or_get_visitor(self, alias: str) -> dict:
        raise NotImplementedError

    @abstractmethod
    def complete_activity(self, visitor_id: int, activity_id: int) -> None:
        raise NotImplementedError

    @abstractmethod
    def add_commitment(self, visitor_id: int, text: str) -> dict:
        raise NotImplementedError

    @abstractmethod
    def progress(self, visitor_id: int) -> dict:
        raise NotImplementedError
