import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base, AsyncSessionLocal
from app.services.seed_data import seed_initial_data

from app.api.auth import router as auth_router
from app.api.dashboard import router as dashboard_router
from app.api.vocabulary import router as vocabulary_router
from app.api.review import router as review_router
from app.api.mnemonic import router as mnemonic_router
from app.api.memory_dna import router as memory_dna_router
from app.api.forgetting_radar import router as forgetting_radar_router
from app.api.memory_rescue import router as memory_rescue_router
from app.api.context_switch import router as context_switch_router
from app.api.memory_story import router as memory_story_router
from app.api.coach import router as coach_router
from app.api.analytics import router as analytics_router
from app.api.achievements import router as achievements_router
from app.api.recommendations import router as recommendations_router
from app.api.daily_recap import router as daily_recap_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("recall_ai")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing database tables and seed dataset...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        await seed_initial_data(session)
    logger.info("Recall AI / LexiMind AI backend ready!")
    yield
    logger.info("Shutting down Recall AI backend...")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Recall AI (LexiMind AI) - Intelligent Vocabulary Coach with Spaced Repetition, Memory DNA, and Generative Mnemonics.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers
api_routers = [
    auth_router,
    dashboard_router,
    vocabulary_router,
    review_router,
    mnemonic_router,
    memory_dna_router,
    forgetting_radar_router,
    memory_rescue_router,
    context_switch_router,
    memory_story_router,
    coach_router,
    analytics_router,
    achievements_router,
    recommendations_router,
    daily_recap_router
]

for r in api_routers:
    app.include_router(r, prefix=settings.API_V1_STR)
    app.include_router(r, prefix="/api")  # Support both /api/v1 and /api for convenience

@app.get("/")
async def root():
    return {
        "app": "Recall AI (LexiMind AI)",
        "tagline": "Don't Just Learn Words. Make Them Stick.",
        "status": "online",
        "docs": "/docs"
    }

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "recall-ai-backend"}
