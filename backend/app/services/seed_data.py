import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.models import (
    User, Vocabulary, UserVocabulary, ReviewHistory, Mnemonic,
    MemoryDNA, Achievement, UserAchievement, DailyGoal, Recommendation
)
from app.core.security import get_password_hash

VOCABULARY_DATA = [
    {
        "word": "Meticulous",
        "phonetic": "/məˈtɪk.jə.ləs/",
        "part_of_speech": "adjective",
        "simple_meaning": "Showing great attention to detail; very careful and precise.",
        "detailed_meaning": "Marked by extreme or excessive care in the consideration or treatment of details; finicky and thorough in execution.",
        "example_sentence": "The lead engineer performed a meticulous audit of the cryptographic protocols before authorizing the release.",
        "context_scenario": "Software Engineering & Architecture",
        "difficulty": "Advanced",
        "topic": "Technology & Science",
        "synonyms": ["painstaking", "scrupulous", "punctilious", "fastidious", "rigorous"],
        "antonyms": ["careless", "sloppy", "negligent", "slapdash"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/meticulous-us.mp3"
    },
    {
        "word": "Ubiquitous",
        "phonetic": "/juːˈbɪk.wɪ.təs/",
        "part_of_speech": "adjective",
        "simple_meaning": "Present, appearing, or found everywhere at the same time.",
        "detailed_meaning": "Constantly encountered or widespread in occurrence across modern digital or physical environments.",
        "example_sentence": "Smartphones and high-speed cloud APIs have become ubiquitous in metropolitan life.",
        "context_scenario": "Digital Infrastructure & Society",
        "difficulty": "Intermediate",
        "topic": "Technology & Modern Life",
        "synonyms": ["omnipresent", "pervasive", "universal", "everywhere", "prevalent"],
        "antonyms": ["rare", "scarce", "uncommon", "infrequent"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/ubiquitous-us.mp3"
    },
    {
        "word": "Ephemeral",
        "phonetic": "/ɪˈfem.ər.əl/",
        "part_of_speech": "adjective",
        "simple_meaning": "Lasting for a very short time; fleeting.",
        "detailed_meaning": "Transitory in duration, existing briefly before dissolving or transforming into something else.",
        "example_sentence": "Fame on short-form viral social media is often ephemeral, fading in a matter of hours.",
        "context_scenario": "Media & Philosophy",
        "difficulty": "Advanced",
        "topic": "Human Psychology & Arts",
        "synonyms": ["fleeting", "transitory", "evanescent", "momentary", "transient"],
        "antonyms": ["permanent", "enduring", "eternal", "everlasting"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/ephemeral-us.mp3"
    },
    {
        "word": "Pragmatic",
        "phonetic": "/præɡˈmæt.ɪk/",
        "part_of_speech": "adjective",
        "simple_meaning": "Dealing with things sensibly and realistically based on practical considerations.",
        "detailed_meaning": "Guided by practical experience and tangible consequences rather than idealistic or theoretical dogmas.",
        "example_sentence": "The startup took a pragmatic stance by adopting battle-tested databases instead of experimental frameworks.",
        "context_scenario": "Executive Leadership & Product",
        "difficulty": "Intermediate",
        "topic": "Business & Strategy",
        "synonyms": ["practical", "matter-of-fact", "utilitarian", "hardheaded", "realistic"],
        "antonyms": ["idealistic", "impractical", "dogmatic", "visionary"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/pragmatic-us.mp3"
    },
    {
        "word": "Perspicacious",
        "phonetic": "/ˌpɜː.spɪˈkeɪ.ʃəs/",
        "part_of_speech": "adjective",
        "simple_meaning": "Having a ready insight into and understanding of things; sharp-witted.",
        "detailed_meaning": "Endowed with acute mental discernment and clear vision into complex motives and hidden patterns.",
        "example_sentence": "Thanks to her perspicacious reading of market dynamics, she invested in AI infrastructure early.",
        "context_scenario": "Venture Capital & Intelligence",
        "difficulty": "Master",
        "topic": "Cognition & Mind",
        "synonyms": ["shrewd", "astute", "discerning", "insightful", "perceptive"],
        "antonyms": ["obtuse", "ignorant", "unperceptive", "shallow"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/perspicacious-us.mp3"
    },
    {
        "word": "Serendipity",
        "phonetic": "/ˌser.ənˈdɪp.ə.ti/",
        "part_of_speech": "noun",
        "simple_meaning": "The occurrence of events by chance in a happy or beneficial way.",
        "detailed_meaning": "The aptitude for making desirable discoveries unexpectedly when looking for something entirely different.",
        "example_sentence": "Finding our future technical co-founder at an airport gate was a stroke of pure serendipity.",
        "context_scenario": "Scientific Discovery & Life",
        "difficulty": "Intermediate",
        "topic": "Creativity & Innovation",
        "synonyms": ["chance", "good fortune", "fluke", "kismet", "providence"],
        "antonyms": ["misfortune", "bad luck", "calamity"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/serendipity-us.mp3"
    },
    {
        "word": "Loquacious",
        "phonetic": "/ləʊˈkweɪ.ʃəs/",
        "part_of_speech": "adjective",
        "simple_meaning": "Tending to talk a great deal; talkative.",
        "detailed_meaning": "Characterized by fluent and excessive speech or wordiness.",
        "example_sentence": "The usually loquacious spokesperson fell completely silent when confronted with the leak.",
        "context_scenario": "Public Speaking & Journalism",
        "difficulty": "Advanced",
        "topic": "Communication & Behavior",
        "synonyms": ["garrulous", "voluble", "verbose", "chatty", "expansive"],
        "antonyms": ["taciturn", "reticent", "laconic", "mute"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/loquacious-us.mp3"
    },
    {
        "word": "Resilient",
        "phonetic": "/rɪˈzɪl.jənt/",
        "part_of_speech": "adjective",
        "simple_meaning": "Able to withstand or recover quickly from difficult conditions.",
        "detailed_meaning": "Capable of withstanding shock, adversity, or disruption without losing structural integrity or morale.",
        "example_sentence": "The resilient microservices automatically recovered within 3 seconds of the availability zone outage.",
        "context_scenario": "Systems Engineering & Psychology",
        "difficulty": "Intermediate",
        "topic": "Technology & Personal Growth",
        "synonyms": ["tough", "durable", "tenacious", "buoyant", "adaptable"],
        "antonyms": ["fragile", "vulnerable", "brittle", "weak"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/resilient-us.mp3"
    },
    {
        "word": "Ineffable",
        "phonetic": "/ɪnˈef.ə.bəl/",
        "part_of_speech": "adjective",
        "simple_meaning": "Too great or extreme to be expressed or described in words.",
        "detailed_meaning": "Defying verbal formulation because of overwhelming beauty, sanctity, or emotional magnitude.",
        "example_sentence": "Standing at the summit overlooking the sunlit cloud canopy evoked an ineffable sense of wonder.",
        "context_scenario": "Literature & Arts",
        "difficulty": "Master",
        "topic": "Human Experience & Philosophy",
        "synonyms": ["indescribable", "unutterable", "beyond words", "transcendent"],
        "antonyms": ["definable", "expressible", "utterable"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/ineffable-us.mp3"
    },
    {
        "word": "Pernicious",
        "phonetic": "/pəˈnɪʃ.əs/",
        "part_of_speech": "adjective",
        "simple_meaning": "Having a harmful effect, especially in a gradual or subtle way.",
        "detailed_meaning": "Exceedingly destructive or ruinous, working invisibly over time to undermine stability or health.",
        "example_sentence": "Unchecked technical debt has a pernicious influence on long-term engineering velocity.",
        "context_scenario": "Engineering Governance & Politics",
        "difficulty": "Advanced",
        "topic": "Risk & Society",
        "synonyms": ["insidious", "detrimental", "noxious", "deleterious", "destructive"],
        "antonyms": ["beneficial", "salutary", "wholesome", "harmless"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/pernicious-us.mp3"
    },
    {
        "word": "Cacophony",
        "phonetic": "/kəˈkɒf.ə.ni/",
        "part_of_speech": "noun",
        "simple_meaning": "A harsh, discordant mixture of sounds.",
        "detailed_meaning": "An unharmonious clash of acoustic or figurative elements producing irritation or chaotic noise.",
        "example_sentence": "The trading floor erupted into a cacophony of shouting voices and ringing phones as markets opened.",
        "context_scenario": "Urban Environment & Financial Markets",
        "difficulty": "Intermediate",
        "topic": "Sensory & Acoustics",
        "synonyms": ["din", "racket", "discord", "clamor", "babel"],
        "antonyms": ["harmony", "symphony", "euphony", "silence"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/cacophony-us.mp3"
    },
    {
        "word": "Enigmatic",
        "phonetic": "/ˌen.ɪɡˈmæt.ɪk/",
        "part_of_speech": "adjective",
        "simple_meaning": "Difficult to interpret or understand; mysterious.",
        "detailed_meaning": "Possessing qualities of an enigma; inscrutable and perplexing to outside observers.",
        "example_sentence": "Satoshi Nakamoto left behind an enigmatic legacy and an open-source protocol that transformed finance.",
        "context_scenario": "History & Cryptography",
        "difficulty": "Intermediate",
        "topic": "Mysteries & Logic",
        "synonyms": ["cryptic", "inscrutable", "mystifying", "puzzling", "mysterious"],
        "antonyms": ["transparent", "straightforward", "obvious", "clear"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/enigmatic-us.mp3"
    },
    {
        "word": "Fastidious",
        "phonetic": "/fæsˈtɪd.i.əs/",
        "part_of_speech": "adjective",
        "simple_meaning": "Very attentive to and concerned about accuracy and detail.",
        "detailed_meaning": "Reflecting a demanding standard of cleanliness, precision, or aesthetic refinement.",
        "example_sentence": "The Michelin-starred chef was fastidious about plating geometry and flavor balance.",
        "context_scenario": "Culinary Arts & High Precision",
        "difficulty": "Advanced",
        "topic": "Craftsmanship & Standards",
        "synonyms": ["hypercritical", "finicky", "scrupulous", "meticulous", "exacting"],
        "antonyms": ["easygoing", "careless", "sloppy", "undemanding"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/fastidious-us.mp3"
    },
    {
        "word": "Quintessential",
        "phonetic": "/ˌkwɪn.tɪˈsen.ʃəl/",
        "part_of_speech": "adjective",
        "simple_meaning": "Representing the most perfect or typical example of a quality or class.",
        "detailed_meaning": "Embodying the purest, most characteristic essence of an archetype.",
        "example_sentence": "The cricket stadium in Lord's remains the quintessential symbol of traditional test match culture.",
        "context_scenario": "Culture & Heritage",
        "difficulty": "Advanced",
        "topic": "Culture & Sports",
        "synonyms": ["archetypal", "exemplary", "definitive", "prototypical", "classic"],
        "antonyms": ["atypical", "unrepresentative", "abnormal"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/quintessential-us.mp3"
    },
    {
        "word": "Alacrity",
        "phonetic": "/əˈlæk.rə.ti/",
        "part_of_speech": "noun",
        "simple_meaning": "Brisk and cheerful readiness.",
        "detailed_meaning": "Promptness in response and eager readiness to engage in collaborative work.",
        "example_sentence": "The engineering team tackled the critical production fix with commendable alacrity.",
        "context_scenario": "Workplace Collaboration & Urgency",
        "difficulty": "Master",
        "topic": "Mindset & Execution",
        "synonyms": ["eagerness", "willingness", "swiftness", "zeal", "promptness"],
        "antonyms": ["lethargy", "reluctance", "apathy", "sluggishness"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/alacrity-us.mp3"
    },
    {
        "word": "Cogent",
        "phonetic": "/ˈkəʊ.dʒənt/",
        "part_of_speech": "adjective",
        "simple_meaning": "Clear, logical, and convincing.",
        "detailed_meaning": "Appealing forcibly to the mind or reason through structured argument and undeniable evidence.",
        "example_sentence": "The startup pitch offered a cogent analysis of unit economics and defensible network moats.",
        "context_scenario": "Investor Presentations & Legal Arguments",
        "difficulty": "Advanced",
        "topic": "Rhetoric & Logic",
        "synonyms": ["compelling", "persuasive", "forceful", "lucid", "sound"],
        "antonyms": ["unconvincing", "weak", "flawed", "muddled"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/cogent-us.mp3"
    },
    {
        "word": "Equanimity",
        "phonetic": "/ˌek.wəˈnɪm.ə.ti/",
        "part_of_speech": "noun",
        "simple_meaning": "Mental calmness, composure, and evenness of temper, especially in a difficult situation.",
        "detailed_meaning": "Unshakable psychological stability and emotional poise when subjected to intense distress or adversity.",
        "example_sentence": "Captain MS Dhoni handled high-stakes final overs with legendary equanimity.",
        "context_scenario": "High-Pressure Leadership & Mindfulness",
        "difficulty": "Master",
        "topic": "Psychology & Sports",
        "synonyms": ["composure", "calmness", "poise", "serenity", "sangfroid"],
        "antonyms": ["agitation", "anxiety", "hysteria", "turbulence"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/equanimity-us.mp3"
    },
    {
        "word": "Juxtaposition",
        "phonetic": "/ˌdʒʌk.stə.pəˈzɪʃ.ən/",
        "part_of_speech": "noun",
        "simple_meaning": "The fact of two things being seen or placed close together with contrasting effect.",
        "detailed_meaning": "The deliberate placement of contrasting concepts, visuals, or sounds side by side to stimulate critical insight.",
        "example_sentence": "The film relied on the striking juxtaposition of serene acoustic music over dramatic battle sequences.",
        "context_scenario": "Cinema & Art Criticism",
        "difficulty": "Advanced",
        "topic": "Aesthetics & Literature",
        "synonyms": ["contrast", "comparison", "adjacency", "proximity", "collocation"],
        "antonyms": ["separation", "isolation", "uniformity"],
        "audio_url": "https://api.dictionaryapi.dev/media/pronunciations/en/juxtaposition-us.mp3"
    }
]

ACHIEVEMENT_DEFINITIONS = [
    {"code": "first_10", "name": "First 10 Words", "description": "Completed memory anchors for 10 vocabulary words.", "icon": "BookOpen", "category": "milestone", "xp_reward": 100, "target_count": 10},
    {"code": "streak_7", "name": "7-Day Streak", "description": "Maintained uninterrupted daily vocabulary reviews for 7 days.", "icon": "Flame", "category": "consistency", "xp_reward": 250, "target_count": 7},
    {"code": "memory_master", "name": "Memory Master", "description": "Attained 100% stability and mastered 5 advanced words.", "icon": "Crown", "category": "mastery", "xp_reward": 500, "target_count": 5},
    {"code": "review_champion", "name": "Review Champion", "description": "Completed 50 active spaced repetition recall cards.", "icon": "Award", "category": "practice", "xp_reward": 300, "target_count": 50},
    {"code": "mnemonic_explorer", "name": "Mnemonic Explorer", "description": "Generated and rated personalized mnemonics in all 6 styles.", "icon": "Sparkles", "category": "creativity", "xp_reward": 200, "target_count": 6},
    {"code": "rescue_hero", "name": "Memory Rescue Hero", "description": "Successfully rescued 3 words from critical memory decay.", "icon": "ShieldAlert", "category": "rescue", "xp_reward": 350, "target_count": 3},
    {"code": "context_chameleon", "name": "Context Chameleon", "description": "Explored 5 distinct contextual domain shifts for vocabulary.", "icon": "Globe", "category": "immersion", "xp_reward": 150, "target_count": 5},
]

async def seed_initial_data(db: AsyncSession):
    """
    Populates standard vocabulary, achievements, and initializes demo user data.
    """
    # 1. Seed Achievements
    for ach in ACHIEVEMENT_DEFINITIONS:
        stmt = select(Achievement).where(Achievement.code == ach["code"])
        res = await db.execute(stmt)
        if not res.scalars().first():
            db.add(Achievement(**ach))
    await db.commit()

    # 2. Seed Vocabularies
    vocab_map = {}
    for item in VOCABULARY_DATA:
        stmt = select(Vocabulary).where(Vocabulary.word == item["word"])
        res = await db.execute(stmt)
        vocab = res.scalars().first()
        if not vocab:
            vocab = Vocabulary(
                word=item["word"],
                phonetic=item["phonetic"],
                part_of_speech=item["part_of_speech"],
                simple_meaning=item["simple_meaning"],
                detailed_meaning=item["detailed_meaning"],
                example_sentence=item["example_sentence"],
                context_scenario=item["context_scenario"],
                difficulty=item["difficulty"],
                topic=item["topic"],
                synonyms=item["synonyms"],
                antonyms=item["antonyms"],
                audio_url=item["audio_url"]
            )
            db.add(vocab)
            await db.commit()
            await db.refresh(vocab)
            
            # Seed standard default mnemonic
            mn = Mnemonic(
                vocabulary_id=vocab.id,
                user_id=None,
                mnemonic_type="word_association",
                title=f"Core Memory Hook for '{vocab.word}'",
                content=f"Associate '{vocab.word}' with sound cues and root meanings to lock in long-term retention.",
                visual_cue=f"Visualize a crisp, high-contrast mental image representing {vocab.word}.",
                interest_tag="General",
                helpful_count=12,
                unhelpful_count=1
            )
            db.add(mn)
            await db.commit()

        vocab_map[item["word"]] = vocab.id

    # 3. Seed Demo User
    demo_email = "demo@leximind.ai"
    stmt = select(User).where(User.email == demo_email)
    res = await db.execute(stmt)
    demo_user = res.scalars().first()

    if not demo_user:
        demo_user = User(
            name="Alex Mercer",
            email=demo_email,
            hashed_password=get_password_hash("Password123"),
            native_language="English",
            target_language="English (Advanced C2)",
            vocabulary_level="Advanced (C1)",
            learning_goal="Master High-Impact Technical & Leadership Vocabulary for Hackathons",
            daily_word_goal=5,
            interests=["Technology", "Cricket", "Movies", "Gaming", "Science", "Business"],
            xp=1850,
            level=5,
            streak=7,
            created_at=datetime.datetime.utcnow() - datetime.timedelta(days=14)
        )
        db.add(demo_user)
        await db.commit()
        await db.refresh(demo_user)

        # Seed Memory DNA for Demo User
        demo_dna = MemoryDNA(
            user_id=demo_user.id,
            visual_score=88.0,
            context_score=82.0,
            association_score=94.0,
            practice_score=76.0,
            balanced_score=85.0,
            primary_archetype="Association Learner",
            secondary_archetype="Visual Learner",
            signals_analyzed=48,
            strengths=[
                "Mnemonic sound hooks & rhyme anchors",
                "High retention when connected to Cricket & Tech analogies",
                "Rapid response time on multiple-choice context prompts"
            ],
            weaknesses=[
                "Abstract definition typing without phonetic or contextual scaffolding",
                "Delayed recall on polysyllabic latin roots after 5+ days"
            ],
            recommendation_notes="Your retention spikes by 42% when concepts are anchored to vivid sound associations and sports analogies. Prioritize audio-visual active recall.",
            updated_at=datetime.datetime.utcnow()
        )
        db.add(demo_dna)

        # Seed User Vocabularies with realistic spaced repetition states
        # States:
        # High Risk / Critical (Meticulous, Ephemeral, Pernicious)
        # Due Today (Pragmatic, Ubiquitous, Loquacious)
        # Mastered (Resilient, Serendipity, Perspicacious, Cacophony, Enigmatic, Fastidious, Quintessential, Equanimity)
        # Learning (Ineffable, Alacrity, Cogent, Juxtaposition)

        words_setup = [
            ("Meticulous", "difficult", 1, 1.4, 0.5, 0.78, 4, 1, 3, datetime.datetime.utcnow() - datetime.timedelta(days=4)),
            ("Ephemeral", "difficult", 1, 1.5, 0.5, 0.82, 3, 1, 2, datetime.datetime.utcnow() - datetime.timedelta(days=3, hours=12)),
            ("Pernicious", "at_risk", 2, 1.6, 1.0, 0.88, 5, 2, 3, datetime.datetime.utcnow() - datetime.timedelta(days=5)),
            ("Pragmatic", "learning", 2, 2.3, 2.0, 0.58, 4, 3, 1, datetime.datetime.utcnow() - datetime.timedelta(days=2)),
            ("Ubiquitous", "learning", 3, 2.4, 3.0, 0.45, 6, 5, 1, datetime.datetime.utcnow() - datetime.timedelta(days=3)),
            ("Loquacious", "learning", 2, 2.2, 1.5, 0.62, 3, 2, 1, datetime.datetime.utcnow() - datetime.timedelta(days=1, hours=18)),
            ("Resilient", "mastered", 6, 2.8, 21.0, 0.12, 8, 8, 0, datetime.datetime.utcnow() - datetime.timedelta(days=2)),
            ("Serendipity", "mastered", 5, 2.7, 18.0, 0.15, 7, 7, 0, datetime.datetime.utcnow() - datetime.timedelta(days=3)),
            ("Perspicacious", "mastered", 4, 2.6, 14.0, 0.18, 6, 6, 0, datetime.datetime.utcnow() - datetime.timedelta(days=1)),
            ("Cacophony", "mastered", 5, 2.7, 16.0, 0.14, 7, 7, 0, datetime.datetime.utcnow() - datetime.timedelta(days=4)),
            ("Enigmatic", "mastered", 5, 2.8, 20.0, 0.10, 8, 8, 0, datetime.datetime.utcnow() - datetime.timedelta(days=5)),
            ("Fastidious", "mastered", 4, 2.5, 12.0, 0.20, 5, 5, 0, datetime.datetime.utcnow() - datetime.timedelta(days=2)),
            ("Quintessential", "mastered", 5, 2.6, 15.0, 0.16, 6, 6, 0, datetime.datetime.utcnow() - datetime.timedelta(days=3)),
            ("Equanimity", "mastered", 4, 2.7, 14.0, 0.18, 5, 5, 0, datetime.datetime.utcnow() - datetime.timedelta(days=1)),
            ("Ineffable", "learning", 2, 2.4, 2.0, 0.35, 3, 3, 0, datetime.datetime.utcnow() - datetime.timedelta(hours=12)),
            ("Alacrity", "learning", 1, 2.3, 1.0, 0.40, 2, 2, 0, datetime.datetime.utcnow() - datetime.timedelta(hours=8)),
            ("Cogent", "learning", 2, 2.5, 2.5, 0.32, 3, 3, 0, datetime.datetime.utcnow() - datetime.timedelta(hours=18)),
            ("Juxtaposition", "learning", 1, 2.2, 1.0, 0.42, 2, 2, 0, datetime.datetime.utcnow() - datetime.timedelta(hours=6)),
        ]

        for w_name, status, reps, ef, interval, risk, total_rev, succ, fail, last_rev in words_setup:
            v_id = vocab_map.get(w_name)
            if not v_id:
                continue

            next_rev = last_rev + datetime.timedelta(days=interval)
            
            # Build memory journey timeline
            journey = [
                {"event": "Learned Word", "date": (last_rev - datetime.timedelta(days=reps*2)).strftime("%Y-%m-%d"), "details": "Initial onboarding discovery"},
                {"event": "First Recall", "date": (last_rev - datetime.timedelta(days=reps)).strftime("%Y-%m-%d"), "details": "Active recall completed"},
            ]
            if reps >= 3:
                journey.append({"event": "Interval Expansion", "date": (last_rev - datetime.timedelta(days=1)).strftime("%Y-%m-%d"), "details": f"Expanded to {interval}d stability"})
            if status == "difficult" or risk > 0.70:
                journey.append({"event": "Memory Risk Warning", "date": datetime.datetime.utcnow().strftime("%Y-%m-%d"), "details": f"Decay reached {int(risk*100)}% - Memory Rescue recommended"})
            if status == "mastered":
                journey.append({"event": "Mastered Memory", "date": last_rev.strftime("%Y-%m-%d"), "details": "Long-term neurological stability established"})

            uv = UserVocabulary(
                user_id=demo_user.id,
                vocabulary_id=v_id,
                status=status,
                repetitions=reps,
                ease_factor=ef,
                interval_days=interval,
                stability=interval,
                forgetting_risk=risk,
                last_reviewed_at=last_rev,
                next_review_at=next_rev,
                total_reviews=total_rev,
                successful_recalls=succ,
                failed_recalls=fail,
                mastery_level=5 if status == "mastered" else (3 if status == "learning" else 1),
                personal_notes=f"Key focus term for upcoming product pitch." if w_name in ["Meticulous", "Pragmatic"] else None,
                memory_journey=journey,
                created_at=last_rev - datetime.timedelta(days=10)
            )
            db.add(uv)

            # Seed realistic review history
            for r_idx in range(min(total_rev, 4)):
                rev_time = last_rev - datetime.timedelta(days=r_idx * 2)
                was_succ = r_idx < succ
                rh = ReviewHistory(
                    user_id=demo_user.id,
                    vocabulary_id=v_id,
                    rating="good" if was_succ else "again",
                    quality_score=4 if was_succ else 1,
                    response_time_ms=1800 if was_succ else 4500,
                    question_type="multiple_choice" if r_idx % 2 == 0 else "type_word",
                    was_correct=was_succ,
                    ease_factor_after=ef,
                    interval_after=interval,
                    reviewed_at=rev_time
                )
                db.add(rh)

        # Seed personalized mnemonics for demo user
        meticulous_id = vocab_map.get("Meticulous")
        if meticulous_id:
            m1 = Mnemonic(
                vocabulary_id=meticulous_id,
                user_id=demo_user.id,
                mnemonic_type="personal_interest",
                title="Cricket Pitch Inspection Anchor",
                content="Think of Virat Kohli meticulously inspecting the pitch seam, adjusting his gloves to the millimeter before facing a 150 km/h yorker.",
                visual_cue="Visualize Kohli in full batting gear using a jeweler's focus to tap the crease mark.",
                interest_tag="Cricket",
                helpful_count=42,
                unhelpful_count=0
            )
            db.add(m1)

        # Seed User Achievements
        ach_res = await db.execute(select(Achievement))
        all_achs = ach_res.scalars().all()
        for ach in all_achs:
            is_unlocked = ach.code in ["first_10", "streak_7", "memory_master", "review_champion"]
            prog = ach.target_count if is_unlocked else (ach.target_count // 2)
            ua = UserAchievement(
                user_id=demo_user.id,
                achievement_id=ach.id,
                progress=prog,
                is_unlocked=is_unlocked,
                unlocked_at=datetime.datetime.utcnow() - datetime.timedelta(days=2) if is_unlocked else None
            )
            db.add(ua)

        # Seed Recommendations
        rec1 = Recommendation(
            user_id=demo_user.id,
            category="rescue",
            title="3 Words are approaching High Forgetting Risk",
            description="'Meticulous', 'Ephemeral', and 'Pernicious' have exceeded their stability threshold. Run Memory Rescue before total lapse.",
            action_link="/rescue",
            priority="high"
        )
        rec2 = Recommendation(
            user_id=demo_user.id,
            category="review",
            title="Today's Smart Review Queue is ready (6 Words)",
            description="Optimal SM-2 review window open. Estimated completion time: 4 minutes.",
            action_link="/review",
            priority="high"
        )
        rec3 = Recommendation(
            user_id=demo_user.id,
            category="dna",
            title="Your Association Memory Factor is at 94%",
            description="Generate a 5-word AI Memory Story to consolidate your current difficult batch.",
            action_link="/memory-story",
            priority="medium"
        )
        db.add_all([rec1, rec2, rec3])

        await db.commit()
