"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Stethoscope, User, Loader2 } from "lucide-react";

type Role = "patient" | "doctor";

export default function SignupPage() {
  const [role, setRole] = useState<Role>("patient");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, fullName, role }),
      credentials: "include",
    });

    const data = await res.json();

    if (!res.ok) {
      toast.error(data.error || "Signup failed");
      setLoading(false);
      return;
    }

    toast.success("Account created! Redirecting...");
    // Session cookies are now set server-side — navigate directly to role dashboard
    window.location.href = data.redirectTo || "/";
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-teal-50 px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-heading font-bold" style={{ color: "#2A5C8D" }}>
            NeoHomeo
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">AI-Powered Homeopathic Healthcare</p>
        </div>

        <Card className="shadow-lg border-0">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-2xl font-heading">Create account</CardTitle>
            <CardDescription>Choose your role to get started</CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("patient")}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  role === "patient"
                    ? "border-[#2A5C8D] bg-blue-50 text-[#2A5C8D]"
                    : "border-border hover:border-[#2A5C8D]/40"
                }`}
              >
                <User className="h-6 w-6" />
                <span className="text-sm font-semibold">Patient</span>
                <span className="text-xs text-muted-foreground text-center">Get AI assessment & care</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("doctor")}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  role === "doctor"
                    ? "border-[#2A5C8D] bg-blue-50 text-[#2A5C8D]"
                    : "border-border hover:border-[#2A5C8D]/40"
                }`}
              >
                <Stethoscope className="h-6 w-6" />
                <span className="text-sm font-semibold">Doctor</span>
                <span className="text-xs text-muted-foreground text-center">Join as a practitioner</span>
              </button>
            </div>

            <form onSubmit={handleSignup} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  placeholder="Dr. Rajan Sharma"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Min. 8 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>

              {role === "doctor" && (
                <p className="text-xs text-muted-foreground bg-amber-50 border border-amber-200 rounded-lg p-3">
                  Doctor accounts require admin approval. You&apos;ll be able to complete your profile after signup.
                </p>
              )}

              <Button
                type="submit"
                className="w-full text-white font-semibold"
                style={{ backgroundColor: "#2A5C8D" }}
                disabled={loading}
              >
                {loading ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating account...</>
                ) : (
                  `Sign up as ${role === "patient" ? "Patient" : "Doctor"}`
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="justify-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/auth/login" className="font-semibold" style={{ color: "#2A5C8D" }}>
                Log in
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
