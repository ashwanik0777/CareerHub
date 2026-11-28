// Builds the editable Word version of the report from the same content as the PDF.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  AlignmentType, BorderStyle, Document, Footer, HeadingLevel, ImageRun, LeaderType, LevelFormat,
  LineRuleType, NumberFormat, Packer, PageBorderDisplay, PageBorderOffsetFrom, PageBorderZOrder, PageNumber,
  Paragraph, ShadingType, Table, TableCell, TableLayoutType, TableRow, TabStopType, TextRun, VerticalAlign, WidthType,
} from 'docx';
import { META as M, FRONT, BODY } from './content.mjs';
import { collect, ROMAN } from './layout.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, '..', 'CareerHub_Industrial_Training_Report.docx');

const NAVY = '1F3864', MUTED = '55606E', TINT = 'EEF2F8', RULE = 'CBD3DF', ROWLINE = 'D8DEE8';
const SERIF = 'Times New Roman', SANS = 'Arial', MONO = 'Courier New';
const PAGE_W = 11906, PAGE_H = 16838;
const ML = 1417, MR = 1134, MT = 1191, MB = 1247; // 25, 20, 21, 22 mm
const CW = PAGE_W - ML - MR; // 9355 twips = 165 mm
const PX_PER_MM = 96 / 25.4;
const mmPx = (mm) => Math.round(mm * PX_PER_MM);

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const pageBorders = (size = 6) => {
  const b = { style: BorderStyle.DOUBLE, size, color: NAVY, space: 24 };
  return {
    pageBorders: { display: PageBorderDisplay.ALL_PAGES, offsetFrom: PageBorderOffsetFrom.PAGE, zOrder: PageBorderZOrder.FRONT },
    pageBorderTop: b, pageBorderBottom: b, pageBorderLeft: b, pageBorderRight: b,
  };
};
const pageProps = (extra = {}) => ({
  page: {
    size: { width: PAGE_W, height: PAGE_H },
    margin: { top: MT, right: MR, bottom: MB, left: ML, header: 800, footer: 780 },
    borders: pageBorders(extra.thick ? 12 : 6),
    ...(extra.pageNumbers ? { pageNumbers: extra.pageNumbers } : {}),
  },
});

