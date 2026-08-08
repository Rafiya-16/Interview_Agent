import { Type } from "@google/genai";
import { getGeminiClient, safeGenerateContent } from "./gemini";
import { AnswerEvaluation, Candidate, InterviewQuestion, Message } from "../src/types/interview";

export async function evaluateCandidateAnswer(
  candidateAnswer: string,
  question: InterviewQuestion,
  candidate: Candidate,
  conversationHistory: Message[]
): Promise<AnswerEvaluation> {
  // Guard against blank/empty answers
  const trimmed = candidateAnswer.trim();
  if (!trimmed || trimmed.length < 3) {
    return {
      score: 2,
      quality: "weak",
      correct: false,
      technicalDepth: "low",
      missingConcepts: ["No meaningful response provided"],
      reasoningQuality: "Insufficient explanation provided",
      recommendedAction: "CLARIFY",
      evaluatorNotes: "The candidate provided an empty or extremely brief answer.",
    };
  }

  try {
    const prompt = `
You are an expert Technical Interview Evaluator analyzing a candidate's answer during a live AI engineering interview.

CANDIDATE INFO:
- Name: ${candidate.member.name}
- Role: ${candidate.member.jobRole} (${candidate.member.yearsExperience} yrs exp)

CURRENT QUESTION:
- Topic: Day ${question.day} - ${question.topic}
- Target Concept: ${question.targetConcept}
- Question Text: "${question.questionText}"
- Difficulty Level: ${question.difficulty}

CANDIDATE ANSWER:
"${trimmed}"

Evaluate the candidate's answer thoroughly. Assess:
1. Technical correctness and accuracy.
2. Depth of understanding and key concepts covered.
3. Missing concepts or misunderstandings.
4. Reasoning quality.
5. Recommended next action:
   - "FOLLOW_UP": If the answer is partially correct or good but missed key depth/nuance.
   - "INCREASE_DIFFICULTY": If the candidate showed complete mastery and deep architectural reasoning.
   - "CLARIFY": If the answer was vague or unspecific.
   - "CHANGE_TOPIC": If the answer was solid and we should move to the next topic.
   - "REVISIT_WEAKNESS": If the answer revealed fundamental errors.
`;

    const response = await safeGenerateContent({
      contents: prompt,
      config: {
        systemInstruction:
          "You are a strict, objective, and fair technical evaluator. Respond ONLY with structured JSON matching the schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Score from 1 to 10" },
            quality: {
              type: Type.STRING,
              description: "'weak', 'average', or 'strong'",
            },
            correct: { type: Type.BOOLEAN },
            technicalDepth: {
              type: Type.STRING,
              description: "'low', 'medium', or 'high'",
            },
            missingConcepts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            reasoningQuality: { type: Type.STRING },
            recommendedAction: {
              type: Type.STRING,
              description:
                "One of: 'FOLLOW_UP', 'INCREASE_DIFFICULTY', 'CLARIFY', 'CHANGE_TOPIC', 'REVISIT_WEAKNESS'",
            },
            evaluatorNotes: { type: Type.STRING },
          },
          required: [
            "score",
            "quality",
            "correct",
            "technicalDepth",
            "missingConcepts",
            "reasoningQuality",
            "recommendedAction",
            "evaluatorNotes",
          ],
        },
      },
    });

    if (!response || !response.text) {
      return fallbackEvaluation(trimmed, question);
    }

    const jsonText = response.text.trim();
    const parsed = JSON.parse(jsonText);

    // Normalize recommendedAction
    let action = (parsed.recommendedAction || "CHANGE_TOPIC").toUpperCase();
    const validActions = [
      "FOLLOW_UP",
      "INCREASE_DIFFICULTY",
      "CLARIFY",
      "CHANGE_TOPIC",
      "REVISIT_WEAKNESS",
    ];
    if (!validActions.includes(action)) {
      action = "CHANGE_TOPIC";
    }

    return {
      score: Math.min(10, Math.max(1, parsed.score || 5)),
      quality: parsed.quality || "average",
      correct: !!parsed.correct,
      technicalDepth: parsed.technicalDepth || "medium",
      missingConcepts: Array.isArray(parsed.missingConcepts) ? parsed.missingConcepts : [],
      reasoningQuality: parsed.reasoningQuality || "Standard reasoning",
      recommendedAction: action as any,
      evaluatorNotes: parsed.evaluatorNotes || "Evaluation complete.",
    };
  } catch (error) {
    console.warn("Fallback evaluation used due to exception.");
    return fallbackEvaluation(trimmed, question);
  }
}


function fallbackEvaluation(answer: string, question: InterviewQuestion): AnswerEvaluation {
  const wordCount = answer.split(/\s+/).length;
  const isDetailed = wordCount > 30;

  if (wordCount < 10) {
    return {
      score: 4,
      quality: "weak",
      correct: false,
      technicalDepth: "low",
      missingConcepts: ["Specific implementation details"],
      reasoningQuality: "Answer is too brief",
      recommendedAction: "CLARIFY",
      evaluatorNotes: "Candidate response was brief.",
    };
  }

  return {
    score: isDetailed ? 8 : 6,
    quality: isDetailed ? "strong" : "average",
    correct: true,
    technicalDepth: isDetailed ? "high" : "medium",
    missingConcepts: isDetailed ? [] : ["Production edge case handling"],
    reasoningQuality: "Reasonable technical explanation",
    recommendedAction: isDetailed ? "INCREASE_DIFFICULTY" : "FOLLOW_UP",
    evaluatorNotes: "Evaluated using heuristic analyzer.",
  };
}
