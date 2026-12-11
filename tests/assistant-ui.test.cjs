const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const source=fs.readFileSync(path.join(root,'assets/js/assistant.js'),'utf8');
function harness(withRouter){
 class Element{
  constructor(){this.listeners={};this.children=[];this.dataset={};this.style={setProperty(){},removeProperty(){}};this.classList={add(){},remove(){}};this.scrollHeight=0;this.clientHeight=0;this.scrollTop=0;this.value='';this.open=false;}
  addEventListener(type,fn){this.listeners[type]=fn;}
  append(...nodes){this.children.push(...nodes);}
  focus(){}
  showModal(){this.open=true;}
  close(){this.open=false;}
  removeAttribute(){}
  click(){this.listeners.click?.({target:this});}
 }
 const elements=new Map(), get=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)};
 const prompts=[...html.matchAll(/data-prompt="([^"]+)"/g)].map(m=>{const el=new Element();el.dataset.prompt=m[1];return el});
 const shortcutButtons=[...html.matchAll(/data-ask="([^"]+)"/g)].map(m=>{const el=new Element();el.dataset.ask=m[1];return el});
 const doc={getElementById:get,createElement:()=>new Element(),querySelector:()=>get('submit'),querySelectorAll:s=>s==='[data-prompt]'?prompts:s==='[data-ask]'?shortcutButtons:[],documentElement:new Element(),baseURI:'https://example.test/'};
 let workerStarts=0;
 const ctx=vm.createContext({document:doc,window:{innerHeight:800,addEventListener(){}},matchMedia:()=>({matches:false}),URL,clearTimeout(){},setTimeout(){},Worker:class{constructor(){workerStarts++}},console});
 if(withRouter)vm.runInContext(fs.readFileSync(path.join(root,'assets/js/assistant-intents.js'),'utf8'),ctx);
 vm.runInContext(source,ctx);
 return {get,prompts,shortcutButtons,workerStarts:()=>workerStarts};
}
test('all suggested questions work through actual click handlers with and without the intent script',()=>{
 for(const useRouter of [true,false]){
 const h=harness(useRouter);h.get('assistant-open').click();
 for(const button of [...h.prompts,...h.shortcutButtons]){
  const log=h.get('assistant-log'),before=log.children.length;button.click();
  assert.equal(log.children.length,before+2);
  assert.equal(log.children.at(-1).className,'assistant-reply');
  assert.match(log.children.at(-1).children.at(-1).textContent,/DIRECT ANSWER/);
  assert.ok(log.children.at(-1).children[1].textContent.length>25);
 }
 assert.equal(h.workerStarts(),0);
 }
});
test('all local assets have a release cache key',()=>{
 const assets=[...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="((?:assets\/|engineering-lab\.js)[^"]+)"/g)].map(m=>m[1]);
 assert.ok(assets.length>=8);
 for(const asset of assets)assert.match(asset,/\?v=20261211-r2$/);
});
