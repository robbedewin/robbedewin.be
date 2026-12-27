---
title: "A financial planning engine for Belgium"
summary: "A market-data store with reproducible time travel, feeding a Belgian financial plan and a yearly review rendered in plain Python."
description: "Two cooperating Python projects: market_data, a versioned instrument registry and price store with as-of time travel, and financial_report, which turns a data bundle into a full Belgian financial plan."
tags: ["Python", "DuckDB", "Jinja2", "Data pipeline"]
kicker: "personal"
order: 2
featured: true
period: "Personal project"
---

Belgian personal-finance advice is mostly generic, and the parts that are not —
the tax treatment, the pension projection, the succession rules — are the parts
that actually change the answer. I wanted to be able to produce a real,
numerically honest financial plan for a given household, and to be able to
regenerate last year's plan next year and get the same numbers back.

That turned into two projects that fit together.

## `market_data` — the store

A YAML registry declares instruments and factor sets: roughly 170 instruments
and 38 factor sets, each with its provenance. Fetchers pull from yfinance, the
ECB, FRED, STOXX, the Ken French data library, AQR, Damodaran, Shiller,
Goyal–Welch, Wikifin and broker CSV exports, and write Parquet. DuckDB queries it. A small public API
(`md.get()`, `md.fx()`, `md.dividends()`, `md.factors`) and an `mdata` CLI
(`status`, `validate`, `health`, `explain`, `plot`, `snapshot`, `update`) sit on
top.

The feature the whole design turns on is `as_of=`. Every read can be pinned to a
date, so a report rendered today from last year's `as_of` reproduces last year's
numbers exactly. Without that, a "plan" is a screenshot of whatever the market
happened to be doing on the day it was rendered, and there is no way to tell a
modelling change from a price change.

## `financial_report` — the document

A per-household data bundle (`profile.yaml`, `holdings.yaml`, `transactions.csv`)
becomes a Dutch financial plan in HTML and PDF: goals and risk capacity, net
worth and the cash buffer, savings-account rates, home, property and loans
(including rent versus buy and refinancing), investment policy (an index core,
whether an earlier fund switch paid off, lump sum versus spreading in,
rebalancing with its tax cost), a Monte Carlo pension projection in today's
euros, insurance cover, succession and gifts, and behavioural risks. It ends in
one ranked list of actions, each with the amount it is ranked on and who does it
when; the summary shows the first three from the same list, so the front and the
back can't disagree, and a one-page action sheet puts them on paper to tick off.
A yearly review then measures each year against the plan
that was frozen for it.

Every Belgian tax constant lives in a YAML file with its source and the date it
was last checked, and a doctor lists the ones due for review. The rendering is
plain Python: Markdown and Jinja2 templates to HTML, and headless Chromium for
the PDF, with a matplotlib palette that matches the document. It started on
Quarto; I moved off it so the product has no notebook cache and no LaTeX to keep
working. Around it: about 2,400 tests, GitHub Actions CI that runs ruff and
pytest and renders both synthetic households end to end, and a check script that
renders every real household and flags nonsense values, stale prices and tables
wider than the page.

<div class="note">

Both repositories are private, because the working tree contains real household
data. The sample plan below is generated from a fully synthetic household that
exists in the repository for exactly this purpose.

</div>

<p><a class="download" href="/reports/voorbeeld-plan.html">Read a sample plan (Dutch, synthetic data)</a></p>

## What I would tell you it taught me

The engineering lesson was that reproducibility is a data-layer property, not a
reporting one. I tried to solve it at the report level first — caching figures,
pinning versions — and it does not work, because the input keeps moving
underneath. Pushing `as_of` down into the store and making every read take it
was the change that made the rest of the system honest.
