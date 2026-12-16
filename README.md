# Aryan Arc M7

A separate React and TypeScript portfolio with a scroll-driven Three.js reactor. The personal site on GitHub Pages stays independent.

## Run the site

Use a recent Node.js 22 LTS release and npm. In this directory run `npm install` and then `npm run dev`. To create the static site, run `npm run build`. Serve the contents of `out` from a static host. The relative base also supports a repository subdirectory. For a portable HTML file, run `npm run standalone` after the build. Open Aryan-Arc-V3.html in a modern browser with JavaScript enabled.

## Interaction

- Hover over the quote or vertical name to scatter the lettering. On a phone, tap the lettering. Scroll in either direction to assemble or unwind the core.
- Tap or drag the reactor. Try picking up Pixel Aryan and dropping him on the glowing center. With the pet focused, use the arrow keys to move and P to pause.
- In Work, click a progress segment, use the arrow keys, or swipe across the card. Explore project opens a small illustrative demo with a source link. The demos run locally.
- Open JARVIS for answers about the portfolio. Ask about Atlas, then ask how it works. Try a fun fact or a roast. The panel keeps up to 24 recent exchanges until you clear it or reload.
- Ctrl or Command + K opens commands. Search for cursor, sound or Pixel Aryan to change the controls. Escape closes a dialog.

## Customization

- Edit the project records, dates, experience and contact links in `src/projects.ts` and the introduction in `src/main.tsx`. Keep the project order in sync with the diagrams in `src/Deck.tsx`, walkthroughs in `src/panels.tsx`, and names in `src/knowledge.ts`.
- The character paths are in `src/signature.ts`. The particle sampler and geometry are in `src/letters.ts`. Scroll choreography lives in `src/stage.ts`. WebGL uses `src/engine.js` and the vendored Three.js module. A 2D canvas version is available for browsers without WebGL. Reduced motion skips particle effects and transitions.
- JARVIS uses an in-page TF-IDF search index and curated answers. If the browser already has an on-device language model available, it can match otherwise unanswered questions to the public answer cards. Only validated card IDs are accepted. It never sends a prompt to a hosted service. No API key or model download is required.
- Replace `public/assets/Aryan-Bharat-Kumar.pdf` before building if the resume changes. Keep the asset notices and font licenses included in the distribution. The standalone packer in `bundle.mjs` lists all assets to inline.

