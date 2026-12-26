"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Send } from "lucide-react";

const ADMIN_WHATSAPP = "94740283137";

export function RequestForm() {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("movie");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();

    const whatsappMessage = [
      "🎬 SRI MOVIE CAFE - NEW REQUEST",
      "",
      `📌 Title: ${title.trim()}`,
      `🎞️ Type: ${type === "tv" ? "TV Show" : "Movie"}`,
      `👤 Requested by: ${name.trim()}`,
      "",
      "💬 Suggestion / Note:",
      note.trim() || "No additional suggestion",
      "",
      "Sent via SRI MOVIE CAFE website."
    ].join("\n");

    const whatsappUrl = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(whatsappMessage)}`;
    window.location.assign(whatsappUrl);
  }

  return (
    <form className="request-form panel" onSubmit={submit}>
      <div className="form-two">
        <label>
          Movie or TV Show Title
          <input
            value={title}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
            placeholder="Enter movie or TV show name"
            required
            minLength={2}
          />
        </label>
        <label>
          Type
          <select
            value={type}
            onChange={(e: ChangeEvent<HTMLSelectElement>) => setType(e.target.value)}
          >
            <option value="movie">Movie</option>
            <option value="tv">TV Show</option>
          </select>
        </label>
      </div>

      <label>
        Your Name
        <input
          value={name}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
          placeholder="Enter your name"
          required
          minLength={2}
        />
      </label>

      <label>
        Your Suggestion / Note (optional)
        <textarea
          value={note}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setNote(e.target.value)}
          placeholder="Write your suggestion or any extra details..."
          rows={3}
        />
      </label>

      <button className="button button-primary">
        <Send size={16} />
        Send Request via WhatsApp
      </button>
      <p className="form-hint">
        WhatsApp will open with your request ready to send. No request details are saved on this website.
      </p>
    </form>
  );
}
