export type Difficulty = 'easy' | 'medium' | 'hard';

export type AnswerAction = 
  | 'FOLLOW_UP' 
  | 'INCREASE_DIFFICULTY' 
  | 'CLARIFY' 
  | 'CHANGE_TOPIC' 
  | 'REVISIT_WEAKNESS';

export interface CandidateMember {
  id: string;
  name: string;
  jobRole: string;
  yearsExperience: number;
  education: string;
  status: string;
}

export interface CandidateMission {
  day: number;
  title: string;
  passed?: boolean;
  failed?: boolean;
  skipped?: boolean;
  attempts?: number;
}

export interface CandidateSignals {
  commitDays: number;
  missionsCompleted: number;
  missionsFirstTry: number;
}

export interface Candidate {
  member: CandidateMember;
  missions: CandidateMission[];
  signals: CandidateSignals;
}

export interface CurriculumDay {
  day: number;
  title: string;
  type: string;
  tools: string[];
  objectives: string[];
}

export interface CurriculumModule {
  n: number;
  title: string;
  days: number[];
}

export interface Curriculum {
  cohort: string;
  modules: CurriculumModule[];
  days: CurriculumDay[];
}

export interface AnswerEvaluation {
  score: number; // 1-10
  quality: 'weak' | 'average' | 'strong';
  correct: boolean;
  technicalDepth: 'low' | 'medium' | 'high';
  missingConcepts: string[];
  reasoningQuality: string;
  recommendedAction: AnswerAction;
  evaluatorNotes: string;
}

export interface InterviewQuestion {
  questionId: string;
  day: number;
  topic: string;
  difficulty: Difficulty;
  questionText: string;
  isFollowUp: boolean;
  parentQuestionId?: string;
  targetConcept: string;
}

export interface Message {
  id: string;
  sender: 'interviewer' | 'candidate';
  text: string;
  timestamp: string;
  questionMeta?: {
    day: number;
    topic: string;
    difficulty: Difficulty;
    isFollowUp?: boolean;
  };
  evaluationMeta?: {
    score: number;
    quality: string;
    action: AnswerAction;
  };
}

export interface FeedbackReport {
  summary: string;
  strengths: string[];
  gaps: string[];
  next: string[];
}

export interface InterviewPlan {
  candidateId: string;
  targetRole: string;
  selectedDays: number[];
  priorityTopics: string[];
  initialDifficulty: Difficulty;
  weaknessDays: number[];
  strengthDays: number[];
}

export interface InterviewState {
  sessionId: string;
  candidate: Candidate;
  status: 'active' | 'completed';
  questionCount: number;
  minimumQuestions: number;
  coveredDays: number[];
  coveredTopics: string[];
  currentDay: number;
  currentTopic: string;
  currentDifficulty: Difficulty;
  currentQuestionText: string;
  currentQuestionObj?: InterviewQuestion;
  conversation: Message[];
  questions: InterviewQuestion[];
  evaluations: AnswerEvaluation[];
  followUpsAsked: number;
  strengths: string[];
  weaknesses: string[];
  plan: InterviewPlan;
  startedAt: string;
  completedAt?: string;
  feedback?: FeedbackReport;
}

export interface InterviewApiRequest {
  sessionId: string;
  candidate?: Candidate;
  message?: string;
}

export interface InterviewApiResponse {
  reply: string;
  done: boolean;
  feedback?: FeedbackReport;
  meta?: {
    questionCount: number;
    coveredDays: number[];
    coveredTopics: string[];
    currentDifficulty: Difficulty;
    lastEvaluation?: AnswerEvaluation;
  };
}
