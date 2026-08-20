import datetime
from sqlalchemy import (
    Column, Integer, String, Boolean, Float, DateTime, Text, ForeignKey, JSON
)
from sqlalchemy.orm import relationship
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    native_language = Column(String(50), default="English")
    target_language = Column(String(50), default="English (Advanced)")
    vocabulary_level = Column(String(50), default="Intermediate (B2)")
    learning_goal = Column(String(100), default="Master High-Impact Professional & Academic Vocabulary")
    daily_word_goal = Column(Integer, default=5)
    interests = Column(JSON, default=lambda: ["Technology", "Cricket", "Science", "Business"])
    xp = Column(Integer, default=450)
    level = Column(Integer, default=3)
    streak = Column(Integer, default=5)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # Relationships
    user_vocabularies = relationship("UserVocabulary", back_populates="user", cascade="all, delete-orphan")
    review_histories = relationship("ReviewHistory", back_populates="user", cascade="all, delete-orphan")
    memory_dna = relationship("MemoryDNA", back_populates="user", uselist=False, cascade="all, delete-orphan")
    learning_sessions = relationship("LearningSession", back_populates="user", cascade="all, delete-orphan")
    user_achievements = relationship("UserAchievement", back_populates="user", cascade="all, delete-orphan")
    chat_messages = relationship("AIChatMessage", back_populates="user", cascade="all, delete-orphan")

class Vocabulary(Base):
    __tablename__ = "vocabularies"

    id = Column(Integer, primary_key=True, index=True)
    word = Column(String(100), unique=True, index=True, nullable=False)
    phonetic = Column(String(100), nullable=True)
    part_of_speech = Column(String(50), default="adjective")
    simple_meaning = Column(Text, nullable=False)
    detailed_meaning = Column(Text, nullable=False)
    example_sentence = Column(Text, nullable=False)
    context_scenario = Column(String(100), default="Academic & Professional")
    difficulty = Column(String(30), default="Advanced")
    topic = Column(String(50), default="General")
    synonyms = Column(JSON, default=list)
    antonyms = Column(JSON, default=list)
    audio_url = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user_vocabularies = relationship("UserVocabulary", back_populates="vocabulary", cascade="all, delete-orphan")
    mnemonics = relationship("Mnemonic", back_populates="vocabulary", cascade="all, delete-orphan")

class UserVocabulary(Base):
    __tablename__ = "user_vocabularies"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    vocabulary_id = Column(Integer, ForeignKey("vocabularies.id", ondelete="CASCADE"), nullable=False, index=True)
    status = Column(String(30), default="learning")  # new, learning, difficult, at_risk, mastered
    repetitions = Column(Integer, default=0)
    ease_factor = Column(Float, default=2.5)  # SM-2 EF standard
    interval_days = Column(Float, default=1.0)
    stability = Column(Float, default=1.0)
    forgetting_risk = Column(Float, default=0.25)  # 0.0 to 1.0 (25%)
    last_reviewed_at = Column(DateTime, nullable=True)
    next_review_at = Column(DateTime, nullable=True)
    total_reviews = Column(Integer, default=0)
    successful_recalls = Column(Integer, default=0)
    failed_recalls = Column(Integer, default=0)
    mastery_level = Column(Integer, default=1)  # 1 to 5
    personal_notes = Column(Text, nullable=True)
    selected_mnemonic_id = Column(Integer, nullable=True)
    memory_journey = Column(JSON, default=list)  # Timeline events
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User", back_populates="user_vocabularies")
    vocabulary = relationship("Vocabulary", back_populates="user_vocabularies")

class ReviewHistory(Base):
    __tablename__ = "review_histories"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    vocabulary_id = Column(Integer, ForeignKey("vocabularies.id", ondelete="CASCADE"), nullable=False, index=True)
    rating = Column(String(20), nullable=False)  # again, hard, good, easy
    quality_score = Column(Integer, nullable=False)  # 1 to 5
    response_time_ms = Column(Integer, default=2500)
    question_type = Column(String(50), default="flashcard")
    was_correct = Column(Boolean, default=True)
    ease_factor_after = Column(Float, default=2.5)
    interval_after = Column(Float, default=1.0)
    reviewed_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="review_histories")

