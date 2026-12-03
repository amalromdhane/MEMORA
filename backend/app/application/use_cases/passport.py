from app.domain.repositories import PassportRepository


class PassportUseCase:
    def __init__(self, repository: PassportRepository) -> None:
        self.repository = repository

    def create_or_get_visitor(self, alias: str) -> dict:
        return self.repository.create_or_get_visitor(alias=alias)

    def complete_activity(self, visitor_id: int, activity_id: int) -> None:
        self.repository.complete_activity(visitor_id=visitor_id, activity_id=activity_id)

    def add_commitment(self, visitor_id: int, text: str) -> dict:
        return self.repository.add_commitment(visitor_id=visitor_id, text=text)

    def progress(self, visitor_id: int) -> dict:
        return self.repository.progress(visitor_id=visitor_id)
