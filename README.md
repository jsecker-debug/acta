# Acta UI mockup

A clickable mockup of three Acta screens, built with real components so it can grow into the product:

- **Engagement home**: what needs your decision, live stats, work in flight (people and agents), Foundry, health and rollout.
- **Agent run review**: changes, plan, checks and audit for one run, with the approve/send-back decision.
- **Playbooks**: the firm's playbook library with merge rates, hours saved and where each one fails.

All data is made up. Nothing connects to Foundry.

## Stack

| Need | Library |
| --- | --- |
| Components | [shadcn/ui](https://ui.shadcn.com) on [Base UI](https://base-ui.com) primitives, restyled with Acta tokens |
| Command menu (⌘K) | [cmdk](https://cmdk.paco.me) |
| Toasts (approve, undo) | [Sonner](https://sonner.emilkowal.ski) |
| Drawers (full trace, playbook on mobile) | [Vaul](https://vaul.emilkowal.ski) |
| Animated numbers | [NumberFlow](https://number-flow.barvian.me) |
| Light and dark | next-themes, class strategy |
| Build | Vite, React 19, Tailwind CSS 4 |

The theme lives in `src/index.css`: Acta's Graphite (dark) and Stone (light) palettes mapped onto shadcn's CSS variables, plus `--agent`, `--success`, `--warning` and `--tertiary`. Cyan is for agents only and status colours for status only.

Components in `src/components/ui` were taken from the shadcn registry (Base UI, nova style) and then customised: 8px cards with hairline borders instead of rings, square status badges with `success`, `warning`, `agent` and `muted` variants, compact line tabs, and overlays without blur.

## Run it

```sh
npm install
npm run dev
```

Use the **Preview state** menu at the bottom of the sidebar to see each screen loading, empty and in error. Press ⌘K (or Ctrl K) for the command menu.
