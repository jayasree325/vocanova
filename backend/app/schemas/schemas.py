from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import List, Optional, Any, Dict
from datetime import datetime

# --- Auth Schemas ---
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    native_language: Optional[str] = "English"
    target_language: Optional[str] = "English (Advanced)"
    vocabulary_level: Optional[str] = "Intermediate (B2)"
    interests: Optional[List[str]] = ["Technology", "Cricket", "Science", "Business"]

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    native_language: str
    target_language: str
    vocabulary_level: str
    learning_goal: str
    daily_word_goal: int
    interests: List[str]
    xp: int
    level: int
    streak: int
    created_at: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class OnboardingUpdate(BaseModel):
    name: Optional[str] = None
    native_language: Optional[str] = None
    target_language: Optional[str] = None
    vocabulary_level: Optional[str] = None
    learning_goal: Optional[str] = None
    daily_word_goal: Optional[int] = None
    interests: Optional[List[str]] = None

# --- Vocabulary Schemas ---
class MnemonicOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    vocabulary_id: int
    mnemonic_type: str
    title: str
    content: str
    visual_cue: Optional[str] = None
    interest_tag: Optional[str] = None
    helpful_count: int = 0
    unhelpful_count: int = 0

class VocabularyOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    word: str
    phonetic: Optional[str] = None
    part_of_speech: str
    simple_meaning: str
    detailed_meaning: str
    example_sentence: str
    context_scenario: str
    difficulty: str
    topic: str
    synonyms: List[str]
    antonyms: List[str]
    audio_url: Optional[str] = None

class UserVocabularyOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    vocabulary_id: int
    status: str
    repetitions: int
    ease_factor: float
    interval_days: float
    stability: float
    forgetting_risk: float
    last_reviewed_at: Optional[datetime] = None
    next_review_at: Optional[datetime] = None
    total_reviews: int
    successful_recalls: int
    failed_recalls: int
    mastery_level: int
    personal_notes: Optional[str] = None
    memory_journey: Optional[List[Dict[str, Any]]] = []
    vocabulary: VocabularyOut

class WordCreate(BaseModel):
    word: str
    phonetic: Optional[str] = None
    part_of_speech: str = "adjective"
    simple_meaning: str
    detailed_meaning: str
    example_sentence: str
    context_scenario: Optional[str] = "Professional & Everyday"
    difficulty: Optional[str] = "Advanced"
    topic: Optional[str] = "General"
    synonyms: Optional[List[str]] = []
    antonyms: Optional[List[str]] = []

class WordDetailOut(BaseModel):
    user_vocab: UserVocabularyOut
    active_mnemonic: Optional[MnemonicOut] = None
    alternative_mnemonics: List[MnemonicOut] = []
    recent_reviews: List[Dict[str, Any]] = []
    memory_dna_fit: Dict[str, Any] = {}

# --- Spaced Repetition / Review Schemas ---
class ReviewSubmission(BaseModel):
    vocabulary_id: int
    rating: str  # "again", "hard", "good", "easy"
    response_time_ms: Optional[int] = 2500
    question_type: Optional[str] = "flashcard"
    was_correct: Optional[bool] = True

class ReviewQueueItem(BaseModel):
    vocabulary_id: int
    word: str
    phonetic: Optional[str] = None
    part_of_speech: str
    simple_meaning: str
    detailed_meaning: str
    example_sentence: str
    difficulty: str
    topic: str
    synonyms: List[str]
    antonyms: List[str]
    audio_url: Optional[str] = None
    forgetting_risk: float
    risk_level: str  # LOW, MEDIUM, HIGH, CRITICAL
    due_reason: str
    question_type: str  # multiple_choice, type_word, fill_blank, sentence_completion, context_scenario
    quiz_options: Optional[List[str]] = None
    quiz_prompt: Optional[str] = None
    correct_answer: Optional[str] = None
    active_mnemonic: Optional[MnemonicOut] = None

class ReviewTodayResponse(BaseModel):
    queue: List[ReviewQueueItem]
    total_due: int
    high_risk_count: int
    recommended_minutes: int

class ReviewResultOut(BaseModel):
    user_vocabulary_id: int
    vocabulary_id: int
    word: str
    rating: str
    old_interval: float
    new_interval: float
    old_ease_factor: float
    new_ease_factor: float
    next_review_at: datetime
    forgetting_risk: float
    status: str
    xp_earned: int
    is_mastered: bool

# --- Mnemonic Schemas ---
class MnemonicGenerateRequest(BaseModel):
    vocabulary_id: int
    mnemonic_type: Optional[str] = "word_association"
    style_modifier: Optional[str] = "default"
    custom_interest: Optional[str] = None

