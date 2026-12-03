from app.domain.entities import DetectiveVerdict
from app.domain.errors import NotFoundError
from app.domain.repositories import DetectiveRepository


class DetectiveUseCase:
    def __init__(self, repository: DetectiveRepository) -> None:
        self.repository = repository

    def start_session(self) -> dict:
        session = self.repository.start_session()
        return {
            "session": session,
            "questions": list(self.repository.list_questions()),
            "warning": "This feature evaluates critical-thinking patterns only and cannot reliably detect AI authorship.",
        }

    def submit_answer(self, session_id: int, question_id: int, answer: str) -> None:
        self.repository.submit_answer(session_id=session_id, question_id=question_id, answer=answer)

    def finalize(self, session_id: int) -> dict:
        answers = list(self.repository.session_answers(session_id=session_id))
        if not answers:
            raise NotFoundError("Session has no answers")
        score = sum(1 for answer in answers if answer["answer"].lower() in {"yes", "always", "verify"} or "source" in answer["answer"].lower())
        verdict = DetectiveVerdict(
            score=score,
            verdict="verification-oriented" if score >= 4 else "needs stronger verification habits",
            explanation="The result is based on declared verification and source-checking practices during the session.",
            limitations="This does not identify whether a text was produced by a human or AI; it only highlights critical-thinking signals.",
        )
        return verdict.__dict__
