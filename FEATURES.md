# What the landing shows, and where each claim comes from

Every number and name on the landing page comes from this list. Each item was read in the
source of the repos under the project root (December 2026: backend 1.1.135, frontend 1.1.150,
geomind 0.4.139, gemini 0.6.35). Do not add a claim to the page that is not here.

## GeoMind: the agent workspace (geomind, backend, frontend)

### Agents and loops
- 17 agents in 5 teams (`geomind/geomind/agents/{project,case,design,analysis,support}/`):
  Project (Coordinator, ProjectLead, Reviewer, Explainer), Case (CaseLead, Geoscientist),
  Design (DesignLead, Process, Integration, Reservoir, Well, EnergySystems engineers),
  Analysis (AnalysisLead, Economist), Support (SupportLead, Curator, Summarizer).
- Each role can take its own model (`GEOMIND_<ROLE>_MODEL`), with no fallback model.
- Loops: ToolLoop, DesignLoop, CompareLoop (`geomind/geomind/loops/`). CompareLoop designs
  alternatives side by side and retries a rejected one.
- Design engineers fill their parts in parallel (`GEOMIND_DESIGN_CONCURRENCY`); agents hand work
  to each other (`engine/delegation.py`).
- 16 skills (`geomind/geomind/skills/*/SKILL.md`).
- A design counts as verified only when gemini checked it on the user's original case
  (`engine/hooks.py` Verified, `tools/gemini/origin.py`).

### Guardrails and provenance
- No default values: a missing value is named as missing, never filled in (`geomind/docs/rules.md`).
- Source order: the user, project files, the knowledge base, MCP servers, then ask the user; every
  value cites its source (`geomind/geomind/prompts/shared/rules.md`).
- A value no file or user gave enters the case only after the user confirms it.
- Each value records its source: user, agent, default or auto-approve (`context/state.py`).
- Every difference from the user's case is listed; only the user approves it (`tools/gemini/origin.py`).
- A question is asked once per run tree, also across resumes (`engine/questions.py`).
- Agents never convert units or compute physics themselves; gemini does.
- Web search: at most 6 searches per agent per run, SSRF-safe page reads (`tools/web.py`).

### Runs
- Every run is an event log that can be resumed and replayed (`engine/{log,replay,recovery}.py`).
- Permission modes auto, ask, readonly, plan with allow / ask / deny rules per tool (`engine/permissions.py`).
- Hooks: TokenBudget, CostBudget, TimeLimit, ProjectBudget, RequireApproval, Verified, Cancellation.
- Context compaction by the Summarizer (`engine/compaction.py`).
- Interrupted runs resume when the worker restarts (`backend/src/celery.py`).
- Run log export as JSON or Markdown (`backend/src/api/v1/assistant/runs/services.py`).
- Live stream over WebSocket with heartbeat, SSE fallback (`runs/router.py`, `frontend/src/shared/sse/stream.ts`).

### Workspace (frontend pages, `frontend/src/domains/*/routes.ts`)
- Chat: agent tree, usage ring, streaming markdown, attachments by drag and drop, saved drafts,
  request cards (allow / deny with a reason, answer options), auto-approve per chat and per user,
  cancel, suggested next steps, alternatives table.
- Overview: five design steps, next step, recent chats, activity feed.
- Case: forms from gemini's schema with units and validation, versions with diff and restore,
  a banner for what blocks the studies.
- Plant: flowsheet canvas (React Flow, ELK auto layout), palette, templates, port suggestions,
  inspector, parameters and ranges, problems list, history.
- Study: queued, running, done, failed, cancelled, blocked; pinned to a plant version; evolve gives
  ranked structures, any of which can become the plant.
- Results: KPI tiles, capacities, coverage, constraint checks, findings, compare with Pareto, adopt.
- Report: 13 sections (summary, case, design, capacities, coverage, checks, costs, capex, emissions,
  findings, assumptions, agentlog, appendix); Markdown or PDF with the flowsheet as SVG; Vazirmatn
  with HarfBuzz shaping for Persian and Arabic.
- Runs and logs: every run with status, tokens and cost; a full log by agent and step.
- Library and Knowledge: pdf, txt, md, csv, tsv, json, xml, yaml, yml, log; keyword search with page marks.
- Connectors: MCP over HTTP or SSE; no auth, bearer, or a custom header; health check reachable,
  initialize, auth, tools; chosen per project.
- Memory: lessons per role, verified designs and user facts; recalled by case similarity; on or off per project.
- Settings: budget in tokens and money, memory, connectors, export, delete. Projects import and export.
- Sign-in with email and password, admin and member roles; light, dark and system theme.

