import React, { useState } from "react";
import { Candidate, FeedbackReport } from "../types/interview";
import { CheckCircle2, AlertTriangle, ArrowRight, Award, Sparkles, Download, Copy, Check, RotateCcw } from "lucide-react";

interface FinalFeedbackModalProps {
  candidate: Candidate;
  feedback: FeedbackReport;
  questionCount: number;
  coveredDays: number[];
  onRestart: () => void;
  onClose?: () => void;
}

export const FinalFeedbackModal: React.FC<FinalFeedbackModalProps> = ({
  candidate,
  feedback,
  questionCount,
  coveredDays,
  onRestart,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyReport = () => {
    const text = `AI Technical Interview Evaluation Report\nCandidate: ${candidate.member.name} (${candidate.member.jobRole})\n\nSUMMARY:\n${feedback.summary}\n\nSTRENGTHS:\n${feedback.strengths.map((s) => `- ${s}`).join("\n")}\n\nGAPS:\n${feedback.gaps.map((g) => `- ${g}`).join("\n")}\n\nRECOMMENDED NEXT STEPS:\n${feedback.next.map((n) => `- ${n}`).join("\n")}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#050505]/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#0a0a0c] border border-white/10 rounded-3xl max-w-3xl w-full p-6 md:p-8 shadow-2xl space-y-6 my-8 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#c5a059]/10 border border-[#c5a059]/30 text-[#c5a059] flex items-center justify-center font-bold text-xl">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-[#c5a059]/20 text-[#c5a059] border border-[#c5a059]/30 font-semibold">
                Evaluation Complete
              </span>
              <h2 className="text-2xl font-display-gold font-bold text-white mt-1">
                Interview Feedback Report
              </h2>
              <p className="text-sm text-white/60">
                Candidate: <span className="text-white font-semibold">{candidate.member.name}</span> ({candidate.member.jobRole})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/80 text-xs font-medium border border-white/10 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-[#c5a059]" />}
              {copied ? "Copied!" : "Copy Report"}
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/60 hover:text-white text-xs font-medium border border-white/10 transition-colors cursor-pointer"
              >
                Close View
              </button>
            )}
          </div>
        </div>

        {/* Metrics Bar */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white/[0.02] border border-white/10 p-3 rounded-xl text-center">
            <span className="text-xs text-white/50 block uppercase tracking-wider">Questions Evaluated</span>
            <span className="text-xl font-serif-luxury font-bold text-[#c5a059]">{questionCount}</span>
          </div>
          <div className="bg-white/[0.02] border border-white/10 p-3 rounded-xl text-center">
            <span className="text-xs text-white/50 block uppercase tracking-wider">Curriculum Days Covered</span>
            <span className="text-xl font-serif-luxury font-bold text-emerald-400">{coveredDays.length} Days</span>
          </div>
          <div className="bg-white/[0.02] border border-white/10 p-3 rounded-xl text-center">
            <span className="text-xs text-white/50 block uppercase tracking-wider">Status</span>
            <span className="text-xl font-serif-luxury font-bold text-amber-300">Verified</span>
          </div>
        </div>

        {/* Summary Card */}
        <div className="bg-white/[0.02] border border-white/10 p-5 rounded-2xl space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-[#c5a059] flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Executive Assessment Summary
          </h3>
          <p className="text-sm text-white/90 leading-relaxed font-sans">
            {feedback.summary}
          </p>
        </div>

        {/* Strengths & Gaps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Strengths */}
          <div className="bg-emerald-950/20 border border-emerald-900/50 p-5 rounded-2xl space-y-3">
            <h3 className="text-sm font-semibold text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Demonstrated Strengths
            </h3>
            <ul className="space-y-2">
              {feedback.strengths.map((str, idx) => (
                <li key={idx} className="text-xs text-white/80 flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Gaps */}
          <div className="bg-amber-950/20 border border-amber-900/50 p-5 rounded-2xl space-y-3">
            <h3 className="text-sm font-semibold text-amber-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Identified Technical Gaps
            </h3>
            <ul className="space-y-2">
              {feedback.gaps.map((gap, idx) => (
                <li key={idx} className="text-xs text-white/80 flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 mt-1.5" />
                  <span>{gap}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-[#181611] border border-[#c5a059]/30 p-5 rounded-2xl space-y-3">
          <h3 className="text-sm font-semibold text-[#c5a059] flex items-center gap-2">
            <ArrowRight className="w-4 h-4 text-[#c5a059]" />
            Actionable Next Steps & Curriculum Recommendations
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {feedback.next.map((nxt, idx) => (
              <li key={idx} className="text-xs text-white/80 bg-white/[0.02] p-2.5 rounded-xl border border-white/5 flex items-start gap-2">
                <span className="text-[#c5a059] font-bold font-mono">0{idx + 1}.</span>
                <span>{nxt}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
          <button
            onClick={onRestart}
            className="w-full sm:w-auto py-3 px-6 rounded-xl bg-[#c5a059] hover:bg-[#d6b26b] text-black font-semibold text-sm transition-all shadow-lg shadow-[#c5a059]/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Start New Candidate Interview
          </button>
        </div>
      </div>
    </div>
  );
};
