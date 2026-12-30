/**
 * Purpose: Draws a shareable price list picture (1080 x 1920, the WhatsApp status / TikTok story size).
 * Why: The barber can post his current prices in two taps. The picture is drawn on the phone
 * from his live services, so it always matches the booking page. Nothing is uploaded anywhere.
 */

import { kwacha } from "@/lib/money";
import type { Service } from "@/lib/services";

const W = 1080;
const H = 1920;
const NAVY = "#16324A";
const BLUE_SOFT = "#8FB8D6";
const DISPLAY = '"Newsreader Variable", "Newsreader", Georgia, serif';
const BODY = '"Manrope Variable", "Manrope", system-ui, sans-serif';
export const MAX_CARD_SERVICES = 8;

function drawScissors(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  const k = size / 64;
  ctx.save();
  ctx.translate(cx - 32 * k, cy - 32 * k);
  ctx.scale(k, k);
  ctx.lineCap = "round";
  ctx.lineWidth = 4;
  const blade = (angle: number, colour: string) => {
    ctx.save();
    ctx.translate(32, 32);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.translate(-32, -32);
    ctx.strokeStyle = colour;
    ctx.beginPath();
    ctx.moveTo(32, 32); ctx.lineTo(56, 32);
    ctx.moveTo(32, 32); ctx.lineTo(16, 32);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(11, 32, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };
  blade(-17, "#FFFFFF");
  blade(17, BLUE_SOFT);
  ctx.restore();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) out = out.slice(0, -1);
  return `${out.trimEnd()}…`;
}

/** Cheapest first, so the list reads like a menu. */
export function cardServices(services: Service[]): Service[] {
  return services
    .filter((s) => s.is_active)
    .sort((a, b) => a.price - b.price || a.name.localeCompare(b.name))
    .slice(0, MAX_CARD_SERVICES);
}

export async function makePriceCard(services: Service[], bookingHost: string): Promise<Blob> {
  // Make sure the site fonts are ready before drawing, or the picture would use a plain fallback.
  await Promise.all([
    document.fonts.load(`600 80px ${DISPLAY}`),
    document.fonts.load(`700 40px ${BODY}`),
    document.fonts.load(`500 30px ${BODY}`),
  ]).catch(() => undefined);

  const list = cardServices(services);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser cannot draw the picture.");

  // Background
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#1B3E5C");
  grad.addColorStop(1, NAVY);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Header
  drawScissors(ctx, W / 2, 240, 150);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `600 120px ${DISPLAY}`;
  ctx.fillText("IkonKutz", W / 2, 440);
  ctx.fillStyle = BLUE_SOFT;
  ctx.font = `600 34px ${BODY}`;
  ctx.fillText("BARBER  ·  RIVERSIDE, KITWE", W / 2, 505);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `600 64px ${DISPLAY}`;
  ctx.fillText("Price list", W / 2, 640);
  ctx.strokeStyle = "rgba(255,255,255,0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, 685);
  ctx.lineTo(W - 140, 685);
  ctx.stroke();

  // Services: spread the rows over the free space, with a sensible maximum row height.
  const top = 740;
  const bottom = 1560;
  const rowH = Math.min(150, Math.floor((bottom - top) / Math.max(list.length, 1)));
  const startY = top + Math.max(0, ((bottom - top) - rowH * list.length) / 2);
  list.forEach((service, i) => {
    const y = startY + i * rowH + rowH / 2;
    ctx.textAlign = "left";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 46px ${BODY}`;
    ctx.fillText(fitText(ctx, service.name, 600), 120, y - 4);
    ctx.fillStyle = BLUE_SOFT;
    ctx.font = `500 30px ${BODY}`;
    ctx.fillText(`${service.duration_minutes} min`, 120, y + 40);
    ctx.textAlign = "right";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `600 66px ${DISPLAY}`;
    ctx.fillText(kwacha(service.price), W - 120, y + 18);
    if (i < list.length - 1) {
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(120, y + rowH / 2);
      ctx.lineTo(W - 120, y + rowH / 2);
      ctx.stroke();
    }
  });

  // Footer call to action
  ctx.textAlign = "center";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `600 58px ${DISPLAY}`;
  ctx.fillText("Fresh Cuts. Booked in 30 seconds.", W / 2, 1685);
  ctx.fillStyle = BLUE_SOFT;
  ctx.font = `700 40px ${BODY}`;
  ctx.fillText(`Book online: ${bookingHost}`, W / 2, 1770);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not make the picture."))), "image/png"),
  );
}
