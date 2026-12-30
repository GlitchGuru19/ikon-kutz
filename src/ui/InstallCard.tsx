/**
 * Purpose: Invites visitors to add IkonKutz to their phone's home screen.
 * Why: A home-screen icon makes rebooking one tap. Android Chrome can install with one button;
 * iPhone Safari has no button, so we show the two steps instead. Nothing appears inside
 * WhatsApp/TikTok in-app browsers (they cannot install) or once the app is already installed.
 * It is an ordinary card in the page (not a pop-up), is shown on the home and services pages
 * only, and stays hidden for 30 days after "Not now".
 */

import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Share, Smartphone, X } from "lucide-react";

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const SNOOZE_KEY = "ik-install-snooze";
const SNOOZE_DAYS = 30;

function snoozed(): boolean {
  try {
    const until = Number(localStorage.getItem(SNOOZE_KEY) ?? 0);
    return until > Date.now();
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

/** iPhone or iPad in real Safari (not Chrome/Firefox on iOS and not an in-app browser). */
function isIosSafari(): boolean {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua);
  const inApp = /FBAN|FBAV|Instagram|TikTok|musical_ly|WhatsApp|Line\/|CriOS|FxiOS|EdgiOS/.test(ua);
  return ios && !inApp && /Safari/.test(ua);
}

export function InstallCard() {
  const { pathname } = useLocation();
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [hidden, setHidden] = useState(true);
  const ios = typeof navigator !== "undefined" && isIosSafari();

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
  if (hidden || !onShowPage || (!event && !ios)) return null;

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

  return (
    <aside className="install-card container" aria-label="Add IkonKutz to your home screen">
      <Smartphone size={22} aria-hidden="true" />
      <div className="install-card-text">
        <strong>Book faster next time</strong>
        {event ? (
          <span>Add IkonKutz to your home screen.</span>
        ) : (
          <span>
            Tap <Share size={14} aria-label="Share" className="install-share" /> then <em>Add to Home Screen</em>.
          </span>
        )}
      </div>
      {event ? (
        <button className="button button-primary" type="button" onClick={install}>Add</button>
      ) : null}
      <button className="install-close" type="button" onClick={snooze} aria-label="Not now">
        <X size={18} />
      </button>
    </aside>
  );
}
