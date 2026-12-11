---
name: "SafeLocal — Warm Trust & Empowerment"
description: "Design system for SafeLocal, a women-first solo travel platform connecting women travellers with verified local Guardian-hosts across India."
---

## Overview

SafeLocal is a women-first solo travel platform in India built around the tagline *"Explore like a local, with a local looking out for you."* The interface balances **warm hospitality** with **calm, high-clarity safety assurance**. Rather than clinical security software or loud travel marketplaces, SafeLocal uses a tactile editorial warmth—sunlit sandstone surfaces, deep plum authority, terracotta action cues, emerald verification, and reserved crimson strictly for SOS simulation controls.

- **Target Audience:** Solo women travellers exploring Indian cities (starting with Jaipur), local women Guardian-hosts, and SafeLocal trust & safety administrators.
- **Design Style:** Warm Editorial Modernism — generous breathing room, crisp typographic hierarchy, tonal surface layering, and unmistakable safety-state clarity.
- **Safety & Privacy Mandates:**
  - All SOS screens and controls must display a `DEMO / SIMULATION MODE` badge and the disclaimer: *"Demo workflow only — not a substitute for 112 or emergency services."*
  - Never expose raw phone numbers, ID document URLs, or emergency contacts publicly (always mask contacts and gate admin ID viewers).
  - Show verified badges (`Verified Guardian-Host`) strictly on approved hosts.

## Colors

The palette preserves SafeLocal's five core brand colors verbatim and pairs them with tonal spreads for accessible containers, borders, and text contrast:

- **Warm Neutral (`#FAF8F5`):** Sunlit sandstone page ground that feels calm and inviting.
- **Deep Plum (`#3B1F47`):** Primary brand anchor for navigation, headings, and high-trust actions.
- **Terracotta (`#E05A47`):** Warm, energetic CTA accent for primary booking and discovery actions.
- **Emerald (`#1F8A5B`):** Reserved for verified Guardian-Host badges and positive confirmation states.
- **SOS Crimson (`#C92A2A`):** Strictly reserved for SOS Demo triggers, active SOS banners, and critical alerts—never used decoratively.

```yaml
colors:
  primary: "#3B1F47"
  on-primary: "#FFFFFF"
  primary-container: "#F8D8FF"
  on-primary-container: "#2B0F37"
  primary-tint: "#FEEBFF"
  secondary: "#E05A47"
  on-secondary: "#1E1E1E"
  secondary-container: "#FFEDEA"
  on-secondary-container: "#680200"
  verified: "#1F8A5B"
  on-verified: "#0C0C0C"
  verified-container: "#C0FFD7"
  on-verified-container: "#003921"
  sos: "#C92A2A"
  on-sos: "#FFFFFF"
  sos-container: "#FFDAD6"
  on-sos-container: "#410003"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#451A03"
  surface: "#FAF8F5"
  surface-lowest: "#FFFFFF"
  surface-low: "#F2F0ED"
  surface-container: "#ECE9E4"
  surface-high: "#E4E2DF"
  on-surface: "#1B1C1A"
  on-surface-variant: "#4C444D"
  outline: "#787078"
  outline-variant: "#DED9D3"
```

## Typography

SafeLocal uses **Plus Jakarta Sans** across display, headline, title, body, and label roles for its open geometric clarity and warm proportions, paired with **Spline Sans Mono** for OTP codes, booking references, timestamps, and SOS timers (`tabular-nums`).

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 52px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The web app targets **Desktop (1440px)** with a centered `1280px` max-width container (`24px`–`32px` page padding, 12-column CSS grid) and **Mobile Web (390px)** with single-column stacking, `16px` horizontal padding, and a collapsible top navigation drawer. Spacing follows a strict `4px` / `8px` rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on tonal contrast (`surface` `#FAF8F5` → `surface-lowest` `#FFFFFF` cards → `surface-low` `#F2F0ED` subtle wells) paired with crisp `1px` `outline-variant` (`#DED9D3`) borders. Sticky booking cards, modals, and drawers use soft plum-tinted ambient shadows rather than heavy drop shadows.

## Shapes

Rounded corners feel approachable and calm: pills (`9999px`) for status badges, trust pills, and filter chips; `10px`–`12px` for buttons and inputs; `16px`–`24px` for experience cards, hero panels, and modals.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are calm, responsive, and restrained—animating only `transform`, `opacity`, and color. Nothing loops decoratively.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, trustworthy, calm, empowering, and clear. Avoid alarmist or patronizing language.
- **Capitalisation:** Sentence case for headings, labels, and buttons; Title Case for brand/portal names (SafeLocal, Guardian-Host).
- **Currency & Locale:** Indian Rupees formatted with `₹` and Indian comma grouping where applicable (e.g., `₹1,450`, `₹2,800`), sample city **Jaipur**.
- **Action Labels:** Verb-led and specific (`Request Booking`, `Generate Itinerary`, `I'm Safe / Resolve`, `Approve Application`).
- **States:** Every list, table, and card grid supports clear empty, loading, and inline error states with a constructive next action.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
