export interface User {
  id: number;
  name: string;
  email: string;
  native_language: string;
  target_language: string;
  vocabulary_level: string;
  learning_goal: string;
  daily_word_goal: number;
  interests: string[];
  xp: number;
  level: number;
  streak: number;
  created_at: string;
}

export interface Mnemonic {
  id: number;
  vocabulary_id: number;
  mnemonic_type: string;
  title: string;
  content: string;
  visual_cue?: string;
  interest_tag?: string;
  helpful_count: number;
  unhelpful_count: number;
}

export interface Vocabulary {
  id: number;
  word: string;
  phonetic?: string;
  part_of_speech: string;
  simple_meaning: string;
  detailed_meaning: string;
  example_sentence: string;
  context_scenario: string;
  difficulty: string;
  topic: string;
  synonyms: string[];
  antonyms: string[];
  audio_url?: string;
  mnemonics?: Mnemonic[];
}

export interface MemoryJourneyItem {
  event: string;
  date: string;
  details: string;
}

export interface UserVocabulary {
  id: number;
  user_id: number;
  vocabulary_id: number;
  status: 'new' | 'learning' | 'difficult' | 'at_risk' | 'mastered';
  repetitions: number;
  ease_factor: number;
  interval_days: number;
  stability: number;
  forgetting_risk: number;
  last_reviewed_at?: string;
  next_review_at?: string;
  total_reviews: number;
  successful_recalls: number;
  failed_recalls: number;
  mastery_level: number;
  personal_notes?: string;
  memory_journey?: MemoryJourneyItem[];
  vocabulary: Vocabulary;
}

export interface WordDetail {
  user_vocab: UserVocabulary;
  active_mnemonic?: Mnemonic;
  alternative_mnemonics: Mnemonic[];
  recent_reviews: {
    rating: string;
    quality_score: number;
    was_correct: boolean;
    response_time_ms: number;
    reviewed_at: string;
  }[];
  memory_dna_fit: {
    visual_index?: string;
    context_index?: string;
    recommended_recall_style?: string;
  };
}

export interface ReviewQueueItem {
  vocabulary_id: number;
  word: string;
  phonetic?: string;
  part_of_speech: string;
  simple_meaning: string;
  detailed_meaning: string;
  example_sentence: string;
  difficulty: string;
  topic: string;
  synonyms: string[];
  antonyms: string[];
  audio_url?: string;
  forgetting_risk: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  due_reason: string;
  question_type: 'multiple_choice' | 'type_word' | 'fill_blank' | 'sentence_completion' | 'context_scenario';
  quiz_options?: string[];
  quiz_prompt?: string;
  correct_answer?: string;
  active_mnemonic?: Mnemonic;
}

export interface ReviewTodayResponse {
  queue: ReviewQueueItem[];
  total_due: number;
  high_risk_count: number;
  recommended_minutes: number;
}

export interface ReviewResult {
  user_vocabulary_id: number;
  vocabulary_id: number;
  word: string;
  rating: string;
  old_interval: number;
  new_interval: number;
  old_ease_factor: number;
  new_ease_factor: number;
  next_review_at: string;
  forgetting_risk: number;
  status: string;
  xp_earned: number;
  is_mastered: boolean;
}

export interface MemoryDNA {
  visual_score: number;
  context_score: number;
  association_score: number;
  practice_score: number;
  balanced_score: number;
  primary_archetype: string;
  secondary_archetype: string;
  signals_analyzed: number;
  strengths: string[];
  weaknesses: string[];
  recommendation_notes: string;
  updated_at: string;
}

export interface ForgettingRadarWord {
  vocabulary_id: number;
  word: string;
  part_of_speech: string;
  simple_meaning: string;
  forgetting_risk: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  days_since_last_review: number;
  interval_days: number;
  ease_factor: number;
  successful_recalls: number;
  failed_recalls: number;
  status: string;
}

export interface ForgettingRadarResponse {
  critical_words: ForgettingRadarWord[];
  high_risk_words: ForgettingRadarWord[];
  medium_risk_words: ForgettingRadarWord[];
  low_risk_words: ForgettingRadarWord[];
  overall_retention_score: number;
  predicted_forgetting_rate_7d: number;
}

