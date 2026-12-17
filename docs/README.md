# IkonKutz Frontend — UI Prototype

This iteration is a customer-facing, one-barber booking website built with React, Vite, and TypeScript.

## Stack

- React + Vite + TypeScript
- React Router
- Plain CSS (no Tailwind or component framework)
- Lucide React icons
- Motion for subtle section and booking-step transitions
- pnpm for package management

## Setup

```bash
pnpm add lucide-react motion
pnpm install
pnpm dev
```

Open the local URL printed by Vite.

## Public routes

- `/` — homepage, barber introduction, service preview
- `/services` — complete service menu
- `/book` — five-stage demo booking flow

## UI-only scope

- Public customer routes use local sample data from `src/data/demoData.ts`.
- No API calls, authentication, analytics, booking persistence, email, SMS, or WhatsApp messages are active in this iteration.
- The final confirmation is illustrative and does not reserve a real appointment.
- Booked slots are fake examples so the unavailable state can be reviewed.

## Replace before launch

Update the sample service prices and menu descriptions, barber rating, location, opening days and hours, experience statistics, WhatsApp URL, Instagram URL, and hero photograph with verified business information. Do not publish the sample profile figures as real claims.

The visual tokens and UI rules are documented in the repository-root `DESIGN.md`. Product purpose, user context, and iteration constraints are in `PRODUCT.md`.
