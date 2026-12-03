from collections.abc import Sequence

from app.domain.repositories import AICopilotProvider


class LocalFallbackProvider(AICopilotProvider):
    def answer(self, *, question: str, context: Sequence[dict]) -> dict:
        sources = [item["source"] for item in context]
        if not context:
            return {
                "answer": "I cannot find direct evidence in the local knowledge base yet. Please enrich museum content and retry.",
                "sources": [],
                "uncertainty": "Low confidence due to missing local sources.",
                "recommendations": [
                    "Add verified exhibition and innovation records.",
                    "Include citations to improve future responses.",
                ],
            }
        return {
            "answer": f"Based on local museum knowledge, '{question}' relates to documented sustainability and innovation themes.",
            "sources": sources,
            "uncertainty": "Medium confidence. Answer is generated from local snippets and may be incomplete.",
            "recommendations": [
                "Cross-check sources before making public claims.",
                "Provide the historical context to avoid over-generalization.",
            ],
        }


class ExternalLLMProvider(AICopilotProvider):
    def __init__(self, api_key: str) -> None:
        self.api_key = api_key

    def answer(self, *, question: str, context: Sequence[dict]) -> dict:
        return {
            "answer": "External LLM integration placeholder. Wire your preferred provider client here.",
            "sources": [item["source"] for item in context],
            "uncertainty": "Unknown until external model response and evaluation are implemented.",
            "recommendations": ["Validate generated outputs against trusted sources."],
        }


def build_ai_provider(provider_name: str, api_key: str | None) -> AICopilotProvider:
    if provider_name == "external" and api_key:
        return ExternalLLMProvider(api_key=api_key)
    return LocalFallbackProvider()
