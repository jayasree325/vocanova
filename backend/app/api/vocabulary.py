from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from typing import List, Optional
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, Vocabulary, UserVocabulary, Mnemonic, ReviewHistory
from app.schemas.schemas import VocabularyOut, UserVocabularyOut, WordDetailOut, WordCreate, MnemonicOut
from app.services.word_lookup_service import WordLookupService
import datetime

router = APIRouter(prefix="/vocabulary", tags=["Vocabulary"])

@router.get("", response_model=List[UserVocabularyOut])
async def get_vocabularies(
    search: Optional[str] = None,
    status_filter: Optional[str] = None,
    topic: Optional[str] = None,
    difficulty: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(UserVocabulary)
        .where(UserVocabulary.user_id == current_user.id)
        .options(selectinload(UserVocabulary.vocabulary).selectinload(Vocabulary.mnemonics))
        .order_by(UserVocabulary.created_at.desc(), UserVocabulary.id.desc())
    )

    res = await db.execute(stmt)
    user_vocabs = res.scalars().all()

    filtered = []
    for uv in user_vocabs:
        v = uv.vocabulary
        if not v:
            continue

        # Search filter
        if search:
            q = search.lower()
            if q not in v.word.lower() and q not in v.simple_meaning.lower():
                continue

        # Status filter
        if status_filter and status_filter.lower() != "all":
            if status_filter.lower() == "at_risk" and uv.forgetting_risk < 0.65 and uv.status != "difficult":
                continue
            elif status_filter.lower() != "at_risk" and uv.status != status_filter.lower():
                continue

        # Topic filter
        if topic and topic.lower() != "all" and topic.lower() not in v.topic.lower():
            continue

        # Difficulty filter
        if difficulty and difficulty.lower() != "all" and v.difficulty.lower() != difficulty.lower():
            continue

        filtered.append(uv)

    # If search was specified but no matches found in existing user words,
    # auto-lookup from master dictionary/API and include it!
    if search and len(filtered) == 0 and len(search.strip()) >= 2:
        try:
            lookup_res = await WordLookupService.get_or_create_word(search.strip(), current_user.id, db)
            if lookup_res and lookup_res.get("user_vocabulary"):
                filtered.append(lookup_res["user_vocabulary"])
        except Exception:
            pass

    return [UserVocabularyOut.model_validate(uv) for uv in filtered]

@router.get("/catalog", response_model=List[VocabularyOut])
async def get_all_catalog_vocabularies(
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Vocabulary).options(selectinload(Vocabulary.mnemonics))
    res = await db.execute(stmt)
    vocabs = res.scalars().all()
    return [VocabularyOut.model_validate(v) for v in vocabs]

