"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";

type Props = { title: string; description: string; url: string };

export function ShareMediaButton({ title, description, url }: Props) {
  const [copied, setCopied] = useState(false);

  async function share() {
    // Copy the rich-preview share URL so the user can paste it into WhatsApp.
    // WhatsApp generates the Open Graph preview after the URL is pasted in chat.
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      window.prompt("Copy this movie link and paste it into WhatsApp:", url);
    }
  }

  return (
    <button type="button" className="button button-outline" onClick={share} aria-label={`Copy share link for ${title}`}>
      {copied ? <Check size={16} /> : <Share2 size={16} />}
      {copied ? "Link copied — paste in WhatsApp" : "Share"}
    </button>
  );
}
