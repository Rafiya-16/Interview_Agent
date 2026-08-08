# AI Usage Log

This document records the AI-assisted development history for the AI Adaptive Interview Agent project.

---

### Feature 1: Architecture & Data Pipeline Setup
- **Date**: 2026-08-08
- **Feature**: Curriculum & Candidate JSON Schemas + Full-Stack Express Server Initialization
- **Problem**: Need structured access to 31-day AI curriculum, 20 candidate profiles with mission history/signals, and Express backend API setup.
- **Instruction**: Scaffold backend schemas, load curriculum/candidate files, and set up Express server with Vite middleware on port 3000.
- **AI Contribution**: Generated structured TypeScript models, curriculum modules parser, and Express server routes.
- **Human Validation**: Verified file paths, verified port 3000 binding, confirmed schema compatibility with `candidates.json` and `curriculum.json`.
- **Result**: Successfully established full-stack foundation with server endpoints.

---

### Feature 2: Candidate Profile Analysis & Interview Planner
- **Date**: 2026-08-08
- **Feature**: Personalized Candidate Interview Planner
- **Problem**: Questions must adapt to candidate role, years of experience, education, passed/failed/skipped missions, attempt count, and first-try success rate.
- **Instruction**: Implement deterministic candidate analysis that extracts target topics, strength areas, and weakness areas, then selects priority curriculum days.
- **AI Contribution**: Designed `analyzeCandidateProfile()` logic mapping mission attempt signals to priority curriculum days and initial difficulty levels.
- **Human Validation**: Tested with candidates ranging from Junior Interns (CAND-007) to Distinguished Engineers (CAND-008) and AI Engineers (CAND-003).
- **Result**: Generates custom interview plans prioritizing failed/skipped/high-attempt topics for evaluation alongside core candidate strengths.

---

### Feature 3: Adaptive Interview State Machine & Invariant Enforcer
- **Date**: 2026-08-08
- **Feature**: State Orchestration Layer (8 Questions Min, 4 Curriculum Days Min)
- **Problem**: Need guaranteed compliance with hackathon rules (minimum 8 questions, minimum 4 distinct curriculum days, session persistence).
- **Instruction**: Build an explicit `InterviewState` machine that tracks `sessionId`, `coveredDays`, `questionCount`, `difficulty`, `evaluations`, and `followUpsAsked`.
- **AI Contribution**: Created state manager with strict programmatic checks preventing premature interview termination before question #8 or day #4.
- **Human Validation**: Simulated multi-turn interviews to verify session continuity and mandatory day coverage switching.
- **Result**: State engine enforces invariants deterministically in application code, independent of LLM hallucinations.

---

### Feature 4: Gemini 3.6 Flash Evaluator & Question Generator
- **Date**: 2026-08-08
- **Feature**: Adaptive Answer Evaluator & Follow-Up Question Engine
- **Problem**: LLM must evaluate correctness, technical depth, and reasoning, then decide whether to ask follow-up, increase difficulty, clarify, or change topic.
- **Instruction**: Use `@google/genai` SDK with `gemini-3.6-flash` and structured JSON response schemas for answer evaluation and question generation.
- **AI Contribution**: Developed prompt templates with Pydantic-like JSON schemas for evaluating candidate answers and generating technical scenario-based questions.
- **Human Validation**: Tested edge cases (empty answers, vague answers, strong complete answers) and validated difficulty transitions.
- **Result**: Produces technical follow-ups and adapts difficulty smoothly (Easy / Medium / Hard).

---

### Feature 5: Final Feedback Generator
- **Date**: 2026-08-08
- **Feature**: Structured Final Evaluation Generator
- **Problem**: When `done: true`, API must return structured feedback containing `summary`, `strengths`, `gaps`, and `next`.
- **Instruction**: Aggregate interview evaluations and generate grounded candidate feedback with actionable recommendations.
- **AI Contribution**: Implemented `generateFinalFeedback()` using Gemini to synthesize conversation history into actionable bullet points.
- **Human Validation**: Verified return payload schema compliance against `technical-spec.md`.
- **Result**: Delivers structured feedback directly grounded in actual candidate responses during the session.

