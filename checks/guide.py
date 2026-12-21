"""Build the two-page guide from assembled and window captures in out/views."""
from pathlib import Path
import sys
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit

shots = Path(sys.argv[1] if len(sys.argv)>1 else "out/views")
dest = Path("docs/user-guide.pdf")
dest.parent.mkdir(exist_ok=True)
pdf = Canvas(str(dest), pagesize=A4, invariant=True)
pdf.setTitle("Magnum-PSI | Interactive anatomy user guide")
pdf.setAuthor("Magnum-PSI study model")
w,h = A4
navy,ink,muted,orange = "#111A28","#172A42","#465A71","#B3420B"

def label(x,y,t,size=11,colour=ink,font="Helvetica"):
    pdf.setFillColor(HexColor(colour))
    pdf.setFont(font,size)
    pdf.drawString(x,h-y,t)

def line(y):
    pdf.setStrokeColor(HexColor("#CAD3DE"))
    pdf.line(38,h-y,w-38,h-y)

def page(n,title,desc,shot,rows):
    label(38,42,"MAGNUM-PSI    /    INTERACTIVE ANATOMY",10,orange,"Helvetica-Bold")
    label(w-107,42,"GUIDE    0%d / 02"%n,9,muted,"Helvetica-Bold")
    line(55)
    label(38,94,title,28,navy,"Helvetica-Bold")
    label(38,117,desc,11,muted)
    width=w-76
    pdf.drawImage(str(shots/(shot+".png")),38,h-136-width*0.625,width,width*0.625)
    for i,(name,body) in enumerate(rows):
        y=493+i*73
        label(38,y,"%02d"%(i+1),10,orange,"Helvetica-Bold")
        label(64,y,name,12,navy,"Helvetica-Bold")
        lines=simpleSplit(body,"Helvetica",10.8,width-26)
        assert len(lines)<=3
        for j,t in enumerate(lines):
            label(64,y+17+j*13.4,t,10.8,muted)
    line(778)
    label(38,800,"Reference only",10,orange,"Helvetica-Bold")
    label(125,800,"Study model of the 2018-2019 configuration at DIFFER, Eindhoven, Netherlands",9,muted)
    pdf.showPage()

page(1,"Explore the plasma path","Start in Study. The linear generator directs a plasma beam onto a material sample.","assembled",[
 ("Orient the machine","Drag to orbit and use the wheel to zoom. Right-drag to pan. On a phone, drag with one finger and pinch with two. Use Home or 0 to frame the machine again."),
 ("Look inside","Choose Beam path. In this view the source is on the right and the target is on the left. Toggle the plasma to see the sample face. Cutaway (C) opens the section. Outer vessel (H) hides the cryostat independently."),
 ("Find a component","Press / and search for a part, a size or a sub-part. Select a component to open its record, then choose Inspect. Double-clicking a part in the diagram opens inspection directly."),
 ("Check the evidence","Published values link to sources. Assumed values describe drawing choices. Derived values include their calculation. Sources also offers the complete study tables. The beam is illustrative and outer runs are shortened.")
])
page(2,"Inspect a diagnostic window","The example below shows one of the model's 16 radial passages, with a sheet kept beside it.","window",[
 ("Choose a piece","Inspect Diagnostic ports. Use the arrows beside All or press comma and period to choose a port. Use G to toggle the surrounding machine. On a phone, open the three-dot menu for extra controls."),
 ("Read the diagram","Choose Take apart (T). Step through the drawing with the arrows and use the spread slider to change the spacing. The drawing shows how the example fits together. It cannot establish a safe disassembly order."),
 ("Keep a sheet","Click a sub-part to keep its sheet. Use Z to zoom in, S to hide the sheets and L to tidy them. On phones, expand the bottom drawer. Copy link preserves the piece and sheets. Press Esc to step back."),
 ("Compare drawn quantities","In Install, tick the interfaces to include in a kit. Open a row to return to its 3D view. Print or export CSV for the selected rows. Awaiting owner data means the value is unknown. Do not use the example as a parts order or installation procedure.")
])
pdf.save()
