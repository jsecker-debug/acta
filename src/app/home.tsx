import * as React from "react"
import NumberFlow from "@number-flow/react"
import { toast } from "sonner"
import { ArrowRightIcon, CheckIcon, InboxIcon, MessageSquareQuoteIcon, NotebookPenIcon } from "lucide-react"

import { AgentMark } from "@/components/turbine"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { inFlight, people, type Work } from "./data"
import { ErrorState, PageHeader, RowsSkeleton, SectionTitle } from "./page-states"
import { ViewStateContext } from "./shell"
import { useStore } from "./store"

type Range = "7d" | "30d"
const stats: Record<Range, { merged: number; hours: number; review: number }> = {
  "7d": { merged: 14, hours: 31.5, review: 2.4 },
  "30d": { merged: 52, hours: 118, review: 3.1 },
}

const otherDecisions = [
  { id: "D-77", kind: "Decision to confirm", icon: NotebookPenIcon, title: "Keep Level 3 marks out of the daily NAV build", meta: "From Tuesday’s call with Priya (Northwind) · captured by Maya K." },
  { id: "A-41", kind: "Client ask", icon: MessageSquareQuoteIcon, title: "Export approval history for the audit committee", meta: "Asked by Dan W. (Northwind Risk) · due 3 Jan" },
]

const waves = [
  { name: "Wave 1 · Valuations", value: 92, note: "23 of 25 people active weekly" },
  { name: "Wave 2 · Risk", value: 40, note: "Training Tue and Thu" },
  { name: "Wave 3 · Finance ops", value: 0, note: "Starts 13 Jan" },
]