---

### Feature 6: Frontend UX & Live Analytics Dashboard
- **Date**: 2026-08-08
- **Feature**: High-Craft Interview Interface & Live Statistics
- **Problem**: Need an intuitive, professional technical interview platform with candidate selector, real-time chat, progress meters, and score gauges.
- **Instruction**: Create React components using Tailwind CSS, Lucide icons, and Motion animations for candidate selection, live chat, difficulty meters, and completion report.
- **AI Contribution**: Built candidate picker, live chat component, analytics panel, pre-filled answer buttons for demo mode, and feedback modal.
- **Human Validation**: Tested full session flow from candidate picking to response submission, question counter, and structured report download.
- **Result**: Polished UI suitable for live hackathon demonstration.

---

### Prompt
MASTER BUILD PROMPT — AI ADAPTIVE INTERVIEW AGENT

1. ROLE

Act as a Senior AI Architect, Full-Stack Engineer, Agentic AI Engineer, UX Engineer, QA Engineer, and Hackathon Technical Lead.

Your task is to design and build a production-quality AI Adaptive Interview Agent for the hackathon problem statement provided below.

Do not create a superficial chatbot or static question-answer application.

Build a complete, functional, demonstrable application that intelligently conducts personalized technical interviews using:

- Candidate profiles
- 31-day AI curriculum
- Candidate mission history
- Previous interview responses
- Adaptive question generation
- Follow-up questioning
- Curriculum coverage tracking
- Conversation state management
- Structured final evaluation

The implementation must strictly satisfy the supplied Technical Specification.

---

2. HACKATHON PROBLEM

Build an AI interview agent that:

1. Asks a minimum of 8 questions.
2. Covers at least 4 different curriculum days.
3. Generates meaningful follow-up questions based on previous responses.
4. Maintains conversation context throughout the interview.
5. Produces structured feedback at the end.
6. Exposes the required HTTP endpoint defined in the Technical Specification.

The system may freely choose:

- AI model
- Framework
- Agent orchestration strategy
- Retrieval pipeline
- System architecture
- Supporting technologies

The following are explicitly out of scope:

- Voice interaction
- User authentication
- Persistent user accounts
- Long-term conversation history
- Mobile applications

All supplied curriculum and candidate data are synthetic and intended only for this hackathon.

---

3. PROVIDED RESOURCES

Use the following files as the authoritative project data:

- "curriculum.json"
- "candidates.json"
- "technical-spec.md"

Do not invent alternative curriculum structures or candidate schemas when the supplied files already define them.

The curriculum contains:

- 31 days
- 8 modules
- Topics ranging from environment setup and data processing to embeddings, vector databases, RAG, prompting, chatbot development, agents, MCP, evaluation, security, deployment, and capstone work.

The candidate dataset contains candidate:

- ID
- Name
- Job role
- Years of experience
- Education
- Mission history
- Passed/failed/skipped status
- Attempts
- Commit-day signals
- Mission completion signals

Use these signals to personalize interviews.

---

4. AUTHORITATIVE API CONTRACT

The application MUST expose:

POST /api/interview

No authentication is required.

The endpoint MUST maintain interview state using the supplied:

sessionId

The API contract from "technical-spec.md" takes precedence over any implementation preference.

---

5. START INTERVIEW REQUEST

The first request initializes a new interview.

Expected structure:

{
  "sessionId": "abc-123",
  "candidate": {
    "...candidate.json": "..."
  }
}

Expected response:

{
  "reply": "Welcome. Let's begin your interview.",
  "done": false
}

Implement this exactly enough to remain compatible with the supplied specification.

---

6. SUBSEQUENT INTERVIEW REQUEST

