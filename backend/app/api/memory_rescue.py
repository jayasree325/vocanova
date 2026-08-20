import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, Vocabulary, UserVocabulary, LearningSession
from app.schemas.schemas import RescueStartResponse, MemoryRescueCompleteRequest
from app.ai.gemini_client import GeminiAIClient
from app.services.spaced_repetition import SpacedRepetitionEngine

router = APIRouter(prefix="/memory-rescue", tags=["Signature Feature: Memory Rescue"])

@router.get("/start/{vocabulary_id}", response_model=RescueStartResponse)
async def start_memory_rescue(
    vocabulary_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Vocabulary).where(Vocabulary.id == vocabulary_id)
    res = await db.execute(stmt)
    vocab = res.scalars().first()

    if not vocab:
        raise HTTPException(status_code=404, detail="Vocabulary word not found.")

    interests = current_user.interests or ["Technology", "Cricket", "Movies"]

    # Generate fresh mnemonic for rescue
    fresh_mn = await GeminiAIClient.generate_mnemonic(
        word=vocab.word,
        simple_meaning=vocab.simple_meaning,
        interests=interests,
        mnemonic_type="personal_interest",
        modifier="simpler"
    )

    # Generate context example
    ctx = await GeminiAIClient.generate_context_switch(
        word=vocab.word,
        scenario="Technology" if "Technology" in interests else "Sports"
    )

    root_breakdown = f"Core Stem Analysis: Focus on the root and sensory anchor. '{vocab.word}' relates directly to: {vocab.simple_meaning}"
    if vocab.word.lower() == "meticulous":
        root_breakdown = "Root origin: Latin 'metus' (fear of errors) -> extreme care and precision in execution."
    elif vocab.word.lower() == "ephemeral":
        root_breakdown = "Root origin: Greek 'ephemeros' (lasting only one day) -> fleeting, momentary beauty."
    elif vocab.word.lower() == "pernicious":
        root_breakdown = "Root origin: Latin 'pernicies' (ruin/destruction) -> subtle, gradual, highly destructive impact."

    active_recall = {
        "prompt": f"Without looking back, how would you summarize '{vocab.word}' in your own 3 words?",
        "hint": f"Key synonym: {vocab.synonyms[0] if vocab.synonyms else 'Careful'}",
        "expected_concept": vocab.simple_meaning
    }

    mini_quiz = {
        "question": f"Which real-world situation best illustrates '{vocab.word}'?",
        "options": [
            f"A professional carefully auditing every single line of code to eliminate all defects.",
            f"A hurried decision made without reviewing any background data.",
            f"An unexpected flash of lightning that disappears in half a second.",
            f"A casual conversation with a neighbor about the weather."
        ],
        "correct_index": 0 if vocab.word.lower() == "meticulous" else (2 if vocab.word.lower() == "ephemeral" else 0)
    }

    return RescueStartResponse(
        vocabulary_id=vocab.id,
        word=vocab.word,
        part_of_speech=vocab.part_of_speech,
        phonetic=vocab.phonetic,
        simple_explanation=vocab.simple_meaning,
        root_breakdown=root_breakdown,
        fresh_mnemonic=fresh_mn,
        context_example=ctx,
        active_recall_question=active_recall,
        mini_quiz=mini_quiz
    )

@router.post("/complete")
async def complete_memory_rescue(
    payload: MemoryRescueCompleteRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(UserVocabulary)
        .where(UserVocabulary.vocabulary_id == payload.vocabulary_id, UserVocabulary.user_id == current_user.id)
        .options(selectinload(UserVocabulary.vocabulary))
    )
    res = await db.execute(stmt)
    uv = res.scalars().first()

    if not uv:
        raise HTTPException(status_code=404, detail="Word not found in user vocabulary.")

    now = datetime.datetime.utcnow()

    # Recovery algorithm: calibrate interval based on confidence rating (1-5)
    confidence = payload.confidence_rating
    if confidence >= 4:
        uv.interval_days = 2.0
        uv.ease_factor = max(1.8, uv.ease_factor + 0.15)
        uv.status = "learning"
        uv.forgetting_risk = 0.20
        xp_gain = 40
    else:
        uv.interval_days = 1.0
        uv.ease_factor = max(1.5, uv.ease_factor)
        uv.status = "learning"
        uv.forgetting_risk = 0.35
        xp_gain = 25

    uv.last_reviewed_at = now
    uv.next_review_at = now + datetime.timedelta(days=uv.interval_days)
    uv.successful_recalls += 1
    uv.total_reviews += 1

    # Update memory journey
    journey = uv.memory_journey or []
    journey.append({
        "event": "Memory Rescue Completed 🛡️",
        "date": now.strftime("%Y-%m-%d"),
        "details": f"Rescued from decay! Reset stability to {uv.interval_days}d with confidence {confidence}/5."
    })
    uv.memory_journey = journey

    current_user.xp += xp_gain

    # Record rescue session
    session = LearningSession(
        user_id=current_user.id,
        session_type="memory_rescue",
        words_reviewed=1,
        words_improved=1,
        words_mastered=0,
        accuracy_percentage=100.0,
        xp_earned=xp_gain,
        duration_seconds=90,
        completed_at=now
    )
    db.add(session)

    await db.commit()
    await db.refresh(uv)

    return {
        "message": f"Successfully rescued '{uv.vocabulary.word}'! Memory risk dropped to {int(uv.forgetting_risk * 100)}%.",
        "new_interval_days": uv.interval_days,
        "next_review_at": uv.next_review_at,
        "xp_earned": xp_gain,
        "forgetting_risk": uv.forgetting_risk
    }
