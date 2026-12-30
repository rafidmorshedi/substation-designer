// Puts src/ together into one file, index.html. Run: node build.js
const fs=require('fs'),path=require('path'),S=path.join(__dirname,'src');
const js=fs.readdirSync(S).filter(f=>f.endsWith('.js')).sort();
const out=fs.readFileSync(path.join(S,'page.html'),'utf8')+js.map(f=>`<script>\n${fs.readFileSync(path.join(S,f),'utf8')}\n</script>\n`).join('')+'</body></html>\n';
fs.writeFileSync(path.join(__dirname,'index.html'),out);console.log('index.html',out.length,'characters from',js.join(', '));
const X=require('./engine.js');fs.writeFileSync(path.join(__dirname,'schema.json'),JSON.stringify(X.inputSchema(),null,1)+'\n');console.log('schema.json');
