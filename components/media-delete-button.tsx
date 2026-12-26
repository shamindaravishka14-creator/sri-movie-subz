"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Trash2 } from "lucide-react";

type Props = { mediaId: string; title: string };

export function MediaDeleteButton({ mediaId, title }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function removeTitle() {
    const confirmed = window.confirm(
      `Delete "${title}" from the media library? This also removes its seasons, episodes, subtitle links and related records. This action cannot be undone.`
    );
    if (!confirmed) return;

    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/media/${encodeURIComponent(mediaId)}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to delete this title.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to delete this title.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span style={{ display: "inline-flex", flexDirection: "column", gap: 4, alignItems: "flex-start" }}>
      <button type="button" className="button button-outline" onClick={removeTitle} disabled={busy} aria-label={`Delete ${title}`}>
        {busy ? <LoaderCircle className="spin" size={14} /> : <Trash2 size={14} />}
        {busy ? "Deleting..." : "Delete"}
      </button>
      {error ? <small role="alert" style={{ color: "#f18d91", maxWidth: 180 }}>{error}</small> : null}
    </span>
  );
}
