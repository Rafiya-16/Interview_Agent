import React, { useState } from "react";
import { Candidate } from "../types/interview";
import { Search, UserCheck, Briefcase, GraduationCap, Award, Flame, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";

interface CandidateSelectorProps {
  candidates: Candidate[];
  onSelectCandidate: (candidate: Candidate) => void;
  isLoading: boolean;
}

export const CandidateSelector: React.FC<CandidateSelectorProps> = ({
  candidates,
  onSelectCandidate,
  isLoading,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("ALL");
  const [activeCandidateId, setActiveCandidateId] = useState<string>(candidates[0]?.member.id || "CAND-003");

  const roles = ["ALL", "AI Engineer", "Software Engineer", "Data Engineer", "DevOps Engineer"];

  const filteredCandidates = candidates.filter((c) => {
    const matchesSearch =
      c.member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.member.jobRole.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.member.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole =
      selectedRole === "ALL" ||
      c.member.jobRole.toLowerCase().includes(selectedRole.toLowerCase());

    return matchesSearch && matchesRole;
  });

  const selectedCandidate = candidates.find((c) => c.member.id === activeCandidateId) || candidates[0];

  return (
    <div className="w-full max-w-7xl mx-auto p-4 md:p-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0a0a0c] via-[#121118] to-[#050505] border border-[#c5a059]/30 rounded-2xl p-6 shadow-2xl shadow-black/80 text-white relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-[#c5a059]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/30 mb-2 uppercase tracking-widest">
              <UserCheck className="w-3.5 h-3.5" /> Candidate Cohort Assessment
            </span>
            <h1 className="text-2xl md:text-3xl font-display-gold font-bold tracking-wider text-[#f2f2f2]">
              AI Adaptive Technical Interviewer
            </h1>
            <p className="text-white/60 text-sm mt-1 max-w-2xl">
              Select a candidate from the synthetic 31-day cohort dataset. The AI interview agent will analyze their profile, mission completion signals, and weak spots to conduct a personalized technical interview.
            </p>
          </div>
          {selectedCandidate && (
            <button
              onClick={() => onSelectCandidate(selectedCandidate)}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#c5a059] hover:bg-[#d6b26b] text-black font-semibold shadow-lg shadow-[#c5a059]/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 text-sm whitespace-nowrap cursor-pointer"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Start Interview with {selectedCandidate.member.name.split(" ")[0]}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Selector List + Detailed Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: List & Filters (5 cols) */}
        <div className="lg:col-span-5 bg-[#0a0a0c] border border-white/10 rounded-2xl p-4 flex flex-col h-[640px]">
          {/* Search Bar */}
          <div className="relative mb-3">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[#c5a059]" />
            <input
              type="text"
              placeholder="Search candidate name or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/10 text-white text-sm rounded-xl pl-9 pr-4 py-2.5 focus:outline-none focus:border-[#c5a059] transition-colors"
            />
          </div>

          {/* Role Filter Pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-2 mb-2 no-scrollbar">
            {roles.map((r) => (
              <button
                key={r}
                onClick={() => setSelectedRole(r)}
                className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedRole === r
                    ? "bg-[#c5a059] text-black font-semibold"
                    : "bg-white/[0.04] text-white/60 hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Candidate Scroll Area */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {filteredCandidates.map((c) => {
              const isSelected = c.member.id === activeCandidateId;
              const skippedCount = c.missions.filter((m) => m.skipped).length;
              const failedCount = c.missions.filter((m) => m.failed).length;

              return (
                <div
                  key={c.member.id}
                  onClick={() => setActiveCandidateId(c.member.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#181611] border-[#c5a059] shadow-md shadow-[#c5a059]/10"
                      : "bg-white/[0.02] border-white/5 hover:bg-white/[0.04] hover:border-white/20"
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <span className="text-xs font-mono text-[#c5a059] font-semibold">
                        {c.member.id}
                      </span>
                      <h3 className="font-semibold text-white text-sm">
                        {c.member.name}
                      </h3>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/10 text-white/70 font-medium">
                      {c.member.yearsExperience} yrs exp
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-white/60 mb-2">
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-3 h-3 text-[#c5a059]" />
                      {c.member.jobRole}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-white/60 pt-1 border-t border-white/5">
                    <span className="flex items-center gap-1 text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3 h-3" />
                      {c.signals.missionsCompleted}/31 Done
                    </span>
                    {skippedCount + failedCount > 0 && (
                      <span className="flex items-center gap-1 text-amber-400 font-medium">
                        <AlertTriangle className="w-3 h-3" />
                        {skippedCount + failedCount} Weak
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-[#c5a059] font-medium ml-auto">
                      <Flame className="w-3 h-3" />
                      {c.signals.commitDays}d Streaks
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Deep Profile Preview (7 cols) */}
        {selectedCandidate && (
          <div className="lg:col-span-7 bg-[#0a0a0c] border border-white/10 rounded-2xl p-6 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Profile Card Top */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#c5a059]/10 border border-[#c5a059]/30 text-[#c5a059] flex items-center justify-center font-display-gold font-bold text-xl">
                    {selectedCandidate.member.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#c5a059]/20 text-[#c5a059] border border-[#c5a059]/30 font-semibold">
                        {selectedCandidate.member.id}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-medium border border-emerald-500/30">
                        {selectedCandidate.member.status}
                      </span>
                    </div>
                    <h2 className="text-xl font-display-gold font-bold text-white mt-1">
                      {selectedCandidate.member.name}
                    </h2>
                    <p className="text-white/60 text-sm flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-[#c5a059]" />
                      {selectedCandidate.member.jobRole} • {selectedCandidate.member.yearsExperience} Years Experience
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-xs text-white/40 block uppercase tracking-widest">Education</span>
                  <span className="text-sm font-medium text-white/90 flex items-center gap-1 sm:justify-end">
                    <GraduationCap className="w-4 h-4 text-[#c5a059]" />
                    {selectedCandidate.member.education}
                  </span>
                </div>
              </div>

              {/* Candidate Signals Grid */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white/[0.02] border border-white/10 p-3 rounded-xl text-center">
                  <span className="text-xs text-white/50 block uppercase tracking-wider">Missions Passed</span>
                  <span className="text-xl font-serif-luxury font-bold text-emerald-400">
                    {selectedCandidate.signals.missionsCompleted} / 31
                  </span>
                </div>
                <div className="bg-white/[0.02] border border-white/10 p-3 rounded-xl text-center">
                  <span className="text-xs text-white/50 block uppercase tracking-wider">First-Try Passes</span>
                  <span className="text-xl font-serif-luxury font-bold text-[#c5a059]">
                    {selectedCandidate.signals.missionsFirstTry}
                  </span>
                </div>
                <div className="bg-white/[0.02] border border-white/10 p-3 rounded-xl text-center">
                  <span className="text-xs text-white/50 block uppercase tracking-wider">Commit Days</span>
                  <span className="text-xl font-serif-luxury font-bold text-amber-400">
                    {selectedCandidate.signals.commitDays} Days
                  </span>
                </div>
              </div>

              {/* Sample Mission Performance breakdown */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[#c5a059] mb-3 flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  Key Curriculum Day Signals
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1 custom-scrollbar">
                  {selectedCandidate.missions.map((m) => {
                    let badgeColor = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                    let label = `Passed (${m.attempts} attempt${m.attempts && m.attempts > 1 ? "s" : ""})`;
                    if (m.failed) {
                      badgeColor = "bg-rose-500/10 text-rose-400 border-rose-500/20";
                      label = "Failed";
                    } else if (m.skipped) {
                      badgeColor = "bg-amber-500/10 text-amber-400 border-amber-500/20";
                      label = "Skipped";
                    } else if (m.attempts && m.attempts >= 3) {
                      badgeColor = "bg-amber-500/10 text-amber-400 border-amber-500/20";
                      label = `High Attempts (${m.attempts})`;
                    }

                    return (
                      <div
                        key={m.day}
                        className="p-2.5 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-between text-xs"
                      >
                        <div className="truncate pr-2">
                          <span className="font-semibold text-[#c5a059]">Day {m.day}:</span>{" "}
                          <span className="text-white/80">{m.title}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded border text-[11px] font-medium whitespace-nowrap ${badgeColor}`}>
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Action Button */}
            <div className="pt-4 border-t border-white/10 mt-4">
              <button
                onClick={() => onSelectCandidate(selectedCandidate)}
                disabled={isLoading}
                className="w-full py-3.5 px-6 rounded-xl bg-[#c5a059] hover:bg-[#d6b26b] text-black font-semibold shadow-lg shadow-[#c5a059]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Initialize Interview Session for {selectedCandidate.member.name}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
