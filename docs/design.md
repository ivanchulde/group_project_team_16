# Design plan — RFID 911 Access Management

Written record of the design decisions agreed during the Week 3 team meeting. The
tokens are implemented in `app/globals.css`; this document explains the decisions so
the whole team builds the Week 04 screens consistently.

## Visual identity

The application uses the **Servicio Integrado de Seguridad ECU 911** institutional
identity. The palette was taken from the official logo (`public/logo.png`) so the UI
matches the organization the system is built for.

### Palette

| Token | Hex | Role |
| --- | --- | --- |
| `--ecu-red` / `--primary` | `#E12921` | Institutional red. Primary buttons, badges, icons, focus rings. |
| `--primary-dark` | `#AD1F18` | Hover/pressed state and dark accents. |
| `--primary-light` | `#FDECEA` | Soft backgrounds, hero gradient, text selection. |
| `--ecu-gray` | `#858585` | Institutional gray from the logo. |
| `--accent` | `#EDEDED` | Light gray for labels and details on dark surfaces. |
| `--background` | `#F8FAFC` | Page background. |
| `--surface` | `#FFFFFF` | Cards, panels and inputs. |
| `--foreground` | `#0F172A` | Body text and dark section backgrounds. |
| `--muted` | `#5B6167` | Secondary text and descriptions. |
| `--border` | `#E2E8F0` | Dividers and card outlines. |

**Rule for implementation:** components use semantic Tailwind classes generated from
these tokens (`bg-primary`, `text-muted`, `ring-border`, `bg-surface`, etc.). Raw hex
values are not used in components so a palette change only touches `globals.css`.

### Typography

- **Font family:** Geist Sans (`--font-sans`), with Arial/Helvetica/sans-serif fallback.
- **Hierarchy:**
  - `h1` — `text-4xl` / `sm:text-5xl`, `font-bold`, tight tracking (hero title).
  - `h2` — `text-2xl` / `sm:text-3xl`, `font-bold` (section titles).
  - `h3` — `text-lg`, `font-semibold` (card titles).
  - Body — `text-sm` / `text-base`, `leading-6` or `leading-8`.
  - Eyebrows/labels — `text-xs`, `font-semibold`, `uppercase`, `tracking-wider`.
- `html { scroll-behavior: smooth; }` for in-page navigation.
- Links inherit color and have no underline by default; interactive elements transition
  in `0.2s ease`.

## Layout and spacing conventions

- **Container:** `mx-auto max-w-6xl px-4 sm:px-6` — one consistent content width for
  header, main sections and footer.
- **Vertical rhythm:** sections use `py-16` (`sm:py-24` for the hero).
- **Grid:** `grid gap-5 sm:grid-cols-2 lg:grid-cols-3` for card collections; `md:grid-cols-3`
  for the access-rules section.
- **Cards:** `rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border`; hover lifts
  `-translate-y-0.5` with a stronger shadow.
- **Pills/buttons:** `rounded-full px-6 py-3 text-sm font-semibold`; icon tiles use
  `rounded-xl`, icon badges `rounded-full`.
- **Focus states:** every link/button includes `focus-visible:outline-none` plus a
  `focus-visible:ring-2 focus-visible:ring-primary/40` ring with offset.
- **Dark sections:** `bg-foreground text-white` with `bg-white/5` cards and
  `ring-white/10` outlines (used for the access-rules section and footer).

## Component conventions

- Server Components by default; `'use client'` only for interactivity (nav active state,
  forms, dialogs, tables with client-side filtering).
- Reusable UI lives in `app/components/`; forms in `app/components/forms/`.
- Shared domain types in `lib/types.ts`; database access in `lib/db.ts`.
- Repeated status values use one `StatusBadge` with the states: active/inactive,
  accepted/rejected, and `area_denied`.

## Accessibility

- Meaningful `alt` text for the ECU 911 logo and any data imagery.
- `aria-hidden="true"` on decorative SVGs.
- Visible keyboard focus rings on all interactive elements.
- Color is never the only signal: access outcomes also show text labels.
