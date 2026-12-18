import * as React from "react"
import NumberFlow from "@number-flow/react"
import { toast } from "sonner"
import { BookOpenIcon, PlayIcon, ShieldCheckIcon, TriangleAlertIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useIsMobile } from "@/hooks/use-mobile"
import { people, playbooks, type Playbook } from "./data"
import { ErrorState, PageHeader, RowsSkeleton } from "./page-states"
import { ViewStateContext } from "./shell"

type Filter = "all" | "Stable" | "Beta"

export function PlaybooksPage() {
  const { view, setView } = React.useContext(ViewStateContext)
  const isMobile = useIsMobile()
  const [filter, setFilter] = React.useState<Filter>("all")
  const [selected, setSelected] = React.useState<string>("oa")
  const [drawerOpen, setDrawerOpen] = React.useState(false)

  const rows = playbooks.filter((p) => filter === "all" || p.status === filter)
  const current = playbooks.find((p) => p.id === selected)!

  const select = (id: string) => {
    setSelected(id)
    if (isMobile) setDrawerOpen(true)
  }

  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-6">
      <PageHeader
        title="Playbooks"
        description="Repeatable Foundry work your agents run on a branch, measured against hand-built baselines."
        actions={
          <ToggleGroup
            variant="outline"
            size="sm"
            spacing={0}
            value={[filter]}
            onValueChange={(v: string[]) => v[0] && setFilter(v[0] as Filter)}
            aria-label="Filter by status"
          >
            <ToggleGroupItem value="all">All</ToggleGroupItem>
            <ToggleGroupItem value="Stable">Stable</ToggleGroupItem>
            <ToggleGroupItem value="Beta">Beta</ToggleGroupItem>
          </ToggleGroup>
        }
      />

      {view === "error" ? (
        <ErrorState what="playbooks" onRetry={() => setView("populated")} />
      ) : view === "loading" ? (
        <RowsSkeleton rows={6} />
      ) : view === "empty" ? (
        <Empty className="border border-dashed py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon"><BookOpenIcon /></EmptyMedia>
            <EmptyTitle>No playbooks yet</EmptyTitle>
            <EmptyDescription>
              Turn a run you approved into a playbook, and Acta will measure its merge rate and hours saved from then on.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 overflow-hidden rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-4">Playbook</TableHead>
                  <TableHead className="text-right">Runs</TableHead>
                  <TableHead className="text-right">Merged</TableHead>
                  <TableHead className="text-right max-md:hidden">Saved / run</TableHead>
                  <TableHead className="pr-4 max-xl:hidden">Owner</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((p) => (
                  <TableRow
                    key={p.id}
                    data-state={p.id === selected ? "selected" : undefined}
                    className="cursor-pointer"
                    onClick={() => select(p.id)}
                  >
                    <TableCell className="pl-4">
                      <button
                        type="button"
                        className="flex flex-col items-start gap-0.5 rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={(e) => { e.stopPropagation(); select(p.id) }}
                        aria-pressed={p.id === selected}
                      >
                        <span className="flex items-center gap-2 font-medium">
                          {p.name}
                          {p.status === "Beta" && <Badge variant="muted">Beta</Badge>}
                        </span>
                        <span className="text-xs text-muted-foreground">{p.version} · {p.engagements} engagements</span>
                      </button>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{p.runs}</TableCell>
                    <TableCell className="text-right tabular-nums">{p.merged}</TableCell>
                    <TableCell className={`text-right tabular-nums max-md:hidden ${p.saved.includes("few") ? "text-tertiary" : ""}`}>{p.saved}</TableCell>
                    <TableCell className="pr-4 max-xl:hidden">
                      <span className="flex items-center gap-2">
                        <Avatar size="sm"><AvatarFallback>{people[p.owner].initials}</AvatarFallback></Avatar>
                        <span className="text-muted-foreground">{people[p.owner].name}</span>
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {!isMobile && (
            <aside className="rounded-lg border bg-card p-4 lg:sticky lg:top-18 lg:self-start" aria-label={`${current.name} details`}>
              <Inspector p={current} />
            </aside>
          )}
        </div>
      )}

      {isMobile && (
        <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
          <DrawerContent>
            <DrawerHeader className="sr-only">
              <DrawerTitle>{current.name}</DrawerTitle>
              <DrawerDescription>Playbook details</DrawerDescription>
            </DrawerHeader>
            <div className="overflow-y-auto p-4">
              <Inspector p={current} />
            </div>
          </DrawerContent>
        </Drawer>
      )}
    </div>
  )
}

function Inspector({ p }: { p: Playbook }) {
  const saved = p.baseline - p.withPlaybook
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <h2 className="font-heading text-[17px] leading-6 font-semibold tracking-[-0.02em]">{p.name}</h2>
          <Badge variant={p.status === "Stable" ? "success" : "muted"}>{p.status}</Badge>
        </div>
        <p className="text-xs text-muted-foreground">{p.version} · owned by {people[p.owner].name} · {p.runs} runs</p>
      </div>

      <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-md border bg-border text-center">
        <Metric label="By hand" value={p.baseline} />
        <Metric label="With playbook" value={p.withPlaybook} />
        <Metric label="Saved" value={saved} accent />
      </dl>
      {p.runs < 10 && <p className="-mt-2 text-xs text-tertiary">Fewer than 10 runs, so these hours are an estimate.</p>}

      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-medium text-muted-foreground">Steps</h3>
        <ol className="flex flex-col gap-1.5 text-sm">
          {p.steps.map((s, i) => (
            <li key={s} className="flex gap-2">
              <span className="w-4 shrink-0 text-tertiary tabular-nums">{i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-medium text-muted-foreground">Guardrails</h3>
        <ul className="flex flex-wrap gap-1.5">
          {p.guardrails.map((g) => (
            <li key={g}><Badge variant="outline"><ShieldCheckIcon data-icon="inline-start" />{g}</Badge></li>
          ))}
        </ul>
      </section>

      <section className="flex items-start gap-2 rounded-md bg-warning/8 px-3 py-2.5 text-sm">
        <TriangleAlertIcon className="mt-0.5 size-4 shrink-0 text-warning" />
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">Fails most often on</span>
          <span className="text-muted-foreground">{p.failsOn}</span>
        </div>
      </section>

      <Separator />
      <Button
        onClick={() =>
          toast(`Started a run of ${p.name}`, {
            description: "On branch run/R-2486 in Northwind Capital. You’ll review it before anything merges.",
          })
        }
      >
        <PlayIcon data-icon="inline-start" /> Run on Northwind Capital
      </Button>
    </div>
  )
}

function Metric({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5 bg-card px-2 py-2.5">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className={`font-heading text-[17px] font-semibold tracking-[-0.02em] ${accent ? "text-success" : ""}`}>
        <NumberFlow value={round1(value)} suffix="h" format={{ maximumFractionDigits: 1 }} />
      </dd>
    </div>
  )
}

const round1 = (v: number) => Math.round(v * 10) / 10
