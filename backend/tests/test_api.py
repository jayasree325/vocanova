import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.core.database import engine, Base, AsyncSessionLocal
from app.services.seed_data import seed_initial_data

@pytest_asyncio.fixture(scope="session", autouse=True)
async def init_test_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with AsyncSessionLocal() as session:
        await seed_initial_data(session)
    yield

@pytest.mark.asyncio
async def test_health_and_root():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        res = await ac.get("/health")
        assert res.status_code == 200
        assert res.json()["status"] == "healthy"

        root_res = await ac.get("/")
        assert root_res.status_code == 200
        assert "Recall AI" in root_res.json()["app"]

@pytest.mark.asyncio
async def test_demo_login_and_dashboard():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        login_res = await ac.post("/api/v1/auth/demo-login")
        assert login_res.status_code == 200
        data = login_res.json()
        token = data["access_token"]
        assert token is not None

        headers = {"Authorization": f"Bearer {token}"}
        dash_res = await ac.get("/api/v1/dashboard", headers=headers)
        assert dash_res.status_code == 200
        dash = dash_res.json()
        assert dash["words_learned"] >= 10
        assert dash["retention_score"] > 50

@pytest.mark.asyncio
async def test_spaced_repetition_and_radar():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        login_res = await ac.post("/api/v1/auth/demo-login")
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Test Forgetting Radar
        radar_res = await ac.get("/api/v1/forgetting-radar", headers=headers)
        assert radar_res.status_code == 200
        radar = radar_res.json()
        assert len(radar["critical_words"]) + len(radar["high_risk_words"]) > 0

        # Test Today's Review Queue
        rev_res = await ac.get("/api/v1/review/today", headers=headers)
        assert rev_res.status_code == 200
        queue = rev_res.json()["queue"]
        assert len(queue) > 0

        # Submit a review
        item = queue[0]
        sub_res = await ac.post("/api/v1/review/submit", json={
            "vocabulary_id": item["vocabulary_id"],
            "rating": "good",
            "was_correct": True
        }, headers=headers)
        assert sub_res.status_code == 200
        assert sub_res.json()["rating"] == "good"

@pytest.mark.asyncio
async def test_mnemonic_studio_and_dna():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        login_res = await ac.post("/api/v1/auth/demo-login")
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Test Memory DNA
        dna_res = await ac.get("/api/v1/memory-dna", headers=headers)
        assert dna_res.status_code == 200
        dna = dna_res.json()
        assert dna["primary_archetype"] is not None

        # Test Mnemonic Generation
        mn_res = await ac.post("/api/v1/mnemonic/generate", json={
            "vocabulary_id": 1,
            "mnemonic_type": "personal_interest",
            "style_modifier": "funnier"
        }, headers=headers)
        assert mn_res.status_code == 200
        mn = mn_res.json()
        assert len(mn["content"]) > 10

@pytest.mark.asyncio
async def test_context_switch_and_story():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        login_res = await ac.post("/api/v1/auth/demo-login")
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Context switch
        ctx_res = await ac.post("/api/v1/context-switch", json={
            "vocabulary_id": 1,
            "scenario": "Sports"
        }, headers=headers)
        assert ctx_res.status_code == 200
        assert "Sports" in ctx_res.json()["scenario"]

        # Memory story
        story_res = await ac.post("/api/v1/memory-story", json={
            "vocabulary_ids": [1, 2, 3],
            "theme": "Sci-Fi & Adventure"
        }, headers=headers)
        assert story_res.status_code == 200
        assert len(story_res.json()["story_text"]) > 20
