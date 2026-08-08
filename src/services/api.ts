import {
  Candidate,
  Curriculum,
  InterviewApiRequest,
  InterviewApiResponse,
  InterviewState,
} from "../types/interview";
import candidatesJson from "../../data/candidates.json";
import curriculumJson from "../../data/curriculum.json";
import { handleInterviewRequest, getSession } from "../../server/interviewEngine";

export async function fetchCandidates(): Promise<{ candidates: Candidate[] }> {
  try {
    const res = await fetch("/api/candidates");
    const contentType = res.headers.get("content-type") || "";
    if (res.ok && contentType.includes("application/json")) {
      const data = await res.json();
      if (data && Array.isArray(data.candidates)) {
        return data;
      }
    }
  } catch (e) {
    console.warn("[API Service] /api/candidates endpoint unavailable, using bundled candidates dataset fallback.");
  }

  // Resilient fallback for static deployments (e.g., Vercel, GitHub Pages)
  return candidatesJson as unknown as { candidates: Candidate[] };
}

export async function fetchCurriculum(): Promise<Curriculum> {
  try {
    const res = await fetch("/api/curriculum");
    const contentType = res.headers.get("content-type") || "";
    if (res.ok && contentType.includes("application/json")) {
      const data = await res.json();
      if (data && data.cohort) {
        return data;
      }
    }
  } catch (e) {
    console.warn("[API Service] /api/curriculum endpoint unavailable, using bundled curriculum dataset fallback.");
  }

  // Resilient fallback for static deployments
  return curriculumJson as unknown as Curriculum;
}

export async function postInterview(request: InterviewApiRequest): Promise<InterviewApiResponse> {
  try {
    const res = await fetch("/api/interview", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    const contentType = res.headers.get("content-type") || "";
    if (res.ok && contentType.includes("application/json")) {
      return await res.json();
    }
  } catch (e) {
    console.warn("[API Service] /api/interview endpoint unavailable, processing interview state locally.");
  }

  // Fallback to isomorphic interview state machine
  return await handleInterviewRequest(request);
}

export async function fetchSession(sessionId: string): Promise<InterviewState> {
  try {
    const res = await fetch(`/api/session/${sessionId}`);
    const contentType = res.headers.get("content-type") || "";
    if (res.ok && contentType.includes("application/json")) {
      return await res.json();
    }
  } catch (e) {
    console.warn(`[API Service] /api/session/${sessionId} unavailable, retrieving local session state.`);
  }

  const localState = getSession(sessionId);
  if (localState) {
    return localState;
  }

  throw new Error(`Session ${sessionId} not found.`);
}
