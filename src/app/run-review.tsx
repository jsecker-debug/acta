import * as React from "react"
import {
  ArrowLeftIcon, CheckIcon, ChevronRightIcon, CircleCheckIcon, FileCode2Icon, GitBranchIcon,
  PanelRightOpenIcon, TriangleAlertIcon, UndoIcon,
} from "lucide-react"

import { AgentMark } from "@/components/turbine"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger,
} from "@/components/ui/drawer"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Kbd } from "@/components/ui/kbd"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { playbooks, trace } from "./data"
import { ErrorState, RowsSkeleton } from "./page-states"
import { ViewStateContext } from "./shell"
import { useStore } from "./store"

const RUN = { id: "R-2481", title: "New action: Approve valuation mark" }
const playbook = playbooks.find((p) => p.id === "oa")!

const changes = [
  { kind: "Object type", name: "Valuation Mark", detail: "2 properties added", add: 2, del: 0 },
  { kind: "Function", name: "approveValuationMark.ts", detail: "New, with 12 unit tests", add: 86, del: 0 },
  { kind: "Action type", name: "Approve valuation", detail: "New, 3 parameters, submission criteria", add: 1, del: 0 },
  { kind: "Dataset", name: "valuation_marks", detail: "Schema only, no rows changed", add: 2, del: 0 },
]

const diff = [
  ["+", "export async function approveValuationMark(mark: ValuationMark, reason: string) {"],
  ["+", "  if (mark.level === \"L3\" && !reason) {"],
  ["+", "    throw new UserFacingError(\"Level 3 marks need a reason.\")"],
  ["+", "  }"],
  ["+", "  mark.approvalStatus = \"approved\""],
  ["+", "  mark.approvalReason = reason"],
  ["+", "}"],
] as const

const checks = [
  { name: "Builds", result: "4 of 4 passed", ok: true },
  { name: "Unit tests", result: "12 of 12 passed", ok: true },
  { name: "Data expectations", result: "6 of 6 passed", ok: true },
  { name: "Ontology validation", result: "1 warning", ok: false, note: "approval_reason has no maximum length. Free text from users could exceed the 4,000 character index limit." },
]