export function HomePage() {
  const { view, setView } = React.useContext(ViewStateContext)
  const { decisions, approve } = useStore()
  const [range, setRange] = React.useState<Range>("7d")
  const [who, setWho] = React.useState<"all" | "people" | "agents">("all")
  const [confirmed, setConfirmed] = React.useState<string[]>([])

  const run = inFlight.find((w) => w.id === "R-2481")!
  const runOpen = !decisions[run.id]
  const openOthers = otherDecisions.filter((d) => !confirmed.includes(d.id))
  const waiting = (runOpen ? 1 : 0) + openOthers.length
  const s = stats[range]
  const merged = s.merged + (decisions[run.id] === "approved" ? 1 : 0)

  const work = inFlight
    .filter((w) => w.state !== "needs-you")
    .filter((w) => who === "all" || (who === "agents" ? w.actor === "agent" : w.actor !== "agent"))

  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-8">
      <PageHeader
        title="Northwind Capital"
        description="Valuation platform on Foundry · week 9 of 16 · lead Josh"
        actions={
          <ToggleGroup
            variant="outline"
            size="sm"
            spacing={0}
            value={[range]}
            onValueChange={(v: string[]) => v[0] && setRange(v[0] as Range)}
            aria-label="Stats range"
          >
            <ToggleGroupItem value="7d">7 days</ToggleGroupItem>
            <ToggleGroupItem value="30d">30 days</ToggleGroupItem>
          </ToggleGroup>
        }
      />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-4">
        <Stat label="Waiting on you" value={waiting} sub={waiting ? "Oldest 2h ago" : "All clear"} tone={waiting ? "warning" : undefined} />
        <Stat label="Agent runs merged" value={merged} sub="92% of runs reviewed" />
        <Stat label="Hours saved" value={s.hours} sub="Against each playbook’s baseline" format={{ maximumFractionDigits: 1 }} />
        <Stat label="Median review time" value={s.review} suffix="h" sub="From request to decision" format={{ maximumFractionDigits: 1 }} />
      </dl>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-8">
          <section className="flex flex-col gap-3" aria-labelledby="needs">
            <SectionTitle aside={<span className="text-xs text-muted-foreground tabular-nums">{waiting} open</span>}>
              <span id="needs">Needs your decision</span>
            </SectionTitle>
            {view === "loading" ? (
              <RowsSkeleton rows={3} />
            ) : view === "error" ? (
              <ErrorState what="your queue" onRetry={() => setView("populated")} />
            ) : view === "empty" || waiting === 0 ? (
              <Empty className="border border-dashed py-10">
                <EmptyHeader>
                  <EmptyMedia variant="icon"><InboxIcon /></EmptyMedia>
                  <EmptyTitle>Nothing needs you</EmptyTitle>
                  <EmptyDescription>Agent runs, decisions and client asks that need your call will show up here.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ul className="flex flex-col divide-y rounded-lg border bg-card">
                {runOpen && (
                  <li className="flex items-center gap-3 px-4 py-3">
                    <AgentMark state="needs-you" label="Agent run needs you" />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="shrink-0 font-mono text-xs whitespace-nowrap text-muted-foreground">{run.id}</span>
                        <a href={run.href} className="truncate font-medium hover:underline">{run.title}</a>
                      </div>
                      <p className="truncate text-xs text-muted-foreground">Agent run ready to merge · {run.meta}</p>
                    </div>
                    <Button size="sm" variant="ghost" render={<a href={run.href} />}>Review</Button>
                    <Button size="sm" onClick={() => approve(run.id, run.title)}>
                      <CheckIcon data-icon="inline-start" /> Approve
                    </Button>
                  </li>
                )}
                {openOthers.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 px-4 py-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <d.icon className="size-3.5" />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="shrink-0 font-mono text-xs whitespace-nowrap text-muted-foreground">{d.id}</span>
                        <span className="truncate font-medium">{d.title}</span>
                      </div>
                      <p className="truncate text-xs text-muted-foreground">{d.kind} · {d.meta}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setConfirmed((c) => [...c, d.id])
                        toast.success(d.kind === "Client ask" ? `Accepted ${d.id}` : `Confirmed ${d.id}`, {
                          description: "Added to the engagement memory with a link to the source.",
                          action: { label: "Undo", onClick: () => setConfirmed((c) => c.filter((x) => x !== d.id)) },
                        })
                      }}
                    >
                      {d.kind === "Client ask" ? "Accept" : "Confirm"}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="flex flex-col gap-3" aria-labelledby="inflight">
            <SectionTitle
              aside={
                <ToggleGroup
                  size="sm"
                  spacing={0}
                  variant="outline"
                  value={[who]}
                  onValueChange={(v: string[]) => v[0] && setWho(v[0] as typeof who)}
                  aria-label="Show work by"
                >
                  <ToggleGroupItem value="all">All</ToggleGroupItem>
                  <ToggleGroupItem value="people">People</ToggleGroupItem>
                  <ToggleGroupItem value="agents">Agents</ToggleGroupItem>
                </ToggleGroup>
              }
            >
              <span id="inflight">In flight</span>
            </SectionTitle>
            {view === "loading" ? (
              <RowsSkeleton rows={5} />
            ) : view === "error" ? null : view === "empty" ? (
              <p className="rounded-lg border border-dashed px-4 py-6 text-center text-muted-foreground">
                No work in flight. Start a run from a playbook with <kbd className="font-mono text-xs">⌘K</kbd>.
              </p>
            ) : (
              <ul className="flex flex-col divide-y rounded-lg border bg-card">
                {work.map((w) => <WorkRow key={w.id} w={w} />)}
              </ul>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-4">
          <Card size="sm">
            <CardHeader>
              <CardTitle>Foundry</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              <Row k="Connection" v={<span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-success" />Healthy · synced 14:12</span>} />
              <Row k="Acts as" v={<span className="font-mono text-xs" translate="no">svc-acta-northwind</span>} />
              <Row k="Models" v="Client-hosted only" />
              <Row k="Open branches" v={<span className="tabular-nums">3</span>} />
            </CardContent>
          </Card>
          <Card size="sm">
            <CardHeader>
              <CardTitle>Health</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              <Row k="Builds, last 24h" v={<Badge variant="success">41 of 41 passed</Badge>} />
              <Row k="Data expectations" v={<Badge variant="warning">2 warnings</Badge>} />
              <Row k="Client asks overdue" v={<span className="tabular-nums">0</span>} />
            </CardContent>
          </Card>
          <Card size="sm">
            <CardHeader>
              <CardTitle>Rollout</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {waves.map((w, i) => (
                <React.Fragment key={w.name}>
                  {i > 0 && <Separator />}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-medium">{w.name}</span>
                      <span className="text-xs text-muted-foreground tabular-nums">{w.value}%</span>
                    </div>
                    <Progress value={w.value} aria-label={`${w.name} adoption`} />
                    <span className="text-xs text-muted-foreground">{w.note}</span>
                  </div>
                </React.Fragment>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}

function Stat({
  label, value, sub, suffix, tone, format,
}: { label: string; value: number; sub: string; suffix?: string; tone?: "warning"; format?: React.ComponentProps<typeof NumberFlow>["format"] }) {
  return (
    <div className="flex flex-col gap-1 bg-card px-4 py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="flex flex-col gap-0.5">
        <span className={`font-heading text-[26px] leading-8 font-semibold tracking-[-0.02em] ${tone === "warning" ? "text-warning" : ""}`}>
          <NumberFlow value={value} suffix={suffix} format={format} />
        </span>
        <span className="text-xs text-tertiary">{sub}</span>
      </dd>
    </div>
  )
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-right">{v}</span>
    </div>
  )
}

const stateLabel: Record<Work["state"], { label: string; variant: "agent" | "warning" | "muted" | "outline" | "success" }> = {
  "needs-you": { label: "Needs you", variant: "warning" },
  working: { label: "Working", variant: "agent" },
  review: { label: "In review", variant: "outline" },
  "in-progress": { label: "In progress", variant: "muted" },
  queued: { label: "Queued", variant: "muted" },
}

function WorkRow({ w }: { w: Work }) {
  const st = stateLabel[w.state]
  const person = w.actor !== "agent" ? people[w.actor] : null
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      {person ? (
        <Avatar size="sm"><AvatarFallback>{person.initials}</AvatarFallback></Avatar>
      ) : (
        <AgentMark state={w.state === "working" ? "working" : "idle"} label="Agent" />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span className="shrink-0 font-mono text-xs whitespace-nowrap text-muted-foreground">{w.id}</span>
          <span className="truncate font-medium">{w.title}</span>
        </div>
        <p className="truncate text-xs text-muted-foreground">{person ? `${person.name} · ` : ""}{w.meta}</p>
      </div>
      {w.progress !== undefined && (
        <Progress value={w.progress} className="hidden w-20 sm:flex [&_[data-slot=progress-indicator]]:bg-agent" aria-label={`${w.id} progress`} />
      )}
      <Badge variant={st.variant} className="w-[78px]">{st.label}</Badge>
      <ArrowRightIcon className="size-4 text-tertiary max-sm:hidden" aria-hidden />
    </li>
  )
}
