---
title: "Cathedrals, bazaars, and AI data sprawl"
date: "2026-10-01"
contributor: aj-welch
subtitle: "Semantic layers standardize metrics. Session traces preserve the work behind an answer so teams can inspect, challenge, and improve it."
image: "/images/newsletter/langfuse-trace-anatomy.png"
imageAlt: "Illustrative Langfuse trace diagram showing document retrieval, model calls, and events nested along an execution timeline."
placeholder: true
---

*Trace diagram: [Langfuse](https://langfuse.com/academy/tracing#anatomy-of-a-trace),
[MIT license](/images/newsletter/langfuse-trace-anatomy.license.txt).*

## The bottleneck moved

An employee has a question, opens an AI assistant, and builds an analysis without filing a ticket. That’s a win. More people can investigate problems, test ideas, and make useful things without waiting for someone who knows the right Python library.

The problem starts when someone else needs to trust the result.

Which tables did it use? What happened to the filter excluding internal accounts? Does “revenue” mean bookings or recognized revenue? A polished chart answers none of these questions.

[Hex’s article on AI data sprawl](https://hex.tech/blog/ai-data-sprawl) describes precisely this problem: analyses scattered across chats, files, and laptops, missing the context, table choices, filters, and traceability needed to inspect them. The diagnosis isn’t just inconsistent definitions. It’s missing records of how work happened.

Meanwhile, [Protiviti describes coding assistants carrying non-engineers through pipelines, modeling, enrichment, and front-end development](https://tcblog.protiviti.com/2026/07/21/business-analytics-in-2026-welcome-to-the-agentic-shadow-analytics-era/)—steps that previously served as technical gates. That’s practitioner commentary, not a productivity benchmark, but the mechanism matters.

The bottleneck is moving from producing an answer to understanding whether that answer deserves to be used.

## The data platform follows the business

It’s tempting to respond by insisting that every analytical question pass through a centrally maintained model.

But the business doesn’t wait for the model.

Products change. Sales processes change. A founder asks whether a new customer segment behaves differently, before anyone has agreed that the segment deserves a permanent dimension. Some variation is legitimate exploration, not broken governance.

Eric S. Raymond’s [*The Cathedral and the Bazaar*](https://nakamotoinstitute.org/library/the-cathedral-and-the-bazaar/) offers a useful comparison. The essay, originally presented in 1997 and subsequently revised in the linked text, contrasts development styles—not simply proprietary and open-source licensing. Even the Emacs C core appears as cathedral-style development. The bazaar depends on frequent releases, user feedback, and a coordinator who can recognize good contributions.

My extension to analytics is straightforward: **we need both approaches**. Build dependable shared infrastructure, and make room for questions it doesn’t yet anticipate.

But isolated AI-generated notebooks aren’t a bazaar. They’re isolated notebooks. Shared visibility, qualified review, and incorporated corrections create the feedback loop. More outputs—or more viewers—don’t automatically produce correctness.

This is an operating argument, not a law that faster companies necessarily have messier data.

## Keep the safeguards; stop making them the only path

Semantic layers, permissions, testing, and approval workflows solve real problems. Known definitions shouldn’t need to be rediscovered every Tuesday. Access restrictions shouldn’t depend on whether an assistant remembers to be careful.

Good governance accelerates work by giving people reliable building blocks.

[Omni’s description of its apps](https://omni.co/blog/introducing-apps) illustrates this approach: generated queries reference fields in a shared semantic model, and changes to definitions and access rules flow through to apps. That’s a documented vendor architecture, not a guarantee that every resulting analysis is valid. Still, grounding generation in maintained definitions is useful.

The trade-off is coverage and change cost. What happens when the question requires a population, relationship, or provisional definition the model doesn’t contain? Requiring a central model change for every exploratory question can turn the data team into a queue again.

Think of prevention and observation as compile-time and runtime concerns—an analogy, not a product taxonomy. Semantic systems can enforce policies at execution time and produce logs; observability can reveal patterns worth turning into preventive controls.

We need enforcement **and** reconciliation. Enforce access boundaries and established definitions where appropriate. Then inspect authorized variations, understand disagreements, and decide what should become standard.

“Ask forgiveness afterward” has a narrow place here: authorized, reversible, low-risk iteration. It is not permission to expose private data, bypass access controls, or review a consequential decision only after someone has acted on it.

## Record the route, not just the answer

A centrally designed model is a plan. A useful work record is a map: where someone went, what they used, and where the terrain differed from expectations.

You need both. But a map shouldn’t require every journey to follow a preapproved route.

My recommendation is to retain enough context to investigate an artifact without reconstructing the whole exercise from someone’s memory:

- **Purpose and ownership:** artifact ID or link, responsible owner, question, and intended use.
- **Inputs and execution:** relevant prompts and available context, executed SQL or code, and query/run IDs where available.
- **Meaning and state:** metric definitions, filters, population, source/version or as-of information, and refresh time.
- **Boundaries and outcomes:** authorization scope without credentials, generated output, and review/correction history.

This is a proposed operating practice, not a feature checklist that any tool below automatically fulfills.

When two answers disagree, compare definitions, time windows, populations, permissions, freshness, and implementation. Then decide whether the difference is legitimate or an error. Record the resolution.

And don’t stop at SQL correctness. As [*AI Has Made Everyone an Analyst* argues](https://sergedegosson-data-analytics-ai.beehiiv.com/p/ai-has-made-everyone-an-analyst-that-should-worry-you), an accurately calculated average can use the wrong population; correlation doesn’t establish causation; a trend can conceal a definition change.

A transcript isn’t a complete execution trace. A trace isn’t reproducibility without adequate input and version context. Neither proves the conclusion correct. Record prompts, outputs, tool events, and explicit decisions—not supposed access to a model’s hidden reasoning.

## Three ways to start collecting the map

These examples come from documentation, not hands-on testing. They capture different, overlapping parts of the work record. None resolves business disagreements for you.

### Amp: make the work inspectable

[Amp documents threads](https://ampcode.com/docs/threads) containing user prompts, agent replies, tool calls, and changed files. Threads can be revisited, handed to teammates, or referenced from later threads; Amp also supports connecting threads to commits.

That gives a reviewer something more useful than a final answer pasted into Slack.

Its multiplayer mode lets invited workspace members prompt the agent and use its execution environment, but with conditions: eligible non-private threads must run in an orb or on a shared runner. Don’t assume every local or private thread becomes collaborative automatically.

The opportunity is a shared work record. Thread sharing itself is not semantic reconciliation.

### Entire: connect sessions to versioned changes

[Entire’s CLI documentation](https://github.com/entireio/cli) describes checkpoints containing prompts, transcripts, and touched files, linked to commits through an `Entire-Checkpoint` trailer. By default, checkpoints live in separate Git refs rather than commits on the working branch.

Checkpoints are one component of a broader collaboration and memory platform—not merely a folder of transcripts, and not a complete analytics lineage system. They offer a connection between an agent session and versioned changes, without guaranteeing the warehouse inputs needed to reproduce an analysis.

There’s a sharp privacy edge: the documentation warns that pushed checkpoint transcripts can be read from a public repository, and secret redaction is best effort. This is not a recommendation to publish company sessions.

### Langfuse: instrument events you can evaluate

[Langfuse’s experimental first-party Pi extension](https://langfuse.com/integrations/developer-tools/pi-agent) documents prompt traces, session-grouped turns, model requests, tool-call inputs and outputs, and supported subagent activity. That offers material for searching, evaluation, and analysis—not guaranteed end-to-end analytics provenance.

Scope matters. Its [LiteLLM Proxy integration](https://langfuse.com/integrations/gateways/litellm) logs LLM calls routed through that proxy, including usage, cost, and latency. Proxy coverage alone doesn’t establish capture of warehouse queries, every tool execution, or out-of-band work.

For warehouse analysis, the documented [ClickHouse integration](https://langfuse.com/integrations/clickhouse/data-warehouse) exports Parquet through object storage into ClickHouse Cloud using ClickPipes. That’s an export-and-ingestion path, not arbitrary access to Langfuse Cloud’s internal database. [Scheduled blob export is plan-dependent](https://langfuse.com/docs/api-and-data-platform/features/export-to-blob-storage), so check availability rather than assuming it’s included.

## Govern what becomes consequential

Collecting records creates another sensitive dataset—and ongoing storage, access-management, and review work. Capture selectively, with access controls, redaction, retention limits, and appropriate consent. Don’t centralize every raw payload just because you can.

Then establish an operating loop:

1. Allow authorized, low-risk exploration.
2. Retain the relevant work record.
3. Investigate disagreements rather than automatically suppressing them.
4. Review consequential outputs **before** use.
5. Assign ownership to work others will depend on.
6. Promote stable definitions, tests, and controls into the shared platform.

Not every experiment deserves maintenance. Some should be discarded. Others should become the next reliable building block, with their corrections incorporated rather than buried in a chat.

That is how the cathedral and bazaar reinforce each other. The shared platform makes exploration safer and easier; exploration reveals what the platform needs next.

The goal isn’t maximum control or maximum output. It’s useful agency with accountable consequences.

Let people explore. Keep enough of the map to inspect the journey. And when an answer becomes consequential, give it the review and ownership it deserves.
