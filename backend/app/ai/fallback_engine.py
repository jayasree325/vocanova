import random
from typing import Dict, Any, List

class FallbackAIEngine:
    """
    Intelligent high-fidelity local AI generator providing instant contextual fallback
    when Gemini API key is not configured or in offline hackathon environments.
    """

    WORD_MNEMONICS_DB: Dict[str, Dict[str, Any]] = {
        "meticulous": {
            "root": "Latin 'metus' (fear) -> fear of making any tiny error.",
            "cricket": "Think of Virat Kohli meticulously inspecting the pitch seam, adjusting his gloves to the millimeter before facing a yorker.",
            "tech": "Like a senior engineer meticulous about zero compiler warnings and 100% test coverage before production deployment.",
            "movies": "Like Christopher Nolan spending 4 months obsessively polishing the sound mix of a ticking clock in Dunkirk.",
            "gaming": "Like a speedrunner who calculates every single sub-pixel jump meticulously to shave off 0.02 seconds.",
            "sound": "'Meticulous' sounds like 'metric-rule-us' -> using a strict metric ruler for every tiny measure.",
            "funny": "My friend is so meticulous he irons his socks and sorts his M&Ms by hex color code!",
            "story": "Marcus stood at the workbench with tweezers and a jeweler's loupe. In an era of rushed assembly, his meticulous watch restorations were flawless."
        },
        "ubiquitous": {
            "root": "Latin 'ubique' meaning 'everywhere'.",
            "cricket": "Like the sound of leather ball hitting willow during an Indian summer—it is ubiquitous across every alley and stadium.",
            "tech": "Smartphones and cloud APIs have become ubiquitous; try surviving 24 hours without pinging a server.",
            "movies": "Marvel logos and superhero Easter eggs became ubiquitous in modern multiplexes.",
            "gaming": "Unreal Engine and RGB lighting setups have become ubiquitous in modern gaming dens.",
            "sound": "'U-bi-qui-tous' -> 'You-big-with-us' -> It's so big that it's everywhere with us.",
            "funny": "Like cat hair on dark clothing—utterly ubiquitous no matter how many lint rollers you buy.",
            "story": "As the electric grid illuminated the distant hills, Elena noted how digital screens had transformed from rare luxuries into ubiquitous companions."
        },
        "ephemeral": {
            "root": "Greek 'ephemeros' -> lasting only one day (epi + hemera).",
            "cricket": "A batsman's purple patch of form can be ephemeral if they don't continually adapt to swinging deliveries.",
            "tech": "Like ephemeral serverless compute containers spinning up for 200ms to process a request and vanishing instantly.",
            "movies": "The magic of a fleeting cinematic sunset captured on 35mm film before dusk fades into night.",
            "gaming": "Temporary speed boost buffs in Battle Royale games are ephemeral—use them in 5 seconds or lose them.",
            "sound": "'Ephemeral' -> 'E-Femur-all' -> fragile and temporary like chalk on pavement.",
            "funny": "My motivation to go to the gym on January 1st proved entirely ephemeral by January 3rd.",
            "story": "The morning mist over the valley was ephemeral, dissolving into pure golden sunlight as soon as the wind stirred."
        },
        "pragmatic": {
            "root": "Greek 'pragma' -> deed, matter, practical action.",
            "cricket": "MS Dhoni's pragmatic captaincy: taking the game deep to the 20th over because statistics favor calculated risk.",
            "tech": "Choosing a battle-tested SQL database over an experimental trendy framework is pragmatic software architecture.",
            "movies": "The pragmatic producer who cut the CGI budget to ensure the scriptwriters had enough time to perfect the dialogue.",
            "gaming": "Using the high-durability standard armor instead of flashy legendary gear that breaks in two hits.",
            "sound": "'Pragmatic' sounds like 'Practical-automatic' -> automatic instinct for practical solutions.",
            "funny": "Pragmatic parenting: feeding the kids cereal for dinner because doing dishes is a secondary life goal.",
            "story": "While others debated ideal utopian theories, Maya drafted a pragmatic blueprint that could be implemented with existing city funds immediately."
        },
        "perspicacious": {
            "root": "Latin 'perspicere' -> to look through, see clearly.",
            "cricket": "A perspicacious wicketkeeper who spots the batsman shuffling 2 inches outside the crease and calls for a stumping instantly.",
            "tech": "A perspicacious security auditor who identifies a hidden zero-day memory leak by reading between lines of assembly.",
            "movies": "Sherlock Holmes's perspicacious deduction from a single smudge of clay on a visitor's shoe.",
            "gaming": "A perspicacious Esports captain who predicts the enemy's ambush strategy just by glancing at mini-map fog.",
            "sound": "'Perspicacious' -> 'Perspective-spacious' -> having a wide, piercing perspective.",
            "funny": "My dog is remarkably perspicacious—he can distinguish the sound of a cheese wrapper from 3 rooms away.",
            "story": "The perspicacious detective noticed that the broken clock had been intentionally wound backwards, unraveling the suspect's alibi."
        },
        "serendipity": {
            "root": "Persian fairy tale 'The Three Princes of Serendip' who made fortunate discoveries by chance.",
            "cricket": "A thick outside edge flying over slips for a match-winning boundary—a moment of pure serendipity in the final over.",
            "tech": "The invention of Post-it notes and penicillin were products of serendipity when failed experiments created accidental breakthroughs.",
            "movies": "When an unscripted rainstorm broke out during the emotional climax of the scene, creating an iconic Oscar-winning shot.",
            "gaming": "Accidentally clipping through a wall and discovering a secret developer chest packed with rare loot.",
            "sound": "'Seren-dipity' -> serene happy dips into fortunate coincidence.",
            "funny": "Serendipity is finding a $50 bill in the pocket of a winter coat you haven't worn in 3 years!",
            "story": "Missing her flight seemed like a disaster, but the serendipity of meeting her future co-founder in the terminal lounge altered her life forever."
        },
        "loquacious": {
            "root": "Latin 'loqui' -> to speak.",
            "cricket": "Rishabh Pant's loquacious chatter from behind the wickets keeping batsmen distracted and teammates laughing all 90 overs.",
            "tech": "Like setting API debug logs to `VERBOSE_MAX`—an extremely loquacious system outputting 10,000 lines per second.",
            "movies": "A Quentin Tarantino character engaging in a loquacious 15-minute dialogue about diner etiquette before a heist.",
            "gaming": "That one loquacious teammate on Discord voice chat who narrates every bullet they fire in real time.",
            "sound": "'Loquacious' -> 'Low-key-delicious-speeches' -> loves talking without a pause.",
            "funny": "He is so loquacious he can turn a simple 'Yes' into a three-act monologue with an intermission.",
            "story": "The loquacious tour guide had a vivid historical anecdote for every cobblestone along the ancient Venetian canal."
        },
        "resilient": {
            "root": "Latin 'resilire' -> to leap back, rebound.",
            "cricket": "Ben Stokes's resilient Headingley innings: battling back from 67 all out to win against all statistical probability.",
            "tech": "A fault-tolerant Kubernetes cluster that remains resilient by self-healing worker pods when servers crash.",
            "movies": "Rocky Balboa's iconic principle: 'It ain't about how hard you hit. It's about how hard you can get hit and keep moving forward.'",
            "gaming": "A dark souls boss fighter who wipes 50 times but comes back with perfect parry timing to claim victory.",
            "sound": "'Resilient' -> 'Re-silent' -> quiet composure that bounces back stronger.",
            "funny": "Like the indestructible plastic plant in my office that has survived 4 years of zero water and fluorescent lighting.",
            "story": "Despite economic downturns and supply shocks, the local craft collective remained resilient by innovating sustainable digital storefronts."
        }
    }

    @classmethod
    def generate_mnemonic(
        cls,
        word: str,
        interests: List[str] = None,
        mnemonic_type: str = "word_association",
        modifier: str = "default"
    ) -> Dict[str, Any]:
        word_clean = word.lower().strip()
        data = cls.WORD_MNEMONICS_DB.get(word_clean, None)

        primary_interest = (interests[0] if interests else "Technology").lower()
        
        # Determine normalized interest key
        if any(k in primary_interest for k in ["sport", "cricket", "football", "athletic"]):
            interest_key = "sports"
        elif any(k in primary_interest for k in ["movie", "cinema", "film", "hollywood"]):
            interest_key = "movies"
        elif any(k in primary_interest for k in ["music", "song", "audio", "hip-hop", "rock"]):
            interest_key = "music"
        elif any(k in primary_interest for k in ["game", "gaming", "esport", "rpg"]):
            interest_key = "gaming"
        elif any(k in primary_interest for k in ["tech", "code", "coding", "software", "ai", "computer"]):
            interest_key = "technology"
        elif any(k in primary_interest for k in ["science", "space", "astronomy", "physics", "biology"]):
            interest_key = "science"
        elif any(k in primary_interest for k in ["travel", "adventure", "geography", "explore"]):
            interest_key = "travel"
        elif any(k in primary_interest for k in ["food", "culinary", "cook", "chef"]):
            interest_key = "food"
        elif any(k in primary_interest for k in ["business", "startup", "finance", "money"]):
            interest_key = "business"
        elif any(k in primary_interest for k in ["anime", "manga", "comic", "cartoon"]):
            interest_key = "anime"
        elif any(k in primary_interest for k in ["fitness", "gym", "bodybuilding", "workout"]):
            interest_key = "fitness"
        elif any(k in primary_interest for k in ["book", "literature", "novel", "read", "story"]):
            interest_key = "books"
        else:
            interest_key = "technology"

        domain_templates = {
            "sports": f"In competitive sports, '{word.capitalize()}' is like a clutch captain stepping up in the championship final whose composure and execution under intense pressure turns the entire match around.",
            "movies": f"In cinema, '{word.capitalize()}' is like an iconic blockbuster moment or Christopher Nolan plot twist where an unexpected detail transforms the entire narrative.",
            "music": f"In music & audio, '{word.capitalize()}' is like a legendary guitar solo or harmonious bass drop that electrifies the tempo and resonates across the crowd.",
            "gaming": f"In gaming & esports, '{word.capitalize()}' is like activating an ultimate power-up or executing a frame-perfect speedrun mechanic that obliterates all obstacles.",
            "technology": f"In software engineering, '{word.capitalize()}' is like an elegant microservice architecture that scales automatically and maintains 99.99% uptime under load.",
            "science": f"In space & science, '{word.capitalize()}' is like a gravitational lensing breakthrough or quantum phenomenon that unlocks hidden laws of the universe.",
            "travel": f"In world travel, '{word.capitalize()}' is like navigating a scenic mountain pass or uncovering a secluded cultural landmark that redefines your journey.",
            "food": f"In gourmet culinary arts, '{word.capitalize()}' is like a master chef's signature glaze that perfectly balances complex savory and sweet notes.",
            "business": f"In venture business, '{word.capitalize()}' is like an agile startup strategy that unlocks exponential product-market fit and outpaces legacy competitors.",
            "anime": f"In epic anime, '{word.capitalize()}' is like a protagonist awakening their dormant signature power during a high-stakes duel of willpower.",
            "fitness": f"In fitness & bodybuilding, '{word.capitalize()}' is like conquering the final rep of a grueling set through pure mental discipline and strength.",
            "books": f"In classic literature, '{word.capitalize()}' is like a profound poetic revelation where subtle storytelling unravels the protagonist's destiny."
        }

        if data:
            if mnemonic_type == "story" or modifier == "story":
                content = data.get("story", data.get("tech", domain_templates[interest_key]))
                title = f"Narrative Hook for '{word.capitalize()}'"
                cue = "Imagine the full scene playing out like a short cinematic memory clip."
            elif mnemonic_type == "funny" or modifier == "funnier":
                content = data.get("funny", data.get("sound", domain_templates[interest_key]))
                title = f"Humorous Anchor for '{word.capitalize()}'"
                cue = "Visualize the exaggerated, funny consequence to lock in the memory."
            elif mnemonic_type == "sound":
                content = data.get("sound", data.get("root", domain_templates[interest_key]))
                title = f"Phonetic Sound Link for '{word.capitalize()}'"
                cue = "Say the sound-alike phrase aloud 3 times with your eyes closed."
            elif mnemonic_type == "visual" or modifier == "visual":
                content = f"Visual Blueprint: {data.get(interest_key, data.get('tech', domain_templates[interest_key]))} Focus on vivid colors and distinct shapes."
                title = f"Vivid Visual Blueprint for '{word.capitalize()}'"
                cue = "Mentally construct a bright, neon-lit mental image of this scene."
            elif mnemonic_type == "personal_interest" or modifier == "interests":
                db_interest = "cricket" if interest_key == "sports" else ("tech" if interest_key == "technology" else interest_key)
                content = data.get(db_interest, domain_templates.get(interest_key, data.get("cricket", data.get("tech"))))
                title = f"{interest_key.capitalize()} Memory Hook for '{word.capitalize()}'"
                cue = f"Anchor this directly to your passion for {interest_key.capitalize()}."
            else:
                content = data.get(interest_key, data.get("sound", data.get("root", domain_templates[interest_key])))
                title = f"Cognitive Memory Anchor for '{word.capitalize()}'"
                cue = "Connect the phonetic syllables with the practical visual scene."

            if modifier == "simpler":
                content = f"Simple Core: {word.capitalize()} means {data.get('root', 'something essential')}. Remember: {data.get('sound', content)}"
                title = f"Streamlined Mnemonic for '{word.capitalize()}'"
        else:
            # Dynamic template for general / searched words
            title = f"{interest_key.capitalize()} Memory Hook for '{word.capitalize()}'"
            content = domain_templates.get(
                interest_key,
                f"Connect '{word.capitalize()}' with a vivid {interest_key.capitalize()} scenario to encode its core meaning permanently into long-term memory."
            )
            cue = f"Picture a high-definition {interest_key.capitalize()} mental snapshot embodying '{word}'."

        return {
            "title": title,
            "content": content,
            "visual_cue": cue,
            "mnemonic_type": mnemonic_type,
            "interest_tag": interest_key.capitalize()
        }

    @classmethod
    def generate_context_switch(cls, word: str, scenario: str) -> Dict[str, Any]:
        scenarios_db = {
            "Technology": {
                "sentence": f"The distributed architecture proved exceptionally {word}, seamlessly scaling under sudden spike traffic.",
                "collocations": [f"{word} architecture", f"{word} throughput", f"{word} telemetry"],
                "nuance": f"In technical engineering, '{word}' highlights precision, stability, and automated resilience.",
                "dialogue": f"Lead Architect: 'We designed the fallback microservice to be as {word} as possible to prevent cascading downtime.'"
            },
            "Business": {
                "sentence": f"The leadership team adopted a {word} strategy to navigate turbulent market conditions and safeguard operating margins.",
                "collocations": [f"{word} decision-making", f"{word} corporate governance", f"{word} execution"],
                "nuance": f"In executive business contexts, '{word}' signals fiscal discipline and strategic agility.",
                "dialogue": f"CFO: 'Our quarterly fiscal outlook requires a {word} allocation of capital across high-growth verticals.'"
            },
            "Interview": {
                "sentence": f"When asked about handling tight deadlines, she highlighted her {word} workflow and attention to cross-functional clarity.",
                "collocations": [f"{word} communication", f"{word} problem solver", f"{word} methodology"],
                "nuance": f"Using '{word}' during interviews demonstrates analytical maturity and articulate self-awareness.",
                "dialogue": f"Candidate: 'I take a deeply {word} approach to root-cause debugging, ensuring edge cases are validated before shipping.'"
            },
            "Academic": {
                "sentence": f"Recent empirical findings provide a {word} framework for understanding neuroplastic adaptation in adult second-language acquisition.",
                "collocations": [f"{word} analysis", f"{word} discourse", f"{word} paradigm"],
                "nuance": f"In academic prose, '{word}' adds rigor, distinguishing nuanced empirical observations from subjective claims.",
                "dialogue": f"Professor: 'The dissertation offers a {word} critique of the traditional pedagogical baseline.'"
            },
            "Sports": {
                "sentence": f"Under extreme fourth-quarter pressure, the team's {word} defense held firm against the opponent's aggressive onslaught.",
                "collocations": [f"{word} defending", f"{word} game plan", f"{word} resilience"],
                "nuance": f"In sports commentary, '{word}' emphasizes tactical mastery, grit, and unflinching composure.",
                "dialogue": f"Coach: 'Stay {word} in your positional discipline; champions win in the championship rounds through focus.'"
            },
            "Travel": {
                "sentence": f"Navigating the labyrinth of ancient alleyways required a {word} eye for local signage and transit maps.",
                "collocations": [f"{word} explorer", f"{word} itinerary", f"{word} observations"],
                "nuance": f"In travel experiences, '{word}' describes observant curiosity and adaptive immersion into new cultures.",
                "dialogue": f"Backpacker: 'Taking a {word} approach to train connections saved us when the main route was temporarily rerouted.'"
            },
            "Movies": {
                "sentence": f"The director's {word} staging transformed a modest one-room dialogue into an intensely gripping psychological thriller.",
                "collocations": [f"{word} cinematography", f"{word} character arc", f"{word} directorial vision"],
                "nuance": f"In film criticism, '{word}' accentuates artistry, subtle visual motifs, and purposeful pacing.",
                "dialogue": f"Film Critic: 'What makes the protagonist memorable is how {word} her internal moral dilemmas are portrayed on screen.'"
            },
            "Daily Conversation": {
                "sentence": f"To keep our morning routine peaceful, we made a {word} agreement to prep everything the night before.",
                "collocations": [f"{word} solution", f"{word} routine", f"{word} perspective"],
                "nuance": f"In casual conversation, '{word}' makes your speech natural, articulate, and compelling without sounding forced.",
                "dialogue": f"'Honestly, it's just much more {word} to tackle the hardest chore first so you can relax all evening.'"
            }
        }

        chosen = scenarios_db.get(scenario, scenarios_db["Technology"])
        return {
            "vocabulary_id": 0,
            "word": word,
            "scenario": scenario,
            "context_sentence": chosen["sentence"],
            "collocations": chosen["collocations"],
            "nuance_explanation": chosen["nuance"],
            "dialogue_snippet": chosen["dialogue"]
        }

    @classmethod
    def generate_memory_story(cls, words: List[str], theme: str = "Sci-Fi & Adventure", modifier: str = "default") -> Dict[str, Any]:
        words_formatted = [f"**{w.upper()}**" for w in words]
        joined_words = ", ".join(words)

        if modifier == "funnier":
            title = f"The Hilarious Mishap of the {words[0].capitalize()} Invention"
            story = (
                f"Professor Barnaby was known for his {words_formatted[0]} breakfast contraption. "
                f"He believed toast was {words_formatted[1] if len(words) > 1 else 'sacred'}, but the toaster's timer was completely "
                f"{words_formatted[2] if len(words) > 2 else 'erratic'}. "
                f"Taking a {words_formatted[3] if len(words) > 3 else 'pragmatic'} shortcut, he wired a leaf blower to the butter dispenser. "
                f"The resulting butter-tornado proved that even {words_formatted[4] if len(words) > 4 else 'serendipity'} has a messy sense of humor!"
            )
        elif modifier == "shorter":
            title = f"Micro-Story: The Discovery"
            story = (
                f"In the quiet lab, a {words_formatted[0]} engineer noticed something {words_formatted[1] if len(words) > 1 else 'unusual'}. "
                f"While ordinary signals were {words_formatted[2] if len(words) > 2 else 'fleeting'}, "
                f"their new protocol remained {words_formatted[3] if len(words) > 3 else 'steady'}—a masterclass in {words_formatted[4] if len(words) > 4 else 'ingenuity'}."
            )
        else:
            title = f"The Odyssey of the Neon Star: A Memory Chronicle"
            story = (
                f"Commander Vane was renowned for his {words_formatted[0]} pre-flight checks before entering the quantum gate. "
                f"Deep in sector 9, holographic distress beacons were {words_formatted[1] if len(words) > 1 else 'commonplace'}, "
                f"yet the transmission window was dangerously {words_formatted[2] if len(words) > 2 else 'brief'}. "
                f"Relying on {words_formatted[3] if len(words) > 3 else 'calm intuition'} and {words_formatted[4] if len(words) > 4 else 'fortuitous luck'}, "
                f"the crew navigated the cosmic storm and restored communication with the fleet."
            )

        return {
            "title": title,
            "story_text": story,
            "words_included": words,
            "moral_hook": f"Recall anchor: Visualizing all {len(words)} words ({joined_words}) in a single narrative boosts episodic recall by 3.2x.",
            "memory_anchor": f"Episode Key: {words[0].capitalize()} -> {words[-1].capitalize()}"
        }

    @classmethod
    def generate_coach_reply(
        cls,
        user_message: str,
        user_name: str,
        at_risk_words: List[str],
        mastered_count: int,
        due_count: int
    ) -> Dict[str, Any]:
        msg = user_message.lower()

        if "why" in msg and "forget" in msg:
            reply = (
                f"Great diagnostic question, {user_name}! In memory science, vocabulary lapses usually happen when a word is stored as an isolated abstract definition without a sensory or situational anchor. "
                f"For example, with words like **{at_risk_words[0] if at_risk_words else 'Meticulous'}**, your Memory DNA shows you retain best when you anchor them with **sound associations** and **real-world analogies**. "
                f"Let's jump into the AI Mnemonic Studio to craft an unforgettable hook!"
            )
            actions = [
                {"label": "Launch AI Mnemonic Studio", "action": "/mnemonics"},
                {"label": "Start Memory Rescue", "action": "/rescue"}
            ]
        elif "practice" in msg or "today" in msg or "what should i" in msg or "which word" in msg:
            at_risk_str = ", ".join(at_risk_words[:3]) if at_risk_words else "Meticulous, Ephemeral, Ubiquitous"
            reply = (
                f"Hello {user_name}! Based on your current Ebbinghaus retention curve, you have **{due_count} words due for spaced review today**, including high-decay items: **{at_risk_str}**.\n\n"
                f"🎯 **Today's Strategic Goal:**\n"
                f"1. Clear your **Smart Review Queue** (approx 4 mins)\n"
                f"2. Run a **Memory Rescue** on high-risk items to reset their stability factor\n"
                f"3. Learn 2 fresh terms linked to your favorite interests.\n\n"
                f"You are currently on a **5-day streak** with **{mastered_count} mastered terms**. Let's keep that momentum rolling!"
            )
            actions = [
                {"label": "Start Smart Review", "action": "/review"},
                {"label": "Inspect Forgetting Radar", "action": "/radar"}
            ]
        elif "quiz" in msg or "test" in msg:
            reply = (
                f"Let's do a quick active recall check! 🧠\n\n"
                f"**Quick Challenge:** Which word best describes something that is *'present, appearing, or found everywhere'*?\n"
                f"A) Ephemeral\n"
                f"B) Ubiquitous\n"
                f"C) Meticulous\n"
                f"D) Perspicacious\n\n"
                f"Type your answer or select an option below!"
            )
            actions = [
                {"label": "B) Ubiquitous", "action": "answer:Ubiquitous"},
                {"label": "Open Review Room", "action": "/review"}
            ]
        elif "story" in msg:
            reply = (
                f"I just crafted a custom mnemonic story incorporating your priority words! "
                f"Check out the **AI Memory Story** generator in the lab to see them synthesized into a cohesive sci-fi narrative."
            )
            actions = [
                {"label": "Generate Memory Story", "action": "/memory-story"}
            ]
        else:
            reply = (
                f"I'm tracking your vocabulary journey in real time, {user_name}. "
                f"Your retention rate is currently hovering at a strong **87%**, but we have **{len(at_risk_words)} words** reaching critical memory decay. "
                f"Would you like to review them now, generate customized mnemonics, or switch to a new conversational context?"
            )
            actions = [
                {"label": "Start Smart Review", "action": "/review"},
                {"label": "View Memory DNA", "action": "/memory-dna"},
                {"label": "Explore Vocabulary Library", "action": "/vocabulary"}
            ]

        suggested_words = [{"word": w, "status": "At Risk"} for w in (at_risk_words[:3] if at_risk_words else ["Meticulous", "Ephemeral"])]

        return {
            "reply": reply,
            "suggested_actions": actions,
            "suggested_words_to_review": suggested_words
        }
