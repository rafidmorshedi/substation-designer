# Substation concept designer

Type in a few numbers and get a first design for an electrical substation: drawings, schedules, calculations and a 3D model. It is one static web page. There is no server, and no AI runs in the page.

**[Open the designer](https://rafidmorshedi.github.io/substation-designer/)**

> **This is a sample project.** I made it to see what is possible with AI in substation design. An AI model (Claude) read the public standards and wrote the code. No substation engineer has checked it. Do not use it for real design or construction.

[![The designer, showing the 3D model of a 66/11 kV substation](docs/screenshot.png)](https://rafidmorshedi.github.io/substation-designer/)

## What you get

You choose the voltage (33/11, 66/11, 132/11, 132/22 or 132/33 kV), the load, the growth and the busbar type. Everything else has a default that you can change. The page then makes:

| Subject | Output |
|---|---|
| Arrangement | Ranked transformer options, single line diagram, site plan, section, 3D model |
| Protection | Schemes for each bay, protection diagram, preliminary relay settings, grading chart |
| SCADA | Signal list, module quantities, network diagram |
| Cables | Control cable schedule with lengths, trench plan, conduit and voltage drop checks |
| Structures | Column sizes, base plates, bolts, footing depths, concrete quantities |
| Earthing and lightning | Earth grid, touch and step voltages, lightning masts |

The 3D model is the first thing on the page. Drag to turn it, and select any item to see its rating, size and footing. The controls below it change the load, the year, the number of lines, the busbar or take a transformer out of service. The model updates, the transformers change colour with their loading, and the page lists what changed.

You can download it all as Excel (with live formulas), DXF, SVG, IFC, an HTML report and JSON.

## For the person who verifies the design

The tool does not verify its own design. It gives the verifier what they need to do it:

- **`verification-pack.html`**: one document to print or save as PDF. It has the design basis, every formula with its values, the registers below and all drawings.
- **`verification.xlsx`**: the same registers, with yellow cells to fill in.

| Register | What it is for |
|---|---|
| Inputs | The value, who confirms it and the evidence necessary |
| Assumptions | Every assumed value, with a place to close it |
| Checks | Both sides of each check, the margin and the type of check |
| Second method | Important results, calculated again with a different method |
| Sensitivity | What changes if an input is wrong |
| Information requests | Studies, tests and supplier data that are still missing |
| Check sheet | Tasks for each discipline, with documents and acceptance criteria |
| Equipment data, coordinates, work not designed, standards, sign-off | The remaining items for a review |

Each design has a code, for example `1B8B5EF5`. It is on every drawing and document, and it changes when an input changes.

**A passed check is not always evidence.** “Can fail” checks depend on your inputs. For “Size selected” and “Layout” checks, the tool made the choice that passes, so check the loads and the method.

| Below ground | Cable routes |
|---|---|
| ![3D view of footings and cable trenches](docs/below-ground.png) | ![Plan of the control and power cable trenches](docs/cable-routes.png) |

## Use it with an AI agent

People and AI agents can use the same page. There are two methods.

**1. The agent has a browser.** Put the inputs in the link. No click is necessary:

- [`?pair=66/11&load=40`](https://rafidmorshedi.github.io/substation-designer/?pair=66/11&load=40) opens the full page with that design. The download buttons work as usual.
- [`?pair=66/11&load=40&view=summary`](https://rafidmorshedi.github.io/substation-designer/?pair=66/11&load=40&view=summary) shows only a short result as JSON.

The page calculates in JavaScript. A tool that only reads the HTML of a link does not get the result.

**2. The agent can run code.** This gives all the files, with no browser. It needs Node 18 or later:

```sh
git clone --depth 1 https://github.com/rafidmorshedi/substation-designer
cd substation-designer
npm install                                    # only for the Excel file
node cli.js --pair 66/11 --load 40 --out ./result
```

[`schema.json`](schema.json) gives the name, unit, limits and default of each input. A bad input gives an error message, not a design. `summary.json` gives the selected option, the checks, the assumed values and the items that an engineer must resolve.

**The skill** in [`skills/substation-designer`](skills/substation-designer/SKILL.md) tells an agent how to do all of this and what it must tell you about the result. To install it, run `npx skills add rafidmorshedi/substation-designer`, or copy that folder to the skills folder of your agent. For Claude Code, that is `~/.claude/skills/`. Agents without skills can read [`llms.txt`](llms.txt).

## Worked example

The default design is a 66/11 kV substation with a load of 28 MVA that grows 2% a year for 20 years.

**1. How large is the load at the end?**

28 × 1.02²⁰ = **41.6 MVA**

**2. How many transformers?** The supply must continue with one transformer out of service. Three 25 MVA transformers leave two in service:

(3 − 1) × 25 = **50 MVA**, which is more than 41.6 MVA

The 11 kV busbar sections operate separately, so one transformer takes the full load of the lost section: 2/3 × 41.6 = **27.7 MVA**, or 111% of its rating. This is a temporary overload, below the 130% limit.

**3. What current does each one supply at 11 kV?**

25,000 ÷ (√3 × 11) = **1,312 A**, or 1,706 A at the 130% overload. The page selects 2,000 A switchgear.

**4. How large is a fault at 11 kV?** On a 100 MVA base, the network is 0.064 per unit and the transformer is 0.67 per unit. The voltage factor is 1.1:


1.1 × 100 ÷ (√3 × 11 × (0.064 + 0.67)) = **7.9 kA**, which is less than the 13.1 kA limit

From there, the page lays out the site (53 × 66 m), selects the protection and sizes the cables and footings. Each calculation shows its value, whether it is a standard value, an assumed value or a result, and a link to its source.

## Where the rules come from

The rules follow the public [Endeavour Energy technical standards](https://www.endeavourenergy.com.au/working-with-us/standards-forms-and-guides/standards). The page cites each document and clause, and links to the PDF. The PDFs are not in this repository. The standards belong to Endeavour Energy, and the MIT license here does not cover them.

Endeavour Energy did not make, check or approve this project. Standards change, so always read the current version.

## Limits

- **Relay settings, structures and footings are preliminary.** A protection engineer and a registered structural engineer must do them again.
- **Some values are assumed.** These include soil strengths, equipment weights, some equipment sizes, conductor loads and cable data. The page marks them "Assumed".
- **Footings use typical soil values**, not a geotechnical report.
- **Not included:** wiring terminations, reinforcement, drainage, building design, noise, capacitor banks, network studies and planning approval.
- **Known fault:** on some 132/33 kV double busbar layouts, a cable trench overlaps footings by about 20 mm.
- The files pass automated format checks, but nobody has tested them in AutoCAD or Revit.

## How it works

Each calculation is one formula. The page evaluates it, and the same formula goes into the Excel file. The layout is one list of simple solids. The plan, section, 3D view, DXF and IFC files all use that list, so they agree with each other.

| File in `src/` | Contents |
|---|---|
| `page.html` | The form and the styles |
| `1-rules.js` | Values from the standards, with their sources |
| `2-engine.js` | Options, ratings, faults, busbar, earthing |
| `2b-secondary.js` | Protection, SCADA and control cables |
| `2c-civil.js` | Structures and footings |
| `3-layout.js` | The solids |
| `4-draw.js`, `4b-draw2.js` | The drawings |
| `5-export.js` | Excel, DXF, IFC and the report |
| `5b-agent.js` | The input list, input checks, links and the summary |
| `5c-verify.js` | The verification pack and workbook |
| `6-view3d.js`, `7-app.js` | The 3D view and the page |

To change it, edit `src/`, then run:

```sh
node build.js            # writes index.html and schema.json
node --test              # quick tests
FULL=1 node --test       # all 1,568 combinations, about 5 minutes
```

`engine.js` loads the same code in Node, and `cli.js` is the command line tool. Only the Excel file of the command line tool needs a package (ExcelJS). The page loads [three.js](https://threejs.org), [ExcelJS](https://github.com/exceljs/exceljs) and [JSZip](https://stuk.github.io/jszip/) from a CDN.

## License

[MIT](LICENSE). Provided as is, with no warranty of any kind.
