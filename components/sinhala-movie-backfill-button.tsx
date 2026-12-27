"use client";

import { useState } from "react";
import { Languages, LoaderCircle } from "lucide-react";

export function SinhalaMovieBackfillButton() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function updateMovies() {
    if (!window.confirm("දැනට ඇති සියලුම Movies වල Title සහ Description සිංහල ආකාරයට යාවත්කාලීන කරන්නද? Subtitle links සහ අනෙකුත් දත්ත වෙනස් නොවේ.")) return;
    setBusy(true);
    setError("");
    setMessage("යාවත්කාලීන කිරීම ආරම්භ කරමින්...");
    let offset = 0;
    let totalUpdated = 0;
    let totalFailed = 0;
    let total = 0;
    try {
      while (true) {
        const response = await fetch("/api/admin/tmdb/backfill", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ offset }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Update failed.");
        totalUpdated += Number(data.updated || 0);
        totalFailed += Number(data.failed || 0);
        total = Number(data.total || 0);
        offset = Number(data.nextOffset || offset);
        setMessage(`Movies යාවත්කාලීන කරමින්... ${Math.min(offset, total)} / ${total}`);
        if (data.done) break;
      }
      setMessage(`සම්පූර්ණයි! ${totalUpdated} Movies යාවත්කාලීන කළා.${totalFailed ? ` ${totalFailed}ක් යාවත්කාලීන කිරීමට නොහැකි වුණා.` : ""}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="panel" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 18 }}>
    <div>
      <strong>Existing Movies Sinhala Update</strong>
      <p style={{ margin: "5px 0 0", color: "var(--muted, #9ca3af)", fontSize: 13 }}>දැනට database එකේ ඇති Movies වල Title සහ Description යාවත්කාලීන කරන්න.</p>
      {message ? <p className="form-success" role="status">{message}</p> : null}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
    </div>
    <button type="button" className="button button-primary" onClick={updateMovies} disabled={busy}>
      {busy ? <LoaderCircle className="spin" size={16}/> : <Languages size={16}/>}
      {busy ? "Updating..." : "Update Existing Movies"}
    </button>
  </div>;
}
