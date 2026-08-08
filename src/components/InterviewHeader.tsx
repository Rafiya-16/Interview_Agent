import React from "react";
import { Candidate, Difficulty } from "../types/interview";
import { UserCheck, Award, Layers, Target, RotateCcw, FileText, CheckCircle } from "lucide-react";

interface InterviewHeaderProps {
  candidate: Candidate;
  sessionId: string;
  questionCount: number;
  coveredDays: number[];
  currentDifficulty: Difficulty;
  isCompleted: boolean;
  onReset: () => void;
  onViewReport: () => void;
}

export const InterviewHeader: React.FC<InterviewHeaderProps> = ({
  candidate,
  sessionId,
  questionCount,
  coveredDays,
  currentDifficulty,
  isCompleted,
  onReset,
  onViewReport,
}) => {
  const minQuestions = 8;
  const minDays = 4;

  const questionProgress = Math.min(100, Math.round((questionCount / minQuestions) * 100));
  const daysProgress = Math.min(100, Math.round((coveredDays.length / minDays) * 100));

  const getDifficultyColor = (diff: Difficulty) => {
    switch (diff) {
      case "easy":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
      case "medium":
        return "bg-amber-500/20 text-amber-300 border-amber-500/30";
      case "hard":
        return "bg-rose-500/20 text-rose-300 border-rose-500/30";
      default:
        return "bg-indigo-500/20 text-indigo-300 border-indigo-500/30";
    }
  };

  return (
    <div className="bg-[#0a0a0c] border border-white/10 rounded-2xl p-4 md:p-5 shadow-2xl space-y-4">
      {/* Top Row: Candidate Info & Session Badges */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#c5a059]/10 border border-[#c5a059]/30 text-[#c5a059] flex items-center justify-center font-display-gold font-bold text-lg shrink-0">
            {candidate.member.name.split(" ").map((n) => n[0]).join("")}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-display-gold font-bold text-white">{candidate.member.name}</h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-white/[0.04] text-white/70 border border-white/10 font-medium">
                {candidate.member.jobRole}
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/30">
                {sessionId}
              </span>
            </div>
            <p className="text-xs text-white/50 mt-0.5 flex items-center gap-2">
              <span>{candidate.member.yearsExperience} Yrs Exp</span> •{" "}
              <span>{candidate.member.education}</span>
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {isCompleted && (
            <button
              onClick={onViewReport}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" /> View Evaluation Report
            </button>
          )}
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/80 font-medium text-xs border border-white/10 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#c5a059]" /> Switch Candidate
          </button>
        </div>
      </div>

      {/* Progress & Stat Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t border-white/10">
        {/* Question Counter Card */}
        <div className="bg-white/[0.02] border border-white/10 p-3 rounded-xl">
          <div className="flex justify-between items-center mb-1 text-xs">
            <span className="text-white/50 flex items-center gap-1 uppercase tracking-wider text-[11px]">
              <Target className="w-3.5 h-3.5 text-[#c5a059]" />
              Question Meter
            </span>
            <span className="font-serif-luxury font-bold text-white text-sm">
              {questionCount} / {minQuestions}+
            </span>
          </div>
          <div className="w-full bg-white/[0.05] h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                questionCount >= minQuestions ? "bg-emerald-400" : "bg-[#c5a059]"
              }`}
              style={{ width: `${Math.min(100, (questionCount / minQuestions) * 100)}%` }}
            />
          </div>
          <span className="text-[10px] text-white/40 mt-1 block">
            {questionCount >= minQuestions ? "Minimum 8 questions threshold met" : `${minQuestions - questionCount} more needed for evaluation`}
          </span>
        </div>

        {/* Covered Days Card */}
        <div className="bg-white/[0.02] border border-white/10 p-3 rounded-xl">
          <div className="flex justify-between items-center mb-1 text-xs">
            <span className="text-white/50 flex items-center gap-1 uppercase tracking-wider text-[11px]">
              <Layers className="w-3.5 h-3.5 text-[#c5a059]" />
              Curriculum Days
            </span>
            <span className="font-serif-luxury font-bold text-white text-sm">
              {coveredDays.length} / {minDays} Days
            </span>
          </div>
          <div className="w-full bg-white/[0.05] h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                coveredDays.length >= minDays ? "bg-emerald-400" : "bg-[#c5a059]"
              }`}
              style={{ width: `${Math.min(100, (coveredDays.length / minDays) * 100)}%` }}
            />
          </div>
          <div className="flex items-center gap-1 mt-1 overflow-x-auto no-scrollbar">
            {coveredDays.map((d) => (
              <span
                key={d}
                className="text-[10px] px-1.5 py-0.2 rounded bg-[#c5a059]/20 text-[#c5a059] border border-[#c5a059]/30 font-mono"
              >
                Day {d}
              </span>
            ))}
          </div>
        </div>

        {/* Current Difficulty Level Card */}
        <div className="bg-white/[0.02] border border-white/10 p-3 rounded-xl">
          <span className="text-xs text-white/50 block mb-1 flex items-center gap-1 uppercase tracking-wider text-[11px]">
            <Award className="w-3.5 h-3.5 text-[#c5a059]" />
            Adaptive Difficulty
          </span>
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-lg border text-xs font-bold uppercase tracking-wider ${getDifficultyColor(
                currentDifficulty
              )}`}
            >
              {currentDifficulty}
            </span>
            <span className="text-[10px] text-white/40">
              {currentDifficulty === "easy" && "Core mechanics"}
              {currentDifficulty === "medium" && "Practical trade-offs"}
              {currentDifficulty === "hard" && "Probing deep architecture"}
            </span>
          </div>
        </div>

        {/* Interview Status Badge */}
        <div className="bg-white/[0.02] border border-white/10 p-3 rounded-xl">
          <span className="text-xs text-white/50 block mb-1 uppercase tracking-wider text-[11px]">State Machine</span>
          <div className="flex items-center gap-1.5">
            {isCompleted ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                <CheckCircle className="w-3.5 h-3.5" /> Evaluation Ready
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#c5a059] bg-[#c5a059]/10 px-2.5 py-1 rounded-lg border border-[#c5a059]/30">
                <div className="w-2 h-2 rounded-full bg-[#c5a059] animate-ping" />
                Live Interviewing
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
