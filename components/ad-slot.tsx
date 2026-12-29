"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type AdConfig = { enabled: boolean; code: string };

function getInitialHeight(code: string) {
  const patterns = [
    /height\s*:\s*["']?(\d{1,4})/i,
    /height\s*=\s*["'](\d{1,4})/i,
  ];

  for (const pattern of patterns) {
    const match = code.match(pattern);
    const height = match ? Number(match[1]) : 0;
    if (Number.isFinite(height) && height >= 40 && height <= 1200) return height;
  }

  return 90;
}

function buildAdDocument(code: string) {
  const styles = [
    "<style>",
    "html,body{margin:0;padding:0;width:100%;min-height:0;background:transparent;}",
    "#site-ad-root{width:100%;min-height:0;display:flex;justify-content:center;align-items:flex-start;flex-wrap:wrap;}",
    "#site-ad-root>*{max-width:100%;}",
    "#site-ad-root iframe,#site-ad-root img,#site-ad-root video{max-width:100%;}",
    "</style>",
  ].join("");

  const monitor = [
    "<script>",
    "(() => {",
    "  const sendSize = () => {",
    "    const root = document.getElementById('site-ad-root') || document.body;",
    "    const height = Math.ceil(Math.max(root?.scrollHeight || 0, root?.getBoundingClientRect().height || 0, document.documentElement?.scrollHeight || 0));",
    "    parent.postMessage({ type: 'site-ad-frame-size', height }, '*');",
    "  };",
    "  const start = () => {",
    "    sendSize();",
    "    if (window.ResizeObserver) {",
    "      const resizeObserver = new ResizeObserver(sendSize);",
    "      resizeObserver.observe(document.documentElement);",
    "      if (document.body) resizeObserver.observe(document.body);",
    "      const root = document.getElementById('site-ad-root');",
    "      if (root) resizeObserver.observe(root);",
    "    }",
    "    if (window.MutationObserver && document.documentElement) {",
    "      const mutationObserver = new MutationObserver(sendSize);",
    "      mutationObserver.observe(document.documentElement, { childList: true, subtree: true, attributes: true, characterData: true });",
    "    }",
    "    window.addEventListener('load', sendSize);",
    "    window.addEventListener('message', (event) => { if (event.data?.type === 'site-ad-measure') sendSize(); });",
    "    setTimeout(sendSize, 100);",
    "    setTimeout(sendSize, 600);",
    "    setTimeout(sendSize, 1500);",
    "  };",
    "  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });",
    "  else start();",
    "})();",
    "</script>",
  ].join("");

  const trimmed = code.trim();
  const isFullDocument = /<!doctype|<html[\s>]/i.test(trimmed);

  if (isFullDocument) {
    let html = trimmed;

    if (/<head[\s>]/i.test(html)) {
      html = html.replace(/<head([^>]*)>/i, (openingTag) => openingTag + styles);
    } else if (/<html[\s>]/i.test(html)) {
      html = html.replace(/<html([^>]*)>/i, (openingTag) => openingTag + "<head>" + styles + "</head>");
    }

    if (/<\/body>/i.test(html)) {
      html = html.replace(/<\/body>/i, monitor + "</body>");
    } else {
      html += monitor;
    }

    return html;
  }

  return [
    "<!doctype html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width, initial-scale=1'>",
    styles,
    "</head><body><div id='site-ad-root'>",
    trimmed,
    "</div>",
    monitor,
    "</body></html>",
  ].join("");
}

export function AdSlot({ ad }: { ad?: AdConfig }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const initialHeight = useMemo(() => getInitialHeight(ad?.code ?? ""), [ad?.code]);
  const srcDoc = useMemo(() => buildAdDocument(ad?.code ?? ""), [ad?.code]);
  const [frameHeight, setFrameHeight] = useState(initialHeight);

  useEffect(() => {
    setFrameHeight(initialHeight);
  }, [initialHeight]);

  useEffect(() => {
    if (!ad?.enabled || !ad.code.trim()) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type !== "site-ad-frame-size") return;

      const nextHeight = Number(event.data.height);
      if (!Number.isFinite(nextHeight) || nextHeight <= 0) return;

      setFrameHeight(Math.min(Math.max(Math.ceil(nextHeight), 40), 1200));
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [ad?.enabled, ad?.code]);

  if (!ad?.enabled || !ad.code.trim()) return null;

  const requestMeasure = () => {
    frameRef.current?.contentWindow?.postMessage({ type: "site-ad-measure" }, "*");
  };

  return (
    <div
      className="sitewide-ad-placement"
      aria-label="Advertisement"
      style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center", padding: "8px 10px", margin: "0 auto 14px", overflow: "visible" }}
    >
      <iframe
        ref={frameRef}
        title="Advertisement"
        srcDoc={srcDoc}
        sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
        referrerPolicy="strict-origin-when-cross-origin"
        scrolling="no"
        onLoad={requestMeasure}
        style={{ display: "block", width: "100%", maxWidth: "1200px", height: frameHeight, border: 0, background: "transparent" }}
      />
    </div>
  );
}
