---
status: done
---

# 001 - Sidebar Collapse Animation Text Clip

## Goal

Prevent nav item labels from wrapping to 2 lines during the sidebar collapse/expand width animation.

## User Stories

- As a gérant, when I collapse or expand the sidebar, the nav item labels stay on a single line throughout the animation so the transition looks clean.

## Acceptance Criteria

- [x] During the collapse animation, no nav item label wraps to 2 lines at any point in the transition.
- [x] During the expand animation, no nav item label wraps to 2 lines at any point in the transition.
- [x] In the fully expanded state, nav labels still display correctly (no unintended clipping).
- [x] In the fully collapsed state, the icon-only view is unchanged.
- [x] The fix applies to all 3 label slots: main nav items, Settings link, and Sign Out button.

## Data Model

N/A - no data changes.

## API Contract

N/A - frontend-only change.

## UI / UX

- **Sidebar nav items** (`DashboardLayoutClient.tsx`, expanded nav and bottom section): wrap each label text node in `<span className="truncate">` so it stays on one line and is clipped smoothly as the aside width shrinks.
- The aside already has `overflow-hidden`, so clipped text disappears at the container boundary - no extra ellipsis is expected in practice, but `truncate` is the correct Tailwind utility (`overflow-hidden whitespace-nowrap text-ellipsis`).

## Access & Permissions

All authenticated users (gérants). No permission rules.

## Constraints & Edge Cases

- The `showExpanded` boolean in `useDashboardLayout` controls which JSX branch renders (expanded vs. icon-only). The text-wrap glitch only occurs in the `showExpanded === true` branch while the CSS width transition is still running. The fix must cover all label-bearing elements in that branch.
- Do not add `overflow-hidden` to the link/button elements themselves - it may clip focus rings or other children unexpectedly. Scope the clipping to a `<span>` wrapping the text only.

## Out of Scope

- Changing the animation duration or easing.
- Changing the collapsed width (`w-14`) or expanded width (`w-60`).
- Any change to the `showExpanded` timing logic.

## Analog in Codebase

The feature lives entirely in `src/app/(dashboard)/DashboardLayoutClient.tsx`. No new files needed.

## Open Questions

- None.

## Implementation Notes

Affected label slots (all in `DashboardLayoutClient.tsx`):

1. **Main nav items** (line ~51): `{label}` → `<span className="truncate">{label}</span>`
2. **Settings link** (line ~77): `{settingsLabel}` → `<span className="truncate">{settingsLabel}</span>`
3. **Sign out button** (line ~85): `{signOutLabel}` → `<span className="truncate">{signOutLabel}</span>`

`truncate` is the right utility here: it combines `overflow-hidden whitespace-nowrap text-ellipsis` in one class, guaranteeing single-line rendering regardless of container width.
