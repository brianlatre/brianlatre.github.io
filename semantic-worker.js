// Browser-only semantic retrieval. Public portfolio facts only.
const kb=[["Who is Brian? What does he do? Professional specialization","Brian Latre is a backend software engineer based in Spain. He builds Python production services, works on enterprise search and NLP, and develops independent digital products.","#overview","Overview"],["Where does Brian work now? Who is his employer? Current role at NTT DATA","Brian is a Software Engineer at NTT DATA Europe & Latam since February 2026, developing Python backend services for enterprise search and NLP, including document processing, indexing, retrieval and service integrations.","#experience","Career"],["What was his previous job? Where did he work before NTT DATA? Alumbra Energia","From June 2023 to February 2026, Brian was a Software Developer at Alumbra Energía, developing internal tools, backend APIs, full-stack applications and containerized services.","#experience","Career"],["What programming languages does he know? Backend frameworks and API technologies. Technical stack","His backend toolkit includes Python, FastAPI, Falcon, Pydantic, SQLAlchemy, REST APIs and service integrations. He also has experience with TypeScript, Vue and Nuxt.","#expertise","Technology"],["Has Brian worked with relational databases? What database engines does he know? SQL and data pipelines","Brian has experience with PostgreSQL and SQL Server, including data pipelines, database integrations, indexing workflows, reporting and application functionality.","#expertise","Technology"],["What experience does he have in natural language processing and information retrieval? Search engines and document enrichment","Brian works on enterprise search and NLP systems, including document processing, information retrieval, indexing, text processing and summarization. His toolkit includes Elasticsearch.","#expertise","Technology"],["Can Brian deploy containerized software? Infrastructure tools Docker Linux Git CI/CD","Brian has experience with Docker, Linux, Git and CI/CD, and has designed and deployed containerized applications in Linux environments.","#expertise","Technology"],["Does Brian have frontend experience? Can he connect a user interface to a backend? Vue Nuxt TypeScript Vuetify","Brian has a full-stack background with Vue.js, Nuxt.js, TypeScript and Vuetify, including connecting APIs and services to frontend applications.","#expertise","Technology"],["What personal projects has Brian built? What products does he maintain outside work? Independent websites","The portfolio showcases three independent products: CompatibleSSD (hardware compatibility), HowToSettings (technical guides) and Unlive News (publishing workflows).","#projects","Product archive"],["What is CompatibleSSD? Which project helps choose compatible storage hardware? Solid state drives","CompatibleSSD translates hardware specifications and rule-based checks into practical SSD compatibility guidance.","#projects/1","CompatibleSSD"],["What is HowToSettings? Which project creates technical instructions from documentation? Official help center information","HowToSettings structures information from official help centers and uses AI-assisted workflows to prepare technical guides for a static Nuxt website.","#projects/2","HowToSettings"],["What is Unlive News? Which project publishes news articles? Media publishing and source ingestion","Unlive News combines source ingestion, feeds and AI-assisted editorial workflows with publishing and content organization.","#projects/3","Unlive News"],["Are Brian's projects open source? Can I access source code repositories? Public or private codebases","The independent products have public websites but privately maintained source code. This portfolio links to the live products, not their private repositories.","#projects","Product archive"],["How can I get in touch with Brian? Is he available for remote employment opportunities? LinkedIn and email","Brian is currently employed and selectively open to strong remote backend opportunities, particularly with international engineering teams. Email, LinkedIn and GitHub links are in the contact module.","#contact","Contact"],["How does this assistant work? Is it using a language model? Are questions sent to an AI server?","This experimental assistant uses MiniLM sentence embeddings and cosine similarity to retrieve curated portfolio facts in your browser. Model and runtime files download from third-party hosts; queries are processed locally. It is not a generative chatbot.","#overview","Overview"],["Has Brian built MCP servers? Model Context Protocol development and AI tool integrations","Brian has developed two Model Context Protocol (MCP) implementations: one in a professional context and another for his own websites. The underlying private implementations are not part of this portfolio.","#expertise","Model Context Protocol (MCP)"]];
let extractor,index,initializing,labIndex,labCorpus,labInitializing;
const options={pooling:'mean',normalize:true};
function dot(a,b){let sum=0;for(let i=0;i<a.length;i++)sum+=a[i]*b[i];return sum}
let modelPromise;
function loadModel(){
 if(!modelPromise)modelPromise=(async()=>{
  const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
  env.allowLocalModels=false;env.useBrowserCache=true;
  if(env.backends?.onnx?.wasm){env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false}
  extractor=await pipeline('feature-extraction','Xenova/all-MiniLM-L6-v2',{device:'wasm',dtype:'q8',revision:'cb3d680149bf9a3209564e1b27ab3bb355b65707',progress_callback:p=>{if(p.status==='progress'&&p.file?.endsWith('.onnx'))postMessage({type:'progress',percent:Math.round(p.progress||0)})}});

 })();
 return modelPromise;
}
function init(){
 if(!initializing)initializing=(async()=>{
 await loadModel();postMessage({type:'indexing'});index=[];
 for(const entry of kb){const t=await extractor([entry[0],entry[1]],options);const rows=t.tolist();if(rows.length!==2||rows[0].length!==384)throw Error('Unexpected embedding shape');index.push(rows)}
 postMessage({type:'ready',count:kb.length,dimensions:384});
 })();
 return initializing;
}
function initLab(){
 if(!labInitializing)labInitializing=(async()=>{
 await loadModel();
 const response=await fetch(new URL('lab-corpus.json',self.location.href));
 if(!response.ok)throw Error('Corpus unavailable');
 labCorpus=await response.json();
 if(!labCorpus.documents?.length||!labCorpus.queries?.length)throw Error('Invalid corpus');
 postMessage({type:'indexing'});
 labIndex=[];
 for(let i=0;i<labCorpus.documents.length;i+=4){
 const batch=labCorpus.documents.slice(i,i+4).map(d=>d.title+' '+d.text);
 const rows=(await extractor(batch,options)).tolist();
 if(rows.length!==batch.length||rows.some(r=>r.length!==384))throw Error('Unexpected lab embedding shape');
 labIndex.push(...rows);
 }
 postMessage({type:'ready',count:labIndex.length,dimensions:384});
 })();
 return labInitializing;
}
async function labQuery(query){
 const start=performance.now(),v=(await extractor(query,options)).tolist()[0];
 if(v.length!==384)throw Error('Invalid embedding');
 const scores=labIndex.map((r,i)=>({i,score:dot(v,r)})).sort((a,b)=>b.score-a.score||a.i-b.i);
 return {scores,queryVector:v,ms:Math.round(performance.now()-start)};
}
self.onmessage=async({data:m})=>{try{
 if(m.type==='lab'||m.type==='benchmark'){
 await initLab();
 if(m.type==='benchmark'){
 const results=[];
 for(const c of labCorpus.queries){const r=await labQuery(c.query);results.push({query:c.query,relevant:c.relevant,scores:r.scores,ms:r.ms});postMessage({type:'benchmark-progress',done:results.length,total:labCorpus.queries.length})}
 postMessage({type:'benchmark-result',id:m.id,records:labCorpus.documents,results});return;
 }
 const r=await labQuery(m.query);
 postMessage({type:'lab-result',id:m.id,records:labCorpus.documents,queries:labCorpus.queries,vectors:labIndex,...r});return;
 }
 if(m.type!=='query')return;
 await init();
 const start=performance.now(),t=await extractor(m.query,options),v=t.tolist()[0];
 if(v.length!==384)throw Error('Invalid embedding');
 const scores=index.map((rows,i)=>({i,score:Math.max(...rows.map(r=>dot(v,r)))})).sort((a,b)=>b.score-a.score);
 const first=scores[0],second=scores[1],ok=first.score>=.43&&(first.score>=.64||first.score-second.score>=.035);
 postMessage({type:'answer',id:m.id,match:ok?kb[first.i].slice(1):null,score:first.score,ms:Math.round(performance.now()-start)});
 }catch(e){postMessage({type:'error',id:m.id,message:String(e?.message||e)})}};
