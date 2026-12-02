# GitHub Copilot Custom Instructions - Minimalist Shop Admin

## Architecture & Codebase Context
Refer to `ARCHITECTURE.md` for complete system design, Mermaid charts, and Firestore schemas.

## Guidelines for Code Generation & Modifications:
1. **Zero-Flash Auth Guard**:
   - Always wrap page initialization using `setupPageWithAuth(...)` from `/src/js/layout.ts`.
   - Never implement standalone `onAuthStateChanged` callbacks in page scripts.
   - Unauthenticated tabs on the bottom navigation must remain dimmed (`opacity-30`) and non-clickable (`pointer-events-none`) without lock icons.

2. **Shop Scoping**:
   - Products and orders must strictly carry `shopId`.
   - Always filter catalog items and transactions by `item.shopId === ctx.shopId`.

3. **Minimalist Style**:
   - Use Tailwind CSS v4 classes directly.
   - Light neutral background (`bg-neutral-50`), crisp white cards (`bg-white rounded-3xl border border-black/5`).
   - Clean, professional Vietnamese copy throughout.

4. **Build Verification**:
   - Ensure `npm run lint` and `npm run build` pass cleanly.

5. **Mandatory Documentation Sync**:
   - Whenever functional changes, new workflows, or architectural modifications are implemented, update `ARCHITECTURE.md` and keep all AI instruction documents (`AGENTS.md`, `GEMINI.md`, `.claude/CLAUDE.md`, `.cursor/rules/minimalist-shop.mdc`, `.github/copilot-instructions.md`) in sync.

6. **GitHub Pages Path Safety**:
   - Always build internal `.html` page links via `appUrl(...)` from `/src/js/layout.ts` so routes work seamlessly under both `/` and `/<repo-name>/` when deployed via `.github/workflows/deploy.yml`.
