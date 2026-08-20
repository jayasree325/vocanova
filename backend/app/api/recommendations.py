from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Dict, Any
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, Recommendation

router = APIRouter(prefix="/recommendations", tags=["AI Recommendations"])

@router.get("")
async def get_recommendations(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Recommendation).where(Recommendation.user_id == current_user.id, Recommendation.is_dismissed == False)
    res = await db.execute(stmt)
    recs = res.scalars().all()
    
    return [
        {
            "id": r.id,
            "category": r.category,
            "title": r.title,
            "description": r.description,
            "action_link": r.action_link,
            "priority": r.priority,
            "created_at": r.created_at
        } for r in recs
    ]

@router.post("/{id}/dismiss")
async def dismiss_recommendation(
    id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Recommendation).where(Recommendation.id == id, Recommendation.user_id == current_user.id)
    res = await db.execute(stmt)
    rec = res.scalars().first()
    if rec:
        rec.is_dismissed = True
        await db.commit()
    return {"message": "Recommendation dismissed"}
