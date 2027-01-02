"use client";

import { useState } from "react";
import { Share2, Copy, X, Send, Facebook, Linkedin, MessageCircle, Link2, MoreHorizontal } from "lucide-react";

type Props = { title: string; description: string; url: string };

export function ShareMediaButton({ title, description, url }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareText = `${title} - Sinhala Subtitles | SRI MOVIE CAFE`;
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(shareText);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy this movie link:", url);
    }
  }

  async function shareMore() {
    if (navigator.share) {
      try {
        await navigator.share({ title: shareText, text: description || shareText, url });
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          await copyLink();
        }
      }
    } else {
      await copyLink();
    }
  }

  function openShare(target: string) {
    window.open(target, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <button type="button" className="button button-outline" onClick={() => setOpen(true)} aria-label={`Share ${title}`}>
        <Share2 size={16} /> Share
      </button>
      {open ? (
        <div className="share-picker-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}>
          <section className="share-picker" role="dialog" aria-modal="true" aria-labelledby="share-picker-title">
            <div className="share-picker-heading">
              <div><span>SHARE MOVIE</span><h2 id="share-picker-title">Share with friends</h2></div>
              <button type="button" className="share-picker-close" onClick={() => setOpen(false)} aria-label="Close share options"><X size={20} /></button>
            </div>
            <p className="share-picker-subtitle">{title}</p>
            <div className="share-picker-grid">
              <button type="button" onClick={() => openShare(`https://wa.me/?text=${encodeURIComponent(shareText + "\n" + url)}`)}><span className="share-app-icon share-whatsapp">W</span><b>WhatsApp</b></button>
              <button type="button" onClick={() => openShare(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`)}><span className="share-app-icon share-facebook">f</span><b>Facebook</b></button>
              <button type="button" onClick={() => openShare(`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`)}><span className="share-app-icon share-telegram"><Send size={22} /></span><b>Telegram</b></button>
              <button type="button" onClick={() => openShare(`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`)}><span className="share-app-icon share-x">𝕏</span><b>X / Twitter</b></button>
              <button type="button" onClick={() => openShare(`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`)}><span className="share-app-icon share-linkedin">in</span><b>LinkedIn</b></button>
              <button type="button" onClick={() => openShare(`https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedText}`)}><span className="share-app-icon share-reddit">r/</span><b>Reddit</b></button>
              <button type="button" onClick={() => openShare(`https://pinterest.com/pin/create/button/?url=${encodedUrl}&description=${encodedText}`)}><span className="share-app-icon share-pinterest">P</span><b>Pinterest</b></button>
              <button type="button" onClick={() => openShare(`mailto:?subject=${encodedText}&body=${encodeURIComponent(shareText + "\n" + url)}`)}><span className="share-app-icon share-email">✉</span><b>Email</b></button>
            </div>
            <button type="button" className="share-more-button" onClick={shareMore}><MoreHorizontal size={19} /> More apps on this device</button>
            <button type="button" className="share-copy-button" onClick={copyLink}><Link2 size={17} /> {copied ? "Link copied!" : "Copy movie link"} <Copy size={16} /></button>
            <p className="share-picker-note">The movie link is included in the share message. It won't be sent as a separate message.</p>
          </section>
        </div>
      ) : null}
    </>
  );
}
