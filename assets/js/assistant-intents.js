/* Deterministic routing for known portfolio intents. No model required. */
(function(root){
  'use strict';
  const records = {
    role: {text:'Brian is a Software Engineer at NTT DATA Europe & Latam since February 2026, developing Python backend services for enterprise search and NLP.', href:'#experience', link:'Current role'},
    stack: {text:'Brian works with Python, FastAPI, Falcon, Pydantic, SQLAlchemy, PostgreSQL, SQL Server, Elasticsearch, Docker and Linux. He has also developed MCP implementations and has full-stack experience with Vue, Nuxt and TypeScript.', href:'#expertise',link:'Technology'},
    projects: {text:'Brian builds and maintains three public products featured here: CompatibleSSD, HowToSettings and Unlive News. Explore their live websites in the product archive.',href:'#projects',link:'Explore products'},
    contact: {text:'Brian is selectively open to remote backend engineering opportunities. His email, LinkedIn, GitHub and printable CV are available in the contact section.',href:'#contact',link:'Contact Brian'},
    mcp: {text:'Brian has developed two Model Context Protocol (MCP) implementations: one in a professional context and another for his own websites. The underlying implementations are private.',href:'#expertise',link:'Explore MCP experience'},
    overview: {text:'Brian Latre is a backend software engineer based in Spain, specializing in Python services, enterprise search and NLP, with independent digital products.',href:'#overview',link:'Overview'},
    previous: {text:'Before joining NTT DATA, Brian worked as a Software Developer at Alumbra Energía from June 2023 to February 2026, building APIs, internal tools and full-stack applications.',href:'#experience',link:'Career history'},
    databases: {text:'Brian has worked with PostgreSQL and SQL Server, including data integrations, indexing workflows, reporting and application functionality.',href:'#expertise',link:'Data and infrastructure'},
    python: {text:'Python is Brian’s primary professional programming language. His experience includes backend services, API development, search and document-processing systems.',href:'#experience',link:'Python experience'},
    lab: {text:'The Engineering Lab compares lexical, semantic and hybrid retrieval, projects actual embeddings and evaluates results against a small labelled technical corpus.',href:'#lab',link:'Open Engineering Lab'}
  };
  const routes = [
    ['role',/^(?:current role|current employer|current job|where does (?:brian|he) work(?: now)?|who is (?:his|brian's) (?:current )?employer|what is (?:his|brian's) current (?:role|job)|trabajo actual|puesto actual|donde trabaja(?: brian)?)$/],
    ['stack',/^(?:tech stack|technology stack|technologies|technical skills|skills|what (?:technologies|tools|programming languages) does (?:brian|he) (?:use|know)|tecnologias|habilidades|que tecnologias (?:usa|conoce)(?: brian)?)$/],
    ['projects',/^(?:(?:show me |show |open |explore |list )?(?:the |his |brian's )?(?:projects|products|personal projects|independent products)|what (?:projects|products) has (?:brian|he) built|proyectos|productos|muestra(?:me)? (?:los |sus )?proyectos)$/],
    ['contact',/^(?:contact|contact brian|contact details|email|linkedin|how (?:can|do) i (?:contact|hire|reach|get in touch with) (?:brian|him)|contacto|como (?:contactar con|contacto con|contratar a) brian)$/],
    ['mcp',/^(?:mcp|mcp experience|model context protocol|(?:does|has) (?:brian|he) (?:know|use|used|built|implemented|worked with) (?:mcp|model context protocol|mcp servers)|experiencia con mcp)$/],
    ['overview',/^(?:who is brian(?: latre)?|what does brian do(?: for a living)?|about brian|quien es brian(?: latre)?|a que se dedica brian)$/],
    ['previous',/^(?:previous role|career history|where did (?:brian|he) work before(?: ntt data)?|trabajo anterior)$/],
    ['databases',/^(?:databases|relational databases|postgresql|sql server|(?:has|does) (?:brian|he) (?:worked with|work with|know) (?:relational )?databases|bases de datos)$/],
    ['python',/^(?:python|(?:does|has) (?:brian|he) (?:know|use|used|worked with) python|sabe python|experiencia con python)$/],
    ['lab',/^(?:(?:open|show|go to|launch) (?:the )?(?:engineering )?lab|engineering lab|lab|laboratorio)$/]
  ];
  function normalize(q){return String(q).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’‘]/g,"'").replace(/^[¿¡]+|[?!.,]+$/g,'').trim().replace(/\s+/g,' ')}
  function resolve(q){const key=normalize(q);const route=routes.find(([,pattern])=>pattern.test(key));return route?{id:route[0],...records[route[0]]}:null}
  const api=Object.freeze({resolve,normalize});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.PortfolioIntents=api;
})(globalThis);
