import React, { useState } from "react";
import { InterviewState, Curriculum } from "../types/interview";
import {
  Layers,
  Target,
  TrendingUp,
  Award,
  AlertTriangle,
  BarChart2,
  Grid,
  Info,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Cell,
  ReferenceLine,
} from "recharts";

interface LiveAnalyticsPanelProps {
  session: InterviewState;
  curriculum: Curriculum;
}

export const LiveAnalyticsPanel: React.FC<LiveAnalyticsPanelProps> = ({
  session,
  curriculum,
}) => {
  const {
    coveredDays,
    evaluations,
    questions,
    followUpsAsked,
    plan,
  } = session;

  const [heatmapView, setHeatmapView] = useState<"chart" | "matrix">("chart");

  const totalEvaluations = evaluations.length;
  const avgScore =
    totalEvaluations > 0
      ? (
          evaluations.reduce((acc, e) => acc + e.score, 0) / totalEvaluations
        ).toFixed(1)
      : "N/A";

  const all31Days = Array.from({ length: 31 }, (_, i) => i + 1);

  // Map each of the 31 days to a rich Recharts dataset
  const heatmapData = all31Days.map((dayNum) => {
    const isCovered = coveredDays.includes(dayNum);
    const isTargeted = plan?.selectedDays?.includes(dayNum);
    const isWeakness = plan?.weaknessDays?.includes(dayNum);

    // Match evaluation score if question was asked for this day
    const matchingQuestionIndex = questions.findIndex((q) => q.day === dayNum);
    const matchingEval =
      matchingQuestionIndex >= 0 ? evaluations[matchingQuestionIndex] : undefined;

    const curriculumDay = curriculum?.days?.find((cd) => cd.day === dayNum);
    const title = curriculumDay?.title || `Curriculum Topic Day ${dayNum}`;

    let status = "Uncovered";
    let score = 0;
    let displayValue = 1; // Default minimum height for chart visibility
    let color = "#262626"; // Muted default
    let opacity = 0.35;

    if (isCovered) {
      status = "Tested";
      score = matchingEval ? matchingEval.score : 8; // default benchmark if tested
      displayValue = score > 0 ? score : 7;
      color = "#c5a059"; // Luxury Gold
      opacity = 1.0;
    } else if (isWeakness) {
      status = "Weakness Focus";
      displayValue = 3;
      color = "#f43f5e"; // Rose
      opacity = 0.85;
    } else if (isTargeted) {
      status = "Priority Target";
      displayValue = 4;
      color = "#f59e0b"; // Amber
      opacity = 0.75;
    }

    return {
      day: dayNum,
      dayLabel: `D${dayNum}`,
      title,
      isCovered,
      isTargeted,
      isWeakness,
      status,
      score,
      displayValue,
      color,
      opacity,
      tools: curriculumDay?.tools || [],
      objectives: curriculumDay?.objectives || [],
    };
  });

  // Custom Tooltip for Recharts Heatmap
  const CustomHeatmapTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#0e0e11] border border-[#c5a059]/40 p-3 rounded-xl shadow-2xl max-w-xs space-y-1.5 text-xs">
          <div className="flex items-center justify-between pb-1 border-b border-white/10 gap-2">
            <span className="font-mono font-bold text-[#c5a059]">
              Day {data.day}
            </span>
            <span
              className="text-[10px] font-semibold px-2 py-0.5 rounded uppercase tracking-wider"
              style={{
                backgroundColor: `${data.color}20`,
                color: data.color,
                border: `1px solid ${data.color}40`,
              }}
            >
              {data.status}
            </span>
          </div>
          <p className="font-medium text-white text-xs leading-snug">
            {data.title}
          </p>

          {data.isCovered && (
            <div className="text-[11px] font-mono text-emerald-400 font-bold pt-0.5">
              Evaluation Score: {data.score}/10
            </div>
          )}

          {data.tools && data.tools.length > 0 && (
            <div className="text-[10px] text-white/50 pt-1 border-t border-white/5">
              <span className="text-white/30 block mb-0.5 uppercase tracking-wider text-[9px]">
                Stack & Tools:
              </span>
              <span className="text-white/70 font-mono">
                {data.tools.slice(0, 3).join(", ")}
              </span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#0a0a0c] border border-white/10 rounded-2xl p-5 space-y-6 shadow-2xl h-[640px] overflow-y-auto custom-scrollbar">
      {/* Panel Title */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-[#c5a059]" />
          <h3 className="font-display-gold font-bold text-white text-base">
            Live Analytics & Coverage
          </h3>
        </div>
        <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/30">
          State Machine
        </span>
      </div>

      {/* Real-time KPI Metric Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white/[0.02] border border-white/10 p-3 rounded-xl">
          <span className="text-xs text-white/50 block mb-1 uppercase tracking-wider text-[11px]">
            Average Score
          </span>
          <span className="text-2xl font-serif-luxury font-bold text-emerald-400 flex items-center gap-1">
            {avgScore} <span className="text-xs font-sans font-normal text-white/40">/ 10</span>
          </span>
        </div>
        <div className="bg-white/[0.02] border border-white/10 p-3 rounded-xl">
          <span className="text-xs text-white/50 block mb-1 uppercase tracking-wider text-[11px]">
            Follow-ups Asked
          </span>
          <span className="text-2xl font-serif-luxury font-bold text-[#c5a059]">
            {followUpsAsked}
          </span>
        </div>
      </div>

      {/* Recharts 31-Day Curriculum Progress Heatmap */}
      <div className="bg-white/[0.02] border border-white/10 rounded-xl p-3.5 space-y-3">
        <div className="flex justify-between items-center text-xs">
          <span className="font-semibold text-white/90 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
            <Layers className="w-4 h-4 text-[#c5a059]" />
            31-Day Curriculum Progress Heatmap
          </span>
          <div className="flex items-center gap-2">
            <span className="text-white/50 font-mono text-[11px]">
              {coveredDays.length} / 31 Days
            </span>
            <div className="flex items-center bg-black/40 border border-white/10 rounded-lg p-0.5">
              <button
                onClick={() => setHeatmapView("chart")}
                title="Recharts Bar Heatmap"
                className={`p-1 rounded ${
                  heatmapView === "chart"
                    ? "bg-[#c5a059] text-black"
                    : "text-white/40 hover:text-white"
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setHeatmapView("matrix")}
                title="31-Day Grid Matrix"
                className={`p-1 rounded ${
                  heatmapView === "matrix"
                    ? "bg-[#c5a059] text-black"
                    : "text-white/40 hover:text-white"
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {heatmapView === "chart" ? (
          <div className="space-y-2">
            <div className="h-44 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={heatmapData}
                  margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
                  barCategoryGap={1}
                >
                  <XAxis
                    dataKey="day"
                    stroke="rgba(255,255,255,0.3)"
                    fontSize={9}
                    tickLine={false}
                    interval={3}
                  />
                  <YAxis
                    domain={[0, 10]}
                    stroke="rgba(255,255,255,0.3)"
                    fontSize={9}
                    tickLine={false}
                    ticks={[0, 5, 10]}
                  />
                  <RechartsTooltip content={<CustomHeatmapTooltip />} />
                  <ReferenceLine
                    y={5}
                    stroke="#c5a059"
                    strokeDasharray="2 2"
                    opacity={0.3}
                  />
                  <Bar dataKey="displayValue" radius={[2, 2, 0, 0]}>
                    {heatmapData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        opacity={entry.opacity}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[10px] text-white/40 text-center flex items-center justify-center gap-1 italic">
              <Info className="w-3 h-3 text-[#c5a059]" /> Hover over bars to inspect day topic, evaluation score, and tech stack
            </p>
          </div>
        ) : (
          /* Matrix Grid View */
          <div className="space-y-2">
            <div className="grid grid-cols-8 gap-1.5 p-2 bg-[#050505] rounded-xl border border-white/10">
              {heatmapData.map((d) => (
                <div
                  key={d.day}
                  title={`Day ${d.day}: ${d.title} (${d.status})`}
                  className="h-7 rounded-lg border text-[11px] flex items-center justify-center font-mono cursor-pointer transition-all"
                  style={{
                    backgroundColor: `${d.color}20`,
                    borderColor: `${d.color}60`,
                    color: d.isCovered ? "#ffffff" : d.color,
                  }}
                >
                  {d.day}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between text-[10px] text-white/50 pt-1 border-t border-white/5 gap-2">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-[#c5a059] inline-block" /> Tested ({coveredDays.length})
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-[#f59e0b] inline-block" /> Priority Target
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-[#f43f5e] inline-block" /> Weakness Focus
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-[#262626] inline-block" /> Uncovered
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
            <span className="font-semibold text-[#c5a059]">
              {plan.targetRole}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/40">Initial Difficulty:</span>
            <span className="font-semibold uppercase text-amber-300">
              {plan.initialDifficulty}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/40">Identified Weaknesses:</span>
            <span className="font-semibold text-rose-300 font-mono">
              {plan.weaknessDays.length > 0
                ? plan.weaknessDays.map((d) => `Day ${d}`).join(", ")
                : "None"}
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
          <p className="text-xs text-white/40 italic">
            No answers evaluated yet in this session.
          </p>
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
                    <span className="truncate">
                      Gaps: {e.missingConcepts.join(", ")}
                    </span>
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

