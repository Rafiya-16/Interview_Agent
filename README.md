# AI Adaptive Interview Agent

An intelligent, stateful AI Interview Agent designed to conduct personalized technical interviews for software and AI engineering candidates. Powered by Google Gemini (`gemini-3.6-flash`), the agent dynamically evaluates candidate profiles against a 31-day AI curriculum and conducts multi-turn adaptive technical assessments.

---

## 1. Problem Statement

Standard technical assessments often rely on static question banks or simple chatbots that lack context awareness, curriculum progression tracking, and adaptive follow-ups. They fail to personalize questions based on candidate mission history, prior strengths/weaknesses, or role expectations.

---

## 2. Solution Overview

The **AI Adaptive Interview Agent** provides a full-stack, deterministic state-machine orchestrator wrapped around server-side LLM calls. It analyzes candidate background signals (years of experience, completed/failed/skipped missions, commit streaks) to construct a tailored interview plan, asks targeted technical questions across at least 4 curriculum days, enforces a minimum 8-question threshold, dynamically adjusts difficulty (Easy/Medium/Hard), generates follow-up questions for partial answers, and delivers structured feedback reports upon completion.

---

## 3. Key Features

- **Personalized Interview Planner**: Maps candidate mission history and role requirements to targeted curriculum topics.
- **Adaptive Question Generator**: Generates technical, scenario-based questions grounded in 31 curriculum days.
- **Answer Evaluator Engine**: Evaluates candidate answers on depth, correctness, missing concepts, and reasoning.
- **State Machine Invariants**: Hard rules enforcing a minimum of 8 questions and coverage of at least 4 distinct curriculum days.
- **Dynamic Difficulty Escalation**: Automatically adjusts question difficulty based on performance (Easy / Medium / Hard).
- **Adaptive Follow-Up Engine**: Detects partial or vague answers and asks diagnostic follow-up questions.
- **Structured Feedback Dashboard**: Generates comprehensive final reports containing `summary`, `strengths`, `gaps`, and `next`.
- **Live Coverage Matrix & Analytics**: Displays real-time progress across all 31 curriculum days.
- **Full API Spec Contract**: Strictly exposes `POST /api/interview`.

---

## 4. Architecture

```
                    ┌───────────────────────────┐
                    │  Candidate Profile Data   │
                    └─────────────┬─────────────┘
                                  │
                                  ▼
                    ┌───────────────────────────┐
                    │ Candidate Profile Planner │
                    └─────────────┬─────────────┘
                                  │
                                  ▼
                    ┌───────────────────────────┐
                    │ Interview State Machine   │
                    │ (Min 8 Qs, Min 4 Days)    │
                    └─────────────┬─────────────┘
                                  │
                                  ▼
┌──────────────────┐  Candidate Answer  ┌──────────────────┐
│ Question         │ ──────────────────►│ Answer           │
│ Generator        │                    │ Evaluator        │
└────────┬─────────┘                    └────────┬─────────┘
         │                                       │
         └─────────────── Adaptive ──────────────┘
                           Actions:
                    • FOLLOW_UP
                    • INCREASE_DIFFICULTY
                    • CLARIFY
                    • CHANGE_TOPIC
                    • REVISIT_WEAKNESS
                                  │
                                  ▼
                    ┌───────────────────────────┐
                    │ Final Feedback Report     │
                    │ (summary, strengths, gaps)│
                    └───────────────────────────┘
```

---

## 5. Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS, Motion, Lucide React
- **Backend**: Node.js, Express 4, TypeScript, `tsx`, `esbuild`
- **AI Models**: Google Gemini (`gemini-3.6-flash`) via `@google/genai` TypeScript SDK
- **Data Source**: `data/curriculum.json` (31 Days, 8 Modules), `data/candidates.json` (20 Synthetic Profiles)

---

## 6. Interview Flow

