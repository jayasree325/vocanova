from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, Vocabulary
from app.schemas.schemas import MemoryStoryRequest, MemoryStoryResponse
from app.ai.gemini_client import GeminiAIClient

router = APIRouter(prefix="/memory-story", tags=["AI Memory Story"])

@router.post("", response_model=MemoryStoryResponse)
async def generate_memory_story(
    payload: MemoryStoryRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not payload.vocabulary_ids:
        raise HTTPException(status_code=400, detail="Please provide at least 1 vocabulary ID.")

    stmt = select(Vocabulary).where(Vocabulary.id.in_(payload.vocabulary_ids))
    res = await db.execute(stmt)
    vocabs = res.scalars().all()

    if not vocabs:
        raise HTTPException(status_code=404, detail="Selected vocabulary words not found.")

    words = [v.word for v in vocabs]

    story_data = await GeminiAIClient.generate_memory_story(
        words=words,
        theme=payload.theme or "Sci-Fi & Adventure",
        modifier=payload.modifier or "default"
    )

    return MemoryStoryResponse(**story_data)