### Platform
- API: 76 paths, 95 operations (`backend/openapi.json`) plus one WebSocket.
- 17 database tables, 15 migrations; Celery workers; MinIO for files; self-hosted SearXNG for web search.
- Sandboxed Python in Docker: no network, read-only root, CPU, memory and time limits (`geomind/sandbox/docker.py`).
- Rate limit 100 requests per minute per token or IP.
- Evals: 19 tasks in 7 suites, judged by code, never by an LLM (`geomind/evals/`).
- Tests (test functions): geomind about 1,890, backend about 698, frontend about 460 plus Playwright.
- Production: Docker Compose, Traefik, Cloudflare Tunnel, a maintenance page during deploys.

### Not shown on purpose
- The Operation feature (time series, well performance, integrity) is a disabled placeholder.
- ChromaDB and InfluxDB start but no feature uses them: no vector-search or time-series claims.
- No sign-up, invites or SSO; no RTL interface (only the PDF report).

## GEMINI: the digital twin (gemini)

- 40 process modules plus 8 boundary modules (`gemini/modules/__init__.py`), in 13 categories
  (`gemini/_utils/registry.py`).
- 16 ready plant classes (`gemini/plants/__init__.py`).
- Ports carry brine, hot_water, chilled_water, gas, electricity, fuel, heat, air, waste, chemical
  with direction, phase, level and flow (`gemini/streams/kinds.py`).
- Plants from code or JSON; superstructures with optional, choice and bypass; recycle loops by
  Wegstein iteration; targets by Brent's method; dated parameters and bindings to data columns.
- Models named in the code: ESP with the TNO polynomial, Gringarten–Sauty breakthrough, Ramey
  downhole heat exchanger, heat pump with Carnot or Lorenz COP, CHP with a Willans line, absorption
  and adsorption chillers, ORC, IAPWS-IF97 flash, Baumann flash turbine, affinity-law pumps,
  IEC 60534 valves, Darcy–Weisbach pipes, ATES, ISA PID with anti-windup.
- 18 physics topics; standards NORSOK M-506, de Waard–Lotz, DNV RP O501, API RP 14E, IAPWS-IF97,
  Swamee–Jain, Beggs–Brill, Henry's law.
- Every module has a mass and energy balance; `plant_balance` closes the plant.
- Merit-order dispatch with CO2 price and planned outages (`gm.schedule`).
- Run modes simulate, replay, live, resume; any time step; time zones and DST; numpy and python
  backends give the same numbers; checkpoints bit-exact; replay reports module health.
- Studies: run, minimize (differential evolution and a polish), evolve (NSGA-II, Pareto front),
  sample (Monte Carlo, p5/p50/p95), sensitivity (one-at-a-time tornado), size; calibrate (least
  squares). Parallel runs give the same numbers as serial.
- KPIs: capex, opex, annualised cost, LCOH, LCOC, LCTS, NPV, payback, CO2 (with methane by GWP),
  coverage, COP, peaks. Annuity discounting; time-varying prices.
- Units: about 136 unit strings including oilfield units; free text is refused.
- 10 JSON schemas; 7 error classes and 39 error codes; `gm.check` lists what a run lacks.
- 2,957 test functions; Python 3.11–3.14; Apache-2.0; core dependencies numpy, scipy, pandas,
  pydantic, pytz; a Docker sandbox image per release.

## Added 2026-12-05

- Speed, measured on the GeoMind server (Intel Core i9-13950HX) with GEMINI 0.6.35 and
  `scripts/bench_year.py` (cadences extended to an hourly year), median of three calls after a
  warm-up, compiled engine: a year at hourly steps (8,760) in 0.055 s (doublet heat plant),
  0.151 s (shallow district), 0.194 s (hackathon structure), 0.237 s (heating and absorption
  cooling), 0.346 s (hackathon heating and cooling); a daily year of the hackathon plant 0.067 s
  (eager).
- Compiler (`gemini/compiler/`): proxy tracing of forward() into one graph; common-subexpression
  elimination (ESP 120 to 109 nodes, `.claude/docs/native-engine.md` §12); `GraphCache` keyed by
  structure; stateless parts vectorised over rows, state in one `scan`, recycle loops as one
  `fixed_point` node; lockstep batched trials, `MAX_ROWS = 40000` (109 daily-year trials).
- Evolve (`gemini/study/evolve.py`, `study/_utils/genetic.py`): NSGA-II, SBX and polynomial
  mutation, uniform crossover and random reset for choices, non-dominated sorting and crowding,
  Deb's feasibility-first dominance, compass local search for half the children, hypervolume per
  generation, one seed gives the same result whatever the process count.
- Module source shown verbatim (docstrings cut to their first line): Mixer, Splitter, Valve
  forward() from `gemini/modules/piping/`.
