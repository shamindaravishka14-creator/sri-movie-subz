"use client";

import { Share2 } from "lucide-react";

type Props = { title: string; description: string; url: string };

export function ShareMediaButton({ title, url }: Props) {
  function share() {
    const message = `${title}\n${url}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.location.href = whatsappUrl;
  }

  return (
    <button type="button" className="button button-outline" onClick={share} aria-label={`Share ${title} on WhatsApp`}>
      <Share2 size={16} />
      Share on WhatsApp
    </button>
  );
}
