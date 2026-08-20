import os
import json
import logging
from typing import Dict, Any, List, Optional
from app.core.config import settings
from app.ai.fallback_engine import FallbackAIEngine

logger = logging.getLogger(__name__)

# Try importing google.generativeai if available
try:
    import google.generativeai as genai
    HAS_GENAI = True
    if settings.GEMINI_API_KEY:
        genai.configure(api_key=settings.GEMINI_API_KEY)
except Exception as e:
    HAS_GENAI = False
    logger.warning(f"Google Generative AI not configured: {e}")

class GeminiAIClient:
    """
    Handles communication with Google Gemini API with seamless fallback.
    """

    @classmethod
    async def generate_mnemonic(
        cls,
        word: str,
        simple_meaning: str,
        interests: List[str] = None,
        mnemonic_type: str = "word_association",
        modifier: str = "default"
    ) -> Dict[str, Any]:
        """
        Generates a personalized mnemonic using Gemini, falling back to local engine.
        """
        interests_str = ", ".join(interests) if interests else "Technology, Science, Daily Life"
        
        if HAS_GENAI and settings.GEMINI_API_KEY:
            try:
                model = genai.GenerativeModel("gemini-1.5-flash")
                prompt = (
                    f"You are a master Memory Scientist and EdTech creator for LexiMind AI.\n"
                    f"Generate an unforgettable mnemonic technique for the word: '{word}' (Definition: {simple_meaning}).\n"
                    f"User's primary interests: {interests_str}.\n"
                    f"Mnemonic Type: {mnemonic_type}.\n"
                    f"Style Modifier: {modifier}.\n\n"
                    f"Return ONLY a valid JSON object with the following keys:\n"
                    f"- title: A punchy 3-7 word title for the mnemonic\n"
                    f"- content: The detailed mnemonic memory technique (2-4 sentences)\n"
                    f"- visual_cue: A vivid sensory/visual scene description to imagine\n"
                    f"- interest_tag: The interest topic used (e.g. Cricket, Tech, etc.)\n"
                )
                response = model.generate_content(prompt)
                text = response.text.strip()
                if "```json" in text:
                    text = text.split("```json")[1].split("```")[0].strip()
                elif "```" in text:
                    text = text.split("```")[1].split("```")[0].strip()
                data = json.loads(text)
                return {
                    "title": data.get("title", f"AI Memory Link for '{word.capitalize()}'"),
                    "content": data.get("content", ""),
                    "visual_cue": data.get("visual_cue", ""),
                    "mnemonic_type": mnemonic_type,
                    "interest_tag": data.get("interest_tag", interests[0] if interests else "General")
                }
            except Exception as e:
                logger.error(f"Gemini API error during mnemonic generation: {e}")

        # Fallback to local intelligent generator
        return FallbackAIEngine.generate_mnemonic(
            word=word,
            interests=interests,
            mnemonic_type=mnemonic_type,
            modifier=modifier
        )

    @classmethod
    async def generate_context_switch(cls, word: str, scenario: str) -> Dict[str, Any]:
        """
        Generates realistic domain-specific context switch for a vocabulary word.
        """
        if HAS_GENAI and settings.GEMINI_API_KEY:
            try:
                model = genai.GenerativeModel("gemini-1.5-flash")
                prompt = (
                    f"Create an authentic vocabulary context switch for the word '{word}' in the scenario: '{scenario}'.\n"
                    f"Return ONLY valid JSON with keys:\n"
                    f"- context_sentence: A natural, professional sentence showcasing the word in {scenario}\n"
                    f"- collocations: A list of 3 natural collocations or phrases with the word\n"
                    f"- nuance_explanation: 1-2 sentences explaining the nuance in {scenario}\n"
                    f"- dialogue_snippet: A 2-line conversational dialogue demonstrating the usage\n"
                )
                response = model.generate_content(prompt)
                text = response.text.strip()
                if "```json" in text:
                    text = text.split("```json")[1].split("```")[0].strip()
                elif "```" in text:
                    text = text.split("```")[1].split("```")[0].strip()
                data = json.loads(text)
                return {
                    "vocabulary_id": 0,
                    "word": word,
                    "scenario": scenario,
                    "context_sentence": data.get("context_sentence", ""),
                    "collocations": data.get("collocations", []),
                    "nuance_explanation": data.get("nuance_explanation", ""),
                    "dialogue_snippet": data.get("dialogue_snippet", "")
                }
            except Exception as e:
                logger.error(f"Gemini context switch error: {e}")

        return FallbackAIEngine.generate_context_switch(word=word, scenario=scenario)

    @classmethod
    async def generate_memory_story(
        cls,
        words: List[str],
        theme: str = "Sci-Fi & Adventure",
        modifier: str = "default"
    ) -> Dict[str, Any]:
        """
        Generates a coherent short story linking multiple difficult words.
        """
        if HAS_GENAI and settings.GEMINI_API_KEY:
            try:
                model = genai.GenerativeModel("gemini-1.5-flash")
                words_str = ", ".join(words)
                prompt = (
                    f"Write a memorable short story (4-6 sentences) incorporating all of these target vocabulary words: {words_str}.\n"
                    f"Theme: {theme}. Style modifier: {modifier}.\n"
                    f"Capitalize or bold the target words when they appear.\n"
                    f"Return ONLY valid JSON with keys:\n"
                    f"- title: Story title\n"
                    f"- story_text: The complete story with highlighted words\n"
                    f"- moral_hook: A 1-sentence mnemonic takeaway connecting the words\n"
                    f"- memory_anchor: A brief anchor tag\n"
                )
                response = model.generate_content(prompt)
                text = response.text.strip()
                if "```json" in text:
                    text = text.split("```json")[1].split("```")[0].strip()
                elif "```" in text:
                    text = text.split("```")[1].split("```")[0].strip()
                data = json.loads(text)
                return {
                    "title": data.get("title", f"Memory Chronicle: {words[0].capitalize()}"),
                    "story_text": data.get("story_text", ""),
                    "words_included": words,
                    "moral_hook": data.get("moral_hook", ""),
                    "memory_anchor": data.get("memory_anchor", "")
                }
            except Exception as e:
                logger.error(f"Gemini memory story error: {e}")

        return FallbackAIEngine.generate_memory_story(words=words, theme=theme, modifier=modifier)

    @classmethod
    async def chat_with_coach(
        cls,
        user_message: str,
        user_name: str,
        user_level: str,
        interests: List[str],
        at_risk_words: List[str],
        mastered_count: int,
        due_count: int
    ) -> Dict[str, Any]:
        """
        AI Vocabulary Coach conversational agent.
        """
        if HAS_GENAI and settings.GEMINI_API_KEY:
            try:
                model = genai.GenerativeModel("gemini-1.5-flash")
                prompt = (
                    f"You are the LexiMind AI Personal Vocabulary Coach & Learning Scientist.\n"
                    f"Learner Context:\n"
                    f"- Name: {user_name}\n"
                    f"- Level: {user_level}\n"
                    f"- Interests: {', '.join(interests) if interests else 'General'}\n"
                    f"- Words Due Today: {due_count}\n"
                    f"- Words Mastered: {mastered_count}\n"
                    f"- High Risk / At Risk Words: {', '.join(at_risk_words) if at_risk_words else 'None'}\n\n"
                    f"User says: '{user_message}'\n\n"
                    f"Provide an encouraging, intelligent, pedagogically sound response. Give concrete memory strategies.\n"
                    f"Return ONLY valid JSON with keys:\n"
                    f"- reply: The formatted reply string (markdown allowed)\n"
                    f"- suggested_actions: List of 2-3 action objects like [{{\"label\": \"Review Due Words\", \"action\": \"/review\"}}]\n"
                )
                response = model.generate_content(prompt)
                text = response.text.strip()
                if "```json" in text:
                    text = text.split("```json")[1].split("```")[0].strip()
                elif "```" in text:
                    text = text.split("```")[1].split("```")[0].strip()
                data = json.loads(text)
                return {
                    "reply": data.get("reply", "Let's work on strengthening your vocabulary pathways!"),
                    "suggested_actions": data.get("suggested_actions", [
                        {"label": "Start Smart Review", "action": "/review"},
                        {"label": "Explore Mnemonics", "action": "/mnemonics"}
                    ]),
                    "suggested_words_to_review": [{"word": w, "status": "At Risk"} for w in at_risk_words[:3]]
                }
            except Exception as e:
                logger.error(f"Gemini Coach chat error: {e}")

        return FallbackAIEngine.generate_coach_reply(
            user_message=user_message,
            user_name=user_name,
            at_risk_words=at_risk_words,
            mastered_count=mastered_count,
            due_count=due_count
        )
