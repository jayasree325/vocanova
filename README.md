# Recall AI (LexiMind Engine)
> **"Don't Just Learn Words. Make Them Stick."**

Recall AI is a production-quality AI-powered personal vocabulary coach combining **Generative AI Mnemonics**, **SM-2 Spaced Repetition**, **Ebbinghaus Forgetting Curves**, **Memory DNA Behavioral Profiling**, and a **7-Step Memory Rescue Engine**.

---

## 🌟 Key Differentiators

Unlike traditional flashcards that only ask *"Do you remember this word?"*, Recall AI asks:
> *"How well do YOU remember this word, why are you forgetting it, and what is the best way to make it stick?"*

### The Core Learning Loop
$$\text{Learn} \longrightarrow \text{Memory Anchor} \longrightarrow \text{Active Recall} \longrightarrow \text{Forgetting Risk} \longrightarrow \text{Smart Review} \longrightarrow \text{Mastery}$$

---

## 🚀 Signature Features

1. **AI Mnemonic Studio**:
   - 6 Modalities: Word Association, Story, Visual Blueprint, Sound Rhymes, Humorous Hooks, and Personal Passions.
   - Fine-tuning modifiers: *Make It Simpler*, *Make It Fun*, *Make It Visual*, *Use My Interests*, *Create A Story*.
2. **Forgetting Radar**:
   - Real-time mathematical decay forecasting ($R = 1 - \exp(-\Delta t / S)$) into `LOW`, `MEDIUM`, `HIGH`, and `CRITICAL` risk tiers.
3. **Memory Rescue (7-Step Guided Recovery)**:
   - 1. Deconstruct Root $\rightarrow$ 2. Fresh Mnemonic $\rightarrow$ 3. Domain Context $\rightarrow$ 4. Active Recall $\rightarrow$ 5. Verification Quiz $\rightarrow$ 6. Confidence Rating $\rightarrow$ 7. Reschedule.
4. **Memory DNA Telemetric Profiling**:
   - Behavioral analysis across Visual, Context, Association, Practice-Heavy, and Balanced archetypes.
5. **AI Context Switch**:
   - Observe any vocabulary word in 8 authentic domains: *Technology, Business, Interview, Academic, Sports, Travel, Movies, Daily Conversation*.
6. **AI Memory Story**:
   - Synthesize 2–6 target words into a cohesive episodic memory narrative.
7. **AI Personal Vocabulary Coach**:
   - Conversational AI tutor grounded in the student's real-time vocabulary telemetry and decay states.
8. **Smart Review Queue with Explainability**:
   - Transparent *"Why am I seeing this word?"* badges on every flashcard.
9. **Interactive 22-Step Hackathon WOW Demo Tour**:
   - Built-in floating guide allowing judges to experience the full 3–5 minute pitch in one click!

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, Framer Motion, Recharts, Canvas Confetti, Web Speech API TTS, Web Audio API sound synthesis.
- **Backend**: FastAPI (Python 3.11), SQLAlchemy, Pydantic v2, SQLite / PostgreSQL, JWT Authentication, Google Gemini API with offline fallback.
- **DevOps**: Docker, Docker Compose, Nginx.

---

## ⚡ Quick Start (Local Development)

### 1. Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Backend API will be live at: `http://localhost:8000` (Docs: `http://localhost:8000/docs`)

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend UI will be live at: `http://localhost:5173`

### 3. Docker One-Command Startup
```bash
docker-compose up --build
```
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8000`

---

## 🔑 Demo Account Credentials (Pre-seeded)

- **Email**: `demo@leximind.ai`
- **Password**: `Password123`
- *Or click the **1-Click Demo Login** button on the Login page!*
