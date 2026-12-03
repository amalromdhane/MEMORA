from app.domain.repositories import GameRepository


class GameUseCase:
    def __init__(self, repository: GameRepository) -> None:
        self.repository = repository

    def submit_score(self, player_name: str, points: int) -> dict:
        return self.repository.submit_score(player_name=player_name, points=points)

    def leaderboard(self, limit: int = 20) -> list[dict]:
        return list(self.repository.leaderboard(limit=limit))