1. **Initialization (`POST /api/interview` with `candidate`)**:
   - The server parses candidate signals, creates an interview plan, selects Day #1 topic, and returns welcome message with Question #1.
2. **Turn-based Evaluation (`POST /api/interview` with `message`)**:
   - The server evaluates answer quality, records missing concepts, updates difficulty, and determines whether to ask a follow-up or change topics.
3. **Completion & Feedback (`done: true`)**:
   - When minimum 8 questions and minimum 4 curriculum days are satisfied, the engine generates structured feedback containing `summary`, `strengths`, `gaps`, and `next`.

---

## 7. API Documentation

### Authoritative Endpoint: `POST /api/interview`

#### Start Interview Request
```json
POST /api/interview
Content-Type: application/json

{
  "sessionId": "abc-123",
  "candidate": {
    "member": {
      "id": "CAND-003",
      "name": "Emily Chen",
      "jobRole": "AI Engineer",
      "yearsExperience": 6,
      "education": "MS Artificial Intelligence",
      "status": "COMPLETED"
    },
    "missions": [],
    "signals": { "commitDays": 31, "missionsCompleted": 31, "missionsFirstTry": 30 }
  }
}
```

#### Start Interview Response
```json
{
  "reply": "Welcome Emily Chen to your AI Engineering technical interview!... Let's begin: Question 1...",
  "done": false
}
```

#### Conversation Turn Request
```json
POST /api/interview
Content-Type: application/json

{
  "sessionId": "abc-123",
  "message": "In our RAG pipeline, we generate dense vector embeddings with Sentence Transformers, store them in ChromaDB with HNSW vector indexing, and combine dense vector similarity with BM25 keyword matching via Reciprocal Rank Fusion."
}
```

#### Final Response (`done: true`)
```json
{
  "reply": "Interview completed.",
  "done": true,
  "feedback": {
    "summary": "Emily Chen demonstrated exceptional technical depth across RAG architectures, prompt engineering, multi-agent systems, and Kubernetes container deployment.",
    "strengths": [
      "Demonstrated clear understanding of dense vector embeddings and HNSW index tuning",
      "Solid explanation of hybrid retrieval fusion using Reciprocal Rank Fusion",
      "Articulated multi-agent routing with LangGraph and Model Context Protocol (MCP)"
    ],
    "gaps": [
      "Could expand on GPU memory optimization during high-throughput inference"
    ],
    "next": [
      "Explore vLLM and TensorRT-LLM quantization strategies",
      "Practice configuring OpenTelemetry tracing for multi-agent workflows"
    ]
  }
}
```

---

## 8. Environment Variables

Define the following in `.env.example` and your environment:

```env
# Required for server-side Gemini SDK calls
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"

# Injected by AI Studio Cloud Run platform
APP_URL="https://ais-dev-vf4ua5c6vjjipdtdk4jr6k-644835544672.asia-east1.run.app"
```

---

## 9. Local Setup & Execution

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
The server will start at `http://0.0.0.0:3000`.

### 3. Run Automated Tests
```bash
npx tsx tests/interviewEngine.test.ts
```

### 4. Build for Production
```bash
npm run build
npm run start
```

---

## 10. Design Decisions & Trade-Offs

- **Deterministic Orchestration vs. LLM Autonomy**: We enforce state transitions (8 questions minimum, 4 curriculum days minimum) in application code rather than relying solely on LLM prompt obedience.
- **Server-Side API Route Execution**: All `@google/genai` SDK operations are executed server-side to protect API keys and ensure reproducible evaluations.
- **In-Memory Session Store**: Clean, low-latency session persistence for hackathon performance without database latency overhead.

---

## 11. Limitations & Future Improvements

- **Voice Support**: Voice interaction is currently out of scope. Audio streaming via Gemini Live API can be added as a future enhancement.
- **Persistent DB Storage**: Sessions are stored in memory; integrating Cloud SQL / Firestore will support persistent multi-session analytics across restarts.
