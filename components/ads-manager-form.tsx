"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Save, LoaderCircle, Megaphone } from "lucide-react";

export function AdsManagerForm({ initial }: { initial: { enabled: boolean; code: string } }) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initial.enabled);
  const [code, setCode] = useState(initial.code);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/admin/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled, code }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save ad code.");

      setMessage("Ad code saved and website placement refreshed.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save ad code.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel ads-manager-form" onSubmit={save}>
      <div className="ads-manager-note">
        <Megaphone size={19} />
        <div>
          <strong>Website-wide Advertisement</strong>
          <span>Paste your complete HTML or JavaScript ad code. The saved ad placement is shown across the website.</span>
        </div>
      </div>

      <label className="ad-enabled-toggle">
        <input type="checkbox" checked={enabled} onChange={event => setEnabled(event.target.checked)} />
        Enable advertisement
      </label>

      <label className="ad-code-label">
        Advertisement Code
        <textarea
          value={code}
          onChange={event => setCode(event.target.value)}
          rows={12}
          placeholder="Paste your complete ad code here..."
          spellCheck={false}
        />
      </label>

      {message ? <p className="form-success">{message}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}

      <button className="button button-primary" disabled={busy}>
        {busy ? <LoaderCircle className="spin" size={16} /> : <Save size={16} />}
        Save advertisement
      </button>
    </form>
  );
}
