# UI Context

## Theme

Light + dark (system preference). Both modes are defined via `:root` (light) and `.dark` class (dark) in `globals.css`. Theme toggle is stored in `useUIStore` (Zustand). The design language follows shadcn/ui's neutral palette — near-white backgrounds in light mode, near-black in dark mode — with no custom accent override in the base CSS. Brand color (orange/yellow/red gradient from the mobile-money operators) appears only in logo and branding elements.

## Typography

| Role      | Font                                                                                             | Variable       |
| --------- | ------------------------------------------------------------------------------------------------ | -------------- |
| UI text   | System UI stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, …, sans-serif`)         | `--font-sans`  |
| Code/mono | System mono stack (`ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, …, monospace`)        | `--font-mono`  |
| Headings  | Same as UI text                                                                                  | `--font-heading` |

No external font loading — system fonts only.

## Border Radius

| Context           | Tailwind class  | Value                             |
| ----------------- | --------------- | --------------------------------- |
| Inline / small UI | `rounded-sm`    | `calc(var(--radius) * 0.6)` ≈ 0.375rem |
| Cards / panels    | `rounded-lg`    | `var(--radius)` = 0.625rem        |
| Modals / overlays | `rounded-xl`    | `calc(var(--radius) * 1.4)` ≈ 0.875rem |

## Component Library

shadcn/ui on top of Tailwind v4. Components live in `src/components/ui/`. Use the CLI to add new primitives:

```bash
pnpm dlx shadcn@latest add <component>
```

Never build a Button, Dialog, Select, Input, Card, etc. from scratch.

## Layout Patterns

- **Auth pages**: Full-viewport flex center. Single `Card` (`w-full max-w-md`) with logo, title, and form. No sidebar, no layout wrapper — route group `(auth)` has no layout file.
- **Dashboard**: Left sidebar (fixed-width, collapsible via shadcn `Sidebar`) + scrollable `main` content area. Sidebar: brand Logo links to `/dashboard`, nav items with active detection, Sign Out at the bottom.
- **Settings**: Two-column inside the dashboard layout — left sub-nav (Operators, Initial Balances, Profile) + right content area using a settings `layout.tsx`.
- **Modals/Dialogs**: Centered overlay via shadcn `Dialog`. Backdrop blur. Confirm-destructive actions use `DeleteModal`.
- **Forms**: Single-column, full-width inputs, `space-y-4` vertical rhythm. Validation errors appear below the field as `text-sm text-destructive`. Submit button spans full width.
- **Tables**: shadcn Table component with header row and striped/hover rows. Actions (edit, delete) in a rightmost column.

## Icons

Lucide React (`import { X } from "lucide-react"`). Stroke-based icons only. Standard sizes: `h-4 w-4` for inline/button content, `h-5 w-5` for sidebar nav links and standalone button icons.
