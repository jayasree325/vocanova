from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, UserVocabulary, AIChatMessage
from app.schemas.schemas import CoachChatRequest, CoachChatResponse
from app.ai.gemini_client import GeminiAIClient
import datetime

router = APIRouter(prefix="/ai", tags=["AI Vocabulary Coach"])

@router.post("/coach", response_model=CoachChatResponse)
async def chat_with_vocabulary_coach(
    payload: CoachChatRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Fetch learner context
    stmt = (
        select(UserVocabulary)
        .where(UserVocabulary.user_id == current_user.id)
        .options(selectinload(UserVocabulary.vocabulary))
    )
    res = await db.execute(stmt)
    user_vocabs = res.scalars().all()

    at_risk = [uv.vocabulary.word for uv in user_vocabs if (uv.forgetting_risk >= 0.65 or uv.status == "difficult") and uv.vocabulary]
    mastered = sum(1 for uv in user_vocabs if uv.status == "mastered")
    due_today = sum(1 for uv in user_vocabs if (uv.next_review_at and uv.next_review_at <= datetime.datetime.utcnow()) or uv.forgetting_risk >= 0.65)

    # Record user message
    u_msg = AIChatMessage(
        user_id=current_user.id,
        sender="user",
        message=payload.message,
        created_at=datetime.datetime.utcnow()
    )
    db.add(u_msg)

    # Call AI Coach
    coach_data = await GeminiAIClient.chat_with_coach(
        user_message=payload.message,
        user_name=current_user.name,
        user_level=current_user.vocabulary_level,
        interests=current_user.interests or ["Technology", "Cricket"],
        at_risk_words=at_risk,
        mastered_count=mastered,
        due_count=max(due_today, 3)
    )

    # Record coach message
    c_msg = AIChatMessage(
        user_id=current_user.id,
        sender="coach",
        message=coach_data["reply"],
        created_at=datetime.datetime.utcnow()
    )
    db.add(c_msg)
    await db.commit()

    return CoachChatResponse(
        reply=coach_data["reply"],
        suggested_actions=coach_data["suggested_actions"],
        suggested_words_to_review=coach_data.get("suggested_words_to_review")
    )
