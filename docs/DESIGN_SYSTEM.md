# CalcQuick — Design System

## Typography
- **Display / Headings**: `Plus Jakarta Sans`
- **Body**: `DM Sans`
- **Numeric Readouts & Code**: `JetBrains Mono` with `font-variant-numeric: tabular-nums`

## Color Discipline (60-30-10)
- **Light Mode**: Slate-50 (`#F8FAFC`) canvas, White (`#FFFFFF`) structural surfaces with 1px `slate-200` borders, Precision Cobalt (`#2563EB`) primary accent.
- **Dark Mode**: Deep Obsidian (`#090D16`) canvas, `#0F1624` / `slate-900` structural surfaces with 1px `slate-800` borders, Cobalt (`#3B82F6`) primary accent.
- **Theme Persistence**: Controlled via `ThemeContext` (`light` | `dark` | `system`) stored in `localStorage['calcquick-theme']`, synced with `@custom-variant dark (&:where(.dark, .dark *));` and an inline pre-paint script in `index.html`.
