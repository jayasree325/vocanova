import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from typing import List
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, UserVocabulary
from app.schemas.schemas import ForgettingRadarResponse, ForgettingRadarWord
from app.services.spaced_repetition import SpacedRepetitionEngine

router = APIRouter(prefix="/forgetting-radar", tags=["Signature Feature: Forgetting Radar"])

@router.get("", response_model=ForgettingRadarResponse)
async def get_forgetting_radar(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(UserVocabulary)
        .where(UserVocabulary.user_id == current_user.id)
        .options(selectinload(UserVocabulary.vocabulary))
    )
    res = await db.execute(stmt)
    user_vocabs = res.scalars().all()

    critical_words: List[ForgettingRadarWord] = []
    high_risk_words: List[ForgettingRadarWord] = []
    medium_risk_words: List[ForgettingRadarWord] = []
    low_risk_words: List[ForgettingRadarWord] = []

    now = datetime.datetime.utcnow()
    total_risk_sum = 0.0

    for uv in user_vocabs:
        v = uv.vocabulary
        if not v:
            continue

        risk, level = SpacedRepetitionEngine.calculate_forgetting_risk(
            last_reviewed_at=uv.last_reviewed_at,
            interval_days=uv.interval_days,
            ease_factor=uv.ease_factor,
            failed_recalls=uv.failed_recalls
        )
        uv.forgetting_risk = risk
        total_risk_sum += risk

        days_elapsed = 1.0
        if uv.last_reviewed_at:
            days_elapsed = max(0.1, round((now - uv.last_reviewed_at).total_seconds() / 86400.0, 1))

        item = ForgettingRadarWord(
            vocabulary_id=v.id,
            word=v.word,
            part_of_speech=v.part_of_speech,
            simple_meaning=v.simple_meaning,
            forgetting_risk=risk,
            risk_level=level,
            days_since_last_review=days_elapsed,
            interval_days=uv.interval_days,
            ease_factor=uv.ease_factor,
            successful_recalls=uv.successful_recalls,
            failed_recalls=uv.failed_recalls,
            status=uv.status
        )

        if level == "CRITICAL":
            critical_words.append(item)
        elif level == "HIGH":
            high_risk_words.append(item)
        elif level == "MEDIUM":
            medium_risk_words.append(item)
        else:
            low_risk_words.append(item)

    await db.commit()

    total_count = max(1, len(user_vocabs))
    overall_retention = round((1.0 - (total_risk_sum / total_count)) * 100, 1)

    return ForgettingRadarResponse(
        critical_words=critical_words,
        high_risk_words=high_risk_words,
        medium_risk_words=medium_risk_words,
        low_risk_words=low_risk_words,
        overall_retention_score=overall_retention,
        predicted_forgetting_rate_7d=18.5
    )
