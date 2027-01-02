"""Generate the concise ONENESS public profile companion (requires reportlab)."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from xml.sax.saxutils import escape

ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'public/downloads/last-bench-master-profile.pdf'
for name,file in [('Body','DejaVuSans.ttf'),('Bold','DejaVuSans-Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(name,'/usr/share/fonts/truetype/dejavu/'+file))
W,H=A4
c=canvas.Canvas(str(OUT),pagesize=A4,pageCompression=1)
c.setTitle('Last Bench — ONENESS Business Profile')
c.setAuthor('Last Bench')
ink=HexColor('#111111'); green=HexColor('#007F38'); bright=HexColor('#00C853'); warm=HexColor('#FAFAF8')
gray=HexColor('#424D45')
logo=ROOT/'public/brand/logo-full.png'
def para(text,x,y,width,size=11,color=ink,font='Body',leading=None):
    st=ParagraphStyle('p',fontName=font,fontSize=size,leading=leading or size*1.5,textColor=color)
    p=Paragraph(escape(text),st)
    _,h=p.wrap(width,H); p.drawOn(c,x,y-h);return y-h
def page(k,title,sub):
    c.setFillColor(warm);c.rect(0,0,W,H,fill=1,stroke=0)
    c.setFillColor(ink);c.rect(0,H-94,W,94,fill=1,stroke=0)
    c.drawImage(ImageReader(str(logo)),30,H-87,width=108,height=71,mask='auto',preserveAspectRatio=True)
    c.setFillColor(bright);c.setFont('Bold',10);c.drawRightString(W-36,H-49,'ONENESS  /  BUSINESS PROFILE')
    c.setFillColor(ink);c.setFont('Bold',9);c.drawString(36,27,'LAST BENCH  ·  Strategic blueprint, not a deployment claim')
    c.drawRightString(W-36,27,f'{k:02d}')
    y=para(title,36,H-122,W-72,26,ink,'Bold',31)-12
    y=para(sub,36,y,W-72,10,gray)-20
    return y
def block(y,title,txt):
    y=para(title,36,y,W-72,13,green,'Bold',17)-5
    y=para(txt,36,y,W-72,11,ink)-18
    assert y>43, f'content overflow: {title}: {y}'
    return y
def end(): c.showPage()

y=page(1,'Develop people. Build businesses. Connect intelligence.','Last Bench · Creating a Lasting Benchmark · From Last Bench. To The World.')
y=block(y,'Purpose','Unlock human potential and enable economic ownership.')
y=block(y,'Vision','A world where an individual’s starting point never limits their potential.')
y=block(y,'Mission','Develop people, build intelligence, automate businesses and create economic value.')
y=block(y,'The business thesis','CLASS[Λ] develops practical AI skills, second brains and personal AI Twins. Co.Lab turns capability into business creation, project delivery, automation and commercial value. co.rtex connects knowledge and intelligence through governed relationships.')
y=block(y,'Optional student support','Students may request Education & Mobility guidance separately. Both labs are open to people who do not need this service.')
y=block(y,'Evidence boundary','This profile records the founder’s strategic direction and protected conceptual baseline. Product availability, outcomes and deployment status require separate verification; no revenue, profit, funding or guaranteed outcomes are asserted.')
end()
y=page(2,'ONENESS architecture','Logical containment is not legal ownership, runtime placement or unrestricted access.')
y=block(y,'Last Bench → ONENESS → co.rtex','ONENESS is the constitutional and ecosystem direction. Inside co.rtex: co.nnect (authorized integrations), DR.X (master orchestrator and first PROXY), PROXY (individual AI identity/Twin network), OmneX, CLASS[Λ] Skill Lab and Co.Lab Business Lab.')
y=block(y,'OmneX · Unify. Compound. Evolve.','The shared intelligence harness contains nine specialized functions, each designed to serve the whole company within authorized scope.')
for name,power,txt in [
('JeX','DECIDE','Research, find, think and decide.'),('MeX','REMEMBER','Governed memory, graph relationships and provenance.'),('VeX','VERIFY','Independent challenge and evidence assurance.'),('CroX','CREATE','Creative intelligence and product experience.'),('DeveX','BUILD','Engineering and code quality.'),('EvoX','HEAL','Detect, diagnose, heal, verify, learn, evolve and repeat.'),('ProspeX','PROSPER','Commercial intelligence and sustainable economics.'),('CapeX','ACCELERATE','Capital and opportunity intelligence.'),('AuteX','AUTOMATE','Automation discovery, execution, tracking and optimization.')]:
    y=para(f'{name}  ·  {power} — {txt}',36,y,W-72,10,ink,'Body',15)-5
assert y>43
end()
y=page(3,'The two laboratories','Independent entry paths, connected by proof, voluntary collaboration and verified knowledge.')
y=block(y,'CLASS[Λ] · Skill Lab','Acquire. Apply. Advance. 20 classes. 20 builds. 1 venture. Participants acquire AI capability, develop their own second brains and personal AI assistants, demonstrate builds and publish a professional PROXY identity.')
y=block(y,'PROXY · identity and intelligence','An AI Twin and evidence-backed professional identity for people and AI assistants. Intended to support interactive evaluation by recruiters and collaborators, with permissioned skill, task and build history. The personal Twin leads Agent Studio and its Agentic Team within delegated authority.')
y=block(y,'Co.Lab · Business Lab','A laboratory for ventures, projects, services and community. Build and validate opportunities, deliver client work, automate operations and measure realized financial value. Independent entry into Co.Lab is permitted.')
y=block(y,'Economic ownership journey','Acquire → Apply → Build → Prove → Publish → Create → Automate → Earn → Compound. Not a guarantee of income; evidence and consent govern each step.')
y=block(y,'The community','Customers, creators, influencers, ambassadors and advisors can connect, collaborate and create. Work and commercial participation are voluntary and governed.')
end()
y=page(4,'Seven Co.Lab platforms','Product architecture — development and production status require verification.')
for n,t in [
('co.found','Human × AI workspace: Dashboard and PROXY. Universal work environment for individuals, teams and companies.'),
('co.mpass','Temporal intelligence: research, simulate, map and guide. ROOM, MAP, FOCUS and Time Machine belong here; historical, present and simulated future branches guide evidence-based execution.'),
('co.mmunity','Connect. Collaborate. Create. Customers, creators, influencers, ambassadors and advisors.'),
('co.ntent','Creative studio: create yourself, together or for us; content production and creative services.'),
('co.mmerce','Marketplace: authorized services and products; shared authoritative listings and order records.'),
('co.ntract','Trust hub: agreements, approvals, consent and certification; human signing authority.'),
('co.pay','Payment and earnings experience: budgets, earnings, commissions and authorized provider integrations subject to regulatory and commercial validation. Not a bank or unlicensed custody service.')]:
    y=block(y,n,t)
end()
y=page(5,'co.found and PROXY','One human × AI environment; a one-person business is a core configuration, not a limit.')
y=block(y,'Dashboard','Overview: tasks, topics, notes, decisions, projects, progress, agents, automation and operational evidence. Workspace: channels, direct and group conversations, project rooms, shared documents, tasks, meetings, invitations and role-based access. Workspace Tools and Workspace Studio integrate co.rtex 3D Atlas, co.nnect and authorized tools; verified progress and contribution points can support task intelligence.')
y=block(y,'PROXY','Personal Twin experience, evidence-backed identity, Agentic Team and Twin-led Agent Studio. Personal assistants and agents may collaborate with humans, teams, partners and external bots within permission boundaries. DR.X remains the master orchestrator; PROXY does not obtain unrestricted owner authority.')
y=block(y,'co.mpass and AuteX','co.mpass owns strategic, temporal and simulation navigation, including ROOM, MAP and FOCUS; its tools may be accessible from co.found. AuteX owns automation intelligence under OmneX. Final native AuteX interface and precise ambient-assistant behavior remain open design decisions.')
y=block(y,'Governance','Keep one authoritative task per objective where feasible, reconcile existing records rather than merge or delete conversations, preserve consent, privacy, human approval, independent verification and recovery. No automatic transfer of private knowledge or IP.')
end()
y=page(6,'Economic value and accountability','Proposed validation sequence, not a financial forecast or delivery schedule.')
y=block(y,'Commercial architecture','Core: CLASS[Λ] capability products and Co.Lab projects, services and ventures. Potential later models: workspace subscriptions, marketplace fees, licensing and integrations. Optional Education & Mobility remains a service. Validate revenue recognition, margins and regulatory requirements before scale.')
y=block(y,'Evidence-led roadmap','Reconcile the architecture and existing tools → validate practical builds and one commercial pilot → productize repeatable delivery → scale only after verified operational and economic outcomes.')
y=block(y,'Scorecard','Evidence-backed capability, governed intelligence retrieval, accepted deliverables, automation success and measured savings, repeat participation, recognized revenue, profit and cash discipline. Never confuse recovered capacity or forecast value with realized results.')
y=block(y,'Founders','Sayem Ahmed — Co-founder & CEO. Fahim Shahbaz Mahmud — Co-founder & COO. Erfan Uddin — Co-founder & Chief Business & Innovation Officer.')
y=block(y,'Contact','lastbenchbd.com  ·  @lastbenchbd  ·  info@lastbenchbd.com')
y=block(y,'Illustrative pilot','A builder could turn sample messages into restaurant order summaries. Staff confirm each order and compare missed orders, time saved and costs before deciding whether to pay for the service.')
end()
c.save()
print(OUT)
