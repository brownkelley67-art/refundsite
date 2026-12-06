# RefundHans design direction

## Product and audience

RefundHans provides plain-language guidance for people affected by online scams. The site should help visitors slow down, protect accounts, preserve evidence, and find official reporting or payment-dispute channels. It must not imply that funds can be recovered or that a case has been filed when no case system is connected.

## Visual direction

The selected direction is **calm editorial**: quiet, readable, and non-alarmist for people arriving under stress.

- **Type:** Georgia-family serif for headlines and quotations; Segoe UI/system sans for navigation, body copy, and controls. The pairing uses installed system fonts to avoid third-party font requests and loading shifts.
- **Color:** warm paper (`#f8f3eb`), surface (`#fffdf9`), ink (`#2b2520`), muted ink (`#655c53`), line (`#d8cdbf`), and one rust action color (`#91472f`). Rust marks links/actions; the palette avoids decorative status colors.
- **Shape:** mostly square-cornered controls and photo edges, with restrained 4–8px control rounding. Section hierarchy comes from rules, columns, and whitespace rather than a stack of rounded cards.
- **Spacing:** a 4px-based rhythm using Tailwind spacing (`4`, `6`, `8`, `12`, `16`, `20`, `24`, `32`) with wider section breaks when the content changes.
- **Motion:** color and underline feedback only where useful. Reduced-motion preferences disable smooth scrolling and transitions.
- **Images:** use relevant stock photography as context, not as evidence or as a stand-in for a customer. Review cards use no stock portraits.

## Content rules

- Use direct instructions and name the actual next step.
- Do not publish unsupported recovery guarantees, case counts, fees, security claims, or outcome statistics.
- Clearly say when a form, newsletter, or case tracker is only a front-end preview.
- Keep reviews only when supplied and approved by the business; outcomes vary.

## Assets and implementation notes

No official logo, licensed brand font, product screenshots, or Open Graph image was supplied. The wordmark is typeset text; the favicon is a simple RefundHans monogram in the selected palette. The current stock images are externally hosted by Unsplash and should be replaced or self-hosted if the business needs image provenance, guaranteed availability, or tighter privacy controls.
