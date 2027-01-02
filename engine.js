// Loads the calculation and drawing code without a browser. The page uses the same files.
const fs=require('fs'),path=require('path'),S=path.join(__dirname,'src');
const src=fs.readdirSync(S).filter(f=>f.endsWith('.js')&&!/^[67]-/.test(f)).sort().map(f=>fs.readFileSync(path.join(S,f),'utf8')).join('\n');
module.exports=new Function(src+';return{design,options,loadShare,DEF,INPUTS,gridCalc,svgOf,styledSvg,dxf,ifc,xlsx,report,SHEETS,inputSchema,checkInputs,designLink,summary,designData,VERSION,designId,verification,verifyHtml,verifyXlsx,agreement,sheet,plan,sld}')();
