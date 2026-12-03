from app.domain.entities import MuseumSearchFilters
from app.domain.repositories import MuseumRepository


class MuseumUseCase:
    def __init__(self, repository: MuseumRepository) -> None:
        self.repository = repository

    def list_exhibitions(self, filters: MuseumSearchFilters, limit: int, offset: int) -> list[dict]:
        return list(
            self.repository.list_exhibitions(
                category_id=filters.category_id,
                query=filters.query,
                limit=limit,
                offset=offset,
            )
        )

    def list_innovations(self, filters: MuseumSearchFilters, limit: int, offset: int) -> list[dict]:
        return list(
            self.repository.list_innovations(
                category_id=filters.category_id,
                timeline_year=filters.timeline_year,
                query=filters.query,
                limit=limit,
                offset=offset,
            )
        )

    def list_timeline(self) -> list[dict]:
        return list(self.repository.list_timeline())
