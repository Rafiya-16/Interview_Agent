import React, { useState, useEffect } from "react";
import { Candidate, Curriculum, FeedbackReport, InterviewApiResponse, InterviewState } from "./types/interview";
import { fetchCandidates, fetchCurriculum, postInterview, fetchSession } from "./services/api";
import { CandidateSelector } from "./components/CandidateSelector";
import { InterviewHeader } from "./components/InterviewHeader";
import { InterviewChat } from "./components/InterviewChat";
import { LiveAnalyticsPanel } from "./components/LiveAnalyticsPanel";
import { FinalFeedbackModal } from "./components/FinalFeedbackModal";
import { DemoControlBar } from "./components/DemoControlBar";
import { Sparkles, AlertCircle, RefreshCw, BarChart2, MessageSquare, Bot } from "lucide-react";

export default function App() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [curriculum, setCurriculum] = useState<Curriculum | null>(null);
  const [activeSession, setActiveSession] = useState<InterviewState | null>(null);
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastApiResponse, setLastApiResponse] = useState<InterviewApiResponse | null>(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState<boolean>(false);
  const [activeMobileTab, setActiveMobileTab] = useState<"chat" | "analytics">("chat");

  // Load candidate list and curriculum on mount
  useEffect(() => {
    async function loadInitialData() {
      try {
        setIsLoading(true);
        setError(null);
        const [candRes, currRes] = await Promise.all([
          fetchCandidates(),
          fetchCurriculum(),
        ]);
        setCandidates(candRes.candidates || []);
        setCurriculum(currRes);
      } catch (err: any) {
        console.error("Failed to load initial data:", err);
        setError("Could not load candidate roster or curriculum data. " + (err.message || ""));
      } finally {
        setIsLoading(false);
      }
    }
    loadInitialData();
  }, []);

  // Handle initializing a new interview session
  const handleStartInterview = async (candidate: Candidate) => {
    try {
      setIsLoading(true);
      setError(null);

      // Generate a clean session ID
      const sessionId = `session-${candidate.member.id}-${Date.now().toString(36)}`;

      const response = await postInterview({
        sessionId,
        candidate,
      });

      setLastApiResponse(response);

      // Fetch the full stored session state from backend
      const sessionState = await fetchSession(sessionId);
      setActiveSession(sessionState);
      setShowFeedbackModal(false);
    } catch (err: any) {
      console.error("Error starting interview session:", err);
      setError("Failed to initialize interview: " + (err.message || String(err)));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle sending subsequent candidate messages
  const handleSendMessage = async (messageText: string) => {
    if (!activeSession || activeSession.status === "completed") return;

    try {
      setIsLoading(true);
      setError(null);

      const response = await postInterview({
        sessionId: activeSession.sessionId,
        message: messageText,
      });

      setLastApiResponse(response);

      // Refresh session state
      const updatedState = await fetchSession(activeSession.sessionId);
      setActiveSession(updatedState);

      if (response.done && response.feedback) {
        setShowFeedbackModal(true);
      }
    } catch (err: any) {
      console.error("Error sending interview message:", err);
      setError("Failed to evaluate response: " + (err.message || String(err)));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle resetting session to candidate picker
  const handleResetSession = () => {
    setActiveSession(null);
    setLastApiResponse(null);
    setShowFeedbackModal(false);
    setError(null);
  };

  // Handle auto-simulating an 8-question interview session
  const handleAutoSimulate = async () => {
    if (isSimulating) return;

    try {
      setIsSimulating(true);
      setError(null);

      const candidate = candidates.find((c) => c.member.id === "CAND-003") || candidates[0];
      if (!candidate) return;

      const sessionId = `sim-${Date.now().toString(36)}`;

      // Step 1: Start
      let resp = await postInterview({ sessionId, candidate });
      setLastApiResponse(resp);

      const answers = [
        "In our RAG pipeline, we generate dense embeddings using Sentence Transformers, store them in ChromaDB with HNSW index parameters, and combine vector similarity with BM25 keyword matching via Reciprocal Rank Fusion.",
        "To diagnose retrieval hallucination, we separate the recall metric from generation grounding. We evaluate context precision using cosine distance thresholds and enforce grounded generation using system prompt constraints.",
        "We implement zero-shot and few-shot prompt templates with Pydantic output validation. When function calling errors occur, our backend catches validation errors and passes auto-correction prompts to the model.",
        "In multi-agent orchestration with LangGraph, we define a router agent that delegates requests to specialist sub-agents, backed by Model Context Protocol (MCP) servers with strict cycle detection to prevent loops.",
        "We deploy our FastAPI backend using Docker containers on Kubernetes with Horizontal Pod Autoscaling based on GPU memory and active HTTP requests.",
        "We implement Prometheus metrics for tracking token latency, model temperature settings, and session memory summarization to control context limits.",
        "We enforce input sanitization and prompt injection guardrails by filtering system control tokens and running input verification classifiers.",
        "Our capstone architecture combines hybrid retrieval, MCP tool execution, and structured feedback generation in a scalable Cloud Run container."
      ];

      for (let i = 0; i < answers.length; i++) {
        if (resp.done) break;
        resp = await postInterview({
          sessionId,
          message: answers[i],
        });
        setLastApiResponse(resp);
      }

      const finalState = await fetchSession(sessionId);
      setActiveSession(finalState);
      if (finalState.feedback) {
        setShowFeedbackModal(true);
      }
    } catch (err: any) {
      console.error("Error during auto-simulation:", err);
      setError("Auto-simulation failed: " + (err.message || String(err)));
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#f2f2f2] flex flex-col font-sans selection:bg-[#c5a059] selection:text-black">
      {/* Top Header Navbar */}
      <header className="bg-[#0a0a0c]/90 border-b border-white/10 px-4 py-3 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#c5a059] flex items-center justify-center text-black shadow-lg shadow-[#c5a059]/20 font-bold">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display-gold font-bold text-white text-base tracking-wider leading-none flex items-center gap-2">
                Aurelius AI Adaptive Technical Interviewer
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/30 uppercase tracking-widest">
                  v1.0 Sophisticated Dark
                </span>
              </h1>
              <p className="text-xs text-white/50 mt-0.5">
                Personalized 31-Day AI Technical Curriculum Assessor
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {activeSession && (
              <button
                onClick={handleResetSession}
                className="text-xs text-white/80 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] px-3 py-1.5 rounded-xl border border-white/10 transition-colors cursor-pointer"
              >
                Change Candidate
              </button>
            )}
            <span className="text-xs font-mono text-white/50 hidden sm:inline">
              Model: <span className="text-[#c5a059]">gemini-3.6-flash</span>
            </span>
          </div>
        </div>
      </header>

      {/* Global Error Banner */}
      {error && (
        <div className="bg-rose-950/80 border-b border-rose-800 text-rose-200 px-4 py-3 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2 max-w-5xl mx-auto">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-rose-400 hover:text-rose-200 ml-4 font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main View Area */}
      <main className="flex-1 pb-16">
        {!activeSession ? (
          /* Step 1: Candidate Selector View */
          <div className="py-6">
            <CandidateSelector
              candidates={candidates}
              onSelectCandidate={handleStartInterview}
              isLoading={isLoading}
            />
          </div>
        ) : (
          /* Step 2: Active Technical Interview Dashboard */
          <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
            {/* Header Tracker */}
            <InterviewHeader
              candidate={activeSession.candidate}
              sessionId={activeSession.sessionId}
              questionCount={activeSession.questionCount}
              coveredDays={activeSession.coveredDays}
              currentDifficulty={activeSession.currentDifficulty}
              isCompleted={activeSession.status === "completed"}
              onReset={handleResetSession}
              onViewReport={() => setShowFeedbackModal(true)}
            />

            {/* Mobile Tab Toggle */}
            <div className="flex lg:hidden bg-[#0a0a0c] p-1 rounded-xl border border-white/10">
              <button
                onClick={() => setActiveMobileTab("chat")}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                  activeMobileTab === "chat"
                    ? "bg-[#c5a059] text-black"
                    : "text-white/50 hover:text-white"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" /> Interview Chat
              </button>
              <button
                onClick={() => setActiveMobileTab("analytics")}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                  activeMobileTab === "analytics"
                    ? "bg-[#c5a059] text-black"
                    : "text-white/50 hover:text-white"
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" /> Analytics & Matrix
              </button>
            </div>

            {/* Main Chat + Analytics Grid (12 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Chat Column (7 cols) */}
              <div
                className={`lg:col-span-7 ${
                  activeMobileTab === "chat" ? "block" : "hidden lg:block"
                }`}
              >
                <InterviewChat
                  conversation={activeSession.conversation}
                  onSendMessage={handleSendMessage}
                  isLoading={isLoading}
                  isCompleted={activeSession.status === "completed"}
                  currentDifficulty={activeSession.currentDifficulty}
                  currentTopic={activeSession.currentTopic}
                  currentDay={activeSession.currentDay}
                />
              </div>

              {/* Analytics Column (5 cols) */}
              <div
                className={`lg:col-span-5 ${
                  activeMobileTab === "analytics" ? "block" : "hidden lg:block"
                }`}
              >
                {curriculum && (
                  <LiveAnalyticsPanel
                    session={activeSession}
                    curriculum={curriculum}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Completion Modal Report */}
      {showFeedbackModal && activeSession?.feedback && (
        <FinalFeedbackModal
          candidate={activeSession.candidate}
          feedback={activeSession.feedback}
          questionCount={activeSession.questionCount}
          coveredDays={activeSession.coveredDays}
          onRestart={handleResetSession}
          onClose={() => setShowFeedbackModal(false)}
        />
      )}

      {/* Hackathon Demo Toolbar */}
      <DemoControlBar
        candidates={candidates}
        onSelectCandidate={handleStartInterview}
        onAutoSimulate={handleAutoSimulate}
        lastApiResponse={lastApiResponse}
        isSimulating={isSimulating}
      />
    </div>
  );
}
