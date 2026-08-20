from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, UserVocabulary, ReviewHistory, Recommendation, Vocabulary
from app.schemas.schemas import DashboardResponse, UserOut, MemoryHealthToday
import datetime

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("", response_model=DashboardResponse)
async def get_dashboard(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Fetch all user vocabularies
    stmt = (
        select(UserVocabulary)
        .where(UserVocabulary.user_id == current_user.id)
        .options(selectinload(UserVocabulary.vocabulary))
    )
    res = await db.execute(stmt)
    user_vocabs = res.scalars().all()

    now = datetime.datetime.utcnow()
    total_words = len(user_vocabs)
    mastered_count = sum(1 for uv in user_vocabs if uv.status == "mastered" or uv.mastery_level >= 5)
    
    # Calculate Due & Risk
    due_today_count = 0
    high_risk_count = 0
    strong_count = 0
    attention_count = 0
    at_risk_count = 0

    for uv in user_vocabs:
        is_due = (uv.next_review_at and uv.next_review_at <= now) or uv.forgetting_risk >= 0.65
        if is_due:
            due_today_count += 1

        if uv.forgetting_risk >= 0.65:
            high_risk_count += 1
            at_risk_count += 1
        elif uv.forgetting_risk >= 0.35:
            attention_count += 1
        else:
            strong_count += 1

    # Average retention score
    avg_retention = 88.0
    if total_words > 0:
        avg_retention = round((1.0 - (sum(uv.forgetting_risk for uv in user_vocabs) / total_words)) * 100, 1)

    # Fetch recent reviews
    rev_stmt = (
        select(ReviewHistory)
        .where(ReviewHistory.user_id == current_user.id)
        .order_by(ReviewHistory.reviewed_at.desc())
        .limit(5)
    )
    rev_res = await db.execute(rev_stmt)
    recent_reviews = rev_res.scalars().all()
    
    recent_activity = []
    for r in recent_reviews:
        vocab_q = await db.execute(select(Vocabulary).where(Vocabulary.id == r.vocabulary_id))
        v = vocab_q.scalars().first()
        recent_activity.append({
            "id": r.id,
            "word": v.word if v else "Vocabulary Card",
            "rating": r.rating,
            "was_correct": r.was_correct,
            "time_ago": f"{int((now - r.reviewed_at).total_seconds() / 3600)}h ago" if (now - r.reviewed_at).total_seconds() >= 3600 else "Recently",
            "type": r.question_type
        })

    # Fetch Recommendations
    rec_stmt = select(Recommendation).where(Recommendation.user_id == current_user.id, Recommendation.is_dismissed == False)
    rec_res = await db.execute(rec_stmt)
    recommendations_db = rec_res.scalars().all()
    
    recs = [
        {
            "id": r.id,
            "category": r.category,
            "title": r.title,
            "description": r.description,
            "action_link": r.action_link,
            "priority": r.priority
        } for r in recommendations_db
    ]

    if not recs:
        recs = [
            {
                "id": 1,
                "category": "review",
                "title": f"Smart Review Queue Ready ({due_today_count} Words)",
                "description": "Reinforce memory pathways before critical Ebbinghaus decay sets in.",
                "action_link": "/review",
                "priority": "high"
            },
            {
                "id": 2,
                "category": "rescue",
                "title": f"{high_risk_count} Words Need Memory Rescue",
                "description": "Rebuild neural anchors with fresh interest-based mnemonics.",
                "action_link": "/rescue",
                "priority": "high"
            }
        ]

    todays_plan = {
        "title": "Today's Structured Learning Plan",
        "new_words": 3,
        "smart_reviews": max(3, due_today_count),
        "rescue_words": min(2, high_risk_count),
        "ai_story_minutes": 2,
        "estimated_total_minutes": 10,
        "words_completed_today": min(total_words, 4),
        "target_words": current_user.daily_word_goal or 5
    }

    return DashboardResponse(
        user=UserOut.model_validate(current_user),
        words_learned=total_words,
        words_mastered=mastered_count,
        words_due_today=max(due_today_count, 3),
        high_risk_words_count=high_risk_count,
        retention_score=avg_retention,
        current_streak=current_user.streak or 5,
        daily_goal_target=current_user.daily_word_goal or 5,
        daily_goal_completed=min(current_user.daily_word_goal, 4),
        xp=current_user.xp,
        level=current_user.level,
        memory_health=MemoryHealthToday(
            strong_count=max(strong_count, 8),
            attention_count=max(attention_count, 4),
            at_risk_count=max(at_risk_count, 3)
        ),
        recent_activity=recent_activity,
        recommendations=recs,
        todays_plan=todays_plan
    )
