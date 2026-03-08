"use client";

import { BookOpen, Users, Settings, User } from "lucide-react";
import NavItem from "./NavItem";

const navItems = [
  { href: "/library", icon: BookOpen, label: "My Library" },
  { href: "/room", icon: Users, label: "My Room" },
  { href: "/settings", icon: Settings, label: "Settings" },
  { href: "/profile", icon: User, label: "Profile" },
];

export default function Navbar() {
  return (
    <aside className="sticky top-4 self-start h-[calc(100vh-2rem)] flex flex-col">
      <nav className="glass-navbar font-heading w-full flex-1 flex flex-col gap-1 px-3 py-5 overflow-hidden">
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-2 py-1 mb-3">
          <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
            <span className="text-white font-bold text-sm tracking-tight">L</span>
          </div>
          <span className="text-white/90 font-semibold text-sm tracking-wide truncate">
            Liora
          </span>
        </div>

        {/* Divider */}
        <div className="mx-2 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-2" />

        {/* Nav items */}
        {navItems.map((item) => (
          <NavItem key={item.href} {...item} />
        ))}
      </nav>
    </aside>
  );
}
