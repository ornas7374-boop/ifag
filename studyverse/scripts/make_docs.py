"""Generate the sample study PDFs in public/docs (run: python3 scripts/make_docs.py)."""
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak

INK = HexColor('#1d1c1a')
ACCENT = HexColor('#8a5a2b')
title = ParagraphStyle('t', fontName='Helvetica-Bold', fontSize=26, leading=30, textColor=INK, spaceAfter=6)
kicker = ParagraphStyle('k', fontName='Helvetica-Bold', fontSize=11, leading=14, textColor=ACCENT, spaceAfter=18)
h2 = ParagraphStyle('h', fontName='Helvetica-Bold', fontSize=16, leading=20, textColor=INK, spaceBefore=14, spaceAfter=8)
body = ParagraphStyle('b', fontName='Helvetica', fontSize=13, leading=19, textColor=INK, spaceAfter=10)
key = ParagraphStyle('key', parent=body, leftIndent=14, borderPadding=8, backColor=HexColor('#f3ece0'))

DOCS = {
  'biology-the-cell.pdf': ('Cell Biology', 'The Cell', [
    [('h', 'What a cell is'),
     ('b', 'The cell is the smallest unit that can carry out all the processes of life: taking in energy, growing, responding and reproducing. Every living thing is made of one or more cells.'),
     ('h', 'Two kinds of cell'),
     ('b', '<b>Prokaryotic</b> cells, such as bacteria, have no nucleus; their DNA floats in the cytoplasm. <b>Eukaryotic</b> cells, such as plant and animal cells, keep their DNA inside a membrane-bound nucleus.'),
     ('k', 'Key idea: structure follows function. A cell\'s parts are shaped by the job they do.')],
    [('h', 'Organelles to know'),
     ('b', '<b>Nucleus</b> - stores DNA and controls the cell.'),
     ('b', '<b>Mitochondria</b> - release energy from glucose in aerobic respiration.'),
     ('b', '<b>Ribosomes</b> - build proteins from amino acids.'),
     ('b', '<b>Cell membrane</b> - controls what enters and leaves.'),
     ('b', '<b>Chloroplasts</b> (plants only) - capture light for photosynthesis.'),
     ('b', '<b>Cell wall</b> (plants only) - cellulose layer that gives support.')],
    [('h', 'Check yourself'),
     ('b', '1. Name two structures found in plant cells but not in animal cells.'),
     ('b', '2. Why does a muscle cell contain many mitochondria?'),
     ('b', '3. What is the main difference between prokaryotic and eukaryotic cells?'),
     ('k', 'Tip: draw and label a plant cell and an animal cell side by side from memory, then compare with page 2.')],
  ]),
  'calculus-derivatives.pdf': ('Calculus', 'Derivatives', [
    [('h', 'Rate of change'),
     ('b', 'A derivative measures how fast a quantity changes. For a function f(x), the derivative f\'(x) is the slope of the tangent line at x.'),
     ('k', 'f\'(x) = lim (h -> 0) of [ f(x + h) - f(x) ] / h'),
     ('b', 'If f\'(x) is positive the function is rising; if it is negative the function is falling; if it is zero the tangent is flat.')],
    [('h', 'Rules you will use most'),
     ('b', '<b>Power rule:</b> d/dx of x^n = n x^(n-1)'),
     ('b', '<b>Constant multiple:</b> d/dx of c f(x) = c f\'(x)'),
     ('b', '<b>Sum rule:</b> d/dx of f + g = f\' + g\''),
     ('b', '<b>Product rule:</b> (fg)\' = f\'g + fg\''),
     ('b', '<b>Chain rule:</b> d/dx of f(g(x)) = f\'(g(x)) g\'(x)'),
     ('k', 'Example: d/dx of 3x^4 - 5x + 2 = 12x^3 - 5')],
    [('h', 'Practice'),
     ('b', '1. Differentiate 7x^3 + 2x^2 - x.'),
     ('b', '2. Find the slope of y = x^2 at x = 3.'),
     ('b', '3. Use the chain rule on (2x + 1)^5.'),
     ('k', 'Answers: 21x^2 + 4x - 1;  6;  10(2x + 1)^4')],
  ]),
  'history-industrial-revolution.pdf': ('World History', 'The Industrial Revolution', [
    [('h', 'Where and when'),
     ('b', 'The Industrial Revolution began in Britain around 1760 and spread to Europe and North America during the 1800s. Work moved from homes and small workshops into factories powered by machines.'),
     ('h', 'Why Britain first'),
     ('b', 'Britain had coal and iron close together, a growing population, colonial trade, banks willing to lend, and rivers and canals to move goods.')],
    [('h', 'Key inventions'),
     ('b', '<b>Spinning jenny</b> (1764) - spun many threads at once.'),
     ('b', '<b>Improved steam engine</b> (1770s) - steady power for mills and mines.'),
     ('b', '<b>Power loom</b> (1785) - mechanised weaving.'),
     ('b', '<b>Steam locomotive</b> (1804 onward) - railways linked cities and ports.'),
     ('k', 'Remember the chain: coal powers steam, steam powers factories and railways.')],
    [('h', 'Effects'),
     ('b', 'Cities grew quickly and many people moved from farms to factory towns. Goods became cheaper, but early factory work was long, dangerous and often done by children, which led to new labour laws.'),
     ('h', 'Essay prompt'),
     ('b', 'Was the Industrial Revolution more beneficial or more harmful for ordinary workers? Use two examples.')],
  ]),
}

STYLES = {'h': h2, 'b': body, 'k': key}
for file, (subject, name, pages) in DOCS.items():
    doc = SimpleDocTemplate(f'public/docs/{file}', pagesize=A4, leftMargin=56, rightMargin=56, topMargin=60, bottomMargin=60, title=name)
    story = []
    for i, page in enumerate(pages):
        if i:
            story.append(PageBreak())
        story += [Paragraph(subject.upper(), kicker), Paragraph(name, title), Spacer(1, 8)] if i == 0 else [Paragraph(f'{subject.upper()}  /  {name}', kicker)]
        story += [Paragraph(t, STYLES[s]) for s, t in page]
    doc.build(story)
    print('wrote', file)
