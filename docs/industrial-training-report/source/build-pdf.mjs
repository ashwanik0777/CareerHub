// Builds report.html from content.mjs, checks every page for overflow, and prints the PDF with headless Chrome.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { META as M, FRONT, BODY } from './content.mjs';
import { collect, ROMAN, FRONT_PAGES } from './layout.mjs';
import { openChrome } from './cdp.mjs';
import { renderFigures } from './render-figs.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(here, '..');
const PDF_NAME = 'CareerHub_Industrial_Training_Report.pdf';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function inline(s) {
  const parts = String(s).split(/(`[^`]+`)/g);
  return parts.map((p) => {
    if (p.startsWith('`') && p.endsWith('`') && p.length > 1) return `<code>${esc(p.slice(1, -1))}</code>`;
    return esc(p).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  }).join('');
}

// ---------------------------------------------------------------- blocks
let eqNo = {};
function block(b, chapterNo) {
  const [t, a, c] = b;
  switch (t) {
    case 'h1':
      return `<div class="chap"><h1><span class="cn">${a}.</span>${inline(c)}</h1><div class="chap-rule"><span></span></div></div>`;
    case 'h2':
      return `<h2><span class="sn">${a}</span>${inline(c)}</h2>`;
    case 'p':
      return `<p>${inline(a)}</p>`;
    case 'ul':
      return `<ul>${a.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`;
    case 'ol':
      return `<ol>${a.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>`;
    case 'note':
      return `<div class="note">${inline(a)}</div>`;
    case 'code':
      return `<pre class="code">${a.map(esc).join('\n')}</pre>`;
    case 'eq': {
      eqNo[chapterNo] = (eqNo[chapterNo] || 0) + 1;
      return `<div class="eq"><span class="eq-body">${esc(a)}</span><span class="eq-no">(${chapterNo}.${eqNo[chapterNo]})</span></div>`;
    }
    case 'logo-p':
      return `<p class="logo-p"><img src="assets/${a.src}" alt="">${inline(a.text)}</p>`;
    case 'fig':
      return `<figure style="width:${a.width}%"><img src="figs/${a.src}" alt=""><figcaption><b>Figure ${a.id}:</b> ${inline(a.caption)}</figcaption></figure>`;
    case 'figpair':
      return `<figure class="pair"><div class="pair-row">${a.items.map((it) => `<div><img src="assets/${it.src}" alt=""><div class="sub">${inline(it.sub)}</div></div>`).join('')}</div><figcaption><b>Figure ${a.id}:</b> ${inline(a.caption)}</figcaption></figure>`;
    case 'table': {
      const cols = `<colgroup>${a.widths.map((w) => `<col style="width:${w}%">`).join('')}</colgroup>`;
      const head = a.head ? `<thead><tr>${a.head.map((h) => `<th>${inline(h)}</th>`).join('')}</tr></thead>` : '';
      const rows = a.rows.map((r) => `<tr>${r.map((c2) => `<td>${inline(c2)}</td>`).join('')}</tr>`).join('');
      return `<div class="tbl${a.center ? ' center' : ''}${a.head ? '' : ' kv'}"><div class="tbl-cap"><b>Table ${a.id}:</b> ${inline(a.caption)}</div><table>${cols}${head}<tbody>${rows}</tbody></table>${a.note ? `<div class="tbl-note">${inline(a.note)}</div>` : ''}</div>`;
    }
    case 'refs':
      return `<h2 class="refs-h">References</h2><ol class="refs">${a.map((r, i) => `<li><span class="rn">[${i + 1}]</span>${inline(r)}</li>`).join('')}</ol>`;
    default:
      throw new Error('unknown block ' + t);
  }
}

// ---------------------------------------------------------------- pages
const frame = (cls = '') => `<div class="frame ${cls}"></div>`;

function cover() {
  return `<section class="page cover">${frame('thick')}
  <div class="cv">
    <div class="cv-kicker">AN INDUSTRIAL TRAINING REPORT</div>
    <div class="cv-on">on</div>
    <div class="cv-title">${esc(M.titleMain.toUpperCase())}</div>
    <div class="cv-sub">${esc(M.titleSub)}</div>
    <div class="cv-orn"><span></span><i></i><span></span></div>
    <div class="cv-submit">Submitted in partial fulfilment of the requirements<br>for the award of the degree of</div>
    <div class="cv-degree">${esc(M.degree)}</div>
    <div class="cv-in">in</div>
    <div class="cv-branch">${esc(M.branch)}</div>
    <img class="cv-logo" src="assets/gbu-logo.png" alt="Gautam Buddha University">
    <div class="cv-people">
      <div><div class="cv-lab">Submitted by</div><div class="cv-name">${esc(M.student)}</div><div>Roll No.: ${esc(M.roll)}</div></div>
      <div class="cv-div"></div>
      <div><div class="cv-lab">Under the guidance of</div><div class="cv-name">${esc(M.guide)}</div><div>${esc(M.guideDesig)}</div></div>
    </div>
    <div class="cv-at">Training carried out at<br><b>${esc(M.company)}, ${esc(M.companyCity)}</b><br>${esc(M.startDate)} – ${esc(M.endDate)}</div>
    <div class="cv-bottom">
      <div class="cv-school">${esc(M.school)}</div>
      <div class="cv-uni">GAUTAM BUDDHA UNIVERSITY</div>
      <div class="cv-addr">${esc(M.universityAddress)}</div>
      <div class="cv-date">Session ${esc(M.session)}</div>
    </div>
  </div></section>`;
}

function frontPage(i, title, inner) {
  return `<section class="page front">${frame()}<div class="content"><div class="ft">${esc(title.toUpperCase())}</div><div class="ft-rule"></div>${inner}</div><div class="foot center"><span>${ROMAN[i]}</span></div></section>`;
}

const sig = (lines, align = 'right') => `<div class="sig ${align}"><div class="sig-line"></div>${lines.map((l, k) => `<div${k === 0 ? ' class="b"' : ''}>${inline(l)}</div>`).join('')}</div>`;

function frontPages(info) {
  const out = [];
  out.push(cover());
  out.push(frontPage(1, 'Training Certificate', `<div class="tc"><img src="assets/gara-certificate.png" alt="Training certificate issued by ${esc(M.company)}"></div>
    <p class="tc-note">Training certificate issued by <b>${esc(M.company)}</b> on ${esc(M.certificateDate)}<br>Certificate ID: ${esc(M.certificateId)} (verifiable through the QR code on the certificate)</p>`));
  out.push(frontPage(2, 'Certificate', `<div class="prose">${FRONT.certificate.map((p) => `<p>${inline(p)}</p>`).join('')}</div>
    <div class="sig-row single">${sig([M.guide, `${M.guideDesig}, Faculty Supervisor`, M.school, M.university])}</div>
    <div class="dp"><div>Date: ____________________</div><div>Place: Greater Noida</div></div>`));
  out.push(frontPage(3, 'Declaration', `<div class="prose">${FRONT.declaration.map((p) => `<p>${inline(p)}</p>`).join('')}</div>
    <div class="sig-row single">${sig([M.student, `Roll No.: ${M.roll}`, `${M.degree}, ${M.branch}`, M.university])}</div>
    <div class="dp"><div>Date: ____________________</div><div>Place: Greater Noida</div></div>`));
  out.push(frontPage(4, 'Acknowledgement', `<div class="prose">${FRONT.acknowledgement.map((p) => `<p>${inline(p)}</p>`).join('')}</div>
    <div class="sig-row single">${sig([M.student, `Roll No.: ${M.roll}`])}</div>`));
  out.push(frontPage(5, 'Abstract', `<div class="prose">${FRONT.abstract.map((p) => `<p>${inline(p)}</p>`).join('')}</div>
    <p class="kw"><b>Keywords:</b> ${esc(FRONT.keywords)}</p>`));
  const row = (e) => {
    const cls = e.level === 1 ? 'toc-row ch' : e.level === 2 ? 'toc-row sec' : 'toc-row fm';
    const label = e.level === 1 && e.num ? `<span class="tn">${e.num}.</span>${inline(e.text)}` : e.level === 2 ? `<span class="tn">${e.num}</span>${inline(e.text)}` : inline(e.text);
    return `<div class="${cls}"><span class="tt">${label}</span><span class="dots"></span><span class="tp">${e.page}</span></div>`;
  };
  out.push(frontPage(6, 'Contents', `<div class="toc">${info.toc.map(row).join('')}</div>`));
  const lrow = (kind) => (e) => `<div class="toc-row sec"><span class="tt"><span class="tn wide">${kind} ${e.id}</span>${inline(e.text)}</span><span class="dots"></span><span class="tp">${e.page}</span></div>`;
  out.push(frontPage(7, 'List of Figures and Tables', `<div class="toc lists"><div class="lh">Figures</div>${info.figures.map(lrow('Figure')).join('')}<div class="lh">Tables</div>${info.tables.map(lrow('Table')).join('')}</div>`));
  return out;
}

function bodyPages() {
  eqNo = {};
  let chapterNo = 0;
  return BODY.map((pg, i) => {
    const h1 = pg.blocks.find((b) => b[0] === 'h1');
    if (h1) chapterNo = h1[1];
    const html = pg.blocks.map((b) => block(b, chapterNo)).join('\n');
    return `<section class="page body">${frame()}
      <div class="content">${html}</div>
      <div class="foot"><span>${esc(M.runningHead)}</span><span class="pn">${i + 1}</span></div></section>`;
  });
}

const CSS = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: 'Times New Roman', Times, serif; font-size: 12pt; line-height: 1.5; color: #1A1A1A; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
:root { --navy: #1F3864; --muted: #55606E; --tint: #EEF2F8; --rule: #CBD3DF; --sans: 'Helvetica Neue', Helvetica, Arial, sans-serif; }
.page { width: 210mm; height: 297mm; position: relative; overflow: hidden; page-break-after: always; break-after: page; background: #fff; }
.frame { position: absolute; inset: 10mm; border: 1.6pt solid var(--navy); pointer-events: none; }
.frame::after { content: ''; position: absolute; inset: 1.3mm; border: 0.6pt solid var(--navy); }
.frame.thick { border-width: 3pt; }
.frame.thick::after { inset: 1.6mm; border-width: 0.8pt; }
.content { position: absolute; top: 21mm; bottom: 22mm; left: 25mm; right: 20mm; overflow: hidden; }
.foot { position: absolute; bottom: 14mm; left: 25mm; right: 20mm; display: flex; justify-content: space-between; align-items: baseline; font: 8.5pt/1 var(--sans); color: var(--muted); padding-top: 1.6mm; border-top: .5pt solid var(--rule); }
.foot .pn { font: 700 10pt/1 var(--sans); color: var(--navy); }
.foot.center { justify-content: center; border-top: none; font: 10pt/1 'Times New Roman', serif; color: #1A1A1A; }

p { margin: 0 0 2.4mm; text-align: justify; hyphens: auto; -webkit-hyphens: auto; }
strong { font-weight: 700; }
code { font-family: Menlo, Consolas, monospace; font-size: 9.6pt; background: #F1F4F8; padding: 0 .8mm; border-radius: .6mm; }
ul, ol { margin: 0 0 2.4mm; padding-left: 6.5mm; }
li { margin: 0 0 1mm; text-align: justify; line-height: 1.45; }
li::marker { color: var(--navy); }
ol > li::marker { font-weight: 700; }

.chap { margin: 0 0 4mm; }
.chap-num { font: 700 9.5pt/1 var(--sans); letter-spacing: .32em; color: var(--navy); }
h1 { font-size: 22pt; line-height: 1.2; margin: 0 0 2.8mm; color: var(--navy); font-weight: 700; }
h1 .cn { margin-right: 2.4mm; }
.chap-rule { border-top: .6pt solid var(--navy); position: relative; height: 0; }
.chap-rule span { position: absolute; left: 0; top: -1.6pt; width: 28mm; border-top: 2.6pt solid var(--navy); }
h2 { font-size: 13.5pt; line-height: 1.3; color: var(--navy); margin: 4.6mm 0 1.8mm; font-weight: 700; break-after: avoid; }
.chap + h2 { margin-top: 0; }
h2 .sn { display: inline-block; min-width: 10mm; }

figure { margin: 3mm auto 3.2mm; text-align: center; }
figure img { width: 100%; display: block; }
figcaption { font-size: 10.5pt; line-height: 1.35; margin-top: 1.8mm; color: #1A1A1A; }
figcaption b { color: var(--navy); }
figure.pair { width: 100%; }
.pair-row { display: flex; gap: 4mm; }
.pair-row > div { flex: 1; }
.pair-row img { border: .6pt solid var(--rule); }
.pair-row .sub { font-size: 10pt; margin-top: 1.2mm; color: var(--muted); }

.tbl { margin: 2.6mm 0 3.4mm; }
.tbl-cap { text-align: center; font-size: 10.5pt; margin-bottom: 1.6mm; }
.tbl-cap b { color: var(--navy); }
table { width: 100%; border-collapse: collapse; font-size: 10.5pt; line-height: 1.32; border-top: 1.2pt solid var(--navy); border-bottom: 1.2pt solid var(--navy); table-layout: fixed; }
th { background: var(--tint); color: var(--navy); font-weight: 700; text-align: left; padding: 1.5mm 2.2mm; border-bottom: .8pt solid var(--navy); }
td { padding: 1.3mm 2.2mm; border-top: .5pt solid #D8DEE8; vertical-align: top; text-align: left; }
tbody tr:first-child td { border-top: none; }
.tbl.center td:not(:first-child), .tbl.center th:not(:first-child) { text-align: center; }
.tbl.kv td:first-child { color: var(--navy); }
.tbl-note { font-size: 9.5pt; font-style: italic; color: var(--muted); margin-top: 1.2mm; }

.code { font-family: Menlo, Consolas, monospace; font-size: 9.6pt; line-height: 1.45; background: #F5F7FA; border-left: 2.6pt solid var(--navy); padding: 2mm 4mm; margin: 1mm 0 3mm; white-space: pre; }
.note { background: var(--tint); border-left: 3pt solid var(--navy); padding: 2.6mm 4mm; margin: 3.4mm 0; font-size: 11.5pt; line-height: 1.45; }
.eq { display: flex; justify-content: center; position: relative; margin: 1.5mm 0 2.6mm; font-size: 12.5pt; font-style: italic; }
.eq-no { position: absolute; right: 0; font-style: normal; }
.logo-p { overflow: hidden; }
.logo-p img { float: right; width: 22mm; margin: 1mm 0 1mm 5mm; }

.refs-h { margin-top: 5mm; }
.refs { list-style: none; padding: 0; margin: 0; font-size: 10pt; line-height: 1.3; }
.refs li { position: relative; padding-left: 8.5mm; margin-bottom: 1.1mm; text-align: left; }
.refs .rn { position: absolute; left: 0; color: var(--navy); font-weight: 700; }

/* front matter */
.ft { text-align: center; font: 700 17pt/1.2 'Times New Roman', serif; letter-spacing: .14em; color: var(--navy); margin-top: 4mm; }
.ft-rule { width: 30mm; margin: 3mm auto 7mm; border-top: 2pt solid var(--navy); }
.prose p { font-size: 12.5pt; line-height: 1.8; margin-bottom: 5mm; }
.sig-row { display: flex; justify-content: space-between; margin-top: 34mm; }
.sig-row.single { justify-content: flex-end; }
.sig-row.single .sig { width: 100mm; }
.sig { width: 74mm; font-size: 11.5pt; line-height: 1.5; }
.sig.right { text-align: right; }
.sig .sig-line { border-top: .8pt solid #1A1A1A; margin-bottom: 2mm; width: 55mm; }
.sig.right .sig-line { margin-left: auto; }
.sig .b { font-weight: 700; }
.dp { display: flex; justify-content: space-between; margin-top: 22mm; font-size: 11.5pt; }
.kw { margin-top: 3mm; text-align: left; }
.tc { margin-top: 40mm; }
.tc img { width: 100%; display: block; border: .6pt solid var(--rule); }
.tc-note { text-align: center; font-size: 10.5pt; line-height: 1.5; margin-top: 6mm; color: var(--muted); }
.tc-note b { color: #1A1A1A; }

.toc { font-size: 10.5pt; line-height: 1.12; }
.toc-row { display: flex; align-items: baseline; margin: 0 0 .35mm; }
.toc-row .tt { white-space: nowrap; }
.toc-row .dots { flex: 1; border-bottom: .9pt dotted #9AA4B2; margin: 0 2mm; transform: translateY(-.8mm); }
.toc-row .tp { min-width: 7mm; text-align: right; }
.toc-row.ch { margin-top: 1.3mm; font-weight: 700; color: var(--navy); }
.toc-row.fm { font-weight: 700; color: var(--navy); }
.toc-row.sec { padding-left: 7mm; }
.toc .tn { display: inline-block; min-width: 9mm; }
.toc-row.ch .tn { min-width: 7mm; }
.toc .tn.wide { min-width: 21mm; color: var(--navy); font-weight: 700; }
.lists .toc-row.sec { padding-left: 0; margin-bottom: 1.6mm; }
.lists .lh { font: 700 10pt/1 var(--sans); letter-spacing: .2em; color: var(--navy); text-transform: uppercase; margin: 3mm 0 3mm; }
.lists .lh:first-child { margin-top: 0; }

/* cover */
.cv { position: absolute; inset: 17mm 18mm 17mm; display: flex; flex-direction: column; align-items: center; text-align: center; }
.cv-kicker { font: 700 11pt/1 var(--sans); letter-spacing: .34em; color: var(--navy); margin-top: 6mm; }
.cv-on { font-style: italic; font-size: 12pt; margin: 3mm 0 2mm; }
.cv-title { font-size: 36pt; font-weight: 700; color: var(--navy); letter-spacing: .1em; line-height: 1.1; }
.cv-sub { font-size: 15pt; font-style: italic; line-height: 1.35; margin-top: 3mm; max-width: 150mm; }
.cv-orn { display: flex; align-items: center; gap: 3mm; margin: 6mm 0 5mm; }
.cv-orn span { width: 22mm; border-top: .8pt solid var(--navy); }
.cv-orn i { width: 2.4mm; height: 2.4mm; background: var(--navy); transform: rotate(45deg); }
.cv-submit { font-size: 11.5pt; line-height: 1.45; }
.cv-degree { font-size: 14pt; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; margin-top: 2.5mm; color: var(--navy); }
.cv-in { font-style: italic; margin: .5mm 0; }
.cv-branch { font-size: 13pt; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--navy); }
.cv-logo { width: 43mm; margin: 9mm 0 8mm; }
.cv-people { display: flex; justify-content: center; gap: 10mm; width: 100%; font-size: 11.5pt; line-height: 1.45; }
.cv-people > div:not(.cv-div) { width: 68mm; }
.cv-div { border-left: .8pt solid var(--rule); }
.cv-lab { font: 700 9pt/1.6 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--navy); margin-bottom: 1mm; }
.cv-name { font-size: 13pt; font-weight: 700; }
.cv-at { margin-top: 9mm; font-size: 11.5pt; line-height: 1.45; }
.cv-bottom { margin-top: auto; padding-top: 4mm; width: 100%; }
.cv-school { font-size: 12pt; font-weight: 700; text-transform: uppercase; letter-spacing: .03em; }
.cv-uni { font-size: 19pt; font-weight: 700; color: var(--navy); letter-spacing: .08em; margin: 1.5mm 0 1mm; }
.cv-addr { font-size: 11pt; }
.cv-date { font-size: 11pt; margin-top: 1mm; }
`;

export function buildHtml() {
  const info = collect();
  const pages = [...frontPages(info), ...bodyPages()];
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(M.titleMain)} – Industrial Training Report</title><style>${CSS}</style></head><body>${pages.join('\n')}</body></html>`;
  writeFileSync(join(here, 'report.html'), html);
  return { info, pageCount: pages.length };
}

export async function checkAndPrint(chrome) {
  await chrome.send('Emulation.setDeviceMetricsOverride', { width: 900, height: 1200, deviceScaleFactor: 1, mobile: false });
  await chrome.goto('file://' + join(here, 'report.html'));
  await chrome.eval('document.fonts.ready.then(() => true)');
  await chrome.send('Emulation.setEmulatedMedia', { media: 'print' });
  const report = await chrome.eval(`(() => {
    const mm = 96 / 25.4;
    return [...document.querySelectorAll('.page')].map((pg, i) => {
      const c = pg.querySelector('.content, .cv');
      if (!c) return { i, over: 0, free: 0 };
      const top = c.getBoundingClientRect().top;
      let bottom = top;
      for (const el of c.querySelectorAll('*')) { const r = el.getBoundingClientRect(); if (r.height > 0) bottom = Math.max(bottom, r.bottom); }
      const avail = c.clientHeight;
      return { i, over: Math.round((c.scrollHeight - c.clientHeight) / mm * 10) / 10, free: Math.round((avail - (bottom - top)) / mm * 10) / 10 };
    });
  })()`);
  const pdf = await chrome.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, displayHeaderFooter: false, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(join(OUT_DIR, PDF_NAME), Buffer.from(pdf.data, 'base64'));
  return report;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { pageCount } = buildHtml();
  const chrome = await openChrome();
  try {
    if (process.argv.includes('--figs')) await renderFigures(chrome);
    const report = await checkAndPrint(chrome);
    console.log(`pages: ${pageCount}`);
    for (const r of report) {
      const name = r.i < FRONT_PAGES.length ? FRONT_PAGES[r.i].key : `body ${r.i - FRONT_PAGES.length + 1}`;
      console.log(`${String(r.i + 1).padStart(2)} ${name.padEnd(16)} free ${String(r.free).padStart(6)} mm${r.over > 0 ? `   OVERFLOW ${r.over} mm` : ''}`);
    }
  } finally { await chrome.close(); }
}
