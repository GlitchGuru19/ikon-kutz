# Design System

## Surface Modes

- **Home and service discovery:** Persuade. The page must establish trust in one barber and lead directly to the booking action.
- **Booking flow:** Operate. The interface prioritizes clear state, fast selection, and reliable mobile form interaction.

## Visual Direction

A friendly premium neighbourhood barbershop expressed as a clean, bright booking experience. The physical scene is a customer opening a social link on a phone, often in daylight, and making a quick appointment decision. The page should feel welcoming and considered, with the confidence of a well-kept local business rather than a large corporate salon or a booking marketplace.

The visual language uses generous breathing room, left-aligned editorial headings, simple service rows, fine divider lines, clear booking states, and restrained surfaces. Avoid cards nested inside cards, decorative gradients, glass effects, and unnecessary motion.

## Colour Tokens

Use these exact colour values throughout the interface. Do not introduce additional accent colours.

| Token | Value | Role |
|---|---|---|
| `--bg` | `#F4F7F9` | Main page background |
| `--surface` | `#FFFFFF` | Content and form surfaces |
| `--surface-2` | `#E8EFF4` | Quiet section backgrounds and secondary surfaces |
| `--navy` | `#16324A` | Headings, header, footer, strong text |
| `--blue` | `#2F6F9F` | Primary actions, selected service and time |
| `--blue-dark` | `#245A82` | Primary action hover state |
| `--blue-soft` | `#DCE9F2` | Selected service backgrounds and soft emphasis |
| `--text` | `#1B2A36` | Body text |
| `--muted` | `#687A88` | Secondary text |
| `--line` | `#D6E0E8` | Dividers and control borders |
| `--booked` | `#E3E8EC` | Booked time background |
| `--booked-text` | `#93A3AF` | Booked time label and text |
| `--success` | `#4E8A67` | Confirmation status |

## Typography

- Display: **Newsreader**, weight 500–700, used for large headings and section titles. It gives the barber brand a confident editorial voice without making controls feel decorative.
- Interface and body: **Manrope**, weight 400–700, used for paragraphs, labels, navigation, prices, buttons, and form controls.
- Fallbacks: Georgia for display and a system sans-serif stack for body text.
- Use strong size contrast between the hero heading and supporting text, compact line-height for headings, and comfortable line-height for body copy.

## Layout and Spacing

- Mobile-first layout with a restrained content width of approximately 1,160px on desktop.
- The mobile header remains sticky and keeps the booking action visible.
- Keep content left-aligned and use clear vertical rhythm. Headings receive more space above than below.
- Prefer thin horizontal dividers to repeated bordered cards.
- Service items are list rows; booking choices are direct controls rather than nested cards.
- Booking content becomes a two-column layout on wide screens, while the mobile flow remains a single readable column.

## Components

- Buttons use a modest 6px radius and a clear primary/secondary hierarchy. Primary actions use `--blue` with white text.
- Form fields use white surfaces, visible `--line` borders, and blue focus treatment.
- Selected services use `--blue-soft`; selected time uses solid `--blue` with white text.
- Booked times use `--booked` and `--booked-text`, remain visible, show a strikethrough time, and are disabled.
- Service and footer content use dividers instead of card grids.
- Icons come from Lucide React with a consistent 1.8px stroke weight. Do not use emoji or decorative glyphs.

## Motion

Use Motion only for subtle fade-up entrances on primary page sections and short booking-step transitions. Motion should be calm and quick, must not delay interaction, and must respect reduced-motion preferences. No bouncing, playful spring effects, or decorative hover choreography.

## Responsive Behaviour

- Design for 320px-wide phones first.
- Keep the booking step indicator readable, show all seven date choices, and use a compact two- or three-column time grid as the viewport permits.
- Preserve clear touch targets and place the primary booking action near the bottom of the mobile flow.
- On desktop, widen the booking layout and give the booking summary its own column without changing the step order.

## Data Integrity

The current visual iteration intentionally uses sample service prices, sample profile metrics, and fake booked slots. These must remain clearly identified as demo values and must be replaced with verified barber information before production launch. The confirmation screen must state that it is a demo and does not reserve a real appointment.
