import React, { useState } from "react";
import { Candidate, InterviewApiResponse } from "../types/interview";
import { Terminal, Play, Cpu, Code2, ShieldAlert, Sparkles, X } from "lucide-react";

interface DemoControlBarProps {
  candidates: Candidate[];
  onSelectCandidate: (c: Candidate) => void;
  onAutoSimulate: () => void;
  lastApiResponse: InterviewApiResponse | null;
  isSimulating: boolean;
}

export const DemoControlBar: React.FC<DemoControlBarProps> = ({
  candidates,
  onSelectCandidate,
  onAutoSimulate,
  lastApiResponse,
  isSimulating,
}) => {
  const [showApiInspector, setShowApiInspector] = useState(false);

  return (
    <div className="bg-[#050505]/95 border-t border-white/10 p-3 sticky bottom-0 z-40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-white/80">
        {/* Left Badge */}
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c5a059] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#c5a059]"></span>
          </span>
          <span className="font-semibold text-white flex items-center gap-1.5 font-display-gold">
            <Cpu className="w-4 h-4 text-[#c5a059]" /> Hackathon Demo Suite
          </span>
          <span className="hidden sm:inline text-white/20">|</span>
          <span className="hidden sm:inline text-white/50 font-mono text-[11px]">
            Endpoint: POST /api/interview
          </span>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Quick Pick Featured Candidates */}
          <div className="hidden lg:flex items-center gap-1 bg-[#0a0a0c] border border-white/10 p-1 rounded-xl">
            <span className="text-[10px] text-white/40 px-2 font-medium uppercase tracking-wider">Quick Pick:</span>
            {candidates.slice(0, 3).map((c) => (
              <button
                key={c.member.id}
                onClick={() => onSelectCandidate(c)}
                className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/80 text-[11px] font-medium transition-colors cursor-pointer"
              >
                {c.member.name.split(" ")[0]} ({c.member.jobRole.split(" ")[0]})
              </button>
            ))}
          </div>

          {/* Auto Simulate 8-Turn Interview */}
          <button
            onClick={onAutoSimulate}
            disabled={isSimulating}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#c5a059] hover:bg-[#d6b26b] text-black font-semibold shadow-md shadow-[#c5a059]/20 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSimulating ? (
              <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>{isSimulating ? "Simulating..." : "Auto-Run Full Session"}</span>
          </button>

          {/* API Inspector Modal Toggle */}
          <button
            onClick={() => setShowApiInspector(!showApiInspector)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/80 font-medium border border-white/10 transition-colors cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5 text-[#c5a059]" />
            <span>API Spec Contract</span>
          </button>
        </div>
      </div>

      {/* API Payload Inspector Modal */}
      {showApiInspector && (
        <div className="fixed inset-0 z-50 bg-[#050505]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0a0a0c] border border-white/10 rounded-2xl max-w-2xl w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#c5a059]" />
                <h3 className="font-bold font-display-gold text-white text-sm">
                  Authoritative API Contract Inspector (POST /api/interview)
                </h3>
              </div>
              <button
                onClick={() => setShowApiInspector(false)}
                className="text-white/40 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-white/50 font-semibold block mb-1 uppercase tracking-wider text-[11px]">
                  Required API Spec Schema:
                </span>
                <p className="text-white/80 font-mono bg-[#050505] p-3 rounded-xl border border-white/10 text-[11px]">
                  Request: &#123; "sessionId": "string", "candidate": CandidateObj, "message": "string" &#125;<br />
                  Response: &#123; "reply": "string", "done": boolean, "feedback"?: &#123; "summary": "...", "strengths": [], "gaps": [], "next": [] &#125; &#125;
                </p>
              </div>

              <div>
                <span className="text-white/50 font-semibold block mb-1 uppercase tracking-wider text-[11px]">
                  Latest Response Received from Server:
                </span>
                <pre className="bg-[#050505] p-3 rounded-xl border border-white/10 text-[#c5a059] font-mono text-[11px] overflow-x-auto max-h-60 custom-scrollbar">
                  {lastApiResponse
                    ? JSON.stringify(lastApiResponse, null, 2)
                    : "// No request made in this tab yet"}
                </pre>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end">
              <button
                onClick={() => setShowApiInspector(false)}
                className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white font-medium text-xs cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