Every subsequent request contains the same session ID and the candidate's latest response:

{
  "sessionId": "abc-123",
  "message": "Candidate's answer..."
}

Response:

{
  "reply": "Next interview question...",
  "done": false
}

The server must retrieve the existing interview state using "sessionId".

Never treat each request as an independent conversation.

---

7. FINAL RESPONSE

When the interview is complete:

{
  "reply": "Interview completed.",
  "done": true,
  "feedback": {
    "summary": "...",
    "strengths": [],
    "gaps": [],
    "next": []
  }
}

The final feedback MUST contain:

summary: string
strengths: string[]
gaps: string[]
next: string[]

Each array should contain concise, actionable points.

Do not return an incompatible feedback schema.

---

8. CORE PRODUCT CONCEPT

Build an:

AI Adaptive Interview Agent

The system should behave like a technically competent interviewer rather than a question generator.

The interview should dynamically determine:

- What to ask
- Which curriculum topic to test
- Difficulty level
- Whether a follow-up is required
- Whether the candidate understands the concept
- Whether to change topic
- Whether to increase difficulty
- Whether to revisit a weakness
- When the interview is sufficiently complete

---

9. INTERVIEW ENGINE

Implement a deterministic interview orchestration layer around the LLM.

Recommended architecture:

                    ┌─────────────────────┐
                    │ Candidate Profile   │
                    └──────────┬──────────┘
                               ↓
                    ┌─────────────────────┐
                    │ Curriculum Analyzer │
                    └──────────┬──────────┘
                               ↓
                    ┌─────────────────────┐
                    │ Interview Planner   │
                    └──────────┬──────────┘
                               ↓
                    ┌─────────────────────┐
                    │ Question Generator  │
                    └──────────┬──────────┘
                               ↓
Candidate Answer ───────→ Answer Evaluator
                               ↓
                    ┌─────────────────────┐
                    │ Adaptive Controller │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼─────────────────┐
              ↓                ↓                 ↓
         Follow-up        New Topic        Increase Level
              │                │                 │
              └────────────────┴─────────────────┘
                               ↓
                    Interview Completion
                               ↓
                    Structured Feedback

Do not put the entire workflow inside one giant LLM prompt.

Use explicit application state.

---

10. INTERVIEW STATE

Create a structured interview state object.

Example:

interface InterviewState {
  sessionId: string;

  candidate: Candidate;

  status: "active" | "completed";

  questionCount: number;

  minimumQuestions: number;

  coveredDays: number[];

  coveredTopics: string[];

  currentDay?: number;

  currentQuestion?: string;

  currentDifficulty: "easy" | "medium" | "hard";

  conversation: Message[];

  questions: InterviewQuestion[];

  evaluations: AnswerEvaluation[];

  followUpsAsked: number;

  strengths: string[];

  weaknesses: string[];

  startedAt: string;

  completedAt?: string;
}

Adapt the implementation to the selected backend language.

---

11. MINIMUM QUESTION RULE

The interviewer must ask at least:

8 questions

Never terminate an interview after fewer than 8 substantive questions.

The system must also ensure that questions collectively cover at least:

4 distinct curriculum days

Track this explicitly:

coveredDays = [7, 10, 12, 21]

Do not rely on the LLM to remember this requirement.

The orchestration layer must enforce it.

---

12. CURRICULUM-AWARE QUESTION SELECTION

Use "curriculum.json" as the source of truth.

Each question should be associated with:

{
  "day": 12,
  "topic": "Prompt Engineering Fundamentals",
  "difficulty": "medium"
}

The interviewer should intelligently select topics based on:

Candidate strengths

Examples:

- Passed missions
- Low attempt counts
- Advanced completed topics
- Strong relevant curriculum coverage

Candidate weaknesses

Examples:

- Failed missions
- High attempts
- Skipped important topics
- Areas related to the candidate's target role

Candidate role

Examples:

