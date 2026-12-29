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

    // Adsterra snippets often contain both external and inline scripts.
    // Re-create script nodes so browsers execute them in their original order.
    const parsed = new DOMParser().parseFromString(ad.code, "text/html");
    const appendNode = (source: Node, parent: Node) => {
      if (source instanceof HTMLScriptElement) {
        const script = document.createElement("script");
        for (const attribute of Array.from(source.attributes)) {
          script.setAttribute(attribute.name, attribute.value);
        }
        if (!source.src) script.textContent = source.textContent;
        if (source.src && !source.hasAttribute("async") && !source.hasAttribute("defer")) {
          script.async = false;
        }
        parent.appendChild(script);
        return;
      }
      const clone = source.cloneNode(false);
      parent.appendChild(clone);
      for (const child of Array.from(source.childNodes)) appendNode(child, clone);
    };

    for (const node of Array.from(parsed.body.childNodes)) appendNode(node, host);
    return () => host.replaceChildren();
  }, [ad?.enabled, ad?.code]);

  if (!ad?.enabled || !ad.code.trim()) return null;
  return <div ref={hostRef} className="adsterra-home-placement" aria-label="Advertisement" />;
}
