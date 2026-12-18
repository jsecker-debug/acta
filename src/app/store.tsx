import * as React from "react"
import { toast } from "sonner"

type Decision = "approved" | "rejected"

type Store = {
  decisions: Record<string, Decision>
  approve: (id: string, title: string) => void
  reject: (id: string, title: string, reason: string) => void
}

const StoreContext = React.createContext<Store | null>(null)

/** Mockup state: the decisions you make on agent runs, shared by every screen and the command menu. */
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [decisions, setDecisions] = React.useState<Record<string, Decision>>({})

  const undo = React.useCallback((id: string) => {
    setDecisions((d) => {
      const next = { ...d }
      delete next[id]
      return next
    })
  }, [])

  const approve = React.useCallback((id: string, title: string) => {
    setDecisions((d) => ({ ...d, [id]: "approved" }))
    toast.success(`Approved ${id}`, {
      description: `${title}. Merging the branch into main.`,
      action: { label: "Undo", onClick: () => undo(id) },
    })
  }, [undo])

  const reject = React.useCallback((id: string, title: string, reason: string) => {
    setDecisions((d) => ({ ...d, [id]: "rejected" }))
    toast(`Sent ${id} back to the agent`, {
      description: reason ? `“${reason}”` : title,
      action: { label: "Undo", onClick: () => undo(id) },
    })
  }, [undo])

  const value = React.useMemo(() => ({ decisions, approve, reject }), [decisions, approve, reject])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const s = React.useContext(StoreContext)
  if (!s) throw new Error("useStore must be used inside StoreProvider")
  return s
}
