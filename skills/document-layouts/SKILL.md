---
name: document-layouts
description: Write, preview and publish a CorePilot form's own Typst layout (a quote, invoice, purchase order or any other document CorePilot generates) through its MCP server or REST API. Use when asked to change how a form looks beyond its settings, lay out a form from scratch, fix a layout that fails to print or falls back, or match a tenant's existing documents.
metadata:
  author: corepilot
  version: "1"
---

# Writing a form's layout

Every form CorePilot prints (`describe` with type `document_template` lists them, each addressed by its form: `customer_quote`, `invoice`, `purchase_order`, …) prints on our standard layout unless its `layout_source` holds a Typst layout of its own. The layout is code: it reads the record it prints off as JSON and lays out the page. Writing one asks for the `settings:manage` grant, an owner's or an admin's, and for the tenant's Custom layouts module: without it, changing a layout, previewing an unsaved one, a check and restoring a version that has one are refused (403 `not_entitled`), while the form's other settings still save and publish, and a layout already published keeps printing. Connecting a client is the `corepilot` skill's.

## The loop

Each step names its MCP tool, then in brackets the same verb on the REST API (`/openapi.json`), whose answers carry the same fields; over REST a page image comes as base64 in `pages[].content_base64`.

1. **Read the form.** `get` with `type: "document_template"` and `record: "customer_quote"` (`GET /document_templates/customer_quote`). The top level is what prints now; `draft` is present when someone has changes not yet published. `layout_source` null means our standard layout.
2. **Write the draft.** `update` with `attributes: { layout_source: "…" }` (`PATCH /document_templates/customer_quote` with `{ "layout_source": "…" }`). Every change lands on the form's draft, opening one off what prints if there is none, and nothing prints differently yet. The save refuses, naming the line, a source that names `plugin`, Typst's loader for compiled WebAssembly code, which a layout may not use (refused wherever the word appears, even in a comment or as a word it prints), imports anything but a published `@corepilot/<package>:<version>`, or reads an absolute path or one climbing out with `..`; at most 256 KB.
3. **Look at it.** `act` with `verb: "preview"` and `attributes: { record_type: "customer_quote", record_uuid: "<a quote's uuid>", format: "png" }` (`POST /document_templates/customer_quote/preview` with that body). It renders the draft (or, with no draft, what prints) against that record, stores nothing, and answers the first 5 pages as images at 144 pixels to the inch, which the MCP shows you as images, with `page_count` saying how many pages the document runs to. Look at every page before the next edit. `format: "pdf"` (the default) answers the PDF as `content_base64` instead. Leave out the record to render on the newest record the form prints off; the answer's `record` names the one it rendered. Add `layout_source` to the preview's attributes to render that source without saving it.
4. **Fix what failed.** A layout that doesn't compile is refused 422 `layout_failed`: its `detail` is "The layout failed at line N: reason", and `errors[0].line` the line. Fix that line and preview again.
5. **Publish.** `act` with `verb: "publish"` (`POST /document_templates/customer_quote/publish`). It first compiles the draft's own layout on up to three of the newest records the form prints off, and refuses the publish (409 `not_allowed`) naming the record and the failure if any fails. Its answer's `publish_check` says which records it compiled on (`records`, empty when nothing prints the form yet) and `internal_fields_printed`: every field marked internal (cost, margin, internal notes; `x-internal` in `/openapi.json`) that the layout prints, as a pointer like `/record/internal_notes`. That is a warning, never a refusal: tell the person, since such fields are never meant for the counterparty the document goes to. The tenant's owners and admins are mailed what changed. To see what a publish would find without publishing, `act` with `verb: "check"` (`POST /document_templates/customer_quote/check`), optionally with an unsaved `layout_source`: its `publish_check` also names, as `failure`, the record, line and reason a publish would refuse.
6. **Undo.** `act_irreversibly` with `verb: "discard_draft"` drops the draft (`POST /document_templates/customer_quote/discard_draft`). A published version is restored into the draft, once there is no draft, with `act`, `type: "document_template_version"`, `verb: "restore"` (`POST /document_template_versions/{uuid}/restore`), then published again. Clearing `layout_source` (`null`) goes back to our standard layout.

Preview against a record that exercises the layout: one with several lines, long descriptions, a missing optional field. Each preview and each publish check spends one of the tenant's 30 renders a minute (429 with `Retry-After` past it); a 503 means the render service didn't answer, which is never the layout's fault: try again.

## What a layout reads

`json(sys.inputs.data)` is one object with four keys:

