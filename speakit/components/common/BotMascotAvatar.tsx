"use client";

export type BotMascotSize = "xs" | "sm" | "md" | "lg" | "xl";

const SIZE_CLASSES: Record<BotMascotSize, string> = {
  xs: "w-4 h-4",
  sm: "w-6 h-6",
  md: "w-8 h-8",
  lg: "w-11 h-11",
  xl: "w-14 h-14",
};

interface BotMascotAvatarProps {
  size?: BotMascotSize;
  shape?: "circle" | "rounded";
  alt?: string;
  className?: string;
}

export function BotMascotAvatar({
  size = "md",
  shape = "circle",
  alt = "SpeakIT Bot Mascot",
  className = "",
}: BotMascotAvatarProps) {
  const radiusClass = shape === "rounded" ? "rounded-xl" : "rounded-full";

  return (
    <img
      src="/bot-mascot.jpg"
      alt={alt}
      className={`${SIZE_CLASSES[size]} ${radiusClass} object-cover border border-blue-200 dark:border-blue-700 bg-slate-100 dark:bg-slate-800 shadow-xs shrink-0 ${className}`.trim()}
    />
  );
}
