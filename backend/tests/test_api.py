from fastapi.testclient import TestClient


def test_healthz(client: TestClient) -> None:
    body = client.get("/healthz").json()
    assert body["status"] == "ok"
    assert body["demo_db_ready"] is True


def test_demo_schema(client: TestClient) -> None:
    body = client.get("/connections/demo/schema").json()
    names = {t["name"] for t in body["tables"]}
    assert names == {"customers", "products", "orders", "order_items"}


def test_unknown_connection(client: TestClient) -> None:
    assert client.get("/connections/nope/schema").status_code == 404


def test_ask_reports_unbuilt_stage(client: TestClient) -> None:
    # Until the validator exists, the pipeline stops there and says so.
    # Change this test once validate() and run_select() are built.
    body = client.post(
        "/ask", json={"connection_id": "demo", "question": "How many customers do we have?"}
    ).json()
    assert body["status"] == "failed"
    assert body["trace"][-1]["status"] == "not_built"


def test_ask_refuses_unknown_question_with_fake_llm(client: TestClient) -> None:
    body = client.post(
        "/ask", json={"connection_id": "demo", "question": "What is the meaning of life?"}
    ).json()
    assert body["status"] == "refused"
