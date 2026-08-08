import { Type } from "@google/genai";
import { getGeminiClient, safeGenerateContent } from "./gemini";
import {
  AnswerEvaluation,
  Candidate,
  CurriculumDay,
  Difficulty,
  InterviewQuestion,
  Message,
} from "../src/types/interview";

export async function generateQuestion(params: {
  candidate: Candidate;
  targetDay: CurriculumDay;
  difficulty: Difficulty;
  isFollowUp: boolean;
  previousQuestion?: InterviewQuestion;
  previousAnswer?: string;
  lastEvaluation?: AnswerEvaluation;
  conversationHistory: Message[];
}): Promise<InterviewQuestion> {
  const {
    candidate,
    targetDay,
    difficulty,
    isFollowUp,
    previousQuestion,
    previousAnswer,
    lastEvaluation,
  } = params;

  try {
    const prompt = `
You are a Lead AI Architect conducting a technical interview for an applicant.

CANDIDATE PROFILE:
- Name: ${candidate.member.name}
- Job Role: ${candidate.member.jobRole}
- Years Experience: ${candidate.member.yearsExperience}

TARGET CURRICULUM DAY:
- Day Number: ${targetDay.day}
- Title: ${targetDay.title}
- Key Tools: ${targetDay.tools.join(", ")}
- Objectives: ${targetDay.objectives.join("; ")}
- Target Difficulty: ${difficulty.toUpperCase()}
- Is Follow-up Question: ${isFollowUp}

${
  isFollowUp && previousQuestion && previousAnswer
    ? `
PREVIOUS QUESTION: "${previousQuestion.questionText}"
CANDIDATE PREVIOUS ANSWER: "${previousAnswer}"
EVALUATION NOTES:
- Score: ${lastEvaluation?.score}/10
- Missing Concepts: ${lastEvaluation?.missingConcepts.join(", ")}
- Notes: ${lastEvaluation?.evaluatorNotes}

INSTRUCTION FOR FOLLOW-UP:
Ask a targeted follow-up question that directly investigates the candidate's understanding of the missing concepts or pushes deeper into their architecture/debugging reasoning.
`
    : `
INSTRUCTION FOR NEW QUESTION:
Ask a fresh, highly realistic engineering question centered on Day ${targetDay.day}: "${targetDay.title}".
Format the question around a practical scenario, system trade-off, or debugging challenge relevant to a ${candidate.member.jobRole}.
`
}

RULES:
- Do NOT ask generic questions like "What is AI?" or "Define RAG".
- Ask specific, scenario-based technical questions.
- Adjust complexity to match ${difficulty.toUpperCase()} difficulty.
- Return output matching the requested JSON schema.
`;

    const response = await safeGenerateContent({
      contents: prompt,
      config: {
        systemInstruction:
          "You are an expert technical interviewer. Return ONLY valid JSON matching the schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questionText: { type: Type.STRING },
            targetConcept: { type: Type.STRING },
          },
          required: ["questionText", "targetConcept"],
        },
      },
    });

    if (!response || !response.text) {
      return getFallbackQuestion(targetDay, difficulty, isFollowUp, previousQuestion);
    }

    const parsed = JSON.parse(response.text.trim() || "{}");

    return {
      questionId: `q-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      day: targetDay.day,
      topic: targetDay.title,
      difficulty,
      questionText: parsed.questionText || getFallbackQuestionText(targetDay, difficulty),
      isFollowUp,
      parentQuestionId: isFollowUp ? previousQuestion?.questionId : undefined,
      targetConcept: parsed.targetConcept || targetDay.title,
    };
  } catch (error) {
    console.warn("Fallback question used due to generation exception.");
    return getFallbackQuestion(targetDay, difficulty, isFollowUp, previousQuestion);
  }
}


function getFallbackQuestion(
  targetDay: CurriculumDay,
  difficulty: Difficulty,
  isFollowUp: boolean,
  previousQuestion?: InterviewQuestion
): InterviewQuestion {
  const questionText = isFollowUp && previousQuestion
    ? `Building on your point regarding ${previousQuestion.topic}, how would you monitor and handle edge-case failures in a production environment for Day ${targetDay.day}?`
    : getFallbackQuestionText(targetDay, difficulty);

  return {
    questionId: `q-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    day: targetDay.day,
    topic: targetDay.title,
    difficulty,
    questionText,
    isFollowUp,
    parentQuestionId: isFollowUp ? previousQuestion?.questionId : undefined,
    targetConcept: targetDay.title,
  };
}

function getFallbackQuestionText(targetDay: CurriculumDay, difficulty: Difficulty): string {
  const day = targetDay.day;
  switch (day) {
    case 7:
      return "How do cosine similarity and Euclidean distance differ when measuring semantic closeness between high-dimensional document embeddings, and when would you normalize embedding vectors?";
    case 8:
    case 9:
      return "In a RAG architecture using ChromaDB or Pinecone, how do HNSW index parameters influence retrieval recall vs query latency under high read concurrency?";
    case 10:
      return "You are building a hybrid retrieval engine combining BM25 keyword search with dense vector embeddings. How do you normalize and fuse the search scores (e.g. via Reciprocal Rank Fusion) for optimal retrieval quality?";
    case 11:
      return "In an end-to-end RAG system, if retrieved context is highly relevant but the LLM still generates hallucinated facts, how would you redesign the system prompt and grounded generation parameters to prevent it?";
    case 12:
      return "Compare zero-shot, few-shot with dynamic example selection, and Chain-of-Thought prompting strategies for a complex classification task. How do you evaluate system prompt regressions?";
    case 13:
      return "When defining Pydantic schemas for OpenAI function calling, how do you handle tool call execution errors or malformed JSON outputs returned by the model?";
    case 21:
    case 22:
      return "In a multi-agent workflow with specialist agents (e.g. Retrieval Agent vs SQL Agent), how do you design the routing logic and prevent endless loops or infinite recursion between agents?";
    case 23:
      return "Explain the architecture of the Model Context Protocol (MCP). How does an MCP client discover available server capabilities and securely invoke tools?";
    case 27:
      return "What specific security guardrails and input sanitization techniques would you implement to prevent prompt injection and indirect prompt injection in an enterprise AI application?";
    case 28:
      return "How do you configure Kubernetes liveness/readiness probes and horizontal pod autoscaling for an async Python FastAPI backend running LLM inference pipelines?";
    default:
      return `For Day ${targetDay.day} (${targetDay.title}), how would you design a robust technical implementation that scales effectively and gracefully handles operational errors?`;
  }
}
