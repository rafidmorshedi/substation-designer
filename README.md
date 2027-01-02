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
| Documents | A short concept report for stakeholders, a verification pack for engineers, 11 drawings on A3 sheets |
| Protection | Schemes for each bay, protection diagram, preliminary relay settings, grading chart |
| SCADA | Signal list, module quantities, network diagram |
| Cables | Control cable schedule with lengths, trench plan, conduit and voltage drop checks |
| Structures | Column sizes, base plates, bolts, footing depths, concrete quantities |
| Earthing and lightning | Earth grid, touch and step voltages, lightning masts |

The 3D model is the first thing on the page. Drag to turn it, and select any item to see its rating, size and footing. The controls below it change the load, the year, the number of lines, the busbar or take a transformer out of service. The model updates, the transformers change colour with their loading, and the page lists what changed.

You can download it all as Excel (with live formulas), DXF, SVG, IFC, HTML documents and JSON.

| Document | For | Size |
|---|---|---|
| `report.html`, the concept report | Managers and other stakeholders | About 10 pages, A4 |
| `verification-pack.html` | Engineers who check the design | About 50 pages, A3 |

Open a document in Chrome or Edge, then print it or save it as PDF. Each drawing has a title block, a legend, notes, a scale and boxes for signatures.

[![Single line diagram on an A3 sheet](docs/single-line-diagram.png)](docs/single-line-diagram.png)

## For the person who verifies the design

The tool does not verify its own design. It gives the verifier what they need to do it:

- **`verification-pack.html`**: one document to print or save as PDF. It has the design basis, all drawings, the registers below and every formula with its values.
- **`verification.xlsx`**: the same registers, with yellow cells to fill in.

| Register | What it is for |
|---|---|
| Inputs | The value, who confirms it and the evidence necessary |
| Agreement | The quantity of each item, counted again on each drawing, in the 3D model and in the lists |
| Assumptions | Every assumed value, with a place to close it |
| Selected sizes | Sizes that the tool selected so that the checks pass |
| Checks | Both sides of each check, the margin and the type of check |
| Second method | Important results, calculated again with a different method |
| Sensitivity | What changes if an input is wrong |
| Information requests | Studies, tests and supplier data that are still missing |
| Check sheet | Tasks for each discipline, with documents and acceptance criteria |
| Equipment data, coordinates, work not designed, standards, sign-off | The remaining items for a review |

Each design has a code, for example `33B20130`. It is on every drawing and document, and it changes when an input changes.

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
- **Not in the single line diagram:** earth switches, neutral earthing and the vector group of zone transformers.
- **Very large sites have small text at A3.** The title block then tells you to print the drawing at A2 or A1.
- The files pass automated format checks, but nobody has tested them in AutoCAD or Revit.

## How it works

Each calculation is one formula. The page evaluates it, and the same formula goes into the Excel file. The layout makes one list of solids and one list of devices. The single line diagram, the plans, the section, the 3D view, the lists and the DXF and IFC files all read these two lists. Each device has one number, for example `L1-CB`, on all of them.

The tests read the 3D model as an electrical circuit. They check that each line connects to each transformer, that the phases and the steel have the clearances of SDI 527, and that each bay of a double busbar can use one busbar or the other. They also count the equipment on each document.

| File in `src/` | Contents |
|---|---|
| `page.html` | The form and the styles |
| `1-rules.js` | Values from the standards, with their sources |
| `2-engine.js` | Options, ratings, faults, busbar, earthing |
| `2b-secondary.js` | Protection, SCADA and control cables |
| `2c-civil.js` | Structures and footings |
| `3-layout.js` | The solids |
| `4-draw.js`, `4b-draw2.js`, `4c-sheet.js` | The drawings and the A3 sheet |
| `5-export.js` | Excel, DXF and IFC |
| `5b-agent.js` | The input list, input checks, links and the summary |
| `5c-verify.js` | The verification pack and workbook, and the agreement check |
| `5d-report.js` | The concept report |
| `6-view3d.js`, `7-app.js` | The 3D view and the page |

To change it, edit `src/`, then run:

```sh
node build.js            # writes index.html and schema.json
node --test              # quick tests
FULL=1 node --test       # all 1,568 combinations, about 10 minutes
```

`engine.js` loads the same code in Node, and `cli.js` is the command line tool. Only the Excel file of the command line tool needs a package (ExcelJS). The page loads [three.js](https://threejs.org), [ExcelJS](https://github.com/exceljs/exceljs) and [JSZip](https://stuk.github.io/jszip/) from a CDN.

## License

[MIT](LICENSE). Provided as is, with no warranty of any kind.
