# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary users are customers of one independent barber. Most discover the booking page through WhatsApp or Instagram and use a mobile phone. They want to choose a service, find a suitable time, and leave their name and phone number in under 60 seconds.

The barber is the sole service provider. This is not a marketplace and customers are not choosing between multiple barbers.

## Product Purpose

IkonKutz is a direct booking website for one barber. It lets customers understand the available services and prices, see appointment availability for the next seven days, and submit their preferred booking details without creating an account.

Success means that a customer arriving from a social link can understand the offer immediately and complete the booking flow quickly on a phone.

## Positioning

A direct, one-to-one booking experience for a single neighbourhood barber. It removes the need to coordinate the appointment manually through a long WhatsApp conversation while keeping the relationship between the customer and the barber direct.

## Operating Context

Customers usually arrive from a WhatsApp or Instagram link, often while using a phone and with limited time. They need clear service names, durations, Kwacha prices, visible booked and available times, and a short name-and-phone form. The booking interface presents the next seven calendar days.

## Capabilities and Constraints

- The current iteration is UI-only and uses local, illustrative data.
- The public customer experience must not call Supabase, Clerk, Resend, Upstash, PostHog, Sentry, or the existing application API.
- No account creation or login is required for the demo booking flow.
- The booking flow contains five stages: service, date, time, customer details, and confirmation.
- The time grid displays all slots from 08:00 through 17:30. Slots advance by 45 minutes through 17:00, with 17:30 shown as the explicit final closing-time slot because 17:30 does not fall on the same 45-minute cadence from 08:00.
- Booked slots remain visible, disabled, and labelled. They are not hidden from the customer.
- A successful demo submission changes the UI to a confirmation screen only. It does not reserve a real appointment, contact the barber, persist data, or send a notification.
- Service prices and barber profile figures in the current demo are sample values. They must be replaced with verified values before launch.
- The barber's exact location, opening days, rating, experience, completed-cut count, WhatsApp number, Instagram profile, and real service prices have not been supplied and remain open decisions.
- Currency is displayed in Zambian Kwacha using the `K` prefix.
- The implementation uses React, TypeScript, Vite, plain CSS, Lucide icons, and Motion. The project is managed with pnpm.

## Brand Commitments

- Product name already present in the repository: IkonKutz.
- One barber only; avoid marketplace language, barber discovery, and multi-provider comparison.
- Brand feeling: friendly premium neighbourhood barbershop; clean, calm, trustworthy, warm, and welcoming rather than corporate or flashy.
- Voice should be direct, helpful, and reassuring.
- Avoid purple or blue gradients, glassmorphism, excessive pill buttons, emoji icons, generic AI-template layouts, and nested cards.

## Evidence on Hand

The repository contains an existing Vite/React/TypeScript frontend and the IkonKutz product name. No verified barber portrait, shop photography, customer testimonials, customer ratings, confirmed address, contact details, or verified performance figures were supplied. The hero photo area is therefore a clearly marked placeholder. Menu and barber profile figures are illustrative demo content, not claims.

## Product Principles

1. Keep the experience about one barber and a direct customer relationship.
2. Make the first action obvious and make the booking path short enough for a mobile visit.
3. Show availability honestly, including booked times.
4. Ask only for the details needed to identify and contact the customer.
5. Never present illustrative demo data as verified business information.

## Accessibility & Inclusion

The customer flow should support keyboard navigation, visible focus states, descriptive labels, disabled-state communication, readable contrast, and touch targets suitable for mobile use. Form fields should use appropriate autocomplete and telephone input hints.
