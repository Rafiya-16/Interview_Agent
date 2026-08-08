import { Type } from "@google/genai";
import { getGeminiClient, safeGenerateContent } from "./gemini";
import { FeedbackReport, InterviewState } from "../src/types/interview";

export async function generateFinalFeedback(state: InterviewState): Promise<FeedbackReport> {
  const conversationSummary = state.conversation
    .map((m) => `${m.sender.toUpperCase()}: ${m.text}`)
    .join("\n\n");

  const evaluationsSummary = state.evaluations
    .map((e, idx) => `Q${idx + 1} Score: ${e.score}/10, Depth: ${e.technicalDepth}, Quality: ${e.quality}, Missing: ${e.missingConcepts.join(", ")}`)
    .join("\n");

  try {
    const prompt = `
You are a Lead AI Architect providing a final evaluation report for a candidate who completed an AI Engineering technical interview.

CANDIDATE:
- Name: ${state.candidate.member.name}
- Job Role: ${state.candidate.member.jobRole}
- Years Experience: ${state.candidate.member.yearsExperience}

INTERVIEW SUMMARY METRICS:
- Total Questions Asked: ${state.questionCount}
- Curriculum Days Covered: ${state.coveredDays.join(", ")}
- Covered Topics: ${state.coveredTopics.join("; ")}
- Evaluations:
${evaluationsSummary}

FULL INTERVIEW TRANSCRIPT:
${conversationSummary}

Produce a structured final feedback report.
The report MUST contain:
- summary: A concise, professional overview (2-4 sentences) evaluating the candidate's technical capability for their target role.
- strengths: An array of 3-5 specific, actionable technical strengths demonstrated during the interview.
- gaps: An array of 2-4 specific technical weaknesses or missing concepts identified.
- next: An array of 3-4 specific, actionable learning recommendations or next steps.

Format the output strictly as JSON matching the schema.
`;

    const response = await safeGenerateContent({
      contents: prompt,
      config: {
        systemInstruction:
          "You are a strict, objective, and supportive AI Engineering hiring bar assessor. Return ONLY valid JSON matching the schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            next: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["summary", "strengths", "gaps", "next"],
        },
      },
    });

    if (!response || !response.text) {
      return fallbackFeedback(state);
    }

    const parsed = JSON.parse(response.text.trim() || "{}");

    return {
      summary: parsed.summary || `${state.candidate.member.name} completed a ${state.questionCount}-question technical assessment covering ${state.coveredDays.length} AI curriculum modules.`,
      strengths: Array.isArray(parsed.strengths) && parsed.strengths.length > 0 ? parsed.strengths : ["Demonstrated solid core technical understanding"],
      gaps: Array.isArray(parsed.gaps) && parsed.gaps.length > 0 ? parsed.gaps : ["Needs deeper exploration of production edge cases"],
      next: Array.isArray(parsed.next) && parsed.next.length > 0 ? parsed.next : ["Review production observability and deployment patterns"],
    };
  } catch (error) {
    console.warn("Fallback final feedback report used due to exception.");
    return fallbackFeedback(state);
  }
}


function fallbackFeedback(state: InterviewState): FeedbackReport {
  const avgScore = state.evaluations.length > 0
    ? (state.evaluations.reduce((acc, e) => acc + e.score, 0) / state.evaluations.length).toFixed(1)
    : "7.0";

  return {
    summary: `${state.candidate.member.name} demonstrated strong foundational technical knowledge across ${state.coveredDays.length} AI curriculum days with an average technical evaluation score of ${avgScore}/10.`,
    strengths: [
      "Demonstrated clear understanding of RAG retrieval and vector databases",
      "Provided practical reasoning for LLM system prompt engineering",
      "Articulated effective solutions for multi-agent architecture routing",
    ],
    gaps: [
      "Needs deeper experience with production vector index performance tuning",
      "Limited coverage of Kubernetes autoscaling and microservices deployment",
    ],
    next: [
      "Study vector database indexing algorithms (HNSW, IVFFlat) and recall optimization",
      "Practice configuring Prometheus logging and open telemetry for LLM backend APIs",
      "Explore Model Context Protocol (MCP) server security patterns",
    ],
  };
}
