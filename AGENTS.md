<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes. APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Writing style

Never use em dashes, en dashes, or double hyphens in user-facing copy, metadata, code comments, or commit messages. Rewrite with commas, periods, parentheses, colons, or middle dots instead. CSS custom properties (`--var-name`) and CLI flags are the only exceptions since they are syntax.

## Portfolio Design & Optimization Principles (joehsia.com)

These 13 principles govern all design, copy, interaction, engineering, and weekly analytics reviews for `www.joehsia.com`.

1. **Keynote Pacing & Progressive Disclosure**: One focused point per viewport, sequenced as a story arc (Hook -> Scale & Trajectory -> Leadership POV -> Shipped Proof -> Contact). Design for layered attention: what I did in 3 seconds, why it mattered in 8 seconds, and how I led it in 20 seconds. Eliminate redundancy across headlines, descriptions, and impact metrics.
2. **Editorial Art Direction & Visual Rhythm**: Every chapter should feel individually art directed while maintaining a cohesive visual identity. Alternate visual compositions and light/dark tonal transitions intentionally across consecutive company slides so each chapter matches its product artifacts without breaking scanability.
3. **Distinctive & Enduring Visual Identity**: Rooted in Swiss editorial precision, contemporary Japanese minimalism, and understated luxury. Use a restrained monochromatic palette with one purposeful accent color. Zero "AI slop" chrome: no boxed cards around prose, stacked divider lines, decorative gradients, glassmorphism, fake diagrams, or custom cursors.
4. **Typographic Precision & Optical Balance**: Limit each viewport to three dominant levels of typographic hierarchy. Use Satoshi for narrative and expression, and Geist Mono selectively for numerical data, navigation, and metadata. Maintain accessible contrast (WCAG AA minimum) on all primary, secondary, and navigation text.
5. **Leadership Through Decisions & Outcomes**: Every project must communicate the customer or business challenge, the decisions I personally made or influenced, and the measurable impact. Distinguish personal contribution from team accomplishments, and connect AI-native experiences to real workflows, automation, and business value.
6. **Immersive Product Storytelling**: Treat authentic shipped work as the visual centerpiece. Frame and scale media cleanly to highlight craft and meaningful interactions. Preserve original product fidelity without decorative device mockups, heavy shadows, or competing containers.
7. **Quiet, Responsive Motion**: Composed at rest and immediately responsive to interaction. Avoid perpetual infinite animations, heavy blur filters, and artificial loading delays. Target 100 to 180ms for micro-interactions, 150 to 250ms for local transitions, and 250 to 350ms for full-slide transitions. All motion must be interruptible, reversible, GPU-friendly, and respectful of `prefers-reduced-motion`.
8. **Unmistakable Affordance & Nonlinear Exploration**: Preserve the curated keynote sequence while letting visitors jump directly to selected work, individual projects, LinkedIn, Email, or Deck Overview. Every interactive control needs crisp hover, focus, and active states. Keep every company and project independently addressable through persistent shareable URLs.
9. **Mobile as an Independent Experience**: Art direct mobile layouts intentionally rather than shrinking desktop. Place product imagery, essential context, and key metrics before extended descriptions. Keep navigation visible, reachable with one thumb, and free of gesture conflicts between slides and media galleries.
10. **Search Visibility & External Presentation**: Treat search snippets and social link previews as part of the portfolio experience. Maintain semantic HTML, descriptive titles, structured metadata, accessible image alt text, and intentional Open Graph cards for LinkedIn, Slack, and messaging apps.
11. **Performance as a Design Principle**: Deliver an immediately usable opening experience. Intelligently preload adjacent slide media, optimize assets, and prevent layout shifts, font flashes, or blank transitions. Target LCP under 2s, INP under 150ms, CLS under 0.05, smooth 60fps interactions, and zero console exceptions.
12. **Behavior-Led Iteration & Meaningful Engagement**: Tie every recommendation to real PostHog signals (slide progression, dwell time, tab/media exploration, contact click-throughs, device split, and referral/UTM quality, excluding bots and internal traffic). Optimize for qualified interest, comprehension, memorability, and executive conversations.
13. **Simplicity Without Sacrificing Delight**: Minimal in complexity, rich in experience, distinctive in character. Reduce friction, redundancy, and competing decisions while preserving visual richness, personality, curiosity, and emotional engagement. Give every chapter a distinctive moment of visual or interactive interest, using restraint to amplify moments of expression, craftsmanship, and surprise. Evaluate every design decision against both usability and emotional impact.