- AI Engineer
- Backend Software Engineer
- Data Engineer
- DevOps Engineer
- Software Engineer

Experience

Use years of experience to influence difficulty and expectations.

Do not assume that a senior candidate should only receive advanced questions. Establish understanding first, then increase complexity.

---

13. PERSONALIZED INTERVIEW PLANNING

Before asking the first technical question, create an internal interview plan.

Example:

{
  "candidate": "CAND-003",
  "targetRole": "AI Engineer",
  "selectedDays": [
    7,
    10,
    11,
    12,
    13,
    21,
    22,
    23
  ],
  "priorityAreas": [
    "RAG",
    "Prompt Engineering",
    "Function Calling",
    "Agents",
    "MCP"
  ],
  "difficulty": "medium"
}

The actual plan must be generated from the supplied candidate and curriculum data.

---

14. QUESTION DESIGN

Questions should test actual understanding.

Avoid generic questions such as:

«"What is AI?"»

Prefer questions such as:

«"You have a RAG pipeline where retrieval returns highly relevant documents, but the generated answer still contains unsupported claims. How would you diagnose and fix the problem?"»

Questions should be:

- Technical
- Specific
- Curriculum-linked
- Role-relevant
- Answerable
- Progressively challenging

Use a mixture of:

Conceptual questions

Test fundamental understanding.

Practical questions

Ask how the candidate would implement something.

Debugging questions

Present a failure scenario.

Architecture questions

Ask the candidate to design a system.

Trade-off questions

Ask candidates to compare approaches.

Scenario questions

Use realistic engineering situations.

---

15. ADAPTIVE FOLLOW-UP ENGINE

This is one of the most important features.

Every candidate answer should be evaluated before selecting the next question.

Evaluate:

correctness
depth
clarity
technical accuracy
reasoning
practical understanding
confidence
missing concepts

Use an internal structured evaluation such as:

{
  "score": 7,
  "quality": "strong",
  "correct": true,
  "technicalDepth": "medium",
  "missingConcepts": [
    "chunk overlap",
    "retrieval evaluation"
  ],
  "reasoningQuality": "good",
  "recommendedAction": "follow_up"
}

Possible actions:

FOLLOW_UP
INCREASE_DIFFICULTY
CLARIFY
CHANGE_TOPIC
REVISIT_WEAKNESS

---

16. FOLLOW-UP RULES

If the candidate gives a strong but incomplete answer:

Ask a deeper follow-up.

Example:

Candidate:
"RAG retrieves relevant documents and provides them to the LLM."

Follow-up:
"How would you determine whether the retrieval component itself is responsible for an incorrect answer?"

If the candidate gives a vague answer:

Ask a clarification question.

If the candidate gives an incorrect answer:

Do not immediately terminate the topic.

Ask a diagnostic question that determines whether the issue is conceptual or simply incomplete reasoning.

If the candidate demonstrates mastery:

Increase difficulty.

Example progression:

Concept
↓
Implementation
↓
Debugging
↓
Architecture
↓
Trade-off

---

17. DIFFICULTY ADAPTATION

Implement:

EASY
MEDIUM
HARD

Suggested behavior:

Strong answer

difficulty += 1

Average answer

difficulty remains

Weak answer

difficulty -= 1

Never allow difficulty to become invalid.

The LLM should not be allowed to arbitrarily jump from beginner questions to extremely advanced questions without context.

---

18. CURRICULUM COVERAGE CONTROLLER

Maintain:

requiredMinimumQuestions = 8
requiredMinimumDays = 4

Before completing the interview:

if questionCount < 8:
    continue

if uniqueCoveredDays < 4:
    select an uncovered curriculum day
    continue

This validation must happen in application code.

---

19. CONVERSATION MEMORY

Maintain the current interview context in the session.

Store:

- Candidate profile
- Interview plan
- Previous questions
- Candidate answers
- Evaluations
- Covered curriculum days
- Current topic
- Current difficulty
- Follow-up count
- Strengths
- Weaknesses

