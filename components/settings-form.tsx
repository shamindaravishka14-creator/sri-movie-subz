"use client";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Save, LoaderCircle, Upload, Image as ImageIcon, Sparkles } from "lucide-react";

type Settings = { site_name?: string; site_tagline?: string; announcement?: string; custom_visual_css?: string; has_logo?: boolean; has_favicon?: boolean };

export function SettingsForm({ initial }: { initial: Settings }) {
  const [siteName, setSiteName] = useState(initial.site_name || "SRI MOVIE CAFE");
  const [tagline, setTagline] = useState(initial.site_tagline || "");
  const [announcement, setAnnouncement] = useState(initial.announcement || "");
  const [visualCss, setVisualCss] = useState(initial.custom_visual_css || "");
  const [logo, setLogo] = useState<File | null>(null);
  const [favicon, setFavicon] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [faviconPreview, setFaviconPreview] = useState("");
  const [hasLogo, setHasLogo] = useState(Boolean(initial.has_logo));
  const [hasFavicon, setHasFavicon] = useState(Boolean(initial.has_favicon));
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [assetBusy, setAssetBusy] = useState<"logo" | "favicon" | null>(null);

  function chooseAsset(kind: "logo" | "favicon", e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    if (!file) return;
    const fileName = file.name.toLowerCase();\n    const validPng = file.type === "image/png" && fileName.endsWith(".png");\n    const validJpg = (file.type === "image/jpeg" || file.type === "image/jpg") && (fileName.endsWith(".jpg") || fileName.endsWith(".jpeg"));\n    if (!validPng && !validJpg) { setError("PNG, JPG හෝ JPEG image එකක් පමණක් තෝරන්න."); e.target.value = ""; return; }
    if (kind === "logo") { setLogo(file); setLogoPreview(URL.createObjectURL(file)); }
    else { setFavicon(file); setFaviconPreview(URL.createObjectURL(file)); }
    setError(""); setMessage("");
  }

  async function uploadAsset(kind: "logo" | "favicon") {
    const file = kind === "logo" ? logo : favicon;
    if (!file) { setError(kind === "logo" ? "Header Logo PNG/JPG එක තෝරන්න." : "Favicon PNG/JPG එක තෝරන්න."); return; }
    setAssetBusy(kind); setError(""); setMessage("");
    try {
      const body = new FormData(); body.append("asset", file);
      const res = await fetch(`/api/admin/settings/assets?type=${kind}`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      if (kind === "logo") { setHasLogo(true); setLogo(null); }
      else { setHasFavicon(true); setFavicon(null); }
      setMessage(kind === "logo" ? "Header Logo uploaded successfully." : "Favicon uploaded successfully.");
    } catch (e) { setError(e instanceof Error ? e.message : "Upload failed."); }
    finally { setAssetBusy(null); }
  }

  async function save(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const res = await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ site_name: siteName, site_tagline: tagline, announcement, custom_visual_css: visualCss }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to save.");
      setMessage("Website settings saved successfully. Visual effects are now applied site-wide.");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save."); }
    finally { setBusy(false); }
  }

  return <>
    <section className="panel settings-form settings-assets">
      <div className="settings-section-heading"><div><span className="eyebrow">BRAND IMAGES</span><h2>Website images</h2><p>Upload your own PNG or JPG files. These images are used directly on the live website.</p></div></div>
      <div className="settings-asset-grid">
        <div className="settings-asset-card">
          <div className="settings-asset-title"><ImageIcon size={18}/><strong>Header Logo</strong></div>
          <div className="settings-logo-preview">{logoPreview || hasLogo ? <img src={logoPreview || "/api/site-assets/logo"} alt="Header logo preview"/> : <span>Logo preview</span>}</div>
          <p className="settings-hint">PNG / JPG · Exact size: <strong>760 × 180 px</strong> · Max 1.5 MB</p>
          <label className="settings-file-label">Choose Logo PNG / JPG<input type="file" accept="*/*" onChange={(e) => chooseAsset("logo", e)}/></label>
          {logo ? <small>{logo.name}</small> : null}
          <button type="button" className="button button-primary" disabled={!logo || assetBusy !== null} onClick={() => uploadAsset("logo")}>{assetBusy === "logo" ? <LoaderCircle className="spin" size={16}/> : <Upload size={16}/>} Upload Header Logo</button>
        </div>
        <div className="settings-asset-card">
          <div className="settings-asset-title"><ImageIcon size={18}/><strong>Favicon</strong></div>
          <div className="settings-favicon-preview">{faviconPreview || hasFavicon ? <img src={faviconPreview || "/api/site-assets/favicon"} alt="Favicon preview"/> : <span>Icon</span>}</div>
          <p className="settings-hint">PNG / JPG · Exact size: <strong>512 × 512 px</strong> · Max 512 KB</p>
          <label className="settings-file-label">Choose Favicon PNG / JPG<input type="file" accept="*/*" onChange={(e) => chooseAsset("favicon", e)}/></label>
          {favicon ? <small>{favicon.name}</small> : null}
          <button type="button" className="button button-primary" disabled={!favicon || assetBusy !== null} onClick={() => uploadAsset("favicon")}>{assetBusy === "favicon" ? <LoaderCircle className="spin" size={16}/> : <Upload size={16}/>} Upload Favicon</button>
        </div>
      </div>
      {message ? <p className="form-success">{message}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}
    </section>
    <form className="panel settings-form" onSubmit={save}>
      <label>Website name<input value={siteName} onChange={(e: ChangeEvent<HTMLInputElement>) => setSiteName(e.target.value)} required maxLength={80}/></label>
      <label>Tagline<input value={tagline} onChange={(e: ChangeEvent<HTMLInputElement>) => setTagline(e.target.value)} maxLength={160}/></label>
      <label>Announcement bar<textarea value={announcement} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setAnnouncement(e.target.value)} rows={3} maxLength={240}/><small>Leave blank to hide the announcement strip.</small></label>
      <div className="settings-section-heading"><div><span className="eyebrow">SITE-WIDE EFFECTS</span><h2><Sparkles size={18} style={{display:"inline",verticalAlign:"-3px"}}/> Custom Visual Code</h2><p>Paste CSS animation code here. It will be applied across the whole website after saving. Example: snowfall, floating particles, seasonal backgrounds and other visual effects.</p></div></div>
      <label>Custom Visual CSS<textarea value={visualCss} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setVisualCss(e.target.value)} rows={14} maxLength={12000} spellCheck={false} placeholder={"/* Paste your CSS animation code here */\n@keyframes snowfall {\n  from { transform: translateY(-10vh); }\n  to { transform: translateY(110vh); }\n}"}/><small>CSS only · Maximum 12,000 characters · Clear this field and save to remove the effect.</small></label>
      <button className="button button-primary" disabled={busy}>{busy ? <LoaderCircle className="spin" size={16}/> : <Save size={16}/>} Save settings</button>
      {message ? <p className="form-success">{message}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}
    </form>
  </>;
}
