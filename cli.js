#!/usr/bin/env node
// Makes a design without a browser. Run: node cli.js --help
const fs=require('fs'),path=require('path'),X=require('./engine.js');
const KINDS=['json','xlsx','ifc','report','verification','dxf','svg'];
const HELP=`Substation concept designer. Concept only. Not for construction.

  node cli.js --pair 66/11 --load 40 --out ./result

  --<input> <value>   A design input, for example --load 40. See --schema.
  --input <file>      A JSON file with inputs. Command line values replace file values.
  --option <id>       A transformer option, for example 3x25.
  --out <folder>      Writes the files here. Without it, the tool only prints the summary.
  --files <list>      ${KINDS.join(',')} (default: all). summary.json is always written.
  --schema            Prints all inputs with units, limits and defaults (JSON Schema).
  --help              Prints this text.

The summary is JSON on standard output. Messages are on standard error.
Exit codes: 0 = design made (read "capacity_sufficient" and "checks"), 1 = a file was not made, 2 = input not valid.
Excel needs one package: run "npm install" one time.`;
const stop=errors=>{console.log(JSON.stringify({errors},null,1));process.exit(2)};

async function main(){
 const a=process.argv.slice(2),raw=Object.create(null),opt={},errors=[];
 for(let i=0;i<a.length;i++){const m=/^--([^=]+)(?:=([\s\S]*))?$/.exec(a[i]);
  if(!m){errors.push(`"${a[i]}" is not an option. Write --name value.`);continue}
  const k=m[1];if(k=='help'||k=='schema'){opt[k]=true;continue}
  const v=m[2]!==undefined?m[2]:a[i+1]!==undefined&&!a[i+1].startsWith('--')?a[++i]:undefined;
  if(v===undefined){errors.push(`${k}: the value is missing.`);continue}
  if(['input','out','files'].includes(k))opt[k]=v;else raw[k]=v}
 if(opt.help||!a.length)return console.log(HELP);
 if(opt.schema)return console.log(JSON.stringify(X.inputSchema(),null,1));
 let file={};if(opt.input)try{file=JSON.parse(fs.readFileSync(opt.input,'utf8'));if(!file||typeof file!='object'||Array.isArray(file))throw Error('it must be a JSON object')}catch(e){file={};errors.push(`input: cannot read ${opt.input}: ${e.message}`)}
 const files=opt.files?opt.files.split(',').map(s=>s.trim()):KINDS;files.filter(f=>!KINDS.includes(f)).forEach(f=>errors.push(`files: "${f}" is not valid. Use: ${KINDS.join(', ')}.`));
 const c=X.checkInputs({...file,...raw});errors.push(...c.errors);if(errors.length)stop(errors);

 const M=X.design(c.I,c.option),S=X.summary(M,c.given);
 if(opt.out){const made=[],failed=[],put=(n,d)=>{const p=path.join(opt.out,n);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,d);made.push(n)};
  const today=new Date().toISOString().slice(0,10);
  const make={json:()=>put('design.json',JSON.stringify(X.designData(M),null,1)),ifc:()=>put('model.ifc',X.ifc(M)),report:()=>put('report.html',X.report(M,today)),verification:()=>put('verification-pack.html',X.verifyHtml(M,today)),
   dxf:()=>X.SHEETS.forEach(([n,,f])=>put(`drawings-dxf/${n}.dxf`,X.dxf(f(M)))),svg:()=>X.SHEETS.forEach(([n,,f])=>put(`drawings-svg/${n}.svg`,X.styledSvg(f(M)))),
   xlsx:async()=>{try{globalThis.ExcelJS=require('exceljs')}catch(e){throw Error('the exceljs package is not installed. Run "npm install" in '+__dirname)}put('calculations.xlsx',Buffer.from(await X.xlsx(M)));put('verification.xlsx',Buffer.from(await X.verifyXlsx(M,today)))}};
  for(const k of new Set(files))try{await make[k]()}catch(e){failed.push({file:k,reason:e.message});console.error(`${k} was not made: ${e.message}`);process.exitCode=1}
  S.folder=path.resolve(opt.out);S.files=[...made,'summary.json'];if(failed.length)S.files_not_made=failed;put('summary.json',JSON.stringify(S,null,1))}
 console.log(JSON.stringify(S,null,1))}
main().catch(e=>{console.error(e.message);process.exit(1)});