export function RunReviewPage() {
  const { view, setView } = React.useContext(ViewStateContext)
  const { decisions, approve, reject } = useStore()
  const decision = decisions[RUN.id]
  const [ack, setAck] = React.useState(false)
  const [sendingBack, setSendingBack] = React.useState(false)
  const [reason, setReason] = React.useState("")

  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" className="-ml-2 text-muted-foreground" render={<a href="#/" />}>
          <ArrowLeftIcon data-icon="inline-start" /> Home
        </Button>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="tabular-nums">Review queue · 1 of 3</span>
          <Button variant="outline" size="sm">
            Next <ChevronRightIcon data-icon="inline-end" />
          </Button>
        </div>
      </div>

      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <AgentMark state={decision === "approved" ? "done" : decision ? "idle" : "needs-you"} />
          <span className="shrink-0 font-mono text-xs whitespace-nowrap text-muted-foreground">{RUN.id}</span>
          {decision === "approved" ? (
            <Badge variant="success">Approved</Badge>
          ) : decision === "rejected" ? (
            <Badge variant="muted">Sent back</Badge>
          ) : (
            <Badge variant="warning">Needs you</Badge>
          )}
        </div>
        <h1 className="font-heading text-[30px] leading-9 font-semibold tracking-[-0.02em] text-balance">{RUN.title}</h1>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
          <span>Playbook <a href="#/playbooks" className="text-foreground hover:underline">{playbook.name} {playbook.version}</a></span>
          <span className="flex items-center gap-1.5"><GitBranchIcon className="size-3.5" /><span className="font-mono text-xs">run/R-2481</span></span>
          <span>Started by Josh · ran 11 min · finished 14:13</span>
        </p>
      </header>

      {view === "error" ? (
        <ErrorState what="this run" onRetry={() => setView("populated")} />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Tabs defaultValue="changes" className="min-w-0 gap-4">
            <TabsList variant="line" className="w-full justify-start gap-2 rounded-none border-b">
              <TabsTrigger value="changes">Changes <span className="text-tertiary tabular-nums">4</span></TabsTrigger>
              <TabsTrigger value="plan">Plan</TabsTrigger>
              <TabsTrigger value="checks">Checks <span className="text-warning tabular-nums">1</span></TabsTrigger>
              <TabsTrigger value="audit">Audit</TabsTrigger>
            </TabsList>

            <TabsContent value="changes" className="flex flex-col gap-4">
              {view === "loading" ? <RowsSkeleton rows={4} /> : view === "empty" ? (
                <p className="rounded-lg border border-dashed px-4 py-6 text-center text-muted-foreground">This run made no changes on its branch.</p>
              ) : (
                <>
                  <ul className="flex flex-col divide-y rounded-lg border bg-card">
                    {changes.map((c) => (
                      <li key={c.name} className="flex items-center gap-3 px-4 py-3">
                        <FileCode2Icon className="size-4 text-muted-foreground" />
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="truncate font-medium">{c.name}</span>
                          <span className="truncate text-xs text-muted-foreground">{c.kind} · {c.detail}</span>
                        </div>
                        <span className="font-mono text-xs text-success tabular-nums">+{c.add}</span>
                      </li>
                    ))}
                  </ul>
                  <figure className="overflow-hidden rounded-lg border bg-card">
                    <figcaption className="flex items-center justify-between border-b px-4 py-2 text-xs text-muted-foreground">
                      <span className="font-mono">functions/approveValuationMark.ts</span>
                      <span>lines 1–7 of 86</span>
                    </figcaption>
                    <pre className="overflow-x-auto py-2 font-mono text-[12.5px] leading-5">
                      {diff.map(([sign, line], i) => (
                        <div key={i} className="flex bg-success/6 px-4">
                          <span className="w-8 shrink-0 text-tertiary tabular-nums select-none">{i + 1}</span>
                          <span className="w-4 shrink-0 text-success select-none">{sign}</span>
                          <code>{line}</code>
                        </div>
                      ))}
                    </pre>
                  </figure>
                </>
              )}
            </TabsContent>

            <TabsContent value="plan">
              <ol className="flex flex-col gap-3">
                {playbook.steps.map((s, i) => (
                  <li key={s} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success/12 text-success">
                      <CheckIcon className="size-3" />
                    </span>
                    <span><span className="text-muted-foreground tabular-nums">{i + 1}. </span>{s}</span>
                  </li>
                ))}
              </ol>
            </TabsContent>

            <TabsContent value="checks">
              <ul className="flex flex-col divide-y rounded-lg border bg-card">
                {checks.map((c) => (
                  <li key={c.name} className="flex items-start gap-3 px-4 py-3">
                    {c.ok ? <CircleCheckIcon className="mt-0.5 size-4 text-success" /> : <TriangleAlertIcon className="mt-0.5 size-4 text-warning" />}
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex justify-between gap-3">
                        <span className="font-medium">{c.name}</span>
                        <span className={c.ok ? "text-muted-foreground" : "text-warning"}>{c.result}</span>
                      </div>
                      {c.note && <p className="text-xs text-muted-foreground text-pretty">{c.note}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </TabsContent>

            <TabsContent value="audit" className="flex flex-col gap-3">
              <p className="text-muted-foreground">
                Every call the agent made, as <span className="font-mono text-xs">svc-acta-northwind</span>. No data left Foundry; the model saw schemas only.
              </p>
              <TraceList items={trace.slice(-4)} />
              <TraceDrawer />
            </TabsContent>
          </Tabs>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-18 lg:self-start">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading font-semibold tracking-[-0.02em]">Your decision</CardTitle>
                <CardDescription>Approving merges <span className="font-mono text-xs">run/R-2481</span> into main. Nothing ships until you do.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Reviewers</span>
                    <span className="tabular-nums">{decision === "approved" ? "2 of 2" : "1 of 2"} approved</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Avatar size="sm"><AvatarFallback>MK</AvatarFallback></Avatar>
                    <span className="flex-1">Maya K.</span>
                    <Badge variant="success">Approved</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Avatar size="sm"><AvatarFallback>JS</AvatarFallback></Avatar>
                    <span className="flex-1">You</span>
                    {decision === "approved" ? <Badge variant="success">Approved</Badge> : decision === "rejected" ? <Badge variant="muted">Sent back</Badge> : <Badge variant="muted">Waiting</Badge>}
                  </div>
                </div>
                {!decision && (
                  <>
                    <Separator />
                    <Field orientation="horizontal">
                      <Checkbox id="ack" checked={ack} onCheckedChange={(v) => setAck(Boolean(v))} />
                      <div className="flex flex-col gap-1">
                        <FieldLabel htmlFor="ack">I’ve read the validation warning</FieldLabel>
                        <FieldDescription>approval_reason has no maximum length.</FieldDescription>
                      </div>
                    </Field>
                    {sendingBack && (
                      <Field>
                        <FieldLabel htmlFor="reason">What should the agent change?</FieldLabel>
                        <Textarea
                          id="reason"
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          placeholder="Cap approval_reason at 2,000 characters…"
                          autoFocus
                        />
                      </Field>
                    )}
                  </>
                )}
              </CardContent>
              <CardFooter className="gap-2">
                {decision ? (
                  <p className="flex-1 text-sm text-muted-foreground">
                    {decision === "approved" ? "Merged into main at 14:21." : "Sent back to the agent with your note."}
                  </p>
                ) : sendingBack ? (
                  <>
                    <Button variant="ghost" onClick={() => setSendingBack(false)}>Cancel</Button>
                    <Button className="flex-1" variant="secondary" disabled={!reason.trim()} onClick={() => reject(RUN.id, RUN.title, reason.trim())}>
                      Send back
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="outline" onClick={() => setSendingBack(true)}>
                      <UndoIcon data-icon="inline-start" /> Send back
                    </Button>
                    <Button className="flex-1" disabled={!ack} onClick={() => approve(RUN.id, RUN.title)}>
                      <CheckIcon data-icon="inline-start" /> Approve and merge
                    </Button>
                  </>
                )}
              </CardFooter>
            </Card>
            <p className="px-1 text-xs text-tertiary">
              Tip: press <Kbd>⌘K</Kbd> and type “approve” to decide from anywhere.
            </p>
          </aside>
        </div>
      )}
    </div>
  )
}

function TraceList({ items }: { items: typeof trace }) {
  return (
    <ol className="flex flex-col divide-y rounded-lg border bg-card">
      {items.map((t) => (
        <li key={t.t} className="grid grid-cols-[64px_110px_minmax(0,1fr)] items-baseline gap-3 px-4 py-2.5 text-sm max-sm:grid-cols-[64px_minmax(0,1fr)]">
          <span className="font-mono text-xs text-tertiary tabular-nums">{t.t}</span>
          <span className="text-muted-foreground max-sm:hidden">{t.tool}</span>
          <span className="min-w-0">{t.what}</span>
        </li>
      ))}
    </ol>
  )
}

/** Vaul drawer from the right: the full trace stays next to the review rather than replacing it. */
function TraceDrawer() {
  return (
    <Drawer direction="right">
      <DrawerTrigger asChild>
        <Button variant="outline" size="sm" className="self-start">
          <PanelRightOpenIcon data-icon="inline-start" /> Open full trace
        </Button>
      </DrawerTrigger>
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-lg">
        <DrawerHeader>
          <DrawerTitle className="font-heading text-[17px] font-semibold tracking-[-0.02em]">Trace for R-2481</DrawerTitle>
          <DrawerDescription>{trace.length} calls in 11 minutes, as svc-acta-northwind. Drag or press Esc to close.</DrawerDescription>
        </DrawerHeader>
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <TraceList items={trace} />
        </div>
        <div className="border-t p-4">
          <DrawerClose asChild>
            <Button variant="outline" className="w-full">Close</Button>
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
