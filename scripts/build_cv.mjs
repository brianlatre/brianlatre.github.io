import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
import {buildCV} from './cv_pdf.mjs';
const out=new URL('../assets/documents/',import.meta.url);
const data=JSON.parse(readFileSync(new URL('./cv-content.json',import.meta.url),'utf8'));
mkdirSync(out,{recursive:true});
for(const lang of ['en','es'])writeFileSync(new URL('Brian-Latre-CV-'+lang.toUpperCase()+'.pdf',out),buildCV(data[lang]),'ascii');
writeFileSync(new URL('Brian-Latre-CV.pdf',out),buildCV(data.en),'ascii');
