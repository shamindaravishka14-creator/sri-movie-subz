"use client";
import { useEffect, useRef } from "react";

export type AdConfig = { enabled: boolean; code: string };

export function AdSlot({ ad }: { ad?: AdConfig }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    host.replaceChildren();
    if (!ad?.enabled || !ad.code.trim()) return;

    // Adsterra's iframe-format snippet may use document.write() to create
    // its actual ad iframe. Since this code is loaded after React hydration,
    // route those writes into this ad slot instead of the page document.
    const originalWrite = document.write;
    const originalWriteln = document.writeln;
    let pendingExternalScripts = 0;
    let restored = false;

    const restoreDocumentWrite = () => {
      if (restored) return;
      restored = true;
      document.write = originalWrite;
      document.writeln = originalWriteln;
    };

    const writeIntoSlot = (...parts: string[]) => {
      if (!host.isConnected) return;
      host.insertAdjacentHTML("beforeend", parts.join(""));
    };

    document.write = (...parts: string[]) => writeIntoSlot(...parts);
    document.writeln = (...parts: string[]) => writeIntoSlot(...parts.map((part, index) =>
      index === parts.length - 1 ? part + "\\n" : part
    ));

    const parsed = new DOMParser().parseFromString(ad.code, "text/html");

    const appendNode = (source: Node, parent: Node) => {
      if (source instanceof HTMLScriptElement) {
        const script = document.createElement("script");
        for (const attribute of Array.from(source.attributes)) {
          script.setAttribute(attribute.name, attribute.value);
        }

        if (source.src) {
          pendingExternalScripts += 1;
          script.async = false;
          script.addEventListener("load", () => {
            pendingExternalScripts -= 1;
            if (pendingExternalScripts === 0) restoreDocumentWrite();
          }, { once: true });
          script.addEventListener("error", () => {
            pendingExternalScripts -= 1;
            if (pendingExternalScripts === 0) restoreDocumentWrite();
          }, { once: true });
        } else {
          script.textContent = source.textContent;
        }

        parent.appendChild(script);
        return;
      }

      const clone = source.cloneNode(false);
      parent.appendChild(clone);
      for (const child of Array.from(source.childNodes)) appendNode(child, clone);
    };

    for (const node of Array.from(parsed.body.childNodes)) appendNode(node, host);
    if (pendingExternalScripts === 0) restoreDocumentWrite();

    return () => {
      restoreDocumentWrite();
      host.replaceChildren();
    };
  }, [ad?.enabled, ad?.code]);

  if (!ad?.enabled || !ad.code.trim()) return null;
  return <div ref={hostRef} className="adsterra-home-placement" aria-label="Advertisement" />;
}
