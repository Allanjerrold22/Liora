"use client";

import { cn } from "@/lib/utils/cn";

interface ColorPickerProps {
  colors: readonly string[];
  selected: string;
  onChange: (color: string) => void;
  size?: "sm" | "md";
}

export default function ColorPicker({ colors, selected, onChange, size = "md" }: ColorPickerProps) {
  return (
    <div className="flex items-center gap-1.5">
      {colors.map((color) => (
        <button
          key={color}
          onClick={() => onChange(color)}
          className={cn(
            "rounded-full transition-all cursor-pointer border-2",
            selected === color
              ? "border-gray-800 scale-110"
              : "border-transparent hover:scale-110",
            size === "sm" ? "w-4 h-4" : "w-5 h-5"
          )}
          style={{ backgroundColor: color }}
        />
      ))}
    </div>
  );
}
