---
name: substation-designer
description: Makes a concept design for an electrical zone substation (33/11, 66/11, 132/11, 132/22 or 132/33 kV) from a load and a few inputs. Use it for substation layouts, single line diagrams, transformer options, or Excel, DXF and IFC files of a substation.
---

# Substation concept designer

This skill uses a public tool. The rules come from Endeavour Energy (Australia) standards. All numbers come from the tool. Do not calculate or guess a result yourself.

- Page: https://rafidmorshedi.github.io/substation-designer/
- Code: https://github.com/rafidmorshedi/substation-designer

## 1. Get the inputs

The two important inputs are the voltage (`pair`) and the load now in MVA (`load`). If the user did not give them, ask. If you cannot ask, use the default and say so.

Ask about these only if the user cares about them: load growth (`growth`, % a year), design period (`years`), incoming lines (`nf`), security (`sec`, `N-1` or `N`), busbar (`bus`), existing transformers (`en`, `emva`), soil class (`soil`). Everything else has a default.

`schema.json` in the repository has every input with its unit, limits and default. Read it before you use an input that is not in this list. Do not invent input names.

## 2. Make the design

Use the first method that your tools permit.

**A. You can run commands and reach GitHub.** This is the best method. It needs Node 18 or later and gives all the files.

```sh
git clone --depth 1 https://github.com/rafidmorshedi/substation-designer
cd substation-designer
npm install          # only for the Excel file
node cli.js --pair 66/11 --load 40 --out ./result
```

- The command prints a summary as JSON and writes it to `result/summary.json`.
- `--files json,xlsx,ifc,report,verification,dxf,svg` selects the files. The default is all of them.
- `--option 3x25` selects a transformer option. The summary lists the other options.
- Exit code 2 means that an input is not valid. Read the message, correct the input and run it again. Do not change a value that the user gave without telling the user.
- Exit code 1 means that a file was not made. Look at `files_not_made`.
- `design.json` is large. Search it for the schedule that you need. Do not read all of it.

**B. You have a browser that runs JavaScript.** Put the inputs in the link:

- `https://rafidmorshedi.github.io/substation-designer/?pair=66/11&load=40&view=summary` shows the same summary as JSON.
- Without `&view=summary`, the link opens the full page. The buttons "Download all files", "Excel", "IFC 3D model", "Concept report" and "Data" download the files.

If the page has no result in it, your tool does not run JavaScript. Do not use method B with that tool.

**C. You can do neither.** Make the link from the inputs and give it to the user to open. Do not give design results.

## 3. Check the result

- If `capacity_sufficient` is false, no available option supplies the load, or the selected option is too small. Say this first.
- Report every item in `checks.review`. The earth potential rise check usually needs a study, so do not hide it.
- Do not use the number of passed checks as proof. Only the checks in `checks.can_fail` depend on the inputs.
- If `largest_transformer_loading_percent` is more than 100, say that it is a temporary overload.
- If `documents_agree` is false, the drawings and the lists show different quantities. Say so, and do not use the files.
- If the status of the option is "Needs approval", say that it is not a standard arrangement. If a standard option in `other_options` also has sufficient capacity, name it.

## 4. Tell the user

Always include:

1. The selected option, its status, the firm capacity and the load at the end of the period.
2. The inputs that used a default and can change the design.
3. The failed checks and the most important items from `items_for_an_engineer`.
4. That some values are assumed. Name the ones that matter to the question. The full list is in `assumed_values`.
5. For managers and other stakeholders: `report.html`, a short concept report. For a person who must check the design: `verification-pack.html` and `verification.xlsx`. They have the inputs to confirm, the assumptions, the missing information and the check sheet. Give the `design_code` too.
6. The `page` link from the summary, so that the user can open the same design.
7. This limit: the result is a concept from a sample project, and no substation engineer has checked the tool. It is not for real design or construction. Endeavour Energy did not make, check or approve it.

Give links to the source PDFs when you state a rule. The summary has them. Do not call the design compliant or approved.
