<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/hero-light.svg">
  <img alt="Praise Masunga, software engineer in Chinhoyi, Zimbabwe. I build the registers, ledgers and helpdesks that institutions run on. Open to collaboration." src="assets/hero-light.svg" width="100%">
</picture>

**Software engineer in Chinhoyi, Zimbabwe.** I build web, mobile, and AI products for universities, clinics, water services, and small businesses.

[![Portfolio](https://img.shields.io/badge/praisetech.tech-062b8a?style=flat-square)](https://praisetech.tech)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-062b8a?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/praisemasunga/)
[![Email](https://img.shields.io/badge/praisetechzw@gmail.com-062b8a?style=flat-square&logo=gmail&logoColor=white)](mailto:praisetechzw@gmail.com)
[![X](https://img.shields.io/badge/@praisetech__zw-062b8a?style=flat-square&logo=x&logoColor=white)](https://x.com/praisetech_zw)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/signals-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/signals-light.svg">
  <img alt="Contributions, public repositories, stars earned and pull requests, with a 52-week contribution sparkline. TypeScript, Dart, Python, JavaScript." src="assets/signals-light.svg" width="100%">
</picture>

</div>

## Selected work

| Project | What it does | Built with |
| --- | --- | --- |
| **[autopilot-cli](https://github.com/PraiseTechzw/autopilot-cli)** &nbsp; [![stars](https://img.shields.io/github/stars/PraiseTechzw/autopilot-cli?style=flat-square&label=%E2%98%85&color=062b8a)](https://github.com/PraiseTechzw/autopilot-cli/stargazers) | Python CLI for bounded, inspectable AI-assisted development. The AI can read your repository; it cannot modify it without an explicit flag. | Python · VS Code |
| **[Taste of Zimbabwe](https://github.com/PraiseTechzw/recipe)** &nbsp; [![stars](https://img.shields.io/github/stars/PraiseTechzw/recipe?style=flat-square&label=%E2%98%85&color=062b8a)](https://github.com/PraiseTechzw/recipe/stargazers) | Recipe discovery app with saved favourites and step-by-step cooking. On Google Play with 100+ installs. | Android · Web |
| **[itrack-zimbabwe](https://github.com/PraiseTechzw/itrack-zimbabwe)** &nbsp; [![stars](https://img.shields.io/github/stars/PraiseTechzw/itrack-zimbabwe?style=flat-square&label=%E2%98%85&color=062b8a)](https://github.com/PraiseTechzw/itrack-zimbabwe/stargazers) | ERP covering inventory, purchases, sales, accounting, and requisitions for a Zimbabwean distributor. | PHP · MySQL |
| **[borewatch](https://github.com/PraiseTechzw/borewatch)** &nbsp; [![stars](https://img.shields.io/github/stars/PraiseTechzw/borewatch?style=flat-square&label=%E2%98%85&color=062b8a)](https://github.com/PraiseTechzw/borewatch/stargazers) | Borehole registration, permit workflow, and field inspection, with a preliminary groundwater-risk screen. | Postgres · TypeScript |
| **[CUT SmartFix](https://github.com/PraiseTechzw/cut-smartfix)** &nbsp; [![stars](https://img.shields.io/github/stars/PraiseTechzw/cut-smartfix?style=flat-square&label=%E2%98%85&color=062b8a)](https://github.com/PraiseTechzw/cut-smartfix/stargazers) | Campus maintenance for students, ICT technicians, physical-maintenance staff, security, and administrators. Android and web. | TypeScript |
| **[CUT ICT Helpdesk](https://github.com/PraiseTechzw/CUT-ICT-HELPDESK)** &nbsp; [![stars](https://img.shields.io/github/stars/PraiseTechzw/CUT-ICT-HELPDESK?style=flat-square&label=%E2%98%85&color=062b8a)](https://github.com/PraiseTechzw/CUT-ICT-HELPDESK/stargazers) | Support ticket management for the university's ICT department. | PHP |
| **[Teachfolio](https://github.com/PraiseTechzw/teachfolio)** &nbsp; [![stars](https://img.shields.io/github/stars/PraiseTechzw/teachfolio?style=flat-square&label=%E2%98%85&color=062b8a)](https://github.com/PraiseTechzw/teachfolio/stargazers) | Lesson planning, reflection, and evidence portfolios for teachers. Institution-scoped auth and private storage. | TypeScript · Supabase |
| **[mama-mobile](https://github.com/PraiseTechzw/mama-mobile)** &nbsp; [![stars](https://img.shields.io/github/stars/PraiseTechzw/mama-mobile?style=flat-square&label=%E2%98%85&color=062b8a)](https://github.com/PraiseTechzw/mama-mobile/stargazers) | Pregnancy guidance for expecting mothers in English, ChiShona, and isiNdebele. | TypeScript |

Also: [Paynow NodeJS SDK](https://github.com/PraiseTechzw/Paynow-NodeJS-SDK) (Zimbabwe's payment gateway), [mamas-shop](https://github.com/PraiseTechzw/mamas-shop) (offline sales, stock, and customer credit), [Lunavo](https://github.com/PraiseTechzw/Lunavo) (student wellness and peer support at CUT).

## Why the work looks like this

Almost every project above runs inside an institution, and that changes the engineering well before it changes the interface.

- **Connectivity is not assumed.** A shop records sales, stock, and customer credit offline, then reconciles when the network returns.
- **English is not the default.** Maternal-health guidance ships in ChiShona and isiNdebele as first languages, not as translations bolted on at the end.
- **Identity is institutional.** Students, technicians, reviewers, and admins see different data, so roles, scoping, and audit trails come before features.
- **Payments run through Paynow,** not Stripe, which means owning the SDK when the existing one falls short.

## Flagship: Autopilot CLI

[Autopilot](https://github.com/PraiseTechzw/autopilot-cli) is where I work out what AI tooling should feel like in a normal developer's terminal. **1.1.0** is the current stable release.

The premise is that an agent should be inspectable and bounded. In practice that means:

- Requests are read-only, with credentials redacted before they leave the machine.
- Commits require `--allow-medium`; high-severity review findings block the workflow outright.
- Deterministic local work comes first: project analysis, test discovery, secret scanning, and Git checkpoints with an append-only flight recorder.
- Providers are adapters, so it runs against OpenRouter, any OpenAI-compatible gateway, or no model at all.

There is a VS Code dashboard alongside the CLI. `pip install` the wheel from the releases page, or [try the web tool](https://autopilot-cli.praisetech.tech/).

## Stack

TypeScript and Python carry most of the work. Dart and Kotlin when the product has to live on a phone, PHP where the institution already runs it, Postgres underneath most of it.

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/stack-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/stack-light.svg">
  <img alt="Stack: TypeScript, Python, Dart, Kotlin, PHP, React, Next.js, Flutter, Node.js, Postgres, Supabase, Docker, Git and Linux." src="assets/stack-light.svg" width="100%">
</picture>

</div>

## The year, one cell at a time

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PraiseTechzw/PraiseTechzw/output/snake-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/PraiseTechzw/PraiseTechzw/output/snake-light.svg">
  <img alt="The contribution graph being cleared by a snake." src="https://raw.githubusercontent.com/PraiseTechzw/PraiseTechzw/output/snake-light.svg" width="100%">
</picture>

<sub>Rebuilt nightly from the contribution graph. The plate above counts the same year.</sub>

</div>

## How I work

1. Start with the operational problem, not the stack.
2. Ship the smallest version that a real user can finish a real task in.
3. Design for the environment it lands in: the device, the connection, the language, the person using it.
4. Leave a handoff. The next developer should be able to run it, read it, and extend it without asking me.

## Now

- Maintaining Autopilot CLI and its VS Code extension.
- Building institutional software around Chinhoyi University of Technology.
- Open to collaboration on education, health, water, and civic infrastructure.

<div align="center">

**[praisetech.tech](https://praisetech.tech)** · **[LinkedIn](https://www.linkedin.com/in/praisemasunga/)** · **[Email](mailto:praisetechzw@gmail.com)**

<sub>Chinhoyi, Zimbabwe · <a href="https://praisetechzw.github.io/PraiseTechzw/">Profile site</a> · <a href="templates/README.md">Profile templates</a></sub>

</div>
