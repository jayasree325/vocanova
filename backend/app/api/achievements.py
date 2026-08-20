from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, Achievement, UserAchievement
from app.schemas.schemas import AchievementOut

router = APIRouter(prefix="/achievements", tags=["Gamification & Badges"])

@router.get("", response_model=List[AchievementOut])
async def get_achievements(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Achievement)
    res = await db.execute(stmt)
    achievements = res.scalars().all()

    ua_stmt = select(UserAchievement).where(UserAchievement.user_id == current_user.id)
    ua_res = await db.execute(ua_stmt)
    user_achs = {ua.achievement_id: ua for ua in ua_res.scalars().all()}

    output = []
    for ach in achievements:
        ua = user_achs.get(ach.id)
        prog = ua.progress if ua else 0
        unlocked = ua.is_unlocked if ua else False
        unlocked_at = ua.unlocked_at if ua else None

        output.append(AchievementOut(
            id=ach.id,
            code=ach.code,
            name=ach.name,
            description=ach.description,
            icon=ach.icon,
            category=ach.category,
            xp_reward=ach.xp_reward,
            target_count=ach.target_count,
            progress=prog,
            is_unlocked=unlocked,
            unlocked_at=unlocked_at
        ))

    return output
