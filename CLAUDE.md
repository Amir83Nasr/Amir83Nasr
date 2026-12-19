# Project Instructions

## Documentation

- Do not modify `README.md` (or any README file) unless the user explicitly asks for it in the current request.

## Design System

- Preserving the design system is a top priority.
- All sizing and typography changes must be made at the root, through the shared `@theme` tokens in `src/styles/index.css` (`--text-*`, `--spacing-*`) and the shared components (`Page`, `Banner`, `TabCard`, `Pill`, `OutlineCard`), then consumed via their semantic utility classes / variants (`text-card-title`, `text-body`, `variant="role"`, …). Never hardcode one-off sizes inside a specific page to fix a single section.
- Add new shared values as tokens or component variants instead of duplicating arbitrary values across files.

## Layout Constraints

- The page aspect ratio is fixed to A4 (210mm × 297mm) through `Page` (`w-page-w` / `h-page-h`), the `--spacing-page-w` / `--spacing-page-h` tokens, and `PAGE_WIDTH_PX` / `PAGE_HEIGHT_PX` in `App.tsx`. Never change it, including in the desktop horizontal view — scale the page to fit instead.
