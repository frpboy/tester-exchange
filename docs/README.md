# TesterCircle Documentation

This folder is the full documentation set for TesterCircle, an India-first launch community
where developers meet their initial customers and first real users, for Google Play closed
testing and iOS TestFlight launches. A free test-for-test exchange with credits and daily
check-ins is the mechanism underneath, and early users are recognised with the permanent
Founding Member role. The docs cover why the product exists, what it must do, how it is built,
how it looks and behaves, how its data is stored, and the plan for taking it from a solo fix
to a small, trusted community.

## Reading order

Read the documents in this order if you are new to the project. Each one builds on the previous.

| # | Document | What it covers |
|---|----------|----------------|
| 1 | [01-vision-and-problem.md](01-vision-and-problem.md) | Why TesterCircle exists: the personal problem behind it, Google's 12 testers for 14 days rule, the gap in Kerala, India, and global options, the goal, and the solution framed as what, why, and how. |
| 2 | [02-prd.md](02-prd.md) | Product Requirements Document: objectives, success metrics, personas, MVP scope, user stories with acceptance criteria, functional and non-functional requirements, risks, and open questions. |
| 3 | [03-trd.md](03-trd.md) | Technical Requirements Document: architecture, data flow, auth flow, the PWA install gate, Web Push design, security and privacy, environments, deployment, and the hardening backlog. |
| 4 | [04-tech-stack.md](04-tech-stack.md) | The tech stack and why each piece was chosen, free-tier costs and limits, and the alternatives that were considered and rejected. |
| 5 | [05-ui-ux.md](05-ui-ux.md) | UI and UX: design principles, brand, information architecture, a screen-by-screen specification, key user flows, copy rules, accessibility, and future UX work. |
| 6 | [06-database-design.md](06-database-design.md) | Database design: every table in `supabase/schema.sql`, fields, relationships, indexes, Row Level Security policies, seed data, and the credits ledger logic. |
| 7 | [07-roadmap-and-plan.md](07-roadmap-and-plan.md) | The full detailed plan: phases from validation to growth, milestones, risks and mitigations, and the dated decision log. |

## How these docs relate to the code

- The main [README.md](../README.md) in the repo root is the quick start: setup, demo mode,
  credits summary, PWA and push summaries, and deploy steps.
- These docs are the long form. Where a doc and the code disagree, the code and
  `supabase/schema.sql` are the source of truth, and the doc should be fixed.
- Status honesty rule: TesterCircle code is built locally and build-verified. The GitHub repo
  `frpboy/tester-exchange` exists and the Supabase project exists and is Healthy. The code push
  and the Vercel deploy are in progress and are not claimed as live anywhere in these docs
  until they are verified.

## Who should read what

- **Founder and future maintainers:** all of it, in order.
- **Contributors writing code:** 02-prd.md, 03-trd.md, 04-tech-stack.md, 06-database-design.md.
- **Designers and anyone writing UI copy:** 01-vision-and-problem.md and 05-ui-ux.md.
- **Community moderators (later):** 01-vision-and-problem.md and 07-roadmap-and-plan.md.
