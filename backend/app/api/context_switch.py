from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, Vocabulary
from app.schemas.schemas import ContextSwitchRequest, ContextSwitchResponse
from app.ai.gemini_client import GeminiAIClient

router = APIRouter(prefix="/context-switch", tags=["AI Context Switch"])

@router.post("", response_model=ContextSwitchResponse)
async def switch_word_context(
    payload: ContextSwitchRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Vocabulary).where(Vocabulary.id == payload.vocabulary_id)
    res = await db.execute(stmt)
    vocab = res.scalars().first()

    if not vocab:
        raise HTTPException(status_code=404, detail="Vocabulary word not found.")

    result = await GeminiAIClient.generate_context_switch(
        word=vocab.word,
        scenario=payload.scenario
    )
    result["vocabulary_id"] = vocab.id
    return ContextSwitchResponse(**result)
