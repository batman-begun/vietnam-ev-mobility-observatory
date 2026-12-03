"""Render the same research content as three self-contained PDFs."""
import json
import re
import sys
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

copy = json.loads(Path("copy.json").read_text())
sources = json.loads(Path("sources.json").read_text())
evidence = json.loads(Path("evidence.json").read_text())
for name, suffix in [("Latin", ""), ("Latin-Bold", "-Bold")]:
    pdfmetrics.registerFont(TTFont(name, f"/usr/share/fonts/truetype/dejavu/DejaVuSans{suffix}.ttf"))
pdfmetrics.registerFont(UnicodeCIDFont("STSong-Light"))
ink, green, mint = colors.HexColor("#172b28"), colors.HexColor("#097a63"), colors.HexColor("#e8f2e9")
labels = {
    "vi": ("Tóm tắt", "Lịch sử chính sách và thị trường", "Tệp bổ sung", "Ngày", "Phạm vi", "Tồn lượng điện cuối 2031 / 10.000 xe", "Cụm"),
    "en": ("Abstract", "Policy and market chronology", "Supporting files", "Date", "Scope", "End-2031 electric stock / 10,000 vehicles", "Region"),
    "zh": ("摘要", "政策与市场时间线", "补充文件", "日期", "范围", "2031 年末每万辆中的电动车", "地区")
}
site = "https://vietnam-ev-mobility-observatory.batmanbegun.chatgpt.site"

for lang, c in copy.items():
    def styled_text(value):
        raw = escape(str(value))
        if lang == "zh":
            raw = re.sub(r"([\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]+)", r'<font name="STSong-Light">\1</font>', raw)
        return raw

    def style(size=10, bold=False, color=ink, space=8):
        return ParagraphStyle("ev",fontName="Latin-Bold" if bold else "Latin",fontSize=size,
                              leading=size*1.49,spaceAfter=space,textColor=color,alignment=TA_LEFT,
                              wordWrap="CJK" if lang == "zh" else None)
    def p(value,size=10,bold=False,color=ink):
        return Paragraph(styled_text(value),style(size,bold,color))
    def heading(value):
        h=p(value,15,True,green)
        h.style.keepWithNext=True
        return h
    def linked(ids):
        links=" ".join(f'<link href={quoteattr(sources[k][1])}>[{k}]</link>' for k in ids if k in sources)
        return Paragraph(links,style(8,False,green))
    def grid(cols, rows, widths):
        cells=[[p(x,8,True) for x in cols]]
        cells += [[x if isinstance(x,Paragraph) else p("—" if x is None else x,8) for x in row] for row in rows]
        result=Table(cells,colWidths=widths,repeatRows=1,hAlign="LEFT")
        result.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),mint),("LINEBELOW",(0,0),(-1,-1),.25,colors.HexColor("#b6cfc2")),("VALIGN",(0,0),(-1,-1),"TOP"),("TOPPADDING",(0,0),(-1,-1),6),("BOTTOMPADDING",(0,0),(-1,-1),6)]))
        return result

    abstract, chronology, attachments, date, scope, projection, region=labels[lang]
    flow=[Spacer(1,23),p("VIETNAM EV MOBILITY OBSERVATORY",11,True,green),p(c["issue"],11,False,green),
          p(c["title"],32,True),p(c["subtitle"],15),p(c["author"],11,True),Spacer(1,22),heading(abstract),p(c["summary"])]
    for title,body,ids in c["sections"]:
        flow.extend([heading(title),p(body)])
        if ids: flow.append(linked(ids.split(",")))
    rows=[]
    for brand,name,price,packs,km,_,price_id,spec_id,_ in evidence["vehicles"]:
        range_value=f'{km} km'+(" (×2)" if name=="Evo Grand II" else "") if km else None
        rows.append((brand,name,price,packs,range_value,linked(dict.fromkeys([price_id,spec_id]))))
    flow.extend([heading(c["vehicles"]),p(c["quotes"]),grid(c["columns"],rows,[77,114,55,68,63,91]),heading(c["competitors"])])
    for i,(name,desc,*ids) in enumerate(evidence["competitors"]):
        flow.extend([p(name+" · "+(c.get("competitorNotes") or [r[1] for r in evidence["competitors"]])[i],9),linked(ids)])
    import csv
    with Path("dist/quarterly.csv").open() as stream:
        forecast=list(csv.DictReader(stream))
    endpoints={(r["geography"],r["scenario"]):r["electric_per_10000"] for r in forecast if r["quarter"]=="2031Q4"}
    projection_rows=[[c["regions"][i],*[endpoints[(r,k)] for k in ("slow","base","fast")]] for i,r in enumerate(("vn","hn","hcm"))]
    flow.extend([heading(projection),p(c["scenario"]),grid([region,*c["cases"]],projection_rows,[165,101,101,101]),
                 heading(chronology),grid([date,scope,c["nav"][4]],[(d,g,linked([src])) for d,g,src,_,_ in evidence["events"]],[125,125,218]),heading(attachments)])
    flow.append(Paragraph(f'<link href="{site}/?lang={lang}">{site}</link>',style(9,False,green)))
    for label,file in [(c["quarters"],"quarterly.csv"),(c["pnl"],"pnl.csv")]:
        flow.append(Paragraph(f'<link href="{site}/{file}">{styled_text(label)}</link>',style(9,False,green)))
    flow.extend([heading(c["source"]),p(c["sourceIntro"])])
    for key,(title,url) in sources.items():
        flow.append(Paragraph(f'<link href={quoteattr(url)}>[{key}] {styled_text(title)}</link>',style(8.6,False,green)))
    def footer(canvas,document):
        canvas.setFillColor(green)
        canvas.setLineWidth(.35)
        canvas.line(58,40,A4[0]-58,40)
        canvas.setFont("Latin",8)
        canvas.drawString(58,26,"Vietnam EV Mobility Observatory  /  2026.12")
        canvas.drawRightString(A4[0]-58,26,str(document.page))
    path=Path("dist")/f"report-{lang}.pdf"
    SimpleDocTemplate(str(path),pagesize=A4,topMargin=48,bottomMargin=56,leftMargin=58,rightMargin=58,
                      title=c["title"],author=c["author"]).build(flow,onFirstPage=footer,onLaterPages=footer)
    (Path("/mnt/data")/f"EV_Mobility_Vietnam_{lang}.pdf").write_bytes(path.read_bytes())