class Mnemonic(Base):
    __tablename__ = "mnemonics"

    id = Column(Integer, primary_key=True, index=True)
    vocabulary_id = Column(Integer, ForeignKey("vocabularies.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(Integer, nullable=True)  # null = default system mnemonic, int = personalized for user
    mnemonic_type = Column(String(50), default="word_association")  # word_association, story, visual, sound, funny, personal_interest
    title = Column(String(150), nullable=False)
    content = Column(Text, nullable=False)
    visual_cue = Column(Text, nullable=True)
    interest_tag = Column(String(50), nullable=True)
    helpful_count = Column(Integer, default=0)
    unhelpful_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    vocabulary = relationship("Vocabulary", back_populates="mnemonics")

class MnemonicFeedback(Base):
    __tablename__ = "mnemonic_feedbacks"

    id = Column(Integer, primary_key=True, index=True)
    mnemonic_id = Column(Integer, ForeignKey("mnemonics.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    was_helpful = Column(Boolean, default=True)
    feedback_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class MemoryDNA(Base):
    __tablename__ = "memory_dnas"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    visual_score = Column(Float, default=85.0)       # 0 - 100
    context_score = Column(Float, default=78.0)      # 0 - 100
    association_score = Column(Float, default=92.0)  # 0 - 100
    practice_score = Column(Float, default=70.0)     # 0 - 100
    balanced_score = Column(Float, default=82.0)     # 0 - 100
    primary_archetype = Column(String(50), default="Association Learner")
    secondary_archetype = Column(String(50), default="Visual Learner")
    signals_analyzed = Column(Integer, default=48)
    strengths = Column(JSON, default=lambda: ["Mnemonic sound hooks", "High recall on interest-linked concepts"])
    weaknesses = Column(JSON, default=lambda: ["Abstract definition typing without context cues"])
    recommendation_notes = Column(Text, default="Your retention spikes by 42% when concepts are anchored to vivid sound associations and sports analogies.")
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User", back_populates="memory_dna")

class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    vocabulary_id = Column(Integer, ForeignKey("vocabularies.id", ondelete="CASCADE"), nullable=False)
    question_type = Column(String(50), nullable=False)
    user_answer = Column(Text, nullable=False)
    correct_answer = Column(Text, nullable=False)
    is_correct = Column(Boolean, default=False)
    response_time_ms = Column(Integer, default=3000)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class LearningSession(Base):
    __tablename__ = "learning_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    session_type = Column(String(50), default="smart_review")
    words_reviewed = Column(Integer, default=0)
    words_mastered = Column(Integer, default=0)
    words_improved = Column(Integer, default=0)
    accuracy_percentage = Column(Float, default=100.0)
    xp_earned = Column(Integer, default=50)
    duration_seconds = Column(Integer, default=180)
    completed_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="learning_sessions")

class Achievement(Base):
    __tablename__ = "achievements"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    description = Column(String(255), nullable=False)
    icon = Column(String(50), default="Trophy")
    category = Column(String(50), default="milestone")
    xp_reward = Column(Integer, default=100)
    target_count = Column(Integer, default=10)

class UserAchievement(Base):
    __tablename__ = "user_achievements"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    achievement_id = Column(Integer, ForeignKey("achievements.id", ondelete="CASCADE"), nullable=False)
    progress = Column(Integer, default=0)
    is_unlocked = Column(Boolean, default=False)
    unlocked_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="user_achievements")
    achievement = relationship("Achievement")

class DailyGoal(Base):
    __tablename__ = "daily_goals"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    target_date = Column(String(10), nullable=False)  # YYYY-MM-DD
    target_words = Column(Integer, default=5)
    words_completed = Column(Integer, default=0)
    target_reviews = Column(Integer, default=10)
    reviews_completed = Column(Integer, default=0)
    is_achieved = Column(Boolean, default=False)

class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    category = Column(String(50), default="review")
    title = Column(String(150), nullable=False)
    description = Column(Text, nullable=False)
    action_link = Column(String(100), default="/review")
    priority = Column(String(20), default="high")  # low, medium, high
    is_dismissed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class AIChatMessage(Base):
    __tablename__ = "ai_chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    sender = Column(String(20), default="user")  # user, coach
    message = Column(Text, nullable=False)
    intent = Column(String(50), nullable=True)
    context_data = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="chat_messages")
