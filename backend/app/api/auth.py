from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.models import User, MemoryDNA, UserAchievement, Achievement
from app.schemas.schemas import UserRegister, UserLogin, UserOut, TokenResponse, OnboardingUpdate
from app.api.deps import get_current_user
import datetime

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/register", response_model=TokenResponse)
async def register(user_in: UserRegister, db: AsyncSession = Depends(get_db)):
    # Check if user already exists
    stmt = select(User).where(User.email == user_in.email)
    res = await db.execute(stmt)
    if res.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists."
        )

    # Create new user
    user = User(
        name=user_in.name,
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        native_language=user_in.native_language or "English",
        target_language=user_in.target_language or "English (Advanced)",
        vocabulary_level=user_in.vocabulary_level or "Intermediate (B2)",
        interests=user_in.interests or ["Technology", "Science", "Business"],
        xp=100,
        level=1,
        streak=1
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    # Initialize Memory DNA
    dna = MemoryDNA(
        user_id=user.id,
        visual_score=75.0,
        context_score=75.0,
        association_score=75.0,
        practice_score=70.0,
        balanced_score=80.0,
        primary_archetype="Balanced Learner",
        secondary_archetype="Visual Learner",
        signals_analyzed=1,
        strengths=["Fresh neural potential", "Adaptive learning profile"],
        weaknesses=["Awaiting active recall telemetry"],
        recommendation_notes="Complete your initial 5 vocabulary memory anchors to calibrate your Memory DNA."
    )
    db.add(dna)

    # Initialize User Achievements
    ach_res = await db.execute(select(Achievement))
    for ach in ach_res.scalars().all():
        ua = UserAchievement(
            user_id=user.id,
            achievement_id=ach.id,
            progress=0,
            is_unlocked=False
        )
        db.add(ua)

    await db.commit()

    token = create_access_token(user.id)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))

@router.post("/login", response_model=TokenResponse)
async def login(login_in: UserLogin, db: AsyncSession = Depends(get_db)):
    stmt = select(User).where(User.email == login_in.email)
    res = await db.execute(stmt)
    user = res.scalars().first()

    if not user or not verify_password(login_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )

    token = create_access_token(user.id)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))

@router.post("/demo-login", response_model=TokenResponse)
async def demo_login(db: AsyncSession = Depends(get_db)):
    """
    1-Click instant demo login for hackathon judges
    """
    stmt = select(User).where(User.email == "demo@leximind.ai")
    res = await db.execute(stmt)
    demo_user = res.scalars().first()

    if not demo_user:
        # Fallback if seed not run yet
        demo_user = User(
            name="Alex Mercer",
            email="demo@leximind.ai",
            hashed_password=get_password_hash("Password123"),
            native_language="English",
            target_language="English (Advanced C2)",
            vocabulary_level="Advanced (C1)",
            learning_goal="Master High-Impact Technical & Leadership Vocabulary",
            daily_word_goal=5,
            interests=["Technology", "Cricket", "Movies", "Gaming", "Science", "Business"],
            xp=1850,
            level=5,
            streak=7
        )
        db.add(demo_user)
        await db.commit()
        await db.refresh(demo_user)

    token = create_access_token(demo_user.id)
    return TokenResponse(access_token=token, user=UserOut.model_validate(demo_user))

@router.get("/me", response_model=UserOut)
async def get_me(current_user: User = Depends(get_current_user)):
    return UserOut.model_validate(current_user)

@router.post("/onboarding", response_model=UserOut)
async def update_onboarding(
    payload: OnboardingUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if payload.name:
        current_user.name = payload.name
    if payload.native_language:
        current_user.native_language = payload.native_language
    if payload.target_language:
        current_user.target_language = payload.target_language
    if payload.vocabulary_level:
        current_user.vocabulary_level = payload.vocabulary_level
    if payload.learning_goal:
        current_user.learning_goal = payload.learning_goal
    if payload.daily_word_goal:
        current_user.daily_word_goal = payload.daily_word_goal
    if payload.interests is not None:
        current_user.interests = payload.interests

    current_user.updated_at = datetime.datetime.utcnow()
    await db.commit()
    await db.refresh(current_user)
    return UserOut.model_validate(current_user)
