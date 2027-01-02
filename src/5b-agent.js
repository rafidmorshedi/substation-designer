/* AGENTS: one list of inputs for the page, the command line tool and schema.json, and a short summary of a design.
   Number input: [label, unit, min, max, whole number?, note]. Choice input: [label, {value: meaning}, note]. */
const PAGE='https://rafidmorshedi.github.io/substation-designer/',YN={yes:'Yes',no:'No'};
const INPUTS={
name:['Project name'],client:['Client or organisation'],
pair:['Voltage, primary/secondary',{'33/11':'33/11 kV zone','66/11':'66/11 kV zone','132/11':'132/11 kV zone','132/22':'132/22 kV zone','132/33':'132/33 kV subtransmission'}],
load:['Load now','MVA',.1,1000],growth:['Load growth','% a year',0,30],years:['Design period','years',0,60,1],nf:['Incoming lines','',1,8,1],
sec:['Supply security',{'N-1':'One transformer can be out of service','N':'No spare transformer'}],
bus:['Primary busbar',{single:'Single (standard)',ring:'Ring',double:'Double',tail:'None, tail-ended'}],
en:['Existing transformers','',0,4,1,'0 = new site'],emva:['Rating of each existing transformer','MVA',1,200,0,'Used only if en is more than 0'],
flt:['Fault level at the primary','kA',1,63],ef:['Earth fault current','kA',.1,63],split:['Fault current that flows into the soil','%',1,100],tclr:['Fault clearing time','s',.05,5],
rho:['Soil resistivity','ohm m',5,5000],rock:['Crushed rock resistivity','ohm m',500,10000],rain:['Rain in 24 hours, 1 in 20 years','mm',0,900],pf:['Load power factor','',.5,1],
sw:['Site width','m',0,2000,0,'0 = unknown'],sd:['Site depth','m',0,2000,0,'0 = unknown'],
comms:['Communications to the other line ends',{dup:'Two separate paths',one:'One path',none:'None'}],lkm:['Line length','km',.5,200],
egen:['Generators of 2 MVA or more on feeders',YN],sps:['Single-phase switching on feeders',{no:'Limited',yes:'Common'}],
soil:['Soil class for footings',{soft:'Soft clay, 25 kPa',firm:'Firm clay, 50 kPa',stiff:'Stiff clay, 100 kPa',loose:'Loose sand, 28 degrees',medium:'Medium dense sand, 32 degrees'}],
txcb:['Transformer primary circuit breakers',{auto:'Automatic',yes:'Yes',no:'No, motorised disconnectors'}],
future:['Space for a third transformer',{yes:'Yes, when the standard has one',no:'No'}],
wall2h:['Building wall with a 2 hour fire rating',{yes:'Yes',no:'No, non-combustible wall only'}],
afic:['Load control (AFIC)',YN],coast:['Coast or mountains',YN],
sf:['33 kV feeders','',0,30,1,'0 = automatic. 132/33 kV only']};

// JSON Schema of the inputs. build.js writes it to schema.json.
const inputSchema=()=>({$schema:'https://json-schema.org/draft/2020-12/schema',title:'Substation concept designer: inputs',description:'All inputs are optional. An input that you do not give uses its default. Use the same names in the URL, on the command line and in an input file.',type:'object',additionalProperties:false,
 properties:{...Object.fromEntries(Object.entries(INPUTS).map(([k,[label,a,lo,hi,whole,note]])=>{
  if(a===undefined)return[k,{type:'string',maxLength:120,description:label,default:DEF[k]}];
  if(typeof a=='object')return[k,{enum:Object.keys(a),description:label+'. '+Object.entries(a).map(([v,t])=>v+' = '+t).join('; '),default:DEF[k]}];
  return[k,{type:whole?'integer':'number',minimum:lo,maximum:hi,description:label+(a?', '+a:'')+(note?'. '+note:''),default:DEF[k]}]})),
  option:{type:'string',pattern:'^[1-9][0-9]*x[0-9]+$',description:'Transformer option to design, for example 3x25. If you do not give it, the tool uses its first option.'}}});

