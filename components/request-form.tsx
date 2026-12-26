"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { LoaderCircle, Send } from "lucide-react";

const ADMIN_WHATSAPP = "94740283137";

export function RequestForm() {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("movie");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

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

    try {
      // Keep saving requests in the website database as before.
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          type,
          requesterName: name.trim(),
          note: note.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save your request.");

      // Open WhatsApp with the request pre-filled; the visitor confirms Send there.
      const whatsappUrl = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(whatsappMessage)}`;
      window.location.assign(whatsappUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send request.");
    } finally {
      setBusy(false);
    }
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

      {message ? <p className="form-success">{message}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}

      <button className="button button-primary" disabled={busy}>
        {busy ? <LoaderCircle size={16} className="spin" /> : <Send size={16} />}
        {busy ? "Preparing WhatsApp..." : "Send Request via WhatsApp"}
      </button>
      <p className="form-hint">
        Your request is also saved on the website. WhatsApp will open with your message ready to send.
      </p>
    </form>
  );
}