export interface RescueStartResponse {
  vocabulary_id: number;
  word: string;
  part_of_speech: string;
  phonetic?: string;
  simple_explanation: string;
  root_breakdown: string;
  fresh_mnemonic: {
    title: string;
    content: string;
    visual_cue?: string;
    interest_tag?: string;
  };
  context_example: {
    scenario: string;
    context_sentence: string;
    collocations: string[];
    nuance_explanation: string;
  };
  active_recall_question: {
    prompt: string;
    hint: string;
    expected_concept: string;
  };
  mini_quiz: {
    question: string;
    options: string[];
    correct_index: number;
  };
}

export interface ContextSwitchResponse {
  vocabulary_id: number;
  word: string;
  scenario: string;
  context_sentence: string;
  collocations: string[];
  nuance_explanation: string;
  dialogue_snippet: string;
}

export interface MemoryStoryResponse {
  title: string;
  story_text: string;
  words_included: string[];
  moral_hook: string;
  memory_anchor: string;
}

export interface CoachChatResponse {
  reply: string;
  suggested_actions: { label: string; action: string }[];
  suggested_words_to_review?: { word: string; status: string }[];
}

export interface GrowthDataPoint {
  date: string;
  words_learned: number;
  words_mastered: number;
}

export interface RetentionDataPoint {
  day: string;
  retention_rate: number;
  reviews_count: number;
}

export interface AnalyticsResponse {
  total_words: number;
  words_mastered: number;
  words_learning: number;
  words_at_risk: number;
  retention_rate: number;
  current_streak: number;
  total_xp: number;
  accuracy_percentage: number;
  growth_history: GrowthDataPoint[];
  retention_trend: RetentionDataPoint[];
  mastery_distribution: Record<string, number>;
  weekly_activity: { day: string; reviews: number; accuracy: number; xp: number }[];
  weakest_words: { id: number; word: string; simple_meaning: string; failed_recalls: number; forgetting_risk: number; status: string }[];
  strongest_words: { id: number; word: string; simple_meaning: string; successful_recalls: number; interval_days: number; status: string }[];
}

export interface Achievement {
  id: number;
  code: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  xp_reward: number;
  target_count: number;
  progress: number;
  is_unlocked: boolean;
  unlocked_at?: string;
}

export interface MemoryHealthToday {
  strong_count: number;
  attention_count: number;
  at_risk_count: number;
}

export interface DashboardResponse {
  user: User;
  words_learned: number;
  words_mastered: number;
  words_due_today: number;
  high_risk_words_count: number;
  retention_score: number;
  current_streak: number;
  daily_goal_target: number;
  daily_goal_completed: number;
  xp: number;
  level: number;
  memory_health: MemoryHealthToday;
  recent_activity: {
    id: number;
    word: string;
    rating: string;
    was_correct: boolean;
    time_ago: string;
    type: string;
  }[];
  recommendations: {
    id: number;
    category: string;
    title: string;
    description: string;
    action_link: string;
    priority: string;
  }[];
  todays_plan: {
    title: string;
    new_words: number;
    smart_reviews: number;
    rescue_words: number;
    ai_story_minutes: number;
    estimated_total_minutes: number;
    words_completed_today: number;
    target_words: number;
  };
}

export interface WordRecapItem {
  vocabulary_id: number;
  word: string;
  phonetic?: string;
  part_of_speech: string;
  simple_meaning: string;
  detailed_meaning: string;
  example_sentence: string;
  topic: string;
  difficulty: string;
  audio_url?: string;
  status: string;
  mastery_level: number;
  forgetting_risk: number;
  mnemonic_title?: string;
  mnemonic_content?: string;
  last_reviewed_at?: string;
}

export interface DayRecapGroup {
  day_index: number;
  date: string;
  label: string;
  formatted_date: string;
  words_count: number;
  retention_rate: number;
  words: WordRecapItem[];
}

export interface DailyRecapSummary {
  total_days_active: number;
  total_words_learned: number;
  total_mastered: number;
  current_streak: number;
}

export interface DailyRecapResponse {
  summary: DailyRecapSummary;
  days: DayRecapGroup[];
}

export interface RecapQuizItem {
  vocabulary_id: number;
  word: string;
  phonetic?: string;
  simple_meaning: string;
  example_sentence: string;
  audio_url?: string;
  question_type: string;
  quiz_prompt: string;
  correct_answer: string;
  quiz_options: string[];
  mnemonic_hook?: string;
}

export interface RecapStoryResponse {
  day_label: string;
  story_title: string;
  story_text: string;
  words_included: string[];
  moral_hook: string;
}

