import math
import datetime
from typing import Tuple, Dict, Any

class SpacedRepetitionEngine:
    """
    Enhanced SM-2 (SuperMemo 2) Spaced Repetition Engine combined with
    Ebbinghaus Exponential Forgetting Curve modeling.
    """

    @staticmethod
    def calculate_sm2(
        rating: str,
        current_repetitions: int,
        current_interval: float,
        current_ease_factor: float
    ) -> Tuple[int, float, float, int]:
        """
        Calculates next repetitions count, interval in days, new ease factor, and quality score.
        Ratings:
          - again: Quality 1 (Complete blackout / reset)
          - hard:  Quality 3 (Correct with significant hesitation)
          - good:  Quality 4 (Correct with moderate effort)
          - easy:  Quality 5 (Instant, effortless recall)
        """
        rating_map = {
            "again": 1,
            "hard": 3,
            "good": 4,
            "easy": 5
        }
        quality = rating_map.get(rating.lower(), 4)

        # 1. Update Ease Factor
        # EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
        new_ef = current_ease_factor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
        if new_ef < 1.3:
            new_ef = 1.3
        elif new_ef > 3.2:
            new_ef = 3.2

        # 2. Update Repetitions and Interval
        if quality < 3:
            # Failed recall -> Lapse
            new_repetitions = 0
            new_interval = 0.5  # 12 hours for prompt review
        else:
            new_repetitions = current_repetitions + 1
            if new_repetitions == 1:
                new_interval = 1.0 if quality != 5 else 2.0
            elif new_repetitions == 2:
                new_interval = 3.0 if quality != 5 else 5.0
            else:
                multiplier = new_ef
                if quality == 3:  # Hard
                    multiplier = max(1.2, new_ef * 0.85)
                elif quality == 5:  # Easy
                    multiplier = new_ef * 1.3
                new_interval = round(current_interval * multiplier, 1)

        return new_repetitions, new_interval, round(new_ef, 2), quality

    @staticmethod
    def calculate_forgetting_risk(
        last_reviewed_at: datetime.datetime,
        interval_days: float,
        ease_factor: float,
        failed_recalls: int = 0
    ) -> Tuple[float, str]:
        """
        Estimates the memory decay risk using an exponential retention model:
        Retention R = exp(- (days_elapsed) / (Stability * (EF / 2.5)))
        Risk = 1.0 - R
        Risk levels:
          - LOW: < 30%
          - MEDIUM: 30% - 65%
          - HIGH: 65% - 85%
          - CRITICAL: > 85%
        """
        if not last_reviewed_at:
            return 0.85, "CRITICAL"

        now = datetime.datetime.utcnow()
        elapsed_seconds = (now - last_reviewed_at).total_seconds()
        elapsed_days = max(0.01, elapsed_seconds / 86400.0)

        # Stability is tied to the current SM-2 scheduled interval
        stability = max(0.8, interval_days)
        
        # Lapse penalty increases decay rate if words have failed recalls
        lapse_penalty = 1.0 + (min(failed_recalls, 5) * 0.15)
        
        effective_half_life = (stability * (ease_factor / 2.5)) / lapse_penalty
        retention = math.exp(-elapsed_days / max(0.5, effective_half_life))
        
        risk = max(0.05, min(0.99, 1.0 - retention))

        if risk < 0.30:
            level = "LOW"
        elif risk < 0.65:
            level = "MEDIUM"
        elif risk < 0.85:
            level = "HIGH"
        else:
            level = "CRITICAL"

        return round(risk, 2), level

    @staticmethod
    def get_due_reason(risk: float, interval: float, repetitions: int, last_rating: str) -> str:
        """
        Generates an educational, transparent rationale for why a card is queued.
        """
        if risk >= 0.85:
            return f"Critical memory decay detected ({int(risk*100)}% risk). Rapid intervention prevents total lapse."
        if risk >= 0.65:
            return f"High forgetting risk ({int(risk*100)}%). Due for optimal spaced repetition reinforcement."
        if repetitions == 0:
            return "Initial active recall session to consolidate new neural pathway."
        if last_rating == "hard":
            return "Prior recall required high effort; scheduled for an accelerated check-in."
        return f"Scheduled standard SM-2 interval expansion (every {interval} days) for long-term storage."
