import { ALL_COLORS } from "./colorEngine";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

function isLightHex(hex) {
  const n = parseInt((hex || "#000000").slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 185;
}

export default function ColorSwatch({ colorKey, selected, onClick, size = "md", disabled = false }) {
  const color = ALL_COLORS[colorKey];
  if (!color) return null;

  const isWhiteish = isLightHex(color.hex);
  const sizeClasses = size === "lg" ? "w-16 h-16" : size === "sm" ? "w-10 h-10" : "w-12 h-12";
  const textSize = size === "lg" ? "text-xs" : "text-[10px]";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={!!selected}
      aria-label={`Colore ${color.label}`}
      className={cn(
        "w-full flex flex-col items-center gap-1.5 group transition-all duration-200",
        disabled && "opacity-35 cursor-not-allowed"
      )}
    >
      <div
        className={cn(
          sizeClasses,
          "rounded-full transition-all duration-300 flex items-center justify-center",
          !disabled && "shadow-sm hover:shadow-md hover:scale-110",
          isWhiteish && "border border-gray-300",
          !isWhiteish && "dark:ring-1 dark:ring-snow/25", // i colori scuri restano visibili sullo sfondo scuro
          selected && "ring-2 ring-offset-2 ring-gray-900 scale-110"
        )}
        style={{ backgroundColor: color.hex }}
      >
        {selected && (
          <Check
            className={cn(
              "w-5 h-5 transition-all",
              isWhiteish
                ? "text-gray-800"
                : "text-white"
            )}
            strokeWidth={3}
          />
        )}
      </div>
      <span
        className={cn(
          textSize,
          "w-full font-medium text-center leading-tight min-h-[2lh] line-clamp-2 break-words hyphens-auto",
          selected ? "text-gray-900" : "text-gray-500 group-hover:text-gray-700"
        )}
      >
        {color.label}
      </span>
    </button>
  );
}