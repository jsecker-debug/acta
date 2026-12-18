export type Person = { name: string; initials: string }
export const people: Record<string, Person> = {
  josh: { name: "Josh", initials: "JS" },
  maya: { name: "Maya K.", initials: "MK" },
  ali: { name: "Ali R.", initials: "AR" },
  sam: { name: "Sam T.", initials: "ST" },
}

export type Work = {
  id: string
  title: string
  meta: string
  actor: "agent" | keyof typeof people
  state: "needs-you" | "working" | "review" | "in-progress" | "queued"
  progress?: number
  href?: string
}

export const inFlight: Work[] = [
  { id: "R-2481", title: "New action: Approve valuation mark", meta: "Ontology action from spec v1.3 · finished 14:13", actor: "agent", state: "needs-you", href: "#/runs/R-2481" },
  { id: "R-2483", title: "Add health checks to valuation pipelines", meta: "Health checks for pipelines v2.0 · step 3 of 5", actor: "agent", state: "working", progress: 60 },
  { id: "R-2484", title: "Draft December workstream update", meta: "Workstream status update v3.0 · reading Slack, Notion, Foundry", actor: "agent", state: "working", progress: 25 },
  { id: "R-2479", title: "Backfill NAV history 2019–2022", meta: "Maya K. reviewing · 12 of 12 checks passed", actor: "agent", state: "review" },
  { id: "T-318", title: "Rework Level 3 valuation inputs", meta: "fair_value_inputs · due Fri", actor: "maya", state: "in-progress" },
  { id: "T-322", title: "Resolve duplicate fund entities", meta: "Fund object type · 41 pairs left", actor: "ali", state: "in-progress" },
  { id: "T-325", title: "Train Risk wave on the approvals app", meta: "Rollout wave 2 · sessions Tue and Thu", actor: "sam", state: "queued" },
]

export type Playbook = {
  id: string; name: string; version: string; status: "Stable" | "Beta"; runs: number
  merged: string; saved: string; owner: keyof typeof people; engagements: number
  steps: string[]; guardrails: string[]; baseline: number; withPlaybook: number; failsOn: string
}

export const playbooks: Playbook[] = [
  { id: "hc", name: "Health checks for pipelines", version: "v2.0", status: "Stable", runs: 51, merged: "96%", saved: "1.8h", owner: "ali", engagements: 4,
    steps: ["Find pipelines with no checks on outputs", "Profile each output: freshness, row counts, nulls", "Propose checks with thresholds", "Add them on a branch and run builds", "Request review with a summary"],
    guardrails: ["Branch only", "Human review required", "Pipelines and checks only", "No ontology writes"], baseline: 2.5, withPlaybook: 0.7, failsOn: "Pipelines with no owner in Foundry (2 of 51 runs)" },
  { id: "oa", name: "Ontology action from spec", version: "v1.3", status: "Stable", runs: 38, merged: "92%", saved: "3.2h", owner: "josh", engagements: 3,
    steps: ["Read the spec from the task and its Slack thread", "Find the object types and datasets it touches", "Add properties and write the validating function", "Create the action with submission criteria", "Build, test and validate the ontology on a branch"],
    guardrails: ["Branch only", "Human review required", "One object type per run", "No production data writes"], baseline: 4.5, withPlaybook: 1.3, failsOn: "Specs that span two object types (3 of 38)" },
  { id: "do", name: "Dataset to object type", version: "v1.1", status: "Stable", runs: 44, merged: "93%", saved: "1.5h", owner: "maya", engagements: 4,
    steps: ["Profile the dataset and propose a primary key", "Map columns to typed properties", "Create the object type and backing link", "Index it and validate", "Request review"],
    guardrails: ["Branch only", "Human review required", "One dataset per run"], baseline: 2.0, withPlaybook: 0.5, failsOn: "Datasets without a stable key (3 of 44)" },
  { id: "pb", name: "Pipeline Builder to Code Repos", version: "v0.4", status: "Beta", runs: 12, merged: "9 of 12", saved: "6.5h", owner: "maya", engagements: 2,
    steps: ["Export the Pipeline Builder graph", "Translate each node to a PySpark transform", "Recreate schedules and checks", "Diff outputs against the original for 3 days", "Request review with the diff"],
    guardrails: ["Branch only", "Human review required", "Original pipeline keeps running"], baseline: 9, withPlaybook: 2.5, failsOn: "Graphs with custom UDFs (3 of 12)" },
  { id: "er", name: "Entity resolution setup", version: "v0.2", status: "Beta", runs: 7, merged: "5 of 7", saved: "Too few runs", owner: "sam", engagements: 1,
    steps: ["Profile candidate keys across sources", "Propose blocking and match rules", "Run on a sample and report precision", "Write the resolved object type", "Request review with match samples"],
    guardrails: ["Branch only", "Human review required", "Sample data only until approved"], baseline: 14, withPlaybook: 5, failsOn: "Sources with free-text names (2 of 7)" },
  { id: "su", name: "Workstream status update", version: "v3.0", status: "Stable", runs: 64, merged: "98%", saved: "0.8h", owner: "josh", engagements: 4,
    steps: ["Read the week’s Slack, Notion and Foundry changes", "Group them by workstream", "Draft the update in the client’s template", "Flag risks and blocked asks", "Send to the lead for review"],
    guardrails: ["Draft only, never sent", "Human review required", "No client data leaves the tenant"], baseline: 1.2, withPlaybook: 0.4, failsOn: "Weeks with no Slack activity (1 of 64)" },
]

export const trace = [
  { t: "14:02:11", tool: "Palantir MCP", what: "Read object type Valuation Mark" },
  { t: "14:02:40", tool: "Palantir MCP", what: "Read dataset valuation_marks (schema only)" },
  { t: "14:03:05", tool: "Palantir MCP", what: "Created branch run/R-2481" },
  { t: "14:05:22", tool: "Palantir MCP", what: "Added properties approval_status, approval_reason" },
  { t: "14:07:48", tool: "Code Repos", what: "Wrote approveValuationMark with 12 unit tests" },
  { t: "14:09:30", tool: "Palantir MCP", what: "Created action type Approve valuation, 3 parameters" },
  { t: "14:12:02", tool: "Builds", what: "Triggered 4 builds, all passed" },
  { t: "14:12:40", tool: "Checks", what: "Ran 6 data expectations, all passed" },
  { t: "14:13:10", tool: "Acta", what: "Requested review from Josh" },
]

export type ViewState = "populated" | "loading" | "empty" | "error"
