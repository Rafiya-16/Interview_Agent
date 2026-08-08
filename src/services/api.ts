import {
  Candidate,
  Curriculum,
  FeedbackReport,
  InterviewApiRequest,
  InterviewApiResponse,
  InterviewState,
} from "../types/interview";

export async function fetchCandidates(): Promise<{ candidates: Candidate[] }> {
  const res = await fetch("/api/candidates");
  if (!res.ok) {
    throw new Error(`Failed to load candidates: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchCurriculum(): Promise<Curriculum> {
  const res = await fetch("/api/curriculum");
  if (!res.ok) {
    throw new Error(`Failed to load curriculum: ${res.statusText}`);
  }
  return res.json();
}

export async function postInterview(request: InterviewApiRequest): Promise<InterviewApiResponse> {
  const res = await fetch("/api/interview", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
  }

  return res.json();
}

export async function fetchSession(sessionId: string): Promise<InterviewState> {
  const res = await fetch(`/api/session/${sessionId}`);
  if (!res.ok) {
    throw new Error(`Failed to load session: ${res.statusText}`);
  }
  return res.json();
}
