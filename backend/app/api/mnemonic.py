from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, Vocabulary, Mnemonic, MnemonicFeedback, UserVocabulary
from app.schemas.schemas import MnemonicGenerateRequest, MnemonicOut, MnemonicFeedbackRequest
from app.ai.gemini_client import GeminiAIClient
import datetime

router = APIRouter(prefix="/mnemonic", tags=["AI Mnemonic Studio"])

@router.post("/generate", response_model=MnemonicOut)
async def generate_mnemonic(
    payload: MnemonicGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Vocabulary).where(Vocabulary.id == payload.vocabulary_id)
    res = await db.execute(stmt)
    vocab = res.scalars().first()

    if not vocab:
        raise HTTPException(status_code=404, detail="Vocabulary word not found.")

    interests = current_user.interests or ["Technology", "Cricket", "Science"]
    if payload.custom_interest:
        interests = [payload.custom_interest] + [i for i in interests if i != payload.custom_interest]

    # Generate via Gemini AI with Fallback
    gen_result = await GeminiAIClient.generate_mnemonic(
        word=vocab.word,
        simple_meaning=vocab.simple_meaning,
        interests=interests,
        mnemonic_type=payload.mnemonic_type or "word_association",
        modifier=payload.style_modifier or "default"
    )

    # Save generated mnemonic into database
    new_mn = Mnemonic(
        vocabulary_id=vocab.id,
        user_id=current_user.id,
        mnemonic_type=gen_result.get("mnemonic_type", payload.mnemonic_type or "word_association"),
        title=gen_result.get("title", f"Memory Anchor for '{vocab.word}'"),
        content=gen_result.get("content", ""),
        visual_cue=gen_result.get("visual_cue", ""),
        interest_tag=gen_result.get("interest_tag", interests[0] if interests else "General"),
        helpful_count=1,
        unhelpful_count=0,
        created_at=datetime.datetime.utcnow()
    )
    db.add(new_mn)
    await db.commit()
    await db.refresh(new_mn)

    # Update UserVocabulary selected mnemonic
    uv_stmt = select(UserVocabulary).where(UserVocabulary.vocabulary_id == vocab.id, UserVocabulary.user_id == current_user.id)
    uv_res = await db.execute(uv_stmt)
    uv = uv_res.scalars().first()
    if uv:
        uv.selected_mnemonic_id = new_mn.id
        await db.commit()

    return MnemonicOut.model_validate(new_mn)

@router.post("/feedback")
async def rate_mnemonic(
    payload: MnemonicFeedbackRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Mnemonic).where(Mnemonic.id == payload.mnemonic_id)
    res = await db.execute(stmt)
    mn = res.scalars().first()

    if not mn:
        raise HTTPException(status_code=404, detail="Mnemonic not found.")

    if payload.was_helpful:
        mn.helpful_count += 1
    else:
        mn.unhelpful_count += 1

    feedback = MnemonicFeedback(
        mnemonic_id=mn.id,
        user_id=current_user.id,
        was_helpful=payload.was_helpful,
        feedback_notes=payload.feedback_notes,
        created_at=datetime.datetime.utcnow()
    )
    db.add(feedback)
    await db.commit()

    return {"message": "Mnemonic feedback recorded successfully", "helpful_count": mn.helpful_count}

@router.get("/list/{vocabulary_id}", response_model=List[MnemonicOut])
async def list_mnemonics_for_word(
    vocabulary_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Mnemonic).where(Mnemonic.vocabulary_id == vocabulary_id).order_by(Mnemonic.helpful_count.desc())
    res = await db.execute(stmt)
    mnemonics = res.scalars().all()
    return [MnemonicOut.model_validate(m) for m in mnemonics]
