// Packs src/index.html into src/worker.js and writes one file, dist/worker.js.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const at=f=>new URL(f,import.meta.url);
const html=readFileSync(at('src/index.html'),'utf8');
// KRILL_API tells the page that it runs on the Worker and can save quizzes there.
const page=html.replace('<script>\n{','<script>window.KRILL_API=true</script>\n<script>\n{');
if(page===html)throw Error('src/index.html: the main script no longer starts with "<script>" then "{" on its own line');
const worker=readFileSync(at('src/worker.js'),'utf8');
if(!worker.includes("'__PAGE__'"))throw Error("src/worker.js: the '__PAGE__' placeholder is missing");
mkdirSync(at('dist'),{recursive:true});
writeFileSync(at('dist/worker.js'),'// Built by build.mjs. Edit the files in src/, not this one.\n'+worker.replace("// build.mjs replaces this placeholder with src/index.html.\n",'').replace("'__PAGE__'",()=>JSON.stringify(page)));
console.log('Built dist/worker.js');