// ------------------------------------------------------------ inline marks -> runs
function runs(text, base = {}) {
  const out = [];
  for (const part of String(text).split(/(`[^`]+`)/g)) {
    if (!part) continue;
    if (part.startsWith('`') && part.endsWith('`') && part.length > 1) {
      out.push(new TextRun({ ...base, text: part.slice(1, -1), font: MONO, size: Math.round((base.size || 24) * 0.82) }));
      continue;
    }
    const re = /\*\*(.+?)\*\*|\*(.+?)\*/g;
    let last = 0, m;
    while ((m = re.exec(part))) {
      if (m.index > last) out.push(new TextRun({ ...base, text: part.slice(last, m.index) }));
      if (m[1] !== undefined) out.push(new TextRun({ ...base, text: m[1], bold: true }));
      else out.push(new TextRun({ ...base, text: m[2], italics: true }));
      last = re.lastIndex;
    }
    if (last < part.length) out.push(new TextRun({ ...base, text: part.slice(last) }));
  }
  return out;
}

// ------------------------------------------------------------ numbering (bullets + one config per ordered list)
const numberingConfig = [{
  reference: 'bullets',
  levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 400, hanging: 260 } }, run: { color: NAVY } } }],
}];
let olCount = 0;
function newOl() {
  const reference = `ol-${++olCount}`;
  numberingConfig.push({ reference, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 400, hanging: 300 } }, run: { color: NAVY, bold: true } } }] });
  return reference;
}

// ------------------------------------------------------------ helpers
const EX = LineRuleType.EXACT;
const body = (text, o = {}) => new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 136, line: 360, lineRule: EX }, ...o, children: runs(text) });
const caption = (label, text, o = {}) => new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { before: 60, after: 170, line: 284, lineRule: EX }, ...o,
  children: [new TextRun({ text: `${label}: `, bold: true, color: NAVY, size: 21 }), ...runs(text, { size: 21 })],
});
const png = (file) => readFileSync(file);
const imgSize = (file) => { const b = readFileSync(file); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };

function image(file, widthMm, o = {}) {
  const { w, h } = imgSize(file);
  const width = mmPx(widthMm);
  return new ImageRun({ type: 'png', data: png(file), transformation: { width, height: Math.round(width * h / w) }, ...o });
}

function cell(children, widthTw, o = {}) {
  return new TableCell({
    width: { size: widthTw, type: WidthType.DXA },
    margins: { top: 70, bottom: 70, left: 110, right: 110 },
    verticalAlign: VerticalAlign.TOP,
    ...o,
    children,
  });
}

function dataTable(t) {
  const widths = t.widths.map((p) => Math.round((CW * p) / 100));
  widths[widths.length - 1] += CW - widths.reduce((a, b) => a + b, 0);
  const cp = (text, i, header) => new Paragraph({
    alignment: t.center && i > 0 ? AlignmentType.CENTER : AlignmentType.LEFT,
    spacing: { before: 0, after: 0, line: 277, lineRule: EX },
    children: runs(text, { size: 21, ...(header ? { bold: true, color: NAVY } : {}), ...(!t.head && i % 2 === 0 && !header ? { color: NAVY } : {}) }),
  });
  const rows = [];
  if (t.head) {
    rows.push(new TableRow({ tableHeader: true, children: t.head.map((h, i) => cell([cp(h, i, true)], widths[i], {
      shading: { type: ShadingType.CLEAR, fill: TINT, color: 'auto' },
      borders: { bottom: { style: BorderStyle.SINGLE, size: 6, color: NAVY } },
    })) }));
  }
  t.rows.forEach((r) => rows.push(new TableRow({ cantSplit: true, children: r.map((c, i) => cell([cp(c, i, false)], widths[i])) })));
  return new Table({
    width: { size: CW, type: WidthType.DXA }, columnWidths: widths, layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 10, color: NAVY }, bottom: { style: BorderStyle.SINGLE, size: 10, color: NAVY },
      left: NONE, right: NONE, insideVertical: NONE,
      insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: ROWLINE },
    },
    rows,
  });
}

const noBorders = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };

// ------------------------------------------------------------ blocks
const eqNo = {};
function blockToDocx(b, chapterNo, first) {
  const [t, a, c] = b;
  const pb = first ? { pageBreakBefore: true } : {};
  switch (t) {
    case 'h1':
      return [
        new Paragraph({ ...pb, heading: HeadingLevel.HEADING_1, spacing: { before: 0, after: 220 }, keepNext: true,
          border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: NAVY, space: 6 } }, children: [new TextRun({ text: `${a}.  ` }), ...runs(c)] }),
      ];
    case 'h2':
      return [new Paragraph({ ...pb, heading: HeadingLevel.HEADING_2, keepNext: true, tabStops: [{ type: TabStopType.LEFT, position: 600 }],
        children: [new TextRun({ text: `${a}\t` }), ...runs(c)] })];
    case 'p':
      return [body(a, pb)];
    case 'ul':
      return a.map((x, i) => new Paragraph({ ...(i === 0 ? pb : {}), numbering: { reference: 'bullets', level: 0 }, alignment: AlignmentType.JUSTIFIED,
        spacing: { after: 57, line: 348, lineRule: EX }, children: runs(x) }));
    case 'ol': {
      const ref = newOl();
      return a.map((x, i) => new Paragraph({ ...(i === 0 ? pb : {}), numbering: { reference: ref, level: 0 }, alignment: AlignmentType.JUSTIFIED,
        spacing: { after: 57, line: 348, lineRule: EX }, children: runs(x) }));
    }
    case 'note':
      return [new Paragraph({ ...pb, spacing: { before: 190, after: 190, line: 334, lineRule: EX }, shading: { type: ShadingType.CLEAR, fill: TINT, color: 'auto' },
        border: { left: { style: BorderStyle.SINGLE, size: 24, color: NAVY, space: 8 } }, indent: { left: 200, right: 120 }, children: runs(a, { size: 23 }) })];
    case 'code':
      return a.map((line, i) => new Paragraph({ ...(i === 0 ? pb : {}), spacing: { before: i === 0 ? 60 : 0, after: i === a.length - 1 ? 170 : 0, line: 278, lineRule: EX },
        shading: { type: ShadingType.CLEAR, fill: 'F5F7FA', color: 'auto' }, indent: { left: 200 },
        border: { left: { style: BorderStyle.SINGLE, size: 20, color: NAVY, space: 8 } },
        children: [new TextRun({ text: line || ' ', font: MONO, size: 19 })] }));
    case 'eq': {
      eqNo[chapterNo] = (eqNo[chapterNo] || 0) + 1;
      return [new Paragraph({ ...pb, spacing: { before: 60, after: 140 }, tabStops: [{ type: TabStopType.CENTER, position: Math.round(CW / 2) }, { type: TabStopType.RIGHT, position: CW - 30 }],
        children: [new TextRun({ text: `\t${a}`, italics: true, size: 25 }), new TextRun({ text: `\t(${chapterNo}.${eqNo[chapterNo]})`, size: 24 })] })];
    }
    case 'logo-p': {
      const w1 = Math.round(CW * 0.83), w2 = CW - w1;
      return [
        ...(first ? [new Paragraph({ pageBreakBefore: true, spacing: { after: 0 }, children: [] })] : []),
        new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [w1, w2], layout: TableLayoutType.FIXED, borders: noBorders,
          rows: [new TableRow({ children: [
            new TableCell({ width: { size: w1, type: WidthType.DXA }, borders: noBorders, margins: { left: 0, right: 160 }, children: [body(a.text, { spacing: { after: 0, line: 360 } })] }),
            new TableCell({ width: { size: w2, type: WidthType.DXA }, borders: noBorders, verticalAlign: VerticalAlign.TOP,
              children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [image(join(here, 'assets', a.src), 22)] })] }),
          ] })] }),
        new Paragraph({ spacing: { after: 60 }, children: [] }),
      ];
    }
    case 'fig': {
      const file = join(here, 'figs', a.src.replace('.svg', '.png'));
      return [
        new Paragraph({ ...pb, alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 60 }, children: [image(file, (165 * a.width) / 100)] }),
        caption(`Figure ${a.id}`, a.caption),
      ];
    }
    case 'figpair': {
      const half = Math.round(CW / 2);
      const cellFor = (it) => new TableCell({ width: { size: half, type: WidthType.DXA }, borders: noBorders, margins: { left: 60, right: 60 }, children: [
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [image(join(here, 'assets', it.src), 79)] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: runs(it.sub, { size: 20, color: MUTED }) }),
      ] });
      return [
        ...(first ? [new Paragraph({ pageBreakBefore: true, spacing: { after: 0 }, children: [] })] : []),
        new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [half, CW - half], layout: TableLayoutType.FIXED, borders: noBorders,
          rows: [new TableRow({ children: a.items.map(cellFor) })] }),
        caption(`Figure ${a.id}`, a.caption, { spacing: { before: 100, after: 160 } }),
      ];
    }
    case 'table':
      return [
        caption(`Table ${a.id}`, a.caption, { ...pb, keepNext: true, spacing: { before: 120, after: 80, line: 276 } }),
        dataTable(a),
        ...(a.note ? [new Paragraph({ spacing: { before: 40, after: 120 }, children: runs(a.note, { size: 19, italics: true, color: MUTED }) })]
          : [new Paragraph({ spacing: { after: 80 }, children: [] })]),
      ];
    case 'refs':
      return [
        new Paragraph({ ...pb, heading: HeadingLevel.HEADING_2, keepNext: true, spacing: { before: 280, after: 100 }, children: [new TextRun('References')] }),
        ...a.map((r, i) => new Paragraph({ spacing: { after: 62, line: 260, lineRule: EX }, indent: { left: 520, hanging: 520 }, tabStops: [{ type: TabStopType.LEFT, position: 520 }],
          children: [new TextRun({ text: `[${i + 1}]\t`, bold: true, color: NAVY, size: 20 }), ...runs(r, { size: 20 })] })),
      ];
    default:
      throw new Error('unknown block ' + t);
  }
}

// ------------------------------------------------------------ front matter
const center = (children, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, ...o, children });
const T = (text, o = {}) => new TextRun({ text, ...o });

function coverSection() {
  const kids = [
    center([T('AN INDUSTRIAL TRAINING REPORT', { font: SANS, bold: true, size: 22, color: NAVY, characterSpacing: 80 })], { spacing: { before: 600, after: 80 } }),
    center([T('on', { italics: true, size: 24 })], { spacing: { after: 60 } }),
    center([T(M.titleMain.toUpperCase(), { bold: true, size: 72, color: NAVY, characterSpacing: 60 })], { spacing: { after: 80 } }),
    center([T(M.titleSub, { italics: true, size: 30 })], { spacing: { after: 440, line: 320 }, indent: { left: 500, right: 500 } }),
    center([T('◆', { color: NAVY, size: 18 })], { spacing: { after: 400 } }),
    center([T('Submitted in partial fulfilment of the requirements', { size: 23 })], { spacing: { after: 0 } }),
    center([T('for the award of the degree of', { size: 23 })], { spacing: { after: 100 } }),
    center([T(M.degree.toUpperCase(), { bold: true, size: 28, color: NAVY, characterSpacing: 20 })], { spacing: { after: 20 } }),
    center([T('in', { italics: true })], { spacing: { after: 20 } }),
    center([T(M.branch.toUpperCase(), { bold: true, size: 26, color: NAVY })], { spacing: { after: 700 } }),
    center([image(join(here, 'assets', 'gbu-logo.png'), 44)], { spacing: { after: 700 } }),
  ];
  const half = Math.round(CW / 2);
  const person = (lab, name, line2) => new TableCell({ width: { size: half, type: WidthType.DXA }, borders: noBorders, children: [
    center([T(lab, { font: SANS, bold: true, size: 17, color: NAVY, characterSpacing: 30 })], { spacing: { after: 40 } }),
    center([T(name, { bold: true, size: 26 })], { spacing: { after: 0 } }),
    center([T(line2, { size: 23 })], { spacing: { after: 0 } }),
  ] });
  kids.push(new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [half, CW - half], layout: TableLayoutType.FIXED, borders: noBorders,
    rows: [new TableRow({ children: [person('SUBMITTED BY', M.student, `Roll No.: ${M.roll}`), person('UNDER THE GUIDANCE OF', M.guide, M.guideDesig)] })] }));
  kids.push(
    center([T('Training carried out at', { size: 23 })], { spacing: { before: 600, after: 0 } }),
    center([T(`${M.company}, ${M.companyCity}`, { bold: true, size: 23 })], { spacing: { after: 0 } }),
    center([T(`${M.startDate} – ${M.endDate}`, { size: 23 })], { spacing: { after: 1500 } }),
    center([T(M.school.toUpperCase(), { bold: true, size: 24 })], { spacing: { after: 40 } }),
    center([T('GAUTAM BUDDHA UNIVERSITY', { bold: true, size: 38, color: NAVY, characterSpacing: 40 })], { spacing: { after: 40 } }),
    center([T(M.universityAddress, { size: 22 })], { spacing: { after: 20 } }),
    center([T(`Session ${M.session}`, { size: 22 })], { spacing: { after: 0 } }),
  );
  return { properties: { ...pageProps({ thick: true }), page: { ...pageProps({ thick: true }).page, margin: { top: 1000, bottom: 900, left: 1134, right: 1134, header: 600, footer: 600 } } }, children: kids };
}

const ftitle = (text) => new Paragraph({ pageBreakBefore: true, alignment: AlignmentType.CENTER, spacing: { before: 200, after: 480 },
  children: [T(text.toUpperCase(), { bold: true, size: 34, color: NAVY, characterSpacing: 60 })] });
const prose = (text) => new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 283, line: 450, lineRule: EX }, children: runs(text, { size: 25 }) });

function sigTable(left, right) {
  const half = left ? Math.round(CW / 2) : Math.round(CW * 0.35);
  const block = (lines, align) => new TableCell({ width: { size: align === AlignmentType.LEFT ? half : CW - half, type: WidthType.DXA }, borders: noBorders, children: lines ? [
    new Paragraph({ alignment: align, spacing: { after: 80 }, children: [T('______________________________')] }),
    ...lines.map((l, k) => new Paragraph({ alignment: align, spacing: { after: 0, line: 300 }, children: runs(l, { size: 23, bold: k === 0 }) })),
  ] : [new Paragraph({ children: [] })] });
  return new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [half, CW - half], layout: TableLayoutType.FIXED, borders: noBorders,
    rows: [new TableRow({ children: [block(left, AlignmentType.LEFT), block(right, AlignmentType.RIGHT)] })] });
}
const datePlace = () => new Paragraph({ spacing: { before: 600 }, tabStops: [{ type: TabStopType.RIGHT, position: CW - 30 }],
  children: [T('Date: ____________________', { size: 23 }), T('\tPlace: Greater Noida', { size: 23 })] });
const gap = (tw) => new Paragraph({ spacing: { before: tw, after: 0 }, children: [] });

function frontSection(info) {
  const kids = [];
  kids.push(ftitle('Training Certificate'),
    center([image(join(here, 'assets', 'gara-certificate.png'), 165)], { spacing: { before: 1900, after: 240 } }),
    center([T('Training certificate issued by ', { size: 21, color: MUTED }), T(M.company, { size: 21, bold: true }), T(` on ${M.certificateDate}`, { size: 21, color: MUTED })], { spacing: { after: 0 } }),
    center([T(`Certificate ID: ${M.certificateId} (verifiable through the QR code on the certificate)`, { size: 21, color: MUTED })]));
  kids.push(ftitle('Certificate'), ...FRONT.certificate.map(prose), gap(900),
    sigTable(null, [M.guide, `${M.guideDesig}, Faculty Supervisor`, M.school, M.university]), datePlace());
  kids.push(ftitle('Declaration'), ...FRONT.declaration.map(prose), gap(900),
    sigTable(null, [M.student, `Roll No.: ${M.roll}`, `${M.degree}, ${M.branch}`, M.university]), datePlace());
  kids.push(ftitle('Acknowledgement'), ...FRONT.acknowledgement.map(prose), gap(700), sigTable(null, [M.student, `Roll No.: ${M.roll}`]));
  kids.push(ftitle('Abstract'), ...FRONT.abstract.map(prose),
    new Paragraph({ spacing: { before: 120 }, children: [T('Keywords: ', { bold: true, size: 25 }), T(FRONT.keywords, { size: 25 })] }));

  const tocLine = (e) => {
    const isCh = e.level === 1, isFm = e.level === 0;
    const label = isCh && e.num ? `${e.num}.\t${e.text}` : e.level === 2 ? `${e.num}\t${e.text}` : e.text;
    const indent = e.level === 2 ? 400 : 0;
    return new Paragraph({
      spacing: { before: isCh ? 74 : 0, after: 20, line: 236, lineRule: EX }, indent: { left: indent },
      tabStops: [...(e.num ? [{ type: TabStopType.LEFT, position: isCh ? 400 : indent + 560 }] : []), { type: TabStopType.RIGHT, position: CW - 30, leader: LeaderType.DOT }],
      children: [T(`${label}\t${e.page}`, { size: 21, bold: isCh || isFm, color: isCh || isFm ? NAVY : undefined })],
    });
  };
  kids.push(ftitle('Contents'), ...info.toc.map(tocLine));
  const listLine = (kind) => (e) => new Paragraph({ spacing: { after: 50, line: 264 },
    tabStops: [{ type: TabStopType.LEFT, position: 1250 }, { type: TabStopType.RIGHT, position: CW - 30, leader: LeaderType.DOT }],
    children: [T(`${kind} ${e.id}`, { bold: true, color: NAVY, size: 21 }), T(`\t${e.text}\t${e.page}`, { size: 21 })] });
  const lh = (text) => new Paragraph({ spacing: { before: 200, after: 140 }, children: [T(text, { font: SANS, bold: true, size: 20, color: NAVY, characterSpacing: 40 })] });
  kids.push(ftitle('List of Figures and Tables'), lh('FIGURES'), ...info.figures.map(listLine('Figure')), lh('TABLES'), ...info.tables.map(listLine('Table')));

  return {
    properties: pageProps({ pageNumbers: { start: 2, formatType: NumberFormat.LOWER_ROMAN } }),
    footers: { default: new Footer({ children: [center([new TextRun({ children: [PageNumber.CURRENT], size: 20 })])] }) },
    children: kids,
  };
}

// ------------------------------------------------------------ body sections (one per chapter)
function bodySections() {
  const sections = [];
  let current = null, chapterNo = 0;
  BODY.forEach((pg, i) => {
    const h1 = pg.blocks.find((b) => b[0] === 'h1');
    if (h1) {
      chapterNo = h1[1];
      current = {
        properties: pageProps(sections.length === 0 ? { pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } } : {}),
        footers: { default: new Footer({ children: [new Paragraph({
          tabStops: [{ type: TabStopType.RIGHT, position: CW - 30 }], border: { top: { style: BorderStyle.SINGLE, size: 4, color: RULE, space: 4 } },
          children: [T(M.runningHead, { font: SANS, size: 16, color: MUTED }), new TextRun({ children: ['\t', PageNumber.CURRENT], font: SANS, size: 20, bold: true, color: NAVY })] })] }) },
        children: [],
      };
      sections.push(current);
    }
    // A chapter's first page already starts a new section. Other pages start with a tiny
    // page-break paragraph, so no caption or heading carries the break itself.
    if (!h1) current.children.push(new Paragraph({ pageBreakBefore: true, spacing: { before: 0, after: 0, line: 20, lineRule: LineRuleType.EXACT }, children: [] }));
    pg.blocks.forEach((b) => current.children.push(...blockToDocx(b, chapterNo, false)));
  });
  return sections;
}

export async function buildDocx() {
  const info = collect();
  const sections = [coverSection(), frontSection(info), ...bodySections()];
  const doc = new Document({
    creator: M.student,
    title: `${M.titleMain} – Industrial Training Report`,
    description: 'Industrial training report submitted to Gautam Buddha University',
    styles: {
      default: { document: { run: { font: SERIF, size: 24 }, paragraph: { spacing: { line: 240 } } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
          run: { font: SERIF, size: 44, bold: true, color: NAVY }, paragraph: { spacing: { before: 0, after: 220, line: 528, lineRule: LineRuleType.EXACT }, keepNext: true, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
          run: { font: SERIF, size: 27, bold: true, color: NAVY }, paragraph: { spacing: { before: 260, after: 102, line: 351, lineRule: LineRuleType.EXACT }, keepNext: true, outlineLevel: 1 } },
      ],
    },
    numbering: { config: numberingConfig },
    hyphenation: { autoHyphenation: true, consecutiveHyphenLimit: 2, doNotHyphenateCaps: true },
    sections,
  });
  const buf = await Packer.toBuffer(doc);
  writeFileSync(OUT, buf);
  return OUT;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('wrote', await buildDocx());
}
