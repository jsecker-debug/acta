import * as React from "react"
import { useTheme } from "next-themes"
import {
  BookOpenIcon, CheckCheckIcon, ChevronsUpDownIcon, DatabaseIcon, GaugeIcon, HomeIcon, LayersIcon,
  ListChecksIcon, MoonIcon, NotebookTextIcon, SearchIcon, ShieldIcon, SunIcon, WorkflowIcon,
} from "lucide-react"

import { Turbine } from "@/components/turbine"
import { Button } from "@/components/ui/button"
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Kbd } from "@/components/ui/kbd"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset,
  SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "@/components/ui/sidebar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { ViewState } from "./data"
import { CommandMenu } from "./command-menu"
import { useStore } from "./store"

export type Route = "home" | "run" | "playbooks"

export const ViewStateContext = React.createContext<{ view: ViewState; setView: (v: ViewState) => void }>({
  view: "populated",
  setView: () => {},
})

function Wordmark() {
  return (
    <a href="#/" className="flex h-8 items-center gap-2 rounded-md px-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <Turbine size={18} label="Acta" />
      <span translate="no" className="font-wordmark text-[17px] font-semibold tracking-[-0.02em] group-data-[collapsible=icon]:hidden">
        Acta
      </span>
    </a>
  )
}

function EngagementSwitcher() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton size="lg" className="border border-sidebar-border bg-card data-popup-open:bg-sidebar-accent">
            <span className="flex size-8 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <ShieldIcon />
            </span>
            <span className="grid flex-1 text-left leading-tight">
              <span className="truncate font-medium">Northwind Capital</span>
              <span className="truncate text-xs text-muted-foreground">Strict · client-hosted models</span>
            </span>
            <ChevronsUpDownIcon className="ml-auto" />
          </SidebarMenuButton>
        }
      />
      <DropdownMenuContent className="w-64" align="start">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Engagements</DropdownMenuLabel>
          {[
            ["Northwind Capital", "Strict"],
            ["Meridian Re", "Strict"],
            ["Harbor PE", "Standard"],
            ["Fourth Age internal", "Standard"],
          ].map(([name, policy]) => (
            <DropdownMenuItem key={name}>
              <span className="flex-1">{name}</span>
              <span className="text-xs text-muted-foreground">{policy}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function AppSidebar({ route }: { route: Route }) {
  const { decisions } = useStore()
  const queue = 3 - (decisions["R-2481"] ? 1 : 0)
  const engagementNav = [
    { label: "Home", icon: HomeIcon, href: "#/", active: route === "home" },
    { label: "Review queue", icon: CheckCheckIcon, href: "#/runs/R-2481", active: route === "run", badge: queue },
    { label: "Runs", icon: WorkflowIcon, href: "#/" },
    { label: "Memory", icon: NotebookTextIcon, href: "#/" },
    { label: "Rollout", icon: GaugeIcon, href: "#/" },
    { label: "Foundry", icon: DatabaseIcon, href: "#/" },
  ]
  const firmNav = [
    { label: "Playbooks", icon: BookOpenIcon, href: "#/playbooks", active: route === "playbooks" },
    { label: "All engagements", icon: LayersIcon, href: "#/", badge: 4 },
  ]
  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader className="gap-3">
        <Wordmark />
        <SidebarMenu>
          <SidebarMenuItem>
            <EngagementSwitcher />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Engagement</SidebarGroupLabel>
          <SidebarMenu>
            {engagementNav.map((item) => (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton isActive={item.active} tooltip={item.label} render={<a href={item.href} />}>
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
                {item.badge ? <SidebarMenuBadge>{item.badge}</SidebarMenuBadge> : null}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Fourth Age</SidebarGroupLabel>
          <SidebarMenu>
            {firmNav.map((item) => (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton isActive={item.active} tooltip={item.label} render={<a href={item.href} />}>
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
                {item.badge ? <SidebarMenuBadge>{item.badge}</SidebarMenuBadge> : null}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <PreviewStateMenu />
      </SidebarFooter>
    </Sidebar>
  )
}

/** Mockup-only control: preview the loading, empty and error states of each screen. */
function PreviewStateMenu() {
  const { view, setView } = React.useContext(ViewStateContext)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton tooltip="Preview state" className="text-muted-foreground">
            <ListChecksIcon />
            <span>Preview state: {view}</span>
          </SidebarMenuButton>
        }
      />
      <DropdownMenuContent align="start" side="top" className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Mockup only</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={view} onValueChange={(v) => setView(v as ViewState)}>
            {(["populated", "loading", "empty", "error"] as const).map((v) => (
              <DropdownMenuRadioItem key={v} value={v} className="capitalize">
                {v}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme !== "light"
  const label = dark ? "Switch to light mode" : "Switch to dark mode"
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label={label} onClick={() => setTheme(dark ? "light" : "dark")}>
            {dark ? <SunIcon /> : <MoonIcon />}
          </Button>
        }
      />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

/** Always-visible trust boundary: who the agent acts as, what models it may use, and Foundry status. */
function BoundaryStrip() {
  return (
    <div className="hidden items-center gap-4 text-xs whitespace-nowrap text-muted-foreground xl:flex">
      <span className="flex items-center gap-1.5">
        <ShieldIcon className="size-3.5" />
        <span className="font-mono text-[12px]" translate="no">svc-acta-northwind</span>
      </span>
      <span>Strict: client-hosted models only</span>
      <span className="flex items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-success" />
        Foundry connected
      </span>
    </div>
  )
}

export function AppShell({
  route, crumbs, children,
}: { route: Route; crumbs: { label: string; href?: string }[]; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  return (
    <SidebarProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>
      <AppSidebar route={route} />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-12 shrink-0 items-center gap-3 border-b bg-background px-4">
          <SidebarTrigger className="-ml-1" />
          <Breadcrumb className="min-w-0 truncate">
            <BreadcrumbList className="flex-nowrap whitespace-nowrap">
              {crumbs.map((c, i) => (
                <React.Fragment key={c.label}>
                  {i > 0 && <BreadcrumbSeparator />}
                  <BreadcrumbItem>
                    {i === crumbs.length - 1 ? (
                      <BreadcrumbPage>{c.label}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink href={c.href}>{c.label}</BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </React.Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
          <div className="ml-auto flex items-center gap-3">
            <BoundaryStrip />
            <Button variant="outline" size="sm" className="w-56 justify-start text-muted-foreground max-sm:w-auto" onClick={() => setOpen(true)}>
              <SearchIcon data-icon="inline-start" />
              <span className="max-sm:sr-only">Search or ask…</span>
              <Kbd className="ml-auto max-sm:hidden">⌘K</Kbd>
            </Button>
            <ThemeToggle />
          </div>
        </header>
        <div id="main" tabIndex={-1} className="flex-1 px-4 py-6 outline-none sm:px-8">
          {children}
        </div>
      </SidebarInset>
      <CommandMenu open={open} setOpen={setOpen} />
    </SidebarProvider>
  )
}
