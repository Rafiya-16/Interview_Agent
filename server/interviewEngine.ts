import fs from "fs";
import path from "path";
import {
  Candidate,
  Curriculum,
  CurriculumDay,
  Difficulty,
  FeedbackReport,
  InterviewApiResponse,
  InterviewQuestion,
  InterviewState,
  Message,
} from "../src/types/interview";
import { evaluateCandidateAnswer } from "./evaluator";
import { generateFinalFeedback } from "./feedbackGenerator";
import { createInterviewPlan } from "./planner";
import { generateQuestion } from "./questionGenerator";

// Memory store for active interview sessions
const sessionsStore = new Map<string, InterviewState>();

// Load curriculum data from JSON
let curriculumData: Curriculum | null = null;
function loadCurriculum(): Curriculum {
  if (!curriculumData) {
    const filePath = path.join(process.cwd(), "data", "curriculum.json");
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf-8");
      curriculumData = JSON.parse(raw);
    } else {
      // Fallback empty structure
      curriculumData = { cohort: "AI Cohort", modules: [], days: [] };
    }
  }
  return curriculumData!;
}

// Helper to get session by ID
export function getSession(sessionId: string): InterviewState | undefined {
  return sessionsStore.get(sessionId);
}

// Helper to list all active/completed sessions
export function getAllSessions(): InterviewState[] {
  return Array.from(sessionsStore.values());
}

