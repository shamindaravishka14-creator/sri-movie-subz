"use client";
import { useEffect, useState } from "react";
export type AdConfig = { enabled: boolean; code: string; width: number; height: number };
export function AdSlot({ ad, placement }: { ad?: AdConfig; placement: "home" | "poster" | "popup" }) {
  const [showPopup, setShowPopup] = useState(false);
  useEffect(() => {
    if (placement !== "popup" || !ad?.enabled || !ad.code) return;
    let alreadyShown = false;
    try { alreadyShown = window.sessionStorage.getItem("smc-popup-ad-shown") === "1"; } catch {}
    if (alreadyShown) return;
    const timer = window.setTimeout(() => {
      setShowPopup(true);
      try { window.sessionStorage.setItem("smc-popup-ad-shown", "1"); } catch {}
    }, 7000);
    return () => window.clearTimeout(timer);
  }, [placement, ad?.enabled, ad?.code]);
  if (!ad?.enabled || !ad.code.trim()) return null;
  const frame = <iframe className={`ad-frame ad-frame-${placement}`} title={`Advertisement - ${placement}`} srcDoc={`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent}body{display:flex;align-items:center;justify-content:center}img,iframe{max-width:100%}</style></head><body>${ad.code}</body></html>`} sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox" referrerPolicy="strict-origin-when-cross-origin" />;
  if (placement === "popup") return showPopup ? <div className="ad-popup-backdrop" role="dialog" aria-modal="true" aria-label="Advertisement"><div className="ad-popup-card"><div className="ad-popup-heading"><span>ADVERTISEMENT</span><button type="button" onClick={() => setShowPopup(false)} aria-label="Close advertisement">×</button></div><div className="ad-popup-frame" style={{ width: `min(${ad.width}px, calc(100vw - 48px))`, height: `min(${ad.height}px, calc(100vh - 130px))` }}>{frame}</div></div></div> : null;
  return <div className={`ad-slot ad-slot-${placement}`} style={{ width: placement === "poster" ? "100%" : `min(100%, ${ad.width}px)`, height: ad.height, maxWidth: ad.width }}><span className="ad-slot-label">ADVERTISEMENT</span>{frame}</div>;
}
