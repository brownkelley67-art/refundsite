# Design audit

The original findings below refer to the pre-refresh version at `e26fc67`. The refresh replaces those elements with the calm editorial system in `DESIGN.md`. Current line references refer to this branch after the routed-page redesign.

| Area | Original finding | Resolution |
| --- | --- | --- |
| Color and effects | `src/App.jsx:95` used a translucent, blurred header; `src/App.jsx:192-202` layered a gradient over the hero and displayed floating refund/status panels; `public/favicon.svg:1` used a vivid purple mark and blurred color effects. | Replaced with a solid paper header (`src/App.jsx:93`), a contextual photo and caption (`src/App.jsx:185`), and a rust monogram favicon. Shared colors are centralized in `src/index.css:3-13`. |
| Typography | `src/index.css:4` selected Inter as the site-wide face. | `src/index.css:12-14` now pairs a Georgia-family display face with a system sans for body and controls. |
| Layout and components | `src/App.jsx:194-202` used floating, rounded cards and shadows to imply a live refund process; the original refund-category cards appeared at `src/App.jsx:208-234`. | Removed the simulated transaction UI. Pages now use editorial columns, rules, and numbered steps, for example `src/Pages.jsx:103-121`. Review portraits were removed; reviews are text-only in `src/App.jsx:348-367`. |
| Copy and claims | `src/App.jsx:184-185` claimed privacy and no upfront fee; `src/App.jsx:196,202` showed a made-up refund amount and status; `src/App.jsx:245-247` promised account connections, automated claims, and payouts; `src/App.jsx:271,279` included an unsupported user count and generic testimonial. `index.html:7-8` used outdated refund-service metadata. | Replaced with specific guidance and explicit limits, including the hero at `src/App.jsx:159-162`, `src/Pages.jsx:40,98,195-199`, and route metadata in `src/App.jsx:15-44`; `index.html:8-12` now describes the actual site. Five user-supplied reviews and ratings, confirmed by the user, remain at `src/App.jsx:348-352`. |
| Imagery | `src/App.jsx:15-22,265-269` used generic stock images, including stock portraits, beside unsupported social proof. | Portraits and the social-proof count were removed. The homepage hero, About, and Services pages use contextual stock photos at `src/App.jsx:186,188-200` and `src/Pages.jsx:31-33,80-82`; they are not presented as customer evidence. The two supporting hero images load lazily. |
| Boilerplate | `README.md:1` was the default “React + Vite” heading; `public/favicon.svg:1` was a generated decorative mark; the original title and description were generic/out of date at `index.html:7-8`. | Replaced the README, favicon, title, description, and Open Graph text. Removed unused starter assets and styles. Current metadata is in `index.html:3-12`, with route-specific titles and descriptions in `src/App.jsx:15-44`. |

## Current source scan

The requested searches found no remaining gradient utilities or declarations, blur/glass effects, purple/indigo defaults, prohibited promotional phrases, generic “Learn more” / “Get started” calls to action, default Vite branding, or console logging in the application source. The word “unlock” remains only inside James Whitaker’s user-provided review at `src/App.jsx:352`; it is not used as promotional copy. The `placeholder` match at `src/App.jsx:445` is the email input’s HTML placeholder attribute.

The review section retains names and ratings because the user supplied and confirmed them as genuine. No stock portraits accompany them. The newsletter and contact form remain previews, and case tracking is not connected; their copy states this.

## Needs human input

- Official logo and confirmation that the selected rust-and-paper palette and system-font pairing match the intended brand.
- Approved, licensed photography or product screenshots if the business has assets to replace the current Unsplash images.
- An Open Graph image.
- A real support inbox, form submission destination, and case-tracking integration if those features are intended to work.
- Continued confirmation that the published review text, names, and ratings are authorized and current.
- Any verified organization details, outcome statistics, customer logos, awards, or press mentions before adding them.

## Remaining risks and verification limits

- The five contextual photo placements load from Unsplash (`src/App.jsx:186,188,195`; `src/Pages.jsx:32,81`). Their availability, licensing/provenance, and third-party request/privacy implications have not been independently verified.
- No browser or screenshot tool was available, so mobile, tablet, and desktop layouts could not be visually inspected. Accessibility and responsive styling were checked in source, not by rendered-page testing.
- The contact, newsletter, and case lookup are not connected to backend services; the site discloses these limits.
