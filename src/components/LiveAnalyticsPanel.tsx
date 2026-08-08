import React from "react";
import { InterviewState, Curriculum } from "../types/interview";
import { Layers, Target, TrendingUp, Award, AlertTriangle, CheckCircle2, ShieldCheck, Flame } from "lucide-react";

interface LiveAnalyticsPanelProps {
  session: InterviewState;
  curriculum: Curriculum;
}

export const LiveAnalyticsPanel: React.FC<LiveAnalyticsPanelProps> = ({
  session,
  curriculum,
}) => {
  const {
    questionCount,
    coveredDays,
    coveredTopics,
    evaluations,
    followUpsAsked,
    currentDifficulty,
    plan,
  } = session;

  const totalEvaluations = evaluations.length;
  const avgScore =
    totalEvaluations > 0
      ? (
          evaluations.reduce((acc, e) => acc + e.score, 0) / totalEvaluations
        ).toFixed(1)
      : "N/A";

  const all31Days = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div className="bg-[#0a0a0c] border border-white/10 rounded-2xl p-5 space-y-6 shadow-2xl h-[640px] overflow-y-auto custom-scrollbar">
      {/* Panel Title */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-[#c5a059]" />
          <h3 className="font-display-gold font-bold text-white text-base">Live Analytics & Coverage</h3>
        </div>
        <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/30">
          State Machine
        </span>
      </div>

      {/* Real-time KPI Metric Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white/[0.02] border border-white/10 p-3 rounded-xl">
          <span className="text-xs text-white/50 block mb-1 uppercase tracking-wider text-[11px]">Average Score</span>
          <span className="text-2xl font-serif-luxury font-bold text-emerald-400 flex items-center gap-1">
            {avgScore} <span className="text-xs font-sans font-normal text-white/40">/ 10</span>
          </span>
        </div>
        <div className="bg-white/[0.02] border border-white/10 p-3 rounded-xl">
          <span className="text-xs text-white/50 block mb-1 uppercase tracking-wider text-[11px]">Follow-ups Asked</span>
          <span className="text-2xl font-serif-luxury font-bold text-[#c5a059]">{followUpsAsked}</span>
        </div>
      </div>

      {/* 31-Day Curriculum Coverage Matrix Grid */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="font-semibold text-white/90 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
            <Layers className="w-4 h-4 text-[#c5a059]" />
            31-Day Curriculum Matrix
          </span>
          <span className="text-white/50 font-mono text-[11px]">
            {coveredDays.length} / 31 Days
          </span>
        </div>

        <div className="grid grid-cols-8 gap-1.5 p-2.5 bg-[#050505] rounded-xl border border-white/10">
          {all31Days.map((d) => {
            const isCovered = coveredDays.includes(d);
            const isTargeted = plan?.selectedDays?.includes(d);

            let bgClass = "bg-white/[0.03] text-white/30 border-white/5";
            if (isCovered) {
              bgClass = "bg-[#c5a059] text-black font-bold border-[#c5a059] shadow-sm shadow-[#c5a059]/30";
            } else if (isTargeted) {
              bgClass = "bg-[#c5a059]/20 text-[#c5a059] border-[#c5a059]/40 font-medium";
            }

            return (
              <div
                key={d}
                title={`Day ${d}: ${curriculum?.days?.find((cd) => cd.day === d)?.title || "Curriculum Topic"}`}
                className={`h-7 rounded-lg border text-[11px] flex items-center justify-center font-mono cursor-default transition-all ${bgClass}`}
              >
                {d}
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[10px] text-white/40 pt-1">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-[#c5a059] inline-block" /> Tested
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-[#c5a059]/20 border border-[#c5a059] inline-block" /> Priority
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-white/[0.04] inline-block" /> Uncovered
          </span>
        </div>
      </div>

      {/* Candidate Plan Summary */}
      <div className="bg-white/[0.02] border border-white/10 rounded-xl p-3.5 space-y-2.5">
        <h4 className="text-xs font-semibold text-white/90 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
          <Target className="w-4 h-4 text-[#c5a059]" />
          Candidate Interview Plan
        </h4>
        
        <div className="text-xs space-y-1.5 text-white/80">
          <div className="flex justify-between">
            <span className="text-white/40">Target Role:</span>
            <span className="font-semibold text-[#c5a059]">{plan.targetRole}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/40">Initial Difficulty:</span>
            <span className="font-semibold uppercase text-amber-300">{plan.initialDifficulty}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/40">Identified Weaknesses:</span>
            <span className="font-semibold text-rose-300 font-mono">
              {plan.weaknessDays.length > 0 ? plan.weaknessDays.map((d) => `Day ${d}`).join(", ") : "None"}
            </span>
          </div>
        </div>
      </div>

      {/* Answer Evaluations Timeline */}
      <div className="space-y-3">
        <h4 className="text-xs font-semibold text-white/90 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
          <Award className="w-4 h-4 text-[#c5a059]" />
          Evaluation Audit Trail ({evaluations.length})
        </h4>

        {evaluations.length === 0 ? (
          <p className="text-xs text-white/40 italic">No answers evaluated yet in this session.</p>
        ) : (
          <div className="space-y-2">
            {evaluations.map((e, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-white/[0.02] border border-white/10 text-xs space-y-1"
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white">
                    Q{idx + 1} Evaluation
                  </span>
                  <span className="font-bold px-2 py-0.5 rounded bg-[#c5a059]/20 text-[#c5a059] border border-[#c5a059]/30">
                    Score: {e.score}/10
                  </span>
                </div>

                <p className="text-white/70 text-[11px] leading-snug">
                  {e.evaluatorNotes}
                </p>

                {e.missingConcepts.length > 0 && (
                  <div className="pt-1 flex items-center gap-1 text-[10px] text-amber-300">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span className="truncate">Gaps: {e.missingConcepts.join(", ")}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
