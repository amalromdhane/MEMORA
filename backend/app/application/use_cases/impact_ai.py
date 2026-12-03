from app.domain.repositories import AICopilotProvider, ImpactRepository


class ImpactAIUseCase:
    def __init__(self, repository: ImpactRepository, provider: AICopilotProvider) -> None:
        self.repository = repository
        self.provider = provider

    def ask(self, question: str) -> dict:
        context = self.repository.knowledge_fragments(question=question)
        return self.provider.answer(question=question, context=context)
