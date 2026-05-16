"use client";

import { useEffect, useRef } from "react";

interface CalendlyEmbedProps {
  calendlyUrl: string;
  prefillName: string;
  prefillEmail: string;
  assessmentId: string;
}

export default function CalendlyEmbed({
  calendlyUrl,
  prefillName,
  prefillEmail,
  assessmentId,
}: CalendlyEmbedProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Build URL with prefill and utm_content for webhook tracking
    const url = new URL(calendlyUrl);
    url.searchParams.set("name", prefillName);
    url.searchParams.set("email", prefillEmail);
    url.searchParams.set("utm_content", assessmentId);
    url.searchParams.set("embed_type", "Inline");
    url.searchParams.set("hide_gdpr_banner", "1");

    // Load Calendly widget script
    const script = document.createElement("script");
    script.src = "https://assets.calendly.com/assets/external/widget.js";
    script.async = true;
    document.head.appendChild(script);

    script.onload = () => {
      if (containerRef.current && (window as any).Calendly) {
        (window as any).Calendly.initInlineWidget({
          url: url.toString(),
          parentElement: containerRef.current,
          prefill: {
            name: prefillName,
            email: prefillEmail,
            customAnswers: { a1: assessmentId },
          },
          utm: {
            utmContent: assessmentId,
          },
        });
      }
    };

    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, [calendlyUrl, prefillName, prefillEmail, assessmentId]);

  return (
    <div
      ref={containerRef}
      className="calendly-inline-widget w-full rounded-xl overflow-hidden"
      style={{ minHeight: "700px" }}
      data-url={calendlyUrl}
    />
  );
}