- **`record`**: the record as `get` answers it for its type (`describe` lists the fields), with every expansion inlined and its lines whole under `lines.data` (no cursor: a printed document has nothing to page with). References are stubs: `{object, uuid, name}`. Money is in minor units (`total_cents`) of `currency_code`, with `currency_exponent` digits.
- **`letterhead`**: the organization printing it: `name`, `lines` (its address), `phone`, `email_address`, `website`, `logo`, the logo's filename or `none`, and `logo_height_mm`, how tall the organization prints it, a whole number of millimeters from 8 to 30.
- **`settings`**: the form's look: `page_size`, `date_format`, `accent_color`, `body`, `footer`, `remarks`, and `printed_fields`, each field the form may print with whether it is `shown`.
- **`page`**: exactly what our standard layout prints, already formatted in the form's date format and currency: `paper` (the page size), `accent`, `title`, `reference`, `brand`, `meta` (label and value rows), `parties`, `columns` and `rows` (the line table, honouring `printed_fields`), `notes`, `body`, `remarks`, `clauses`, `footer`, and the form's own extras (`totals`, `notice`, `tax_statement` on a quote). Print from `page` what you want as we print it, and from `record` what we don't.

The logo's bytes are a file beside the data: `read(sys.inputs.assets + "/" + letterhead.logo, encoding: none)`. Nothing else is readable, nothing is downloaded, and the fonts are IBM Plex Sans (regular and bold) and IBM Plex Mono.

## The frame package

`#import "@corepilot/frame:1.0.0": sheet, letterhead, masthead` and so on. Our own layouts are built from it; a published version never changes, so a layout importing it never shifts under you. `frame_version` on the form says which version the source imports. Every function taking `data` takes the `page` object.

| Function | Prints | How |
| --- | --- | --- |
| `sheet(data, body)` | the page: its size, margins, type and footer | Page size, margins, IBM Plex Sans at 9 pt, and a footer with `data.footer` and "reference · N of M", the page and the page count. Use as `#show: body => sheet(data, body)` |
| `letterhead(data, logo: none)` | the organization's name, logo, address and contacts | The name in the accent color, the logo above it at the organization's `logo_height_mm`, narrowed to fit beside the address (pass its bytes), and the address and contacts on the right |
| `masthead(data, notice: none, stamp: none)` | the title, an optional notice, the meta rows and an accent rule | The title in capitals, the notice under it, the `meta` rows on the right, and any `stamp` (content) beside their top row |
| `parties(data)` | the parties side by side | `parties` (bill to, ship to), each a label, a name and address lines |
| `lead(content)` | an opening paragraph | Nothing for `none` |
| `ledger(data)` | the line table | From `columns` and `rows` |
| `summary(data)` | the totals | The `totals` rows, right-aligned, the strong ones bold |
| `callout(data, entry)` | one label and value in an accent box | `entry` is `{label, value}`, in a filled box |
| `inspections(data)` | each inspection checklist the form shows | From `inspections`, which a form with none to print can leave out, so call it as `#if "inspections" in data { inspections(data) }`: per checklist a `heading`, the `checklist`, `outcome`, `inspector` and `completed_on`, then its items as a ledger from that entry's `columns` and `rows`; nothing when empty |
| `notes(label, content)` | a labelled paragraph | Nothing for `none` |
| `shaded(label, content)` | a labelled paragraph in a shaded box, as every form prints its notes | Nothing for `none` |
| `bullets(label, items)` | a labelled bulleted list | Nothing when empty |
| `clauses(label, items)` | the terms | Each clause's `body` as paragraphs and its `url` printed and linked |
| `eyebrow(label)` | a small bold capitalized label | |
| `stack(lines)` | lines joined with line breaks | |

It also exports `sans` (the font name), `muted` and `hairline` (two grays).

## When a published layout fails

A layout can pass its publish check and still fail on a record it never sampled. The document is never held back for it: the record prints on our standard layout, the document's `layout_failure` says which line failed and why (null when it printed as written), the form's history records `layout_fell_back`, and the tenant's owners and admins are mailed, at most once a day per version. Fix it the same way: preview against that record, edit, publish. CorePilot also compiles every published layout nightly and after each release, and looks into failures itself.

## A worked example

A customer quote that keeps our letterhead, masthead, parties and totals and prints its own line table from the record, with the condition code and the customer's reference:

```typst
#import "@corepilot/frame:1.0.0": eyebrow, letterhead, masthead, parties, sheet, summary, notes

#let input = json(sys.inputs.data)
#let quote = input.record
#let data = input.page
#let logo = if input.letterhead.logo != none { read(sys.inputs.assets + "/" + input.letterhead.logo, encoding: none) }

#show: body => sheet(data, body)

#letterhead(data, logo: logo)
#v(14pt)
#masthead(data, notice: data.notice)
#v(12pt)
#parties(data)
#v(12pt)

#table(
  columns: (auto, 1fr, auto, auto),
  stroke: (x, y) => (bottom: 0.4pt + luma(85%)),
  inset: (x: 4pt, y: 5pt),
  table.header(eyebrow("#"), eyebrow("Part"), eyebrow("Condition"), eyebrow("Quantity")),
  ..quote.lines.data.map(line => (
    str(line.position),
    [
      #strong(if line.part != none { line.part.name } else { line.part_number_raw })
      #if line.description != none [ \ #text(size: 7.5pt)[#line.description]]
    ],
    if line.condition != none { line.condition.name } else { "" },
    str(line.quantity),
  )).flatten()
)

#summary(data)
#notes("Your reference", quote.customer_reference)
```

Write it with `update`, preview it as `png` against a quote with lines, and publish once the pages look right.
