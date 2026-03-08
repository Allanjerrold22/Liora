"use client";

import { cn } from "@/lib/utils/cn";
import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
}

export default function Card({ children, hover = false, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "glass-card p-4",
        hover && "cursor-pointer transition-all duration-200 hover:glass-card-hover",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