// Checks raw inputs (text or numbers). It never changes a bad value: it reports it.
function checkInputs(raw){const I={...DEF},errors=[],given=[],num=/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;let option=null;
 for(const[k,x]of Object.entries(raw)){const v=String(x??'').trim(),d=Object.hasOwn(INPUTS,k)?INPUTS[k]:null;
  if(k=='option'){if(/^[1-9]\d*x\d+$/.test(v))option=v;else errors.push(`option: "${v}" is not valid. Use the form 3x25.`);continue}
  if(!d){errors.push(`${k}: this input does not exist.`);continue}
  if(d[1]===undefined){if((v||k=='client')&&v.length<=120&&!/[\x00-\x1f\x7f]/.test(v)){I[k]=v;given.push(k)}else errors.push(k+': use 1 to 120 characters on one line.');continue}
  if(typeof d[1]=='object'){if(Object.hasOwn(d[1],v)){I[k]=v;given.push(k)}else errors.push(`${k}: "${v}" is not valid. Use one of: ${Object.keys(d[1]).join(', ')}.`);continue}
  const n=num.test(v)?+v:NaN,[label,u,lo,hi,whole]=d;
  if(!(n>=lo&&n<=hi)||whole&&!Number.isInteger(n))errors.push(`${k}: "${v}" is not valid. ${label} must be a ${whole?'whole ':''}number from ${lo} to ${hi}${u?' '+u:''}.`);else{I[k]=n;given.push(k)}}
 if(option&&!errors.length&&!options(I).some(o=>o.id==option))errors.push(`option: ${option} is not available for these inputs. Use one of: ${options(I).map(o=>o.id).join(', ')}.`);
 return{I,option,errors,given}}

// Link that opens a design on the page. It has only the inputs that are not the default.
const designLink=(I,option,base=PAGE)=>{const q=new URLSearchParams();for(const k in INPUTS)if(I[k]!==DEF[k])q.set(k,I[k]);if(option)q.set('option',option);const s=q.toString().replace(/%2F/g,'/');return base+(s?'?'+s:'')};
const OSTAT={standard:'Standard',site:'Site specific',deviation:'Needs approval'};
const srcOf=r=>{const p=refParts(r);return p?{source:p.text,url:p.url}:{}};

// Short result for an agent or a person. The full data is in designData.
function summary(M,given){const{o,V,L}=M,bad=M.checks.filter(c=>c.v!='OK'),r=(v,d=1)=>+(+v).toFixed(d);
 return{tool:'Substation concept designer',status:'Concept only. Not for construction. No substation engineer has checked this tool or this result.',
  result:`${o.n} x ${o.m} MVA, ${M.I.pair} kV. `+(o.ok?`The capacity is sufficient for ${r(o.need)} MVA.`:`The capacity is NOT sufficient for ${r(o.need)} MVA.`)+(o.st=='deviation'?' This arrangement is not in the standard list and needs approval.':'')+(bad.length?` Rule checks that need a review: ${bad.length}.`:' All rule checks passed.'),
  design_code:designId(M),tool_version:VERSION,capacity_sufficient:!!o.ok,page:designLink(M.I,o.id),
  inputs:M.I,...(given?{defaults_used:Object.keys(INPUTS).filter(k=>!given.includes(k))}:{}),
  selected_option:{id:o.id,transformers:o.n,rating_MVA:o.m,status:OSTAT[o.st],load_at_end_MVA:r(o.need),firm_capacity_MVA:o.firm,largest_transformer_loading_percent:r(V.lpc,0),loading_condition:M.I.sec=='N'||o.n==1?'all in service':'one out of service'},
  results:{feeders:M.nfd,primary_circuit_breakers:M.ncb,site_width_m:r(L.w),site_depth_m:r(L.d),secondary_fault_level_kA:r(V[o.sts?'fa':'f1'],2),scada_signals:M.PR.G.length,control_cables:M.PR.K.filter(k=>!k.fut).length,yard_concrete_m3:r(V.vto,0)},
  checks:{passed:M.checks.length-bad.length,total:M.checks.length,can_fail:{passed:verifyCount(M).realOK,total:verifyCount(M).real},note:'Only the can_fail checks depend on the inputs. For the others, the tool selected a size or a dimension that passes.',review:bad.map(c=>({check:c.label,...srcOf(c.ref)}))},
  items_for_an_engineer:M.W.map(([a,t])=>({item:t,...srcOf(a)})),
  documents_agree:agreement(M).every(r=>r[7]=='Agrees'),
  assumed_values:M.C.filter(c=>c.kind=='assumed').map(c=>({section:c.sec,item:c.label,value:c.v,unit:c.unit,...(c.note?{note:c.note}:{})})),
  other_options:M.opts.filter(x=>x.id!=o.id).map(x=>({id:x.id,status:OSTAT[x.st],firm_capacity_MVA:x.firm,capacity_sufficient:!!x.ok,cost_index:r(x.idx)}))}}
const designData=M=>({tool:'Substation concept designer',status:'Concept only. Not for construction.',design_code:designId(M),tool_version:VERSION,input:M.I,calculations:M.C,verification:verification(M).T.map(t=>({title:t.t,note:t.note,columns:t.h,rows:t.r})),option:M.o,values:M.V,equipment:M.E,schedules:M.T.map(t=>({title:t.t,columns:t.h,rows:t.r})),items_to_resolve:M.W.map(([r,t])=>({text:t,source:refParts(r)})),solids:M.L.O});
const styledSvg=D=>svgOf(D).replace('>','><style>'+DCSS+'</style>');
