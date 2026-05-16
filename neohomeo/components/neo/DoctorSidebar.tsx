"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Calendar,
  ClipboardList,
  Home,
  LogOut,
  Settings,
  Users,
} from "lucide-react";

const navItems = [
  { href: "/doctor/dashboard", label: "Dashboard", icon: Home },
  { href: "/doctor/patients", label: "My Patients", icon: Users },
  { href: "/doctor/profile", label: "Profile & Settings", icon: Settings },
];

interface Props {
  user: { name: string; email: string };
  verificationStatus: string;
}

export default function DoctorSidebar({ user, verificationStatus }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success("Signed out");
    router.push("/auth/login");
  }

  return (
    <aside className="w-64 shrink-0 bg-white border-r border-gray-100 flex flex-col h-full">
      <div className="px-6 py-5 border-b border-gray-100">
        <h1 className="text-xl font-heading font-bold" style={{ color: "#2A5C8D" }}>
          NeoHomeo
        </h1>
        <p className="text-xs text-gray-400 mt-0.5">Doctor Portal</p>
      </div>

      {/* Verification status banner */}
      {verificationStatus !== "approved" && (
        <div
          className="mx-3 mt-3 px-3 py-2 rounded-lg text-xs"
          style={{
            backgroundColor: verificationStatus === "pending" ? "#FFFBEB" : "#FFF0F0",
            color: verificationStatus === "pending" ? "#92400E" : "#991B1B",
            border: `1px solid ${verificationStatus === "pending" ? "#FCD34D" : "#FECACA"}`,
          }}
        >
          {verificationStatus === "pending"
            ? "⏳ Account pending admin approval"
            : "❌ Account not approved — contact support"}
        </div>
      )}

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                active
                  ? "text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
              )}
              style={active ? { backgroundColor: "#2A5C8D" } : {}}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-gray-100">
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback
              className="text-xs font-bold text-white"
              style={{ backgroundColor: "#2A5C8D" }}
            >
              {user.name
                .split(" ")
                .map(n => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
            <p className="text-xs text-gray-400 truncate">{user.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
