import { Candidate, Curriculum, InterviewPlan, Difficulty } from "../src/types/interview";

export function createInterviewPlan(candidate: Candidate, curriculum: Curriculum): InterviewPlan {
  const { member, missions, signals } = candidate;

  // Identify weakness days: failed, skipped, or high attempt counts (>=3)
  const weaknessDays: number[] = [];
  const strengthDays: number[] = [];

  missions.forEach((m) => {
    if (m.failed || m.skipped || (m.attempts && m.attempts >= 3)) {
      weaknessDays.push(m.day);
    } else if (m.passed && m.attempts === 1) {
      strengthDays.push(m.day);
    }
  });

  // Calculate candidate technical profile score
  const expYears = member.yearsExperience || 0;
  const firstTryRatio = signals?.missionsCompleted > 0 
    ? (signals.missionsFirstTry || 0) / signals.missionsCompleted 
    : 0.5;

  let initialDifficulty: Difficulty = "medium";
  if (expYears >= 8 || firstTryRatio > 0.8) {
    initialDifficulty = "medium"; // Start at medium, escalate quickly on strong answers
  } else if (expYears <= 2 || weaknessDays.length >= 5) {
    initialDifficulty = "easy";
  }

  // Select core days across key modules (Embeddings, RAG, Prompting, Agents, MCP, Security/Deployment)
  const availableDays = curriculum.days.map((d) => d.day);
  const coreDays = [7, 8, 10, 11, 12, 13, 21, 22, 23, 27, 28];

  // Prioritize a mix of candidate weakness days and role-relevant days
  const selectedDaysSet = new Set<number>();

  // Add 2-3 weakness days if any exist
  weaknessDays.forEach((day) => {
    if (selectedDaysSet.size < 3 && availableDays.includes(day)) {
      selectedDaysSet.add(day);
    }
  });

  // Role based selection:
  const roleLower = member.jobRole.toLowerCase();
  if (roleLower.includes("data") || roleLower.includes("backend")) {
    [7, 8, 10, 16, 28].forEach((d) => selectedDaysSet.add(d));
  } else if (roleLower.includes("ai") || roleLower.includes("architect")) {
    [10, 11, 12, 13, 21, 22, 23].forEach((d) => selectedDaysSet.add(d));
  } else if (roleLower.includes("devops") || roleLower.includes("support")) {
    [1, 16, 27, 28, 29].forEach((d) => selectedDaysSet.add(d));
  } else {
    // Default core technical days
    [7, 10, 12, 16, 22, 23, 28].forEach((d) => selectedDaysSet.add(d));
  }

  // Ensure we have at least 8 candidate days selected
  coreDays.forEach((d) => {
    if (selectedDaysSet.size < 8) {
      selectedDaysSet.add(d);
    }
  });

  const selectedDays = Array.from(selectedDaysSet).sort((a, b) => a - b);

  // Extract priority topic names
  const priorityTopics = selectedDays.map((dayNum) => {
    const dayObj = curriculum.days.find((d) => d.day === dayNum);
    return dayObj ? dayObj.title : `Day ${dayNum}`;
  });

  return {
    candidateId: member.id,
    targetRole: member.jobRole,
    selectedDays,
    priorityTopics,
    initialDifficulty,
    weaknessDays,
    strengthDays,
  };
}