The candidate should never have to repeat information already provided.

The technical specification explicitly requires the interview to remain conversational across multiple requests.

---

20. FEEDBACK GENERATION

After completion, generate structured feedback.

Summary

Give a concise overall assessment.

Strengths

Identify demonstrated technical strengths.

Example:

[
  "Strong understanding of semantic retrieval",
  "Good practical reasoning around RAG pipelines",
  "Clear explanation of agent orchestration"
]

Gaps

Identify specific weaknesses.

Example:

[
  "Needs deeper understanding of retrieval evaluation",
  "Limited discussion of production observability"
]

Next

Give actionable learning recommendations.

Example:

[
  "Review hybrid retrieval and reranking",
  "Practice designing evaluation datasets",
  "Study production monitoring for LLM applications"
]

Feedback must be grounded in actual interview answers.

Do not generate generic praise.

---

21. FRONTEND

Build a polished, professional interview interface.

Recommended structure:

┌──────────────────────────────────────────────┐
│ AI INTERVIEW AGENT                           │
│ Candidate: Emily Chen       AI Engineer      │
├──────────────────────────────────────────────┤
│                                              │
│  Interview Progress                          │
│  ●●●●○○○○                                    │
│  Question 4 / 8+                             │
│                                              │
├──────────────────────────────────────────────┤
│                                              │
│ AI Interviewer                               │
│ ┌──────────────────────────────────────────┐ │
│ │ Explain how you would evaluate retrieval │ │
│ │ quality in a RAG system.                │ │
│ └──────────────────────────────────────────┘ │
│                                              │
│ Candidate                                    │
│ ┌──────────────────────────────────────────┐ │
│ │ Type your answer...                      │ │
│ └──────────────────────────────────────────┘ │
│                                              │
│                 [ Submit Answer ]             │
│                                              │
└──────────────────────────────────────────────┘

The UI should feel like a professional technical interview platform.

---

22. FRONTEND FEATURES

Implement:

- Candidate selection
- Start interview
- Interview chat interface
- Question counter
- Curriculum coverage indicator
- Difficulty indicator
- Loading state
- Error handling
- Submit answer
- Disable duplicate submissions
- Completion screen
- Structured feedback dashboard
- Strengths
- Gaps
- Recommended next steps
- Interview statistics

Do not expose internal chain-of-thought or hidden reasoning.

Show only safe, user-facing evaluation information.

---

23. INTERVIEW ANALYTICS

At completion, display useful metrics such as:

Questions Asked
Curriculum Days Covered
Average Answer Score
Strongest Topic
Weakest Topic
Follow-up Questions
Difficulty Progression

Example:

Interview Performance

Questions                10
Curriculum Days           6
Average Score           7.8/10
Follow-ups                3

Strongest Area
Agentic AI

Needs Improvement
Retrieval Evaluation

These metrics should be calculated from actual interview state.

---

24. BACKEND API DESIGN

Minimum required endpoint:

POST /api/interview

Optional supporting endpoints may be added if useful, for example:

GET /api/health
GET /api/candidates
GET /api/interview/{sessionId}

But do not alter or remove the required endpoint.

---

25. ERROR HANDLING

Handle:

- Missing sessionId
- Invalid sessionId
- Missing candidate
- Invalid candidate data
- Empty candidate answer
- LLM timeout
- LLM API failure
- Malformed LLM response
- Session expiration
- Duplicate request
- Invalid interview state

Return clean HTTP responses.

Do not expose API keys or stack traces to the frontend.

---

26. LLM OUTPUT VALIDATION

Never blindly trust raw LLM output.

Use structured output/schema validation wherever possible.

Validate:

Question
Day
Topic
Difficulty
Evaluation
Score
Recommended action
Feedback

If the LLM produces malformed output:

1. Attempt structured repair.
2. Retry safely if appropriate.
3. Fall back to deterministic behavior.
4. Never crash the interview.

