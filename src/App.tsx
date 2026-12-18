import * as React from "react"

import { HomePage } from "./app/home"
import { PlaybooksPage } from "./app/playbooks"
import { RunReviewPage } from "./app/run-review"
import { AppShell, ViewStateContext, type Route } from "./app/shell"
import type { ViewState } from "./app/data"
import { StoreProvider } from "./app/store"

function useHashRoute(): Route {
  const read = (): Route => {
    const h = window.location.hash.replace(/^#/, "")
    if (h.startsWith("/runs/")) return "run"
    if (h.startsWith("/playbooks")) return "playbooks"
    return "home"
  }
  const [route, setRoute] = React.useState<Route>(read)
  React.useEffect(() => {
    const on = () => {
      setRoute(read())
      document.getElementById("main")?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
    window.addEventListener("hashchange", on)
    return () => window.removeEventListener("hashchange", on)
  }, [])
  return route
}

const crumbs: Record<Route, { label: string; href?: string }[]> = {
  home: [{ label: "Northwind Capital" }],
  run: [{ label: "Northwind Capital", href: "#/" }, { label: "Review queue", href: "#/runs/R-2481" }, { label: "R-2481" }],
  playbooks: [{ label: "Fourth Age", href: "#/" }, { label: "Playbooks" }],
}

export default function App() {
  const route = useHashRoute()
  const [view, setView] = React.useState<ViewState>("populated")
  const ctx = React.useMemo(() => ({ view, setView }), [view])

  React.useEffect(() => {
    document.title = route === "run" ? "R-2481 · Acta" : route === "playbooks" ? "Playbooks · Acta" : "Northwind Capital · Acta"
  }, [route])

  return (
    <StoreProvider>
      <ViewStateContext.Provider value={ctx}>
        <AppShell route={route} crumbs={crumbs[route]}>
          {route === "home" && <HomePage />}
          {route === "run" && <RunReviewPage />}
          {route === "playbooks" && <PlaybooksPage />}
        </AppShell>
      </ViewStateContext.Provider>
    </StoreProvider>
  )
}
