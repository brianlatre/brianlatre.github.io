"""Generate the standalone A4 CV. Install reportlab, then run:
python scripts/build_cv.py
"""
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase.pdfmetrics import stringWidth
from pathlib import Path
import sys
out=sys.argv[1] if len(sys.argv)>1 else str(Path(__file__).resolve().parents[1]/'assets/documents/Brian-Latre-CV.pdf')
c=canvas.Canvas(out,pagesize=A4,pageCompression=1,invariant=1)
c.setTitle('Brian Latre | Backend Software Engineer')
c.setAuthor('Brian Latre')
W,H=A4; L=44; R=W-44; y=H-65
ink='#192B39'; accent='#176078'; muted='#4B5D69'; rule='#CFD9DE'
def txt(s,x,y,size=10,font='Helvetica',color=ink):
 c.setFont(font,size);c.setFillColor(HexColor(color));c.drawString(x,y,s)
def right(s,y,size=9,color=muted):
 c.setFont('Helvetica',size);c.setFillColor(HexColor(color));c.drawRightString(R,y,s)
def line(y,col=rule,w=.6):
 c.setStrokeColor(HexColor(col));c.setLineWidth(w);c.line(L,y,R,y)
def para(s,y,x=L,size=11,leading=15.8):
 for row in simpleSplit(s,'Helvetica',size,R-x):
  txt(row,x,y,size);y-=leading
 return y
def link(s,url,x,y,size=9.4):
 txt(s,x,y,size,color=accent);w=stringWidth(s,'Helvetica',size);c.linkURL(url,(x,y-2,x+w,y+size),relative=0,thickness=0);return x+w+14
def section(s,y):
 txt(s.upper(),L,y,10.5,'Helvetica-Bold',accent);line(y-7);return y-26
def role(name,company,date,y,bullets):
 txt(name,L,y,12,'Helvetica-Bold');right(date,y,9.5);y-=15
 txt(company,L,y,10.5,'Helvetica-Bold',accent);y-=20
 for b in bullets:
  txt('•',L+1,y,10,color=accent);y=para(b,y,L+13,11,15.8)-2
 return y-12
c.setFillColor(HexColor(accent));c.rect(L,H-30,36,3,fill=1,stroke=0)
txt('Brian Latre',L,y,32,'Helvetica-Bold');y-=24
txt('Backend Software Engineer',L,y,15,'Helvetica-Bold');y-=18
txt('Python  /  Enterprise search  /  NLP  /  MCP',L,y,10.5,color=accent);y-=24
x=L;txt('Spain',x,y,9.4,color=muted);x+=37
x=link('brianlatre@gmail.com','mailto:brianlatre@gmail.com',x,y)
x=link('LinkedIn','https://www.linkedin.com/in/brian-citoler-latre/',x,y)
x=link('GitHub','https://github.com/brianlatre',x,y)
x=link('brianlatre.github.io','https://brianlatre.github.io/',x,y)
y-=21;line(y,accent,1);y-=24
y=section('Professional summary',y)
y=para('Backend software engineer with professional experience since June 2023 in Python services, enterprise search, document processing, APIs and independent digital products.',y);y-=14
y=section('Professional experience',y)
y=role('Software Engineer','NTT DATA Europe & Latam','Feb 2026 – Present | Spain',y,[
'Develop and maintain Python backend services for enterprise search and NLP.',
'Transform documents into structured, search-ready data.',
'Maintain PostgreSQL and Elasticsearch pipelines for indexing and retrieval.',
'Develop search APIs and service integrations.',
'Developed a Model Context Protocol (MCP) implementation in a professional context.'])
y=role('Software Developer','Alumbra Energía','Jun 2023 – Feb 2026 | Spain',y,[
'Built internal tools and full-stack applications supporting business workflows.',
'Developed APIs and integrated frontend applications and internal services.',
'Designed and deployed containerized applications in Linux environments.',
'Worked with SQL databases for reporting and application functionality.'])
y-=4;y=section('Technical skills',y)
for title,desc in [('Backend & APIs','Python, FastAPI, Falcon, Pydantic, SQLAlchemy, REST APIs'),('Search & AI','Elasticsearch, NLP, Model Context Protocol (MCP)'),('Data & infrastructure','PostgreSQL, SQL Server, Docker, Linux, Git, CI/CD'),('Frontend','Vue, Nuxt, TypeScript, Vuetify')]:
 txt(title,L,y,10.2,'Helvetica-Bold');txt(desc,L+121,y,10.5);y-=18
y-=12;y=section('Independent products',y)
for name,url,desc in [('CompatibleSSD','https://compatiblessd.com/','SSD compatibility guidance.'),('HowToSettings','https://howtosettings.com/','Practical technical guides.'),('Unlive News','https://unlivenews.com/','Source ingestion and publishing workflows.')]:
 link(name,url,L,y,10.5);txt(desc,L+121,y,10.5);y-=18
y=para('Developed a separate MCP implementation for my own websites.',y-2)
assert y>32
c.showPage();c.save()
