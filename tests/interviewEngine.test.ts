import { handleInterviewRequest, getSession } from "../server/interviewEngine";
import { Candidate } from "../src/types/interview";

async function runTests() {
  console.log("==========================================");
  console.log(" RUNNING AI INTERVIEW AGENT TEST SUITE ");
  console.log("==========================================");

  const mockCandidate: Candidate = {
    member: {
      id: "CAND-TEST-001",
      name: "Test Candidate",
      jobRole: "AI Engineer",
      yearsExperience: 5,
      education: "BS Computer Science",
      status: "COMPLETED",
    },
    missions: [
      { day: 7, title: "Embeddings Explained", passed: true, attempts: 1 },
      { day: 8, title: "Vector Databases Overview", passed: false, attempts: 3 },
      { day: 10, title: "Retrieval Engine", passed: true, attempts: 1 },
      { day: 12, title: "Prompt Engineering", passed: true, attempts: 1 },
      { day: 22, title: "Multi-Agent Systems", passed: true, attempts: 2 },
      { day: 28, title: "Docker Deployment", skipped: true },
    ],
    signals: {
      commitDays: 25,
      missionsCompleted: 28,
      missionsFirstTry: 20,
    },
  };

  const sessionId = `test-session-${Date.now()}`;

  // TEST 1: START INTERVIEW
  console.log("\n[TEST 1] Initializing new interview session...");
  const startResp = await handleInterviewRequest({
    sessionId,
    candidate: mockCandidate,
  });

  if (!startResp.reply || startResp.done !== false) {
    throw new Error("FAILED TEST 1: Initial reply invalid");
  }
  console.log("✓ TEST 1 PASSED: Session initialized with reply:", startResp.reply.substring(0, 100) + "...");

  // TEST 2: CONVERSATION TURNS & ADAPTIVITY
  console.log("\n[TEST 2] Simulating candidate responses across turns...");

  const testAnswers = [
    "We generate dense vector embeddings using Sentence Transformers with 768 dimensions and index them in ChromaDB using HNSW vector indexing with L2 normalization.",
    "For hybrid search, we combine dense cosine similarity vector search with BM25 keyword matching using Reciprocal Rank Fusion (RRF) with a k constant of 60.",
    "To prevent hallucination in RAG, we measure retrieval context recall and apply strict system prompts with zero-shot exemplars and grounded citation enforcement.",
    "We define function tools with Pydantic schema validation. If the LLM generates a malformed tool call, our backend catches the validation error and prompts the model to auto-correct.",
    "In multi-agent systems, we use LangGraph to build state machines where a router agent delegates tasks to specialist sub-agents with strict turn limits to avoid loops.",
    "We deploy FastAPI backends using Docker containers on Kubernetes with Horizontal Pod Autoscaling based on CPU and memory thresholds.",
    "We implement Prometheus and Grafana for monitoring token usage, API request latency, and session token context summarization.",
    "We sanitize user inputs and restrict system prompts to prevent prompt injection and data leaks in enterprise applications."
  ];

  let currentResp = startResp;
  for (let i = 0; i < testAnswers.length; i++) {
    console.log(`\n---> Submitting Answer #${i + 1}...`);
    currentResp = await handleInterviewRequest({
      sessionId,
      message: testAnswers[i],
    });

    console.log(`Response #${i + 1} Done status: ${currentResp.done}`);
    if (currentResp.meta) {
      console.log(`Questions Asked: ${currentResp.meta.questionCount}, Days Covered: ${currentResp.meta.coveredDays.join(",")}, Difficulty: ${currentResp.meta.currentDifficulty}`);
    }
  }

  // TEST 3: VERIFY INVARIANTS
  console.log("\n[TEST 3] Verifying state machine invariants...");
  const session = getSession(sessionId);
  if (!session) {
    throw new Error("FAILED TEST 3: Session state missing from memory store");
  }

  if (session.questionCount < 8) {
    throw new Error(`FAILED TEST 3: Asked only ${session.questionCount} questions (Required: >= 8)`);
  }
  console.log(`✓ INVARIANT PASSED: Question count = ${session.questionCount} (>= 8)`);

  if (session.coveredDays.length < 4) {
    throw new Error(`FAILED TEST 3: Covered only ${session.coveredDays.length} days (Required: >= 4)`);
  }
  console.log(`✓ INVARIANT PASSED: Covered curriculum days = ${session.coveredDays.length} (${session.coveredDays.join(", ")})`);

  if (!currentResp.done) {
    console.log("Sending final concluding answer to complete session...");
    currentResp = await handleInterviewRequest({
      sessionId,
      message: "Our capstone application delivers end-to-end RAG with agentic MCP tools and containerized Cloud Run deployment.",
    });
  }

  // TEST 4: VERIFY FEEDBACK REPORT FORMAT
  console.log("\n[TEST 4] Verifying final feedback report structure...");
  if (!currentResp.done || !currentResp.feedback) {
    throw new Error("FAILED TEST 4: Final response missing feedback object");
  }

  const { summary, strengths, gaps, next } = currentResp.feedback;

  if (typeof summary !== "string" || !summary) {
    throw new Error("FAILED TEST 4: Feedback summary must be non-empty string");
  }
  if (!Array.isArray(strengths) || strengths.length === 0) {
    throw new Error("FAILED TEST 4: Feedback strengths must be non-empty string array");
  }
  if (!Array.isArray(gaps) || gaps.length === 0) {
    throw new Error("FAILED TEST 4: Feedback gaps must be non-empty string array");
  }
  if (!Array.isArray(next) || next.length === 0) {
    throw new Error("FAILED TEST 4: Feedback next steps must be non-empty string array");
  }

  console.log("✓ TEST 4 PASSED: Final feedback report complies with technical specification:");
  console.log("Summary:", summary);
  console.log("Strengths:", strengths);
  console.log("Gaps:", gaps);
  console.log("Next Steps:", next);

  console.log("\n==========================================");
  console.log(" ALL INTERVIEW AGENT TESTS PASSED GREEN! ");
  console.log("==========================================");
}

runTests().catch((err) => {
  console.error("❌ TEST SUITE FAILURE:", err);
  process.exit(1);
});
