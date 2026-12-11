function buildCV(d){
 const enc=s=>Array.from(s,c=>{let n=c==='•'?149:c.charCodeAt(0);if(n>255)throw Error('Unsupported glyph: '+c);return n<32||n>126?'\\'+n.toString(8).padStart(3,'0'):/[\\()]/.test(c)?'\\'+c:c}).join('');
 const q=s=>'('+enc(s)+')';
 const ops=[],links=[];let y=793;
 const text=(s,x,y,size=10.4,bold=false,color='0.11 0.16 0.21')=>ops.push('BT /'+(bold?'F2':'F1')+' '+size+' Tf '+color+' rg 1 0 0 1 '+x+' '+y+' Tm '+q(s)+' Tj ET');
 const line=()=>{ops.push('0.78 0.83 0.86 RG 0.6 w 42 '+(y-5)+' m 553 '+(y-5)+' l S')};
 const section=s=>{text(s,42,y,11.7,true,'0.125 0.337 0.431');line();y-=20};
 const link=(s,url,x,w,size=9.6)=>{text(s,x,y,size,false,'0.125 0.337 0.431');links.push({url,rect:[x,y-2,x+w,y+size]})};
 text('Brian Latre',42,y,31,true);y-=24;text(d.title,42,y,14,true);y-=17;text(d.focus,42,y,9.8);y-=19;
 text(d.country+' |',42,y,9.5);link('brianlatre@gmail.com','mailto:brianlatre@gmail.com',90,95);link('brianlatre.github.io','https://brianlatre.github.io/',198,84);y-=14;
 link('linkedin.com/in/brian-citoler-latre','https://www.linkedin.com/in/brian-citoler-latre/',42,140);link('github.com/brianlatre','https://github.com/brianlatre',196,93);y-=24;
 section(d.sections[0]);for(const l of d.summary){text(l,42,y);y-=14.5}y-=11;
 section(d.sections[1]);for(const j of d.jobs){text(j.heading,42,y,11.2,true);y-=14;text(j.dates,42,y,9.7,false,'0.275 0.337 0.384');y-=16;for(const b of j.bullets){text('• '+b,45,y,10.3);y-=15}y-=10}
 section(d.sections[2]);for(const s of d.skills){text(s,42,y,10.1);y-=15}y-=12;
 section(d.sections[3]);for(const [name,url,desc] of d.projects){link(name,url,42,170,10);text(desc,220,y,10);y-=15}y-=2;text(d.mcp,42,y,10.1);
 if(y<35)throw Error('Page overflow');
 const stream=ops.join('\n')+'\n';
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.276 841.89] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R /Annots ['+links.map((_,i)=>(7+i)+' 0 R').join(' ')+'] >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream',...links.map(l=>'<< /Type /Annot /Subtype /Link /Rect ['+l.rect.join(' ')+'] /Border [0 0 0] /A << /S /URI /URI '+q(l.url)+' >> >>')];
 let pdf='%PDF-1.4\n% ASCII document\n';const offsets=[0];for(let i=0;i<objects.length;i++){offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+objects[i]+'\nendobj\n'}
 const xref=pdf.length;pdf+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
 if(!/^[\x00-\x7F]*$/.test(pdf))throw Error('PDF offsets must be ASCII');
 for(let i=1;i<offsets.length;i++)if(!pdf.startsWith(i+' 0 obj',offsets[i]))throw Error('Invalid cross reference');
 return pdf;
}
export {buildCV};
