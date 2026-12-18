import { cn } from "@/lib/utils"

const BLADE = "M0 -6 C11 -9 13 -22 1 -28.5 C-5 -21 -5 -12 0 -6 Z"

type TurbineProps = {
  size?: number
  /** idle: still neutral. working: turns, one cyan blade. done: all cyan. needs-you: one amber blade, still. */
  state?: "idle" | "working" | "done" | "needs-you"
  label?: string
  className?: string
}

/** The Acta mark. Doubles as the loader and the agent's identity. */
export function Turbine({ size = 16, state = "idle", label, className }: TurbineProps) {
  const animate = state === "working"
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("shrink-0 overflow-visible", className)}
    >
      <g className={animate ? "turbine-spin" : undefined}>
        {[0, 1, 2, 3, 4].map((i) => {
          const fill =
            state === "done"
              ? "var(--agent)"
              : state === "working" && i === 0
                ? "var(--agent)"
                : state === "needs-you" && i === 0
                  ? "var(--warning)"
                  : "currentColor"
          return (
            <g key={i} transform={`translate(32 32) rotate(${i * 72})`}>
              <path
                d={BLADE}
                fill={fill}
                className={animate ? "turbine-blade" : undefined}
                style={animate ? { animationDelay: `${i * 0.18}s` } : undefined}
              />
            </g>
          )
        })}
      </g>
    </svg>
  )
}

/** Agent identity in the avatar slot: same size and place as a person's avatar. */
export function AgentMark({ state = "idle", label = "Agent" }: { state?: TurbineProps["state"]; label?: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-agent/12 text-muted-foreground"
    >
      <Turbine size={13} state={state} />
    </span>
  )
}
