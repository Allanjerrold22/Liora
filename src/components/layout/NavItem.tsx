"use client";

import { cn } from "@/lib/utils/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";

interface NavItemProps {
  href: string;
  icon: LucideIcon;
  label: string;
}

export default function NavItem({ href, icon: Icon, label }: NavItemProps) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(href + "/");

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 w-full group",
        isActive
          ? "bg-white/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]"
          : "text-white/45 hover:text-white/80 hover:bg-white/08"
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center w-7 h-7 rounded-lg shrink-0 transition-all duration-200",
          isActive
            ? "bg-white/15"
            : "bg-transparent group-hover:bg-white/10"
        )}
      >
        <Icon size={17} strokeWidth={isActive ? 2.1 : 1.8} />
      </div>
      <span
        className={cn(
          "text-sm font-medium truncate transition-all duration-200",
          isActive ? "text-white" : "text-white/50 group-hover:text-white/75"
        )}
      >
        {label}
      </span>

      {/* Active indicator dot */}
      {isActive && (
        <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60 shrink-0" />
      )}
    </Link>
  );
}
