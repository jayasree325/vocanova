import random
import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from typing import List, Optional
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, Vocabulary, UserVocabulary, ReviewHistory, Mnemonic, LearningSession, UserAchievement, Achievement
from app.schemas.schemas import ReviewTodayResponse, ReviewQueueItem, ReviewSubmission, ReviewResultOut, MnemonicOut
from app.services.spaced_repetition import SpacedRepetitionEngine
from app.services.memory_dna_service import MemoryDNAService
from app.services.word_lookup_service import WordLookupService

router = APIRouter(prefix="/review", tags=["Review & Spaced Repetition"])

@router.get("/today", response_model=ReviewTodayResponse)
async def get_today_review_queue(
    word_id: Optional[int] = None,
    word: Optional[str] = None,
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

    all_vocab_res = await db.execute(select(Vocabulary))
    all_vocabs = all_vocab_res.scalars().all()

    now = datetime.datetime.utcnow()
    queue_items: List[ReviewQueueItem] = []

    # If specific word requested, prioritize or lookup that word
    if word or word_id:
        target_uv = None
        if word_id:
            target_uv = next((uv for uv in user_vocabs if uv.vocabulary_id == word_id), None)
        elif word:
            clean_w = word.strip().lower()
            target_uv = next((uv for uv in user_vocabs if uv.vocabulary and uv.vocabulary.word.lower() == clean_w), None)
            if not target_uv:
                # Dynamically lookup word and enroll user
                lookup_res = await WordLookupService.get_or_create_word(word.strip(), current_user.id, db)
                if lookup_res:
                    target_uv = lookup_res["user_vocabulary"]
                    user_vocabs.append(target_uv)

        if target_uv:
            sorted_vocabs = [target_uv] + [uv for uv in user_vocabs if uv.id != target_uv.id]
        else:
            sorted_vocabs = user_vocabs
    else:
        # Sort vocabs prioritizing high forgetting risk and overdue items, including all new looked up words
        sorted_vocabs = sorted(
            user_vocabs,
            key=lambda uv: (
                uv.forgetting_risk >= 0.65,  # High risk first
                (uv.next_review_at and uv.next_review_at <= now),  # Overdue
                uv.forgetting_risk
            ),
            reverse=True
        )

    # Take up to 20 prioritized items
    selected_items = sorted_vocabs[:20] if sorted_vocabs else []
    if not selected_items and all_vocabs:
        # Fallback for fresh empty user
        for v in all_vocabs[:5]:
            uv = UserVocabulary(
                user_id=current_user.id,
                vocabulary_id=v.id,
                status="learning",
                repetitions=0,
                ease_factor=2.5,
                interval_days=1.0,
                forgetting_risk=0.45
            )
            db.add(uv)
            selected_items.append(uv)
        await db.commit()

    question_types_pool = [
        "multiple_choice",
        "type_word",
        "fill_blank",
        "sentence_completion",
        "context_scenario"
    ]

    for idx, uv in enumerate(selected_items):
        v = uv.vocabulary or next((item for item in all_vocabs if item.id == uv.vocabulary_id), None)
        if not v:
            continue

        risk, level = SpacedRepetitionEngine.calculate_forgetting_risk(
            last_reviewed_at=uv.last_reviewed_at,
            interval_days=uv.interval_days,
            ease_factor=uv.ease_factor,
            failed_recalls=uv.failed_recalls
        )
        uv.forgetting_risk = risk

        due_reason = SpacedRepetitionEngine.get_due_reason(
            risk=risk,
            interval=uv.interval_days,
            repetitions=uv.repetitions,
            last_rating="again" if uv.failed_recalls > 0 else "good"
        )

        # Question type cycling
        q_type = question_types_pool[idx % len(question_types_pool)]
        
        # Build quiz options for multiple choice
        distractors = [oth.simple_meaning for oth in all_vocabs if oth.id != v.id]
        if len(distractors) < 3:
            distractors = [
                "A fleeting or temporary occurrence",
                "Expressing great enthusiasm and optimism",
                "Deeply enigmatic and difficult to comprehend",
                "Showing selfless concern for the well-being of others"
            ]
        random.shuffle(distractors)
        quiz_options = [v.simple_meaning] + distractors[:3]
        random.shuffle(quiz_options)

        # Build active mnemonic if exists
        mn_res = await db.execute(select(Mnemonic).where(Mnemonic.vocabulary_id == v.id))
        mns = mn_res.scalars().all()
        active_mn = mns[0] if mns else None

        # Build quiz prompt according to type
        if q_type == "type_word":
            prompt = f"What word means: '{v.simple_meaning}'?"
            correct = v.word
        elif q_type == "fill_blank":
            blanked = v.example_sentence.replace(v.word, "__________").replace(v.word.lower(), "__________")
            prompt = f"Fill in the blank: \"{blanked}\""
            correct = v.word
        elif q_type == "sentence_completion":
            prompt = f"Complete the contextual sentence using '{v.word}': \"{v.example_sentence}\""
            correct = v.simple_meaning
        elif q_type == "context_scenario":
            prompt = f"In {v.context_scenario}, how would you accurately apply '{v.word}'?"
            correct = v.simple_meaning
        else:
            prompt = f"Select the accurate definition for the word: '{v.word}'"
            correct = v.simple_meaning

        queue_items.append(ReviewQueueItem(
            vocabulary_id=v.id,
            word=v.word,
            phonetic=v.phonetic,
            part_of_speech=v.part_of_speech,
            simple_meaning=v.simple_meaning,
            detailed_meaning=v.detailed_meaning,
            example_sentence=v.example_sentence,
            difficulty=v.difficulty,
            topic=v.topic,
            synonyms=v.synonyms or [],
            antonyms=v.antonyms or [],
            audio_url=v.audio_url,
            forgetting_risk=risk,
            risk_level=level,
            due_reason=due_reason,
            question_type=q_type,
            quiz_options=quiz_options,
            quiz_prompt=prompt,
            correct_answer=correct,
            active_mnemonic=MnemonicOut.model_validate(active_mn) if active_mn else None
        ))

    high_risk_count = sum(1 for q in queue_items if q.risk_level in ["HIGH", "CRITICAL"])
    
    return ReviewTodayResponse(
        queue=queue_items,
        total_due=len(queue_items),
        high_risk_count=high_risk_count,
        recommended_minutes=max(3, len(queue_items) * 1)
    )

@router.post("/submit", response_model=ReviewResultOut)
async def submit_review(
    payload: ReviewSubmission,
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
        # Create user vocab entry
        v_res = await db.execute(select(Vocabulary).where(Vocabulary.id == payload.vocabulary_id))
        vocab = v_res.scalars().first()
        if not vocab:
            raise HTTPException(status_code=404, detail="Vocabulary item not found.")
        uv = UserVocabulary(
            user_id=current_user.id,
            vocabulary_id=payload.vocabulary_id,
            status="learning",
            repetitions=0,
            ease_factor=2.5,
            interval_days=1.0,
            forgetting_risk=0.4
        )
        db.add(uv)
        await db.commit()
        await db.refresh(uv)
        uv.vocabulary = vocab

    old_interval = uv.interval_days
    old_ef = uv.ease_factor

    # Run SM-2 Calculation
    new_reps, new_interval, new_ef, quality = SpacedRepetitionEngine.calculate_sm2(
        rating=payload.rating,
        current_repetitions=uv.repetitions,
        current_interval=uv.interval_days,
        current_ease_factor=uv.ease_factor
    )

    now = datetime.datetime.utcnow()
    next_review = now + datetime.timedelta(days=new_interval)

    uv.repetitions = new_reps
    uv.interval_days = new_interval
    uv.ease_factor = new_ef
    uv.stability = new_interval
    uv.last_reviewed_at = now
    uv.next_review_at = next_review
    uv.total_reviews += 1

    if payload.was_correct and payload.rating in ["good", "easy", "hard"]:
        uv.successful_recalls += 1
        xp_gain = 25 if payload.rating == "easy" else 15
        if uv.repetitions >= 4:
            uv.status = "mastered"
            uv.mastery_level = 5
            xp_gain += 50
        else:
            uv.status = "learning"
            uv.mastery_level = min(4, uv.repetitions + 1)
    else:
        uv.failed_recalls += 1
        uv.status = "difficult"
        uv.mastery_level = 1
        xp_gain = 5

    # Recalculate forgetting risk
    new_risk, _ = SpacedRepetitionEngine.calculate_forgetting_risk(
        last_reviewed_at=now,
        interval_days=new_interval,
        ease_factor=new_ef,
        failed_recalls=uv.failed_recalls
    )
    uv.forgetting_risk = new_risk

    # Update Memory Journey timeline
    journey = uv.memory_journey or []
    event_label = f"Spaced Review ({payload.rating.upper()})"
    if uv.status == "mastered" and uv.repetitions >= 4:
        event_label = "Word Mastered! 🎉"
    elif payload.rating == "again":
        event_label = "Recall Lapse (Memory Rescue Recommended)"

    journey.append({
        "event": event_label,
        "date": now.strftime("%Y-%m-%d"),
        "details": f"Interval updated from {old_interval}d to {new_interval}d (EF: {new_ef})"
    })
    uv.memory_journey = journey

    # Record Review History
    rh = ReviewHistory(
        user_id=current_user.id,
        vocabulary_id=payload.vocabulary_id,
        rating=payload.rating,
        quality_score=quality,
        response_time_ms=payload.response_time_ms or 2500,
        question_type=payload.question_type or "flashcard",
        was_correct=payload.was_correct,
        ease_factor_after=new_ef,
        interval_after=new_interval,
        reviewed_at=now
    )
    db.add(rh)

    # Award XP to user
    current_user.xp += xp_gain
    if current_user.xp >= current_user.level * 500:
        current_user.level += 1

    # Check achievements
    if uv.status == "mastered":
        # Check memory master achievement
        ach_stmt = select(Achievement).where(Achievement.code == "memory_master")
        ach_res = await db.execute(ach_stmt)
        ach = ach_res.scalars().first()
        if ach:
            ua_stmt = select(UserAchievement).where(UserAchievement.user_id == current_user.id, UserAchievement.achievement_id == ach.id)
            ua_res = await db.execute(ua_stmt)
            ua = ua_res.scalars().first()
            if ua:
                ua.progress += 1
                if ua.progress >= ach.target_count and not ua.is_unlocked:
                    ua.is_unlocked = True
                    ua.unlocked_at = now
                    current_user.xp += ach.xp_reward

    await db.commit()
    await db.refresh(uv)

    # Update Memory DNA asynchronously in background or inline
    await MemoryDNAService.update_memory_dna_for_user(current_user.id, db)

    return ReviewResultOut(
        user_vocabulary_id=uv.id,
        vocabulary_id=uv.vocabulary_id,
        word=uv.vocabulary.word if uv.vocabulary else "Word",
        rating=payload.rating,
        old_interval=old_interval,
        new_interval=new_interval,
        old_ease_factor=old_ef,
        new_ease_factor=new_ef,
        next_review_at=next_review,
        forgetting_risk=new_risk,
        status=uv.status,
        xp_earned=xp_gain,
        is_mastered=(uv.status == "mastered")
    )
