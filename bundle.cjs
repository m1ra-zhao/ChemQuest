const fs=require('node:fs'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const destination=process.argv[2]||'ChemQuest.html';
let html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>');
for(const asset of ['molecule.svg','logo.svg']) html=html.replaceAll(asset,'data:image/svg+xml;base64,'+Buffer.from(read(asset)).toString('base64'));
for(const name of ['archive.js','jcco.js','bank.js','learn.js','app.js','account.js']){
 const src=read(name);
 if(/<\/script/i.test(src))throw new Error('Escape script closing tag in '+name);
 html=html.replace('<script defer src="'+name+'"></script>','').replace('</body>',()=>'<script>\n'+src+'\n</script>\n</body>');
}
if(/(?:src|href)="(?!data:)/.test(html.split('<script>')[0]))throw new Error('Unexpected external asset');
fs.writeFileSync(destination,html);
