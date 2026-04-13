"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { HomeIcon, ServerStackIcon } from "@heroicons/react/24/outline";

const navItems = [
  { label: "Dashboard", href: "/", icon: HomeIcon },
  { label: "Environments", href: "/environments", icon: ServerStackIcon },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 min-h-screen bg-emerald-900 text-white flex flex-col shrink-0">
      <div className="px-5 py-4 border-b border-emerald-700 flex items-center">
        <Image src="/logo.png" alt="Logo" width={140} height={40} className="object-contain" />
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                active
                  ? "bg-emerald-700 text-white"
                  : "text-emerald-200 hover:bg-emerald-800 hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
