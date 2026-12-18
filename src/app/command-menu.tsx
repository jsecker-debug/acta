import * as React from "react"
import { useTheme } from "next-themes"
import {
  BookOpenIcon, CheckIcon, HomeIcon, MoonIcon, NotebookTextIcon, PlayIcon, SunIcon, WorkflowIcon,
} from "lucide-react"

import { AgentMark } from "@/components/turbine"
import {
  CommandDialog, Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
  CommandSeparator, CommandShortcut,
} from "@/components/ui/command"
import { inFlight, playbooks } from "./data"
import { useStore } from "./store"

export function CommandMenu({ open, setOpen }: { open: boolean; setOpen: (o: boolean) => void }) {
  const { resolvedTheme, setTheme } = useTheme()
  const { decisions, approve } = useStore()

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen(!open)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, setOpen])

  const run = (fn: () => void) => () => {
    setOpen(false)
    fn()
  }
  const go = (hash: string) => run(() => { window.location.hash = hash })
  const pending = inFlight.filter((w) => w.state === "needs-you" && !decisions[w.id])

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Search or ask" description="Jump to a page, run, or playbook, or run an action">
      <Command>
        <CommandInput placeholder="Search runs, playbooks, actions…" />
        <CommandList>
          <CommandEmpty>Nothing matches. Try a run ID like R-2481.</CommandEmpty>
          {pending.length > 0 && (
            <CommandGroup heading="Needs your decision">
              {pending.map((w) => (
                <CommandItem key={w.id} value={`approve ${w.id} ${w.title}`} onSelect={run(() => approve(w.id, w.title))}>
                  <CheckIcon />
                  <span>Approve {w.id}: {w.title}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          <CommandGroup heading="Go to">
            <CommandItem value="home engagement" onSelect={go("/")}>
              <HomeIcon /> Engagement home
            </CommandItem>
            <CommandItem value="review queue run R-2481" onSelect={go("/runs/R-2481")}>
              <WorkflowIcon /> Review queue
            </CommandItem>
            <CommandItem value="playbooks library" onSelect={go("/playbooks")}>
              <BookOpenIcon /> Playbooks
            </CommandItem>
            <CommandItem value="memory decision log" onSelect={go("/")}>
              <NotebookTextIcon /> Engagement memory
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Runs">
            {inFlight.filter((w) => w.actor === "agent").map((w) => (
              <CommandItem key={w.id} value={`${w.id} ${w.title}`} onSelect={go(w.href ? w.href.slice(1) : "/")}>
                <AgentMark state={w.state === "working" ? "working" : w.state === "needs-you" ? "needs-you" : "idle"} />
                <span className="shrink-0 font-mono text-xs whitespace-nowrap text-muted-foreground">{w.id}</span>
                <span className="truncate">{w.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Start a run from a playbook">
            {playbooks.map((p) => (
              <CommandItem key={p.id} value={`run playbook ${p.name}`} onSelect={go("/playbooks")}>
                <PlayIcon /> {p.name}
                <CommandShortcut>{p.version}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Preferences">
            <CommandItem value="toggle theme dark light mode" onSelect={run(() => setTheme(resolvedTheme === "light" ? "dark" : "light"))}>
              {resolvedTheme === "light" ? <MoonIcon /> : <SunIcon />}
              Switch to {resolvedTheme === "light" ? "dark" : "light"} mode
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