export async function handleInterviewRequest(body: {
  sessionId: string;
  candidate?: Candidate;
  message?: string;
}): Promise<InterviewApiResponse> {
  const { sessionId, candidate, message } = body;

  if (!sessionId) {
    throw new Error("Missing required field: sessionId");
  }

  const existingState = sessionsStore.get(sessionId);

  // 1. START INTERVIEW REQUEST
  if (!existingState) {
    if (!candidate || !candidate.member) {
      throw new Error("Missing candidate profile for new session initialization.");
    }

    const curriculum = loadCurriculum();
    const plan = createInterviewPlan(candidate, curriculum);

    const firstDayNum = plan.selectedDays[0] || 7;
    const firstDayObj =
      curriculum.days.find((d) => d.day === firstDayNum) || curriculum.days[0];

    const initialDifficulty = plan.initialDifficulty;

    const firstQuestion = await generateQuestion({
      candidate,
      targetDay: firstDayObj,
      difficulty: initialDifficulty,
      isFollowUp: false,
      conversationHistory: [],
    });

    const greeting = `Welcome ${candidate.member.name} to your AI Engineering technical interview! We will be assessing your technical depth across core AI concepts, RAG architectures, prompt engineering, agentic systems, and production deployment.\n\nLet's begin with our first topic:\n\n**Day ${firstDayObj.day}: ${firstDayObj.title}**\n\n${firstQuestion.questionText}`;

    const interviewerMsg: Message = {
      id: `msg-${Date.now()}-1`,
      sender: "interviewer",
      text: greeting,
      timestamp: new Date().toISOString(),
      questionMeta: {
        day: firstDayObj.day,
        topic: firstDayObj.title,
        difficulty: initialDifficulty,
        isFollowUp: false,
      },
    };

    const newState: InterviewState = {
      sessionId,
      candidate,
      status: "active",
      questionCount: 1,
      minimumQuestions: 8,
      coveredDays: [firstDayObj.day],
      coveredTopics: [firstDayObj.title],
      currentDay: firstDayObj.day,
      currentTopic: firstDayObj.title,
      currentDifficulty: initialDifficulty,
      currentQuestionText: firstQuestion.questionText,
      currentQuestionObj: firstQuestion,
      conversation: [interviewerMsg],
      questions: [firstQuestion],
      evaluations: [],
      followUpsAsked: 0,
      strengths: [],
      weaknesses: [],
      plan,
      startedAt: new Date().toISOString(),
    };

    sessionsStore.set(sessionId, newState);

    return {
      reply: greeting,
      done: false,
      meta: {
        questionCount: 1,
        coveredDays: newState.coveredDays,
        coveredTopics: newState.coveredTopics,
        currentDifficulty: initialDifficulty,
      },
    };
  }

  // 2. SUBSEQUENT CONVERSATION TURN OR ALREADY DONE SESSION
  if (existingState.status === "completed") {
    return {
      reply: existingState.currentQuestionText || "Interview completed.",
      done: true,
      feedback: existingState.feedback,
      meta: {
        questionCount: existingState.questionCount,
        coveredDays: existingState.coveredDays,
        coveredTopics: existingState.coveredTopics,
        currentDifficulty: existingState.currentDifficulty,
      },
    };
  }

  const candidateText = (message || "").trim();
  if (!candidateText) {
    return {
      reply: "Please provide a technical answer so we can continue the evaluation.",
      done: false,
      meta: {
        questionCount: existingState.questionCount,
        coveredDays: existingState.coveredDays,
        coveredTopics: existingState.coveredTopics,
        currentDifficulty: existingState.currentDifficulty,
      },
    };
  }

  // Record candidate message
  const userMsg: Message = {
    id: `msg-${Date.now()}-user`,
    sender: "candidate",
    text: candidateText,
    timestamp: new Date().toISOString(),
  };
  existingState.conversation.push(userMsg);

  // Evaluate candidate answer
  const currentQ = existingState.currentQuestionObj || {
    questionId: `q-${existingState.questionCount}`,
    day: existingState.currentDay,
    topic: existingState.currentTopic,
    difficulty: existingState.currentDifficulty,
    questionText: existingState.currentQuestionText,
    isFollowUp: false,
    targetConcept: existingState.currentTopic,
  };

  const evaluation = await evaluateCandidateAnswer(
    candidateText,
    currentQ,
    existingState.candidate,
    existingState.conversation
  );

  existingState.evaluations.push(evaluation);
  userMsg.evaluationMeta = {
    score: evaluation.score,
    quality: evaluation.quality,
    action: evaluation.recommendedAction,
  };

  // Adjust difficulty
  if (evaluation.score >= 8 || evaluation.recommendedAction === "INCREASE_DIFFICULTY") {
    if (existingState.currentDifficulty === "easy") existingState.currentDifficulty = "medium";
    else if (existingState.currentDifficulty === "medium") existingState.currentDifficulty = "hard";
  } else if (evaluation.score <= 4 || evaluation.recommendedAction === "REVISIT_WEAKNESS") {
    if (existingState.currentDifficulty === "hard") existingState.currentDifficulty = "medium";
    else if (existingState.currentDifficulty === "medium") existingState.currentDifficulty = "easy";
  }

  // CHECK INTERVIEW COMPLETION RULES
  // Rule: Must ask at least 8 questions AND cover at least 4 distinct curriculum days.
  const questionsAskedCount = Math.max(existingState.questionCount, existingState.questions.length);
  const hasMinQuestions = questionsAskedCount >= 8;
  const hasMinDays = existingState.coveredDays.length >= 4;

  const shouldFinish =
    hasMinQuestions &&
    hasMinDays &&
    (questionsAskedCount >= 9 ||
      evaluation.score >= 7 ||
      evaluation.recommendedAction === "CHANGE_TOPIC" ||
      evaluation.recommendedAction === "INCREASE_DIFFICULTY");

  if (shouldFinish) {
    existingState.status = "completed";
    existingState.completedAt = new Date().toISOString();

    const feedback = await generateFinalFeedback(existingState);
    existingState.feedback = feedback;

    const completionText = "Thank you for completing your technical interview! We have gathered sufficient signals across multiple curriculum days. Your structured evaluation report is ready.";

    const systemDoneMsg: Message = {
      id: `msg-${Date.now()}-done`,
      sender: "interviewer",
      text: completionText,
      timestamp: new Date().toISOString(),
    };
    existingState.conversation.push(systemDoneMsg);

    return {
      reply: "Interview completed.",
      done: true,
      feedback,
      meta: {
        questionCount: existingState.questionCount,
        coveredDays: existingState.coveredDays,
        coveredTopics: existingState.coveredTopics,
        currentDifficulty: existingState.currentDifficulty,
        lastEvaluation: evaluation,
      },
    };
  }

  // CONTINUE INTERVIEW: DETERMINE NEXT QUESTION
  const curriculum = loadCurriculum();

  let isFollowUp = false;
  if (
    (evaluation.recommendedAction === "FOLLOW_UP" ||
      evaluation.recommendedAction === "CLARIFY") &&
    existingState.followUpsAsked < 1 &&
    existingState.coveredDays.length >= 4 // Only allow follow-up if we are already meeting or on track for 4 covered days!
  ) {
    isFollowUp = true;
    existingState.followUpsAsked += 1;
  } else {
    existingState.followUpsAsked = 0;
  }

  let nextDayNum = existingState.currentDay;

  const coveredSet = new Set(existingState.coveredDays);
  const candidateDays = existingState.plan.selectedDays;

  let availableUncovered = candidateDays.filter((d) => !coveredSet.has(d));
  if (availableUncovered.length === 0) {
    availableUncovered = curriculum.days
      .map((d) => d.day)
      .filter((d) => !coveredSet.has(d));
  }

  if (!isFollowUp) {
    // If coveredDays < 4, strictly pick an uncovered curriculum day
    if (existingState.coveredDays.length < 4 && availableUncovered.length > 0) {
      nextDayNum = availableUncovered[0];
    } else {
      // Pick next day from plan
      const currentIdx = candidateDays.indexOf(existingState.currentDay);
      if (currentIdx !== -1 && currentIdx + 1 < candidateDays.length) {
        nextDayNum = candidateDays[currentIdx + 1];
      } else if (availableUncovered.length > 0) {
        nextDayNum = availableUncovered[0];
      } else {
        // Cycle back to key topic
        nextDayNum = candidateDays[(currentIdx + 1) % candidateDays.length] || 12;
      }
    }
  }

  const nextDayObj =
    curriculum.days.find((d) => d.day === nextDayNum) || curriculum.days[0];

  const nextQuestion = await generateQuestion({
    candidate: existingState.candidate,
    targetDay: nextDayObj,
    difficulty: existingState.currentDifficulty,
    isFollowUp,
    previousQuestion: currentQ,
    previousAnswer: candidateText,
    lastEvaluation: evaluation,
    conversationHistory: existingState.conversation,
  });

  existingState.questionCount += 1;
  if (!coveredSetContains(existingState.coveredDays, nextDayObj.day)) {
    existingState.coveredDays.push(nextDayObj.day);
  }
  if (!existingState.coveredTopics.includes(nextDayObj.title)) {
    existingState.coveredTopics.push(nextDayObj.title);
  }

  existingState.currentDay = nextDayObj.day;
  existingState.currentTopic = nextDayObj.title;
  existingState.currentQuestionText = nextQuestion.questionText;
  existingState.currentQuestionObj = nextQuestion;
  existingState.questions.push(nextQuestion);

  const prefixFeedback = getFeedbackPrefix(evaluation);
  const responseReply = `${prefixFeedback}\n\n**Question ${existingState.questionCount} (Day ${nextDayObj.day}: ${nextDayObj.title} - ${existingState.currentDifficulty.toUpperCase()})**\n\n${nextQuestion.questionText}`;

  const nextInterviewerMsg: Message = {
    id: `msg-${Date.now()}-q${existingState.questionCount}`,
    sender: "interviewer",
    text: responseReply,
    timestamp: new Date().toISOString(),
    questionMeta: {
      day: nextDayObj.day,
      topic: nextDayObj.title,
      difficulty: existingState.currentDifficulty,
      isFollowUp,
    },
  };

  existingState.conversation.push(nextInterviewerMsg);

  return {
    reply: responseReply,
    done: false,
    meta: {
      questionCount: existingState.questionCount,
      coveredDays: existingState.coveredDays,
      coveredTopics: existingState.coveredTopics,
      currentDifficulty: existingState.currentDifficulty,
      lastEvaluation: evaluation,
    },
  };
}

function coveredSetContains(days: number[], day: number): boolean {
  return days.includes(day);
}

function getFeedbackPrefix(evalResult: any): string {
  if (evalResult.score >= 8) {
    return "Excellent technical answer! You demonstrated solid depth and clear architectural reasoning.";
  } else if (evalResult.score >= 6) {
    return "Good answer. You covered the main concept well.";
  } else if (evalResult.score >= 4) {
    return "Fair point. Let's delve a bit deeper into this or explore a related aspect.";
  } else {
    return "Thank you. Let's examine a different perspective on this topic.";
  }
}
