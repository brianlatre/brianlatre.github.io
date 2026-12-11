const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {resolve} = require('../assets/js/assistant-intents.js');
const html = fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
test('every visible suggested prompt and assistant shortcut has a direct answer',()=>{
  const prompts=[...html.matchAll(/data-(?:prompt|ask)="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(prompts.length>=5);
  for(const prompt of prompts) assert.ok(resolve(prompt), 'Missing intent: '+prompt);
});
test('known English and Spanish variants route without model inference',()=>{
  for(const [q,id] of [['Current role','role'],['Tech stack','stack'],['Where does he work now?','role'],['¿Dónde trabaja Brian?','role'],['Has Brian worked with relational databases?','databases'],['Does he know Python?','python'],['MCP experience','mcp'],['Open the lab','lab'],['Show me the projects','projects'],['Who is Brian?','overview'],['Contact','contact']]){
    assert.equal(resolve(q)?.id,id,q);
  }
});
test('unrelated or unsupported prompts are not treated as known facts',()=>{
  for(const q of ['Cooking Italian food','Does Brian know Rust?','Is he a doctor?','What is his salary?','MCP security configuration','Python versus Java performance'])assert.equal(resolve(q),null,q);
});
test('all intent links target actual portfolio modules',()=>{
  for(const q of ['Current role','Tech stack','Projects','Contact','MCP','Who is Brian?','Previous role','Databases','Python','Lab']){
    const a=resolve(q);
    assert.ok(a.text.length>20);
    assert.ok(html.includes('id="'+a.href.slice(1)+'"'),q);
  }
});