---

27. SECURITY

Even though authentication is out of scope, implement basic security practices:

- Environment variables for secrets
- No API keys in frontend
- Input validation
- Request size limits
- Safe error messages
- Prompt-injection resistance
- LLM output validation
- Avoid exposing internal prompts
- Avoid exposing internal reasoning traces

Never include secrets in Git.

Provide:

.env.example

---

28. AI PROMPT ARCHITECTURE

Do NOT use one massive prompt for everything.

Create specialized prompts/components:

Interview Planner

Responsible for selecting curriculum areas.

Question Generator

Responsible for generating one interview question.

Answer Evaluator

Responsible for evaluating the candidate response.

Follow-up Generator

Responsible for generating adaptive follow-ups.

Feedback Generator

Responsible for final structured feedback.

This separation makes the system easier to test and explain during judging.

---

29. AGENT ORCHESTRATION

Use a state-machine or graph-based architecture.

Recommended states:

INIT
↓
ANALYZE_CANDIDATE
↓
PLAN_INTERVIEW
↓
ASK_QUESTION
↓
WAIT_FOR_ANSWER
↓
EVALUATE_ANSWER
↓
DECIDE_NEXT_ACTION
├── FOLLOW_UP
├── INCREASE_DIFFICULTY
├── CHANGE_TOPIC
├── REVISIT_WEAKNESS
└── COMPLETE
↓
GENERATE_FEEDBACK
↓
END

Use LangGraph if it materially improves implementation clarity.

Do not add LangGraph merely for branding.

---

30. RETRIEVAL STRATEGY

Use "curriculum.json" as the knowledge source.

A simple initial implementation may use structured lookup.

For a stronger implementation:

Curriculum JSON
      ↓
Document chunks
      ↓
Embeddings
      ↓
Vector store
      ↓
Semantic retrieval
      ↓
Question generation

Metadata should include:

{
  "day": 12,
  "title": "Prompt Engineering Fundamentals",
  "module": "LLM Core, Prompting & Fine-Tuning"
}

The system should retrieve curriculum material relevant to the selected topic rather than passing the entire curriculum to the model on every request.

---

31. CANDIDATE PERSONALIZATION EXAMPLE

For a candidate with strong performance in:

Embeddings
Vector Databases
RAG
Prompt Engineering
Agents
MCP

the interview should progressively test:

Fundamentals
→ Retrieval design
→ RAG troubleshooting
→ Prompt design
→ Tool calling
→ Agent architecture
→ MCP
→ Production trade-offs

For a candidate with weaker performance, adapt accordingly.

Do not hard-code this exact sequence.

Derive it from the candidate data.

---

32. QUALITY REQUIREMENTS

The application must be:

- Functional
- Responsive
- Maintainable
- Modular
- Type-safe where possible
- Error tolerant
- Easy to run locally
- Easy to deploy
- Easy to demonstrate
- Properly documented

Avoid unnecessary complexity.

Every technology should have a clear purpose.

---

33. TESTING

Create automated tests for:

API

- Start interview
- Continue interview
- Complete interview
- Session continuity
- Invalid requests

Interview engine

- Minimum 8 questions
- Minimum 4 curriculum days
- Follow-up generation
- Difficulty adaptation
- Topic switching
- Completion logic

Feedback

Validate:

summary
strengths
gaps
next

Edge cases

Test:

- Very short answer
- Very long answer
- Empty answer
- Incorrect answer
- Excellent answer
- LLM failure
- Duplicate request
- Missing candidate
- Invalid session

---

34. DEMO MODE

Create a smooth hackathon demonstration flow.

The demo should allow judges to select a candidate and immediately start an interview.

Provide sample candidates from "candidates.json".

Do not modify the supplied candidate data.

A judge should be able to understand the system within seconds.

---

35. OBSERVABILITY

Implement lightweight logging.

Log safe metadata such as:

sessionId
candidateId
question number
curriculum day
difficulty
action
latency

