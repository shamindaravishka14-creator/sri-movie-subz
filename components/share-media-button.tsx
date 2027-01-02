"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";

type Props = { title: string; description: string; url: string };

export function ShareMediaButton({ title, description, url }: Props) {
  const [copied, setCopied] = useState(false);

  async function share() {
    // Share ONLY the URL. WhatsApp then fetches the page's Open Graph
    // metadata and builds the rich poster preview card itself.
    try {
      if (navigator.share) {
        await navigator.share({ url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } catch {
        window.prompt("Copy this link:", url);
      }
    }
  }

  return (
    <button type="button" className="button button-outline" onClick={share} aria-label={`Share ${title}`}>
      {copied ? <Check size={16} /> : <Share2 size={16} />}
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
