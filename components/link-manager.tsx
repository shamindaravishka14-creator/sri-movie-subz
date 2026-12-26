"use client";
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Captions, Link2, Trash2, Plus, LoaderCircle } from "lucide-react";

type LinkItem = {
  id: string;
  kind: string;
  label: string;
  url: string | null;
  language: string | null;
  quality: string | null;
  server_name: string | null;
  is_active: boolean;
};

export function LinkManager({ mediaId }: { mediaId: string }) {
  const [items, setItems] = useState<LinkItem[]>([]);
  const [kind, setKind] = useState("subtitle");
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [language, setLanguage] = useState("Sinhala");
  const [quality, setQuality] = useState("");
  const [serverName, setServerName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function reload() {
    const res = await fetch(`/api/admin/media/${mediaId}/links`);
    const data = await res.json();
    if (res.ok) setItems(data);
    else setError(data.error || "Unable to load links.");
  }

  useEffect(() => { void reload(); }, [mediaId]);

  async function add(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/media/${mediaId}/links`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, label, url, language, quality, serverName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setLabel("");
      setUrl("");
      setQuality("");
      setServerName("");
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save link.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this link?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/links/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Could not delete link.");
      }
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete link.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="link-manager">
      <div className="panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">SUBTITLE & CONTENT LINKS</span>
            <h2>Add a subtitle link</h2>
            <p>Subtitle details can be saved without a download URL. They stay hidden from the public website until a valid download URL is saved.</p>
          </div>
        </div>
        <form onSubmit={add} className="link-form">
          <label>Link category
            <select value={kind} onChange={(e: ChangeEvent<HTMLSelectElement>) => setKind(e.target.value)}>
              <option value="subtitle">Subtitle download</option>
              <option value="video">Video / player</option>
              <option value="trailer">Trailer</option>
              <option value="external">External link</option>
            </select>
          </label>
          <label>Subtitle / button label
            <input value={label} onChange={(e: ChangeEvent<HTMLInputElement>) => setLabel(e.target.value)} placeholder="e.g. Sinhala subtitles" required />
          </label>
          <label>Download URL {kind === "subtitle" ? "(optional)" : "(required)"}
            <input type="url" value={url} onChange={(e: ChangeEvent<HTMLInputElement>) => setUrl(e.target.value)} placeholder="https://..." required={kind !== "subtitle"} />
          </label>
          {kind === "subtitle" ? <p className="form-hint">Leave this empty to save subtitle details privately. The subtitle will appear on the website only after you add a valid download URL and save it.</p> : null}
          <div className="form-two">
            <label>Language<input value={language} onChange={(e: ChangeEvent<HTMLInputElement>) => setLanguage(e.target.value)} placeholder="Sinhala / English" /></label>
            <label>Quality<input value={quality} onChange={(e: ChangeEvent<HTMLInputElement>) => setQuality(e.target.value)} placeholder="1080p / BluRay" /></label>
          </div>
          <label>Server name (optional)
            <input value={serverName} onChange={(e: ChangeEvent<HTMLInputElement>) => setServerName(e.target.value)} placeholder="Google Drive / Mega" />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button className="button button-primary" disabled={busy}>
            {busy ? <LoaderCircle size={16} className="spin" /> : <Plus size={16} />} Save link
          </button>
        </form>
      </div>
      <div className="panel">
        <div className="panel-heading">
          <div><span className="eyebrow">SAVED LINKS</span><h2>{items.length} links</h2></div>
        </div>
        {items.length ? (
          <div className="saved-links">
            {items.map(item => (
              <div className="saved-link" key={item.id}>
                <span className="link-kind">{item.kind === "subtitle" ? <Captions size={17} /> : <Link2 size={17} />}</span>
                <div>
                  <strong>{item.label}</strong>
                  <span>{[item.language, item.quality, item.server_name].filter(Boolean).join(" · ")}</span>
                  <small>{item.url || "No download URL — hidden from the public website"}</small>
                </div>
                <button className="icon-button danger" onClick={() => remove(item.id)} aria-label="Delete link" disabled={busy}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        ) : <div className="empty-state">No links added for this title yet.</div>}
      </div>
    </div>
  );
}
