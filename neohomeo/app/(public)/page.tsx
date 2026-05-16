import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Brain,
  Calendar,
  CheckCircle,
  ChevronRight,
  Leaf,
  Shield,
  Stethoscope,
  Users,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Nav */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <h1 className="text-xl font-heading font-bold" style={{ color: "#2A5C8D" }}>
            NeoHomeo
          </h1>
          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="ghost" className="font-medium">
                Log in
              </Button>
            </Link>
            <Link href="/auth/signup">
              <Button
                className="text-white font-semibold"
                style={{ backgroundColor: "#2A5C8D" }}
              >
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#EBF4FF] via-white to-[#E6FFFE] py-20 md:py-32 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <Badge
            className="mb-6 px-4 py-1.5 text-xs font-semibold tracking-wide uppercase"
            style={{ backgroundColor: "#E6FFFE", color: "#2A5C8D", border: "1px solid #4ECDC4" }}
          >
            AI-Powered Homeopathic Care
          </Badge>
          <h2 className="font-heading font-bold text-4xl md:text-6xl leading-tight text-gray-900">
            Your journey to wellness{" "}
            <span style={{ color: "#2A5C8D" }}>starts with Dr. Neo</span>
          </h2>
          <p className="mt-6 text-lg md:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Get a personalized homeopathic assessment in minutes, matched with expert
            practitioners, and receive an AI-crafted care plan — all in one place.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signup">
              <Button
                size="lg"
                className="text-white font-semibold px-8 h-12 text-base"
                style={{ backgroundColor: "#2A5C8D" }}
              >
                Start your assessment
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/auth/signup?role=doctor">
              <Button
                size="lg"
                variant="outline"
                className="font-semibold px-8 h-12 text-base border-2"
                style={{ borderColor: "#2A5C8D", color: "#2A5C8D" }}
              >
                Join as a doctor
              </Button>
            </Link>
          </div>

          {/* Trust badges */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#4ECDC4]" />
              <span>Secure & private</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-[#4ECDC4]" />
              <span>Verified practitioners</span>
            </div>
            <div className="flex items-center gap-2">
              <Leaf className="h-4 w-4 text-[#4ECDC4]" />
              <span>Classical homeopathy</span>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h3 className="font-heading font-bold text-3xl md:text-4xl text-gray-900">
              How NeoHomeo works
            </h3>
            <p className="mt-3 text-gray-500 text-lg">
              From assessment to care plan in three simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Brain className="h-8 w-8" style={{ color: "#8A2BE2" }} />,
                step: "01",
                title: "AI Assessment with Dr. Neo",
                description:
                  "Have a conversational intake with our AI homeopathic physician. Dr. Neo gathers your symptoms, lifestyle, and constitution through Socratic dialogue.",
                accent: "#8A2BE2",
                bg: "#F5F0FF",
              },
              {
                icon: <Users className="h-8 w-8" style={{ color: "#2A5C8D" }} />,
                step: "02",
                title: "Get matched with an expert",
                description:
                  "Our AI analyzes your assessment and ranks verified homeopathic doctors by compatibility. Browse profiles and book a consultation instantly via Calendly.",
                accent: "#2A5C8D",
                bg: "#EBF4FF",
              },
              {
                icon: <Stethoscope className="h-8 w-8" style={{ color: "#4ECDC4" }} />,
                step: "03",
                title: "Receive your care plan",
                description:
                  "After your consultation, the doctor reviews an AI-generated care plan covering diet, lifestyle, and precautions — then approves and sends it to your dashboard.",
                accent: "#4ECDC4",
                bg: "#E6FFFE",
              },
            ].map((item) => (
              <Card
                key={item.step}
                className="relative border-0 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
              >
                <div
                  className="absolute top-0 left-0 w-full h-1"
                  style={{ backgroundColor: item.accent }}
                />
                <CardContent className="p-6 pt-8">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: item.bg }}
                  >
                    {item.icon}
                  </div>
                  <div
                    className="text-5xl font-heading font-bold opacity-10 absolute top-6 right-6"
                    style={{ color: item.accent }}
                  >
                    {item.step}
                  </div>
                  <h4 className="font-heading font-semibold text-lg text-gray-900 mb-2">
                    {item.title}
                  </h4>
                  <p className="text-gray-500 text-sm leading-relaxed">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6" style={{ backgroundColor: "#F8FBFF" }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h3 className="font-heading font-bold text-3xl md:text-4xl text-gray-900">
              Everything you need for holistic care
            </h3>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                icon: <Brain className="h-5 w-5" />,
                title: "Gemini 2.5-powered AI",
                desc: "Dr. Neo uses state-of-the-art AI to conduct thorough classical homeopathic intake assessments.",
                color: "#8A2BE2",
              },
              {
                icon: <Calendar className="h-5 w-5" />,
                title: "Seamless booking",
                desc: "Book consultations directly on your doctor's Calendly without leaving the app.",
                color: "#2A5C8D",
              },
              {
                icon: <CheckCircle className="h-5 w-5" />,
                title: "Personalized diet tracking",
                desc: "Daily meal tracking against your AI care plan. Check off items and monitor your progress.",
                color: "#4ECDC4",
              },
              {
                icon: <Shield className="h-5 w-5" />,
                title: "Verified practitioners",
                desc: "Every doctor is verified by our admin team before they can accept patients.",
                color: "#2A5C8D",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="flex gap-4 p-5 bg-white rounded-xl shadow-sm border border-gray-100"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white"
                  style={{ backgroundColor: f.color }}
                >
                  {f.icon}
                </div>
                <div>
                  <h5 className="font-semibold text-gray-900 mb-1">{f.title}</h5>
                  <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="py-20 px-6 text-white text-center"
        style={{ background: "linear-gradient(135deg, #2A5C8D 0%, #1a3d61 100%)" }}
      >
        <div className="max-w-2xl mx-auto">
          <h3 className="font-heading font-bold text-3xl md:text-4xl mb-4">
            Start your healing journey today
          </h3>
          <p className="text-blue-200 text-lg mb-8">
            Join thousands of patients experiencing the power of AI-guided homeopathic care.
          </p>
          <Link href="/auth/signup">
            <Button
              size="lg"
              className="font-semibold px-10 h-12 text-base"
              style={{ backgroundColor: "#4ECDC4", color: "#1a3d61" }}
            >
              Get started for free
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 bg-gray-900 text-gray-400 text-center text-sm">
        <p>© 2026 NeoHomeo. All rights reserved.</p>
      </footer>
    </div>
  );
}