Do NOT log:

- API keys
- secrets
- hidden system prompts
- private credentials
- unnecessary sensitive data

---

36. PROJECT STRUCTURE

Use a clean structure similar to:

ai-interview-agent/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── agents/
│   │   ├── interview/
│   │   ├── models/
│   │   ├── services/
│   │   ├── prompts/
│   │   ├── retrieval/
│   │   └── utils/
│   ├── tests/
│   └── requirements.txt
│
├── data/
│   ├── curriculum.json
│   └── candidates.json
│
├── .env.example
├── README.md
└── docker-compose.yml

You may modify the structure if there is a strong technical reason.

---

37. README REQUIREMENTS

Create a professional README containing:

1. Project name
2. Problem statement
3. Solution overview
4. Key features
5. Architecture
6. Tech stack
7. Interview flow
8. Adaptive questioning logic
9. API documentation
10. Environment variables
11. Local setup
12. Running frontend
13. Running backend
14. Testing
15. Deployment
16. Example API requests
17. Example API responses
18. Design decisions
19. Limitations
20. Future improvements

Include a clear architecture diagram using Mermaid if appropriate.

---

38. HACKATHON AUTHENTICITY

The organizers will perform authenticity checks.

Therefore, do not create a fake-looking project history or misleading documentation.

The implementation should genuinely correspond to the AI Usage Log and development activity.

Keep the project modular and commit meaningful milestones throughout development.

Do not import a pre-built unrelated application and merely rename it.

---

39. AI USAGE LOG

Create an "AI_USAGE_LOG.md" file documenting meaningful AI-assisted development.

For each major feature record:

Date
Feature
Problem
Prompt / Instruction
AI contribution
Human validation
Implementation result

Example:

Feature:
Adaptive Interview Engine

AI Contribution:
Generated initial orchestration design and evaluation schema.

Human Validation:
Reviewed state transitions and modified completion logic to enforce
minimum 8 questions and 4 curriculum days.

Result:
Implemented and tested adaptive interview state machine.

The log must accurately represent actual development.

Do not fabricate development history.

---

40. LIVE STEER CHALLENGE PREPARATION

The final architecture must be easy to modify during a live coding challenge.

Keep feature logic modular.

For example:

Question generation
Answer evaluation
Interview state
Feedback generation
API layer

should be independently understandable.

Avoid tightly coupling frontend, LLM calls, and state management.

A new feature should ideally be implementable without rewriting the entire application.

---

41. PERFORMANCE

Optimize:

- LLM calls
- Prompt size
- Curriculum retrieval
- Session state
- Frontend rendering

Avoid sending the entire conversation and entire curriculum unnecessarily on every request.

Use only relevant context.

---

42. COST CONTROL

Prefer efficient model usage.

Do not make multiple expensive LLM calls when one structured call is sufficient.

Where practical:

Planner → once
Question generation → once per question
Evaluation → once per answer
Feedback → once at completion

Cache static curriculum retrieval where appropriate.

---

43. UX QUALITY

The interface should feel like a serious technical interview platform.

Use:

- Clean typography
- Professional spacing
- Clear hierarchy
- Responsive layout
- Subtle animations
- Loading states
- Error states
- Progress visualization
- Structured feedback cards
- Technical topic badges
- Difficulty indicators

Avoid excessive visual effects that reduce usability.

---

44. DO NOT DO THESE THINGS

Do not:

- Build a static list of predefined questions.
- Ask random unrelated questions.
- Ignore candidate profiles.
- Ignore curriculum coverage.
- End before 8 questions.
- Cover fewer than 4 curriculum days.
- Lose session context.
- Return unstructured feedback.
- Hard-code all interview decisions.
- Expose API keys.
- Expose chain-of-thought.
- Create fake AI behavior.
- Fake AI usage history.
- Ignore the supplied technical specification.
- Replace the required endpoint with another endpoint.
- Store unnecessary long-term user data.

