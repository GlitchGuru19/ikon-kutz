/**
 * Purpose: Helps visitors add IkonKutz to their phone's home screen, whatever browser they use.
 * Why: A home-screen icon makes rebooking one tap, but each browser does it differently:
 *  - Chrome (Android): one "Add" button.
 *  - Samsung Internet: its own installer is blocked by Google Play Protect ("unsafe app"),
 *    so we never offer the button there and suggest a plain bookmark (star) instead.
 *  - iPhone/iPad: no button exists, so we show the three steps.
 *  - WhatsApp / TikTok / Instagram / Facebook in-app browsers cannot install at all, so we
 *    ask people to open the page in their normal browser first.
 * It is an ordinary card on the home and services pages (not a pop-up), is hidden once the
 * app is installed, and stays hidden for 30 days after the close button.
 */

import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Check, Copy, Share, Smartphone, X } from "lucide-react";

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export type BrowserKind = "samsung" | "ios" | "inapp" | "other";

const SNOOZE_KEY = "ik-install-snooze";
const SNOOZE_DAYS = 30;

/** Works out which kind of browser this is from its user-agent text (pure, so it can be tested). */
export function detectBrowser(ua: string): BrowserKind {
  if (/FBAN|FBAV|Instagram|TikTok|musical_ly|BytedanceWebview|WhatsApp|Line\/|Snapchat|Telegram/i.test(ua)) return "inapp";
  if (/SamsungBrowser/i.test(ua)) return "samsung";
  if (/iPhone|iPad|iPod/.test(ua)) return "ios";
  return "other";
}

function snoozed(): boolean {
  try {
    return Number(localStorage.getItem(SNOOZE_KEY) ?? 0) > Date.now();
  } catch {
    return false;
  }
}

function alreadyInstalled(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function InstallCard() {
  const { pathname } = useLocation();
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [hidden, setHidden] = useState(true);
  const [copied, setCopied] = useState(false);
  const kind = typeof navigator === "undefined" ? "other" : detectBrowser(navigator.userAgent);

  useEffect(() => {
    if (alreadyInstalled() || snoozed()) return;
    setHidden(false);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const onShowPage = pathname === "/" || pathname === "/services";
  // Desktop and other browsers only show the card when the browser offers a real install button.
  const canInstallHere = kind === "other" && event !== null;
  const showHelp = kind === "samsung" || kind === "ios" || kind === "inapp";
  if (hidden || !onShowPage || (!canInstallHere && !showHelp)) return null;

  function snooze() {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_DAYS * 86_400_000));
    } catch {
      /* private mode: just hide for now */
    }
    setHidden(true);
  }

  async function install() {
    if (!event) return;
    await event.prompt();
    const choice = await event.userChoice;
    if (choice.outcome === "accepted") setHidden(true);
    else snooze();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard blocked: the text above still tells them what to do */
    }
  }

  return (
    <aside className="install-card container" aria-label="Add IkonKutz to your home screen">
      <Smartphone size={22} aria-hidden="true" />
      <div className="install-card-text">
        <strong>Book faster next time</strong>
        {canInstallHere ? <span>Add IkonKutz to your home screen.</span> : null}
        {kind === "ios" ? (
          <ol className="install-steps">
            <li>Tap <Share size={14} aria-label="Share" className="install-share" /> Share (bottom or top of the screen)</li>
            <li>Scroll down and tap <em>Add to Home Screen</em></li>
            <li>Tap <em>Add</em></li>
          </ol>
        ) : null}
        {kind === "samsung" ? (
          <span>Tap the <strong>☆ star</strong> at the top to bookmark IkonKutz, so it is one tap away next time.</span>
        ) : null}
        {kind === "inapp" ? (
          <span>Open this page in your browser (Chrome or Safari) from the <strong>⋮</strong> or share menu, then add it to your home screen.</span>
        ) : null}
      </div>
      {canInstallHere ? (
        <button className="button button-primary" type="button" onClick={install}>Add</button>
      ) : null}
      {kind === "inapp" ? (
        <button className="button button-outline install-copy" type="button" onClick={copyLink}>
          {copied ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy link</>}
        </button>
      ) : null}
      <button className="install-close" type="button" onClick={snooze} aria-label="Not now">
        <X size={18} />
      </button>
    </aside>
  );
}