class MnemonicFeedbackRequest(BaseModel):
    mnemonic_id: int
    was_helpful: bool
    feedback_notes: Optional[str] = None

# --- Memory DNA Schemas ---
class MemoryDNAOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    visual_score: float
    context_score: float
    association_score: float
    practice_score: float
    balanced_score: float
    primary_archetype: str
    secondary_archetype: str
    signals_analyzed: int
    strengths: List[str]
    weaknesses: List[str]
    recommendation_notes: str
    updated_at: datetime

# --- Forgetting Radar Schemas ---
class ForgettingRadarWord(BaseModel):
    vocabulary_id: int
    word: str
    part_of_speech: str
    simple_meaning: str
    forgetting_risk: float
    risk_level: str
    days_since_last_review: float
    interval_days: float
    ease_factor: float
    successful_recalls: int
    failed_recalls: int
    status: str

class ForgettingRadarResponse(BaseModel):
    critical_words: List[ForgettingRadarWord]
    high_risk_words: List[ForgettingRadarWord]
    medium_risk_words: List[ForgettingRadarWord]
    low_risk_words: List[ForgettingRadarWord]
    overall_retention_score: float
    predicted_forgetting_rate_7d: float

# --- Memory Rescue Schemas ---
class RescueStartResponse(BaseModel):
    vocabulary_id: int
    word: str
    part_of_speech: str
    phonetic: Optional[str]
    simple_explanation: str
    root_breakdown: str
    fresh_mnemonic: Dict[str, Any]
    context_example: Dict[str, Any]
    active_recall_question: Dict[str, Any]
    mini_quiz: Dict[str, Any]

class MemoryRescueCompleteRequest(BaseModel):
    vocabulary_id: int
    confidence_rating: int = Field(..., ge=1, le=5)
    quiz_passed: bool = True

# --- AI Context Switch Schemas ---
class ContextSwitchRequest(BaseModel):
    vocabulary_id: int
    scenario: str

class ContextSwitchResponse(BaseModel):
    vocabulary_id: int
    word: str
    scenario: str
    context_sentence: str
    collocations: List[str]
    nuance_explanation: str
    dialogue_snippet: str

# --- AI Memory Story Schemas ---
class MemoryStoryRequest(BaseModel):
    vocabulary_ids: List[int]
    theme: Optional[str] = "Sci-Fi & Adventure"
    modifier: Optional[str] = "default"

class MemoryStoryResponse(BaseModel):
    title: str
    story_text: str
    words_included: List[str]
    moral_hook: str
    memory_anchor: str

# --- AI Coach Schemas ---
class CoachChatRequest(BaseModel):
    message: str
    focus_vocabulary_id: Optional[int] = None

class CoachChatResponse(BaseModel):
    reply: str
    suggested_actions: List[Dict[str, str]]
    suggested_words_to_review: Optional[List[Dict[str, Any]]] = None

# --- Analytics Schemas ---
class GrowthDataPoint(BaseModel):
    date: str
    words_learned: int
    words_mastered: int

class RetentionDataPoint(BaseModel):
    day: str
    retention_rate: float
    reviews_count: int

class AnalyticsResponse(BaseModel):
    total_words: int
    words_mastered: int
    words_learning: int
    words_at_risk: int
    retention_rate: float
    current_streak: int
    total_xp: int
    accuracy_percentage: float
    growth_history: List[GrowthDataPoint]
    retention_trend: List[RetentionDataPoint]
    mastery_distribution: Dict[str, int]
    weekly_activity: List[Dict[str, Any]]
    weakest_words: List[Dict[str, Any]]
    strongest_words: List[Dict[str, Any]]

# --- Achievements Schemas ---
class AchievementOut(BaseModel):
    id: int
    code: str
    name: str
    description: str
    icon: str
    category: str
    xp_reward: int
    target_count: int
    progress: int = 0
    is_unlocked: bool = False
    unlocked_at: Optional[datetime] = None

# --- Dashboard Schemas ---
class MemoryHealthToday(BaseModel):
    strong_count: int
    attention_count: int
    at_risk_count: int

class DashboardResponse(BaseModel):
    user: UserOut
    words_learned: int
    words_mastered: int
    words_due_today: int
    high_risk_words_count: int
    retention_score: float
    current_streak: int
    daily_goal_target: int
    daily_goal_completed: int
    xp: int
    level: int
    memory_health: MemoryHealthToday
    recent_activity: List[Dict[str, Any]]
    recommendations: List[Dict[str, Any]]
    todays_plan: Dict[str, Any]