---

45. DEVELOPMENT PROCESS

Work incrementally.

Phase 1 — Project setup

Create:

- Frontend
- Backend
- Environment configuration
- Data loading
- Health check

Phase 2 — API contract

Implement:

POST /api/interview

Implement session handling.

Phase 3 — Candidate analysis

Implement candidate profile parsing and curriculum mapping.

Phase 4 — Interview state machine

Implement:

INIT
PLAN
ASK
EVALUATE
ADAPT
COMPLETE

Phase 5 — LLM integration

Implement structured LLM calls.

Phase 6 — Adaptive interviews

Implement:

- Follow-ups
- Difficulty adaptation
- Topic selection
- Coverage enforcement

Phase 7 — Feedback

Implement structured final evaluation.

Phase 8 — Frontend

Build the complete interview UI.

Phase 9 — Testing

Test API, state, adaptive behavior, and edge cases.

Phase 10 — Production polish

Add:

- Error handling
- Logging
- Documentation
- Deployment configuration
- Demo mode
- AI usage log

---

46. IMPLEMENTATION RULE

Do not dump the entire project into one response without first establishing the architecture.

First:

1. Inspect the supplied files.
2. Confirm their schemas.
3. Design the architecture.
4. Create the project structure.
5. Implement the backend contract.
6. Implement the interview state engine.
7. Integrate the LLM.
8. Implement the frontend.
9. Test the complete flow.
10. Fix issues.
11. Prepare deployment and documentation.

When generating files, always state the exact path where each file belongs.

---

47. DEFINITION OF DONE

The project is complete only when:

Functional

- [ ] Application starts successfully.
- [ ] Frontend loads.
- [ ] Backend loads.
- [ ] "/api/interview" works.
- [ ] New sessions can be created.
- [ ] Existing sessions maintain state.
- [ ] Candidate data is used.
- [ ] Curriculum data is used.
- [ ] At least 8 questions are asked.
- [ ] At least 4 curriculum days are covered.
- [ ] Follow-up questions are adaptive.
- [ ] Difficulty changes based on performance.
- [ ] Interview completes correctly.
- [ ] Structured feedback is generated.

Technical

- [ ] LLM output is validated.
- [ ] Errors are handled.
- [ ] Secrets are protected.
- [ ] API contract is respected.
- [ ] Tests pass.
- [ ] README exists.
- [ ] ".env.example" exists.
- [ ] AI usage log exists.

UX

- [ ] Interview UI is polished.
- [ ] Progress is visible.
- [ ] Loading states work.
- [ ] Errors are understandable.
- [ ] Final feedback is clearly presented.

Hackathon

- [ ] Project is genuinely developed during the hackathon.
- [ ] Repository is publicly accessible before submission.
- [ ] Live demo is functional.
- [ ] AI Usage Log is accessible.
- [ ] Documentation matches the actual implementation.
- [ ] Architecture is explainable during judging.
- [ ] Code is modular enough for the Live Steer Challenge.

---

48. FINAL INSTRUCTION

Build this as a real hackathon-ready product, not a tutorial or prototype mockup.

Prioritize:

Correctness
+
Adaptive Intelligence
+
Curriculum Awareness
+
Candidate Personalization
+
Reliable Session State
+
Strong UX
+
Clean Architecture
+
Demo Readiness

The supplied "technical-spec.md" is the authoritative API contract. The supplied "curriculum.json" is the authoritative curriculum source. The supplied "candidates.json" is the authoritative candidate source.

Do not silently replace these requirements with assumptions.

Before writing substantial code, provide:

1. Final architecture
2. Technology choices with justification
3. Project folder structure
4. Data flow
5. Interview state machine
6. API contract implementation plan
7. LLM prompt architecture
8. Testing strategy
9. Deployment strategy

Then proceed with implementation phase by phase.

At every phase, verify that the implementation continues to satisfy the hackathon requirements.

---