@router.get("/lookup/{word}", response_model=WordDetailOut)
async def lookup_any_word(
    word: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Universal Word Discovery: Looks up ANY word in the world via Free Dictionary API + Gemini AI,
    automatically generating phonetics, audio, definitions, examples, and mnemonics.
    """
    lookup_res = await WordLookupService.get_or_create_word(word, current_user.id, db)
    if not lookup_res:
        raise HTTPException(status_code=404, detail=f"Could not find or define '{word}'.")

    vocab = lookup_res["vocabulary"]
    uv = lookup_res["user_vocabulary"]

    # Fetch mnemonics
    mn_stmt = select(Mnemonic).where(Mnemonic.vocabulary_id == vocab.id)
    mn_res = await db.execute(mn_stmt)
    all_mnemonics = mn_res.scalars().all()

    active_mn = None
    if uv.selected_mnemonic_id:
        active_mn = next((m for m in all_mnemonics if m.id == uv.selected_mnemonic_id), None)
    if not active_mn and all_mnemonics:
        active_mn = all_mnemonics[0]

    # Fetch recent reviews
    rev_stmt = (
        select(ReviewHistory)
        .where(ReviewHistory.vocabulary_id == vocab.id, ReviewHistory.user_id == current_user.id)
        .order_by(ReviewHistory.reviewed_at.desc())
        .limit(5)
    )
    rev_res = await db.execute(rev_stmt)
    reviews = rev_res.scalars().all()

    recent_reviews_data = [
        {
            "rating": r.rating,
            "quality_score": r.quality_score,
            "was_correct": r.was_correct,
            "response_time_ms": r.response_time_ms,
            "reviewed_at": r.reviewed_at.strftime("%b %d, %Y")
        } for r in reviews
    ]

    memory_dna_fit = {
        "visual_index": "92% Fit (Vivid mental imagery supported)",
        "context_index": "88% Fit (Rich contextual collocations available)",
        "recommended_recall_style": "Sound Anchor + Multiple Choice Challenge"
    }

    return WordDetailOut(
        user_vocab=UserVocabularyOut.model_validate(uv),
        active_mnemonic=MnemonicOut.model_validate(active_mn) if active_mn else None,
        alternative_mnemonics=[MnemonicOut.model_validate(m) for m in all_mnemonics if active_mn and m.id != active_mn.id],
        recent_reviews=recent_reviews_data,
        memory_dna_fit=memory_dna_fit
    )

@router.get("/{id}", response_model=WordDetailOut)
async def get_vocabulary_detail(
    id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Try finding user vocabulary item
    stmt = (
        select(UserVocabulary)
        .where(UserVocabulary.vocabulary_id == id, UserVocabulary.user_id == current_user.id)
        .options(selectinload(UserVocabulary.vocabulary))
    )
    res = await db.execute(stmt)
    uv = res.scalars().first()

    if not uv:
        # Check if vocabulary exists in master catalog
        v_stmt = select(Vocabulary).where(Vocabulary.id == id).options(selectinload(Vocabulary.mnemonics))
        v_res = await db.execute(v_stmt)
        vocab = v_res.scalars().first()
        if not vocab:
            raise HTTPException(status_code=404, detail="Vocabulary word not found.")

        # Automatically enroll user in this word
        uv = UserVocabulary(
            user_id=current_user.id,
            vocabulary_id=vocab.id,
            status="learning",
            repetitions=0,
            ease_factor=2.5,
            interval_days=1.0,
            stability=1.0,
            forgetting_risk=0.30,
            last_reviewed_at=None,
            next_review_at=datetime.datetime.utcnow(),
            total_reviews=0,
            successful_recalls=0,
            failed_recalls=0,
            mastery_level=1,
            memory_journey=[
                {"event": "Discovered Word", "date": datetime.datetime.utcnow().strftime("%Y-%m-%d"), "details": "Added to personal learning roadmap"}
            ]
        )
        db.add(uv)
        await db.commit()
        await db.refresh(uv)
        uv.vocabulary = vocab

    # Fetch mnemonics
    mn_stmt = select(Mnemonic).where(Mnemonic.vocabulary_id == id)
    mn_res = await db.execute(mn_stmt)
    all_mnemonics = mn_res.scalars().all()

    active_mn = None
    if uv.selected_mnemonic_id:
        active_mn = next((m for m in all_mnemonics if m.id == uv.selected_mnemonic_id), None)
    if not active_mn and all_mnemonics:
        active_mn = all_mnemonics[0]

    # Fetch recent reviews
    rev_stmt = (
        select(ReviewHistory)
        .where(ReviewHistory.vocabulary_id == id, ReviewHistory.user_id == current_user.id)
        .order_by(ReviewHistory.reviewed_at.desc())
        .limit(5)
    )
    rev_res = await db.execute(rev_stmt)
    reviews = rev_res.scalars().all()

    recent_reviews_data = [
        {
            "rating": r.rating,
            "quality_score": r.quality_score,
            "was_correct": r.was_correct,
            "response_time_ms": r.response_time_ms,
            "reviewed_at": r.reviewed_at.strftime("%b %d, %Y")
        } for r in reviews
    ]

    memory_dna_fit = {
        "visual_index": "92% Fit (Vivid mental imagery supported)",
        "context_index": "88% Fit (Rich contextual collocations available)",
        "recommended_recall_style": "Sound Anchor + Multiple Choice Challenge"
    }

    return WordDetailOut(
        user_vocab=UserVocabularyOut.model_validate(uv),
        active_mnemonic=MnemonicOut.model_validate(active_mn) if active_mn else None,
        alternative_mnemonics=[MnemonicOut.model_validate(m) for m in all_mnemonics if active_mn and m.id != active_mn.id],
        recent_reviews=recent_reviews_data,
        memory_dna_fit=memory_dna_fit
    )

@router.post("", response_model=VocabularyOut)
async def create_vocabulary(
    payload: WordCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Check if exists
    stmt = select(Vocabulary).where(Vocabulary.word.ilike(payload.word.strip()))
    res = await db.execute(stmt)
    existing = res.scalars().first()
    if existing:
        return VocabularyOut.model_validate(existing)

    new_v = Vocabulary(
        word=payload.word.strip().capitalize(),
        phonetic=payload.phonetic,
        part_of_speech=payload.part_of_speech,
        simple_meaning=payload.simple_meaning,
        detailed_meaning=payload.detailed_meaning,
        example_sentence=payload.example_sentence,
        context_scenario=payload.context_scenario or "Academic & Professional",
        difficulty=payload.difficulty or "Advanced",
        topic=payload.topic or "General",
        synonyms=payload.synonyms or [],
        antonyms=payload.antonyms or []
    )
    db.add(new_v)
    await db.commit()
    await db.refresh(new_v)

    # Enroll user
    uv = UserVocabulary(
        user_id=current_user.id,
        vocabulary_id=new_v.id,
        status="learning",
        repetitions=0,
        ease_factor=2.5,
        interval_days=1.0,
        stability=1.0,
        forgetting_risk=0.30,
        last_reviewed_at=None,
        next_review_at=datetime.datetime.utcnow(),
        total_reviews=0,
        successful_recalls=0,
        failed_recalls=0,
        mastery_level=1,
        memory_journey=[
            {"event": "Created Custom Word", "date": datetime.datetime.utcnow().strftime("%Y-%m-%d"), "details": "Added custom vocabulary card"}
        ]
    )
    db.add(uv)
    await db.commit()

    return VocabularyOut.model_validate(new_v)

@router.post("/{id}/note")
async def update_word_note(
    id: int,
    payload: dict,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(UserVocabulary).where(UserVocabulary.vocabulary_id == id, UserVocabulary.user_id == current_user.id)
    res = await db.execute(stmt)
    uv = res.scalars().first()
    if not uv:
        raise HTTPException(status_code=404, detail="Word not found in user vocabulary.")

    uv.personal_notes = payload.get("notes", "")
    uv.updated_at = datetime.datetime.utcnow()
    await db.commit()
    return {"message": "Personal note saved successfully", "notes": uv.personal_notes}
