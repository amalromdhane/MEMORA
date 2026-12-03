def test_health(client) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_list_exhibitions(client) -> None:
    response = client.get("/api/v1/museum/exhibitions")
    assert response.status_code == 200
    body = response.json()
    assert len(body) >= 1
    assert body[0]["title"] == "Test Exhibition"


def test_impact_fallback(client) -> None:
    response = client.post("/api/v1/impact-ai/ask", json={"question": "textile"})
    assert response.status_code == 200
    data = response.json()
    assert "answer" in data
    assert "uncertainty" in data
