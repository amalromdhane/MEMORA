from app.infrastructure.ai.providers import LocalFallbackProvider


def test_local_fallback_with_context() -> None:
    provider = LocalFallbackProvider()
    result = provider.answer(question="What is sustainable mobility?", context=[{"source": "Innovation:1", "text": "x"}])
    assert "sources" in result
    assert result["sources"] == ["Innovation:1"]
    assert result["uncertainty"]
