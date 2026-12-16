"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

interface ScoreGaugeProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

function getScoreMeta(score: number) {
  if (score >= 75) {
    return {
      label: "Excelente",
      stroke: "stroke-success-600 dark:stroke-success-500",
      text: "text-success-700 dark:text-success-500",
      badge: "bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-100",
    };
  }
  if (score >= 50) {
    return {
      label: "Bom",
      stroke: "stroke-warning-600 dark:stroke-warning-500",
      text: "text-warning-700 dark:text-warning-500",
      badge: "bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-100",
    };
  }
  return {
    label: "Precisa melhorar",
    stroke: "stroke-danger-600 dark:stroke-danger-500",
    text: "text-danger-700 dark:text-danger-500",
    badge: "bg-danger-50 text-danger-700 dark:bg-danger-500/15 dark:text-danger-100",
  };
}

const SIZES = {
  sm: { box: 44, strokeWidth: 4, text: "text-xs font-bold" },
  md: { box: 84, strokeWidth: 6, text: "text-xl font-extrabold" },
  lg: { box: 112, strokeWidth: 8, text: "text-3xl font-extrabold" },
};

export default function ScoreGauge({ score, size = "sm", showLabel }: ScoreGaugeProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const [animatedScore, setAnimatedScore] = useState(clamped);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || size === "sm") {
      setAnimatedScore(clamped);
      return;
    }
    setAnimatedScore(0);
    const frame = requestAnimationFrame(() => setAnimatedScore(clamped));
    return () => cancelAnimationFrame(frame);
  }, [clamped, size]);

  const meta = getScoreMeta(clamped);
  const cfg = SIZES[size];
  const radius = (cfg.box - cfg.strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;
  const shouldShowLabel = showLabel ?? size !== "sm";

  return (
    <div
      className="inline-flex shrink-0 flex-col items-center gap-1.5"
      aria-label={`Score ATS ${clamped} de 100: ${meta.label}`}
    >
      <div className="relative inline-flex items-center justify-center" style={{ width: cfg.box, height: cfg.box }}>
        <svg width={cfg.box} height={cfg.box} className="-rotate-90" aria-hidden="true">
          <circle
            cx={cfg.box / 2}
            cy={cfg.box / 2}
            r={radius}
            fill="none"
            strokeWidth={cfg.strokeWidth}
            className="stroke-slate-200 dark:stroke-slate-800"
          />
          <circle
            cx={cfg.box / 2}
            cy={cfg.box / 2}
            r={radius}
            fill="none"
            strokeWidth={cfg.strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={cn("transition-[stroke-dashoffset] duration-700 ease-out motion-reduce:transition-none", meta.stroke)}
          />
        </svg>
        <span className={cn("absolute font-display", cfg.text, meta.text)}>{clamped}</span>
      </div>
      {shouldShowLabel && (
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", meta.badge)}>
          {meta.label}
        </span>
      )}
    </div>
  );
}
