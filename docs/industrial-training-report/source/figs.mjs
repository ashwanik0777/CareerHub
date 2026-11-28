// Diagrams for the CareerHub industrial training report.
// Every figure is plain SVG: one navy ink, one light tint, white boxes. No gradients.

export const C = {
  navy: '#1F3864',
  ink: '#1A1A1A',
  muted: '#55606E',
  tint: '#EEF2F8',
  band: '#F4F6FA',
  grid: '#DDE3EC',
  white: '#FFFFFF',
  onNavy: '#D9E1EE',
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function wrap(w, h, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif">
<defs><marker id="ah" viewBox="0 0 10 10" refX="9.6" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 z" fill="${C.navy}"/></marker></defs>
<rect width="${w}" height="${h}" fill="#FFFFFF"/>
${body}
</svg>`;
}

// Text block centred on (cx, cy). lines: string | {t, s, w, c, i}
function tb(cx, cy, lines, o = {}) {
  const { s = 12, w = 400, c = C.ink, anchor = 'middle', lh = 1.28, ls } = o;
  const L = lines.map((l) => (typeof l === 'string' ? { t: l } : l)).map((l) => ({
    t: l.t, s: l.s ?? s, w: l.w ?? w, c: l.c ?? c, i: l.i,
  }));
  const hs = L.map((l) => l.s * lh);
  let y = cy - hs.reduce((a, b) => a + b, 0) / 2;
  return L.map((l, k) => {
    const base = y + hs[k] / 2 + l.s * 0.35;
    y += hs[k];
    return `<text x="${cx}" y="${base.toFixed(1)}" font-size="${l.s}" font-weight="${l.w}" fill="${l.c}" text-anchor="${anchor}"${l.i ? ' font-style="italic"' : ''}${ls ? ` letter-spacing="${ls}"` : ''}>${esc(l.t)}</text>`;
  }).join('');
}

const sub = (t) => ({ t, s: 9.5, c: C.muted });
const subOn = (t) => ({ t, s: 9.5, c: C.onNavy });

function box(x, y, w, h, lines, o = {}) {
  const { fill = C.white, stroke = C.navy, dash = false, rx = 5, sw = 1.2, text = {} } = o;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash ? ' stroke-dasharray="5 3"' : ''}/>` + tb(x + w / 2, y + h / 2, lines, text);
}
const dark = (x, y, w, h, lines, o = {}) => box(x, y, w, h, lines, { fill: C.navy, text: { c: '#FFFFFF', w: 600 }, ...o });
const pill = (x, y, w, h, lines, o = {}) => box(x, y, w, h, lines, { rx: h / 2, fill: C.tint, text: { w: 600 }, ...o });

function diamond(cx, cy, hw, hh, lines, o = {}) {
  const pts = `${cx},${cy - hh} ${cx + hw},${cy} ${cx},${cy + hh} ${cx - hw},${cy}`;
  return `<polygon points="${pts}" fill="${C.white}" stroke="${C.navy}" stroke-width="1.2"/>` + tb(cx, cy, lines, { s: 11.5, w: 600, ...o });
}

function ln(points, o = {}) {
  const { arrow = true, dash = false, sw = 1.2, both = false, color = C.navy } = o;
  const p = points.map(([x, y]) => `${x},${y}`).join(' ');
  return `<polyline points="${p}" fill="none" stroke="${color}" stroke-width="${sw}"${dash ? ' stroke-dasharray="4 3"' : ''}${arrow ? ' marker-end="url(#ah)"' : ''}${both ? ' marker-start="url(#ah)"' : ''}/>`;
}

function lbl(x, y, t, o = {}) {
  const { s = 10, c = C.muted, anchor = 'middle', w = 400, i = false, ls } = o;
  return `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${anchor}" font-weight="${w}"${i ? ' font-style="italic"' : ''}${ls ? ` letter-spacing="${ls}"` : ''}>${esc(t)}</text>`;
}

function circ(cx, cy, r, t) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.white}" stroke="${C.navy}" stroke-width="1.2"/>` + tb(cx, cy, [t], { s: 11, w: 700, c: C.navy });
}

function band(x, y, w, h, title) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${C.band}" stroke="${C.grid}" stroke-width="1"/>` +
    lbl(x + 10, y + 16, title, { s: 9, w: 700, c: C.navy, anchor: 'start', ls: '0.08em' });
}

// ---------------------------------------------------------------------------
// Figure 1.1  Applying without and with CareerHub
function fig1_1() {
  const ys = [34, 92, 150, 208];
  const names = ['LinkedIn', 'Naukri', 'Internshala', 'Company career page'];
  const namesR = ['LinkedIn', 'Naukri', 'Internshala', 'Company page'];
  let b = '';
  b += lbl(152, 16, 'WITHOUT CAREERHUB', { s: 10.5, w: 700, c: C.navy, ls: '0.1em' });
  b += lbl(490, 16, 'WITH CAREERHUB', { s: 10.5, w: 700, c: C.navy, ls: '0.1em' });
  b += `<line x1="320" y1="6" x2="320" y2="270" stroke="${C.grid}" stroke-width="1.2" stroke-dasharray="5 4"/>`;
  // left
  b += pill(6, 129, 78, 44, ['Student']);
  ys.forEach((y, k) => {
    b += ln([[84, 151], [162, y + 22]]);
    b += box(162, y, 140, 44, [{ t: names[k], w: 600 }, sub('type 80+ fields again')]);
  });
  // right
  b += pill(336, 129, 66, 44, ['Student']);
  b += ln([[402, 151], [424, 151]]);
  b += dark(424, 113, 94, 76, ['CareerHub', 'profile', subOn('filled only once')]);
  ys.forEach((y, k) => {
    b += ln([[518, 151], [544, y + 22]]);
    b += box(544, y, 92, 44, [{ t: namesR[k], w: 600, s: 11 }, { t: 'filled in one click', s: 9, c: C.muted }]);
  });
  b += lbl(152, 274, 'The same details are typed again on every portal', { s: 10, i: true });
  b += lbl(490, 274, 'One profile, filled everywhere by the extension', { s: 10, i: true });
  return wrap(640, 282, b);
}

// Figure 4.1  Monorepo structure
function fig4_1() {
  let b = '';
  b += box(200, 6, 240, 42, [{ t: 'careerhub/', w: 700 }, sub('Turborepo + pnpm workspaces')], { fill: C.tint });
  b += ln([[320, 48], [320, 60], [113, 60], [113, 74]], { arrow: false });
  b += ln([[320, 60], [434, 60], [434, 74]], { arrow: false });
  const H = 176; // container height
  // apps container
  b += `<rect x="10" y="74" width="206" height="${H}" rx="6" fill="${C.band}" stroke="${C.navy}" stroke-width="1"/>`;
  b += `<rect x="10" y="74" width="206" height="26" rx="6" fill="${C.navy}"/><rect x="10" y="90" width="206" height="10" fill="${C.navy}"/>`;
  b += tb(113, 87, [{ t: 'apps/  ·  2 applications', s: 11, w: 700, c: '#FFFFFF' }]);
  b += box(22, 112, 182, 44, [{ t: 'web', w: 700, s: 11.5 }, sub('Next.js: dashboard, admin, API')]);
  b += box(22, 164, 182, 44, [{ t: 'extension', w: 700, s: 11.5 }, sub('Chrome extension, Manifest V3')]);
  b += tb(113, 230, [{ t: 'Both apps import the shared packages', s: 9, c: C.muted, i: true }]);
  b += ln([[216, 162], [232, 162]]);
  // packages container
  b += `<rect x="232" y="74" width="404" height="${H}" rx="6" fill="${C.band}" stroke="${C.navy}" stroke-width="1"/>`;
  b += `<rect x="232" y="74" width="404" height="26" rx="6" fill="${C.navy}"/><rect x="232" y="90" width="404" height="10" fill="${C.navy}"/>`;
  b += tb(434, 87, [{ t: 'packages/  ·  9 shared packages', s: 11, w: 700, c: '#FFFFFF' }]);
  const pk = [
    ['db', 'Prisma schema, client'], ['validation', 'Shared Zod schemas'], ['types', 'Types and ontology'],
    ['ui', 'UI components'], ['utils', 'Logger, branding'], ['api-client', 'Fetch with retries'],
    ['ai-model', 'ONNX classifier'], ['semantic-engine', 'Rules and TF-IDF'], ['profile-engine', 'Merge profile data'],
  ];
  pk.forEach(([n, d], k) => {
    const col = k % 3; const row = Math.floor(k / 3);
    b += box(243 + col * 131, 110 + row * 46, 121, 38, [{ t: n, w: 700, s: 11 }, { t: d, s: 9, c: C.muted }]);
  });
  return wrap(640, 74 + H + 6, b);
}

// Figure 5.1  System architecture
function fig5_1() {
  let b = '';
  // layer bands with vertical titles in a left strip, so no arrow crosses a title
  const vband = (y, h, title) =>
    `<rect x="0" y="${y}" width="470" height="${h}" rx="6" fill="${C.band}" stroke="${C.grid}" stroke-width="1"/>` +
    `<text x="13" y="${y + h / 2}" font-size="8.5" font-weight="700" fill="${C.navy}" text-anchor="middle" letter-spacing="0.08em" transform="rotate(-90 13 ${y + h / 2})" dy="3">${title}</text>`;
  b += vband(0, 80, 'CLIENT');
  b += vband(96, 80, 'SERVER');
  b += vband(192, 80, 'INTELLIGENCE');
  b += vband(296, 76, 'DATA');
  b += band(486, 0, 154, 372, 'MODEL PIPELINE (OFFLINE)');
  // client
  b += box(24, 11, 100, 58, [{ t: 'Web dashboard', w: 600, s: 11.5 }, sub('Next.js + React')]);
  b += pill(134, 19, 80, 42, ['Candidate'], { fill: C.white });
  b += box(224, 11, 110, 58, [{ t: 'Chrome extension', w: 600, s: 11.5 }, sub('Manifest V3')]);
  b += box(344, 11, 118, 58, [{ t: 'Job portal form', w: 600, s: 11.5 }, sub('Greenhouse, Lever,'), sub('Naukri and others')], { dash: true });
  b += ln([[134, 40], [124, 40]]);
  b += ln([[214, 40], [224, 40]]);
  b += ln([[334, 40], [344, 40]]);
  // server (Next.js API routes)
  const srv = [['Auth &', 'sessions'], ['Profile &', 'resumes'], ['Admin', 'console'], ['Prediction', 'API'], ['Public API', '& OAuth']];
  srv.forEach((t, k) => { b += box(24 + k * 89, 107, 80, 58, [{ t: t[0], w: 600, s: 11 }, { t: t[1], w: 600, s: 11 }]); });
  b += ln([[64, 69], [64, 107]], { both: true });
  b += ln([[310, 69], [310, 107]], { both: true });
  // intelligence
  b += box(24, 203, 103, 58, [{ t: 'Prediction cache', w: 600, s: 11 }, sub('SHA-256 key'), sub('kept 10 minutes')]);
  b += box(135, 203, 103, 58, [{ t: 'Profile ontology', w: 600, s: 11 }, sub('63 attributes'), sub('391 aliases')]);
  b += box(246, 203, 103, 58, [{ t: 'Semantic engine', w: 600, s: 11 }, sub('rules, keywords,'), sub('TF-IDF')]);
  b += dark(357, 203, 103, 58, [{ t: 'AI classifier', s: 11 }, subOn('MiniLM, ONNX'), subOn('20 classes')]);
  b += ln([[300, 165], [300, 203]]);
  b += ln([[364, 165], [364, 203]]);
  // data
  b += box(24, 309, 438, 54, [{ t: 'PostgreSQL (Neon cloud) through Prisma ORM', w: 600, s: 11.5 }, sub('24 tables: users, profiles, experience, resumes, sessions, API keys, audit logs and more')], { fill: C.white });
  b += ln([[131, 165], [131, 309]], { both: true });
  b += ln([[242, 165], [242, 309]], { both: true });
  // model pipeline lane
  const lane = [
    ['Dataset Collector', 'captures real forms'], ['Dataset Studio', 'people assign labels'],
    ['Dataset release', 'train / val / test'], ['Model training', 'fine-tune, export ONNX'],
  ];
  const ly = [32, 91, 150, 209];
  lane.forEach((t, k) => {
    b += box(498, ly[k], 130, 46, [{ t: t[0], w: 600, s: 11 }, sub(t[1])]);
    if (k < 3) b += ln([[563, ly[k] + 46], [563, ly[k + 1]]]);
  });
  b += ln([[498, 232], [460, 232]]);
  b += lbl(479, 225, 'ONNX', { s: 8.5, w: 700, c: C.navy });
  b += tb(563, 310, [
    { t: 'Only the final model', s: 9.5, c: C.muted, i: true },
    { t: 'file is copied into', s: 9.5, c: C.muted, i: true },
    { t: 'CareerHub', s: 9.5, c: C.muted, i: true },
  ]);
  return wrap(640, 372, b);
}

// Figure 5.2  Autofill flowchart
function fig5_2() {
  let b = '';
  const A = { x: 40, w: 250, cx: 165 };
  const B = { x: 355, w: 250, cx: 480 };
  b += pill(A.x, 8, A.w, 34, ['Start: candidate opens a job form']);
  b += ln([[A.cx, 42], [A.cx, 58]]);
  b += box(A.x, 58, A.w, 34, ['Click “Autofill” in the extension']);
  b += ln([[A.cx, 92], [A.cx, 108]]);
  b += box(A.x, 108, A.w, 34, ['Load profile and chosen resume']);
  b += ln([[A.cx, 142], [A.cx, 158]]);
  b += box(A.x, 158, A.w, 34, ['Scan page: inputs, iframes, shadow DOM']);
  b += ln([[A.cx, 192], [A.cx, 208]]);
  b += box(A.x, 208, A.w, 34, ['Take the next field']);
  b += ln([[A.cx, 242], [A.cx, 262]]);
  b += diamond(A.cx, 304, 122, 42, ['Sensitive field?', { t: '(password, OTP, captcha, card)', s: 9, w: 400, c: C.muted }]);
  b += ln([[43, 304], [18, 304], [18, 225], [40, 225]]);
  b += lbl(30, 298, 'Yes', { s: 10, w: 700, c: C.navy });
  b += lbl(10, 268, 'skip', { s: 9.5, i: true, anchor: 'start' }).replace('<text', '<text transform="rotate(-90 14 268)"');
  b += ln([[A.cx, 346], [A.cx, 366]]);
  b += lbl(A.cx + 8, 360, 'No', { s: 10, w: 700, c: C.navy, anchor: 'start' });
  b += box(A.x, 366, A.w, 48, ['Build field description', sub('label, placeholder, name, nearby text,'), sub('section heading, ARIA label, type')]);
  b += ln([[A.cx, 414], [A.cx, 432]]);
  b += circ(A.cx, 446, 14, 'A');
  b += circ(318, 225, 13, 'B');
  b += ln([[305, 225], [290, 225]]);

  b += circ(B.cx, 22, 14, 'A');
  b += ln([[B.cx, 36], [B.cx, 52]]);
  b += box(B.x, 52, B.w, 46, ['Match field to a profile attribute', sub('rules, keywords, TF-IDF and AI model')]);
  b += ln([[B.cx, 98], [B.cx, 114]]);
  b += diamond(B.cx, 154, 112, 40, ['Confidence score?']);
  b += ln([[B.cx, 194], [B.cx, 206]], { arrow: false });
  b += ln([[396, 206], [564, 206]], { arrow: false });
  [396, 480, 564].forEach((x) => { b += ln([[x, 206], [x, 224]]); });
  b += box(356, 224, 80, 58, [{ t: '≥ 0.85', w: 700, s: 11, c: C.navy }, { t: 'Fill and mark', s: 9.5 }, { t: 'as done', s: 9.5 }]);
  b += box(440, 224, 80, 58, [{ t: '0.60 – 0.85', w: 700, s: 11, c: C.navy }, { t: 'Fill and ask', s: 9.5 }, { t: 'user to check', s: 9.5 }]);
  b += box(524, 224, 80, 58, [{ t: '< 0.60', w: 700, s: 11, c: C.navy }, { t: 'Leave the', s: 9.5 }, { t: 'field empty', s: 9.5 }]);
  [396, 480, 564].forEach((x) => { b += ln([[x, 282], [x, 294]], { arrow: false }); });
  b += ln([[396, 294], [564, 294]], { arrow: false });
  b += ln([[B.cx, 294], [B.cx, 310]]);
  b += diamond(B.cx, 348, 112, 38, ['More fields left?']);
  b += ln([[592, 348], [609, 348]]);
  b += lbl(600, 340, 'Yes', { s: 10, w: 700, c: C.navy });
  b += circ(623, 348, 13, 'B');
  b += ln([[B.cx, 386], [B.cx, 404]]);
  b += lbl(B.cx + 8, 399, 'No', { s: 10, w: 700, c: C.navy, anchor: 'start' });
  b += box(B.x, 404, B.w, 34, ['Candidate reviews and submits']);
  b += ln([[B.cx, 438], [B.cx, 454]]);
  b += pill(415, 454, 130, 32, ['End']);
  return wrap(640, 494, b);
}

// Figure 5.3  ER diagram
function entity(x, y, w, name, rows) {
  const h = 22 + rows.length * 15 + 8;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${C.white}" stroke="${C.navy}" stroke-width="1.2"/>`;
  s += `<path d="M${x},${y + 22} V${y + 4} Q${x},${y} ${x + 4},${y} H${x + w - 4} Q${x + w},${y} ${x + w},${y + 4} V${y + 22} Z" fill="${C.navy}"/>`;
  s += lbl(x + w / 2, y + 15, name, { s: 10.5, w: 700, c: '#FFFFFF', ls: '0.06em' });
  rows.forEach(([f, k], i) => {
    const yy = y + 22 + 15 + i * 15 - 1;
    s += lbl(x + 9, yy, f, { s: 10, c: C.ink, anchor: 'start', w: k === 'PK' ? 700 : 400 });
    if (k) s += lbl(x + w - 8, yy, k, { s: 8.5, c: C.muted, anchor: 'end', w: 700 });
  });
  return s;
}
function fig5_3() {
  let b = '';
  const card = (x, y, t, a = 'middle') => lbl(x, y, t, { s: 10, w: 700, c: C.navy, anchor: a });
  // relationship lines first (under boxes)
  b += ln([[170, 205], [245, 205]], { arrow: false });
  b += ln([[95, 150], [95, 100]], { arrow: false });
  b += ln([[95, 270], [95, 320]], { arrow: false });
  b += ln([[170, 165], [207, 165], [207, 55], [245, 55]], { arrow: false });
  b += ln([[170, 250], [207, 250], [207, 365], [245, 365]], { arrow: false });
  b += ln([[395, 207], [432, 207]], { arrow: false });
  b += ln([[432, 55], [432, 364]], { arrow: false });
  [55, 158, 261, 364].forEach((y) => { b += ln([[432, y], [470, y]], { arrow: false }); });
  b += entity(20, 10, 150, 'SESSION', [['id', 'PK'], ['userId', 'FK'], ['token'], ['expiresAt']]);
  b += entity(245, 10, 150, 'RESUME', [['id', 'PK'], ['userId', 'FK'], ['title'], ['targetRole']]);
  b += entity(20, 150, 150, 'USER', [['id', 'PK'], ['email'], ['passwordHash'], ['name'], ['role'], ['suspendedAt']]);
  b += entity(245, 140, 150, 'PROFILE', [['id', 'PK'], ['userId', 'FK'], ['firstName'], ['lastName'], ['phone'], ['headline'], ['expectedSalary']]);
  b += entity(20, 320, 150, 'API_KEY', [['id', 'PK'], ['userId', 'FK'], ['keyHash'], ['scopes']]);
  b += entity(245, 320, 150, 'AUDIT_LOG', [['id', 'PK'], ['userId', 'FK'], ['action'], ['ipAddress']]);
  b += entity(470, 10, 160, 'EXPERIENCE', [['id', 'PK'], ['profileId', 'FK'], ['company'], ['position']]);
  b += entity(470, 113, 160, 'EDUCATION', [['id', 'PK'], ['profileId', 'FK'], ['school'], ['degree']]);
  b += entity(470, 216, 160, 'PROJECT', [['id', 'PK'], ['profileId', 'FK'], ['title'], ['technologies']]);
  b += entity(470, 319, 160, 'SKILL', [['id', 'PK'], ['profileId', 'FK'], ['name'], ['level']]);
  // cardinalities
  b += card(178, 199, '1', 'start') + card(239, 199, '1', 'end');
  b += card(101, 145, '1', 'start') + card(101, 113, 'N', 'start');
  b += card(101, 284, '1', 'start') + card(101, 316, 'N', 'start');
  b += card(176, 159, '1', 'start') + card(239, 49, 'N', 'end');
  b += card(176, 244, '1', 'start') + card(239, 359, 'N', 'end');
  b += card(402, 201, '1', 'start');
  [55, 158, 261, 364].forEach((y) => { b += card(464, y - 6, 'N', 'end'); });
  return wrap(640, 414, b);
}

// Figure 6.2  Prediction service (narrow, so it prints at the same text size as the other figures)
function fig6_2() {
  let b = '';
  const X = 6, W = 226, CX = X + W / 2;
  const R = 292, RW = 172;
  const step = (y, t, s2, o = {}) => (o.dark ? dark(X, y, W, 34, [{ t, s: 11.5 }, subOn(s2)]) : box(X, y, W, 34, [{ t, w: 600, s: 11.5 }, sub(s2)], o));
  const down = (y1, y2, label) => ln([[CX, y1], [CX, y2]]) + (label ? lbl(CX + 7, y1 + 9, label, { s: 9.5, w: 700, c: C.navy, anchor: 'start' }) : '');
  const right = (y, label) => ln([[X + W, y], [R, y]]) + lbl((X + W + R) / 2, y - 5, label, { s: 9.5, w: 700, c: C.navy });
  b += step(4, 'Field description', 'seven text signals from the page');
  b += down(38, 48);
  b += step(48, 'Text template', 'prefixed lines, cleaned');
  b += down(82, 92);
  b += step(92, 'Prediction cache', 'SHA-256 key, kept 10 minutes');
  b += right(109, 'hit');
  b += box(R, 92, RW, 34, ['Return the cached answer'], { fill: C.tint, text: { s: 11 } });
  b += down(126, 140, 'miss');
  b += step(140, 'AI classifier', 'MiniLM size, 8-bit ONNX, CPU', { dark: true });
  b += down(174, 184);
  b += step(184, 'Softmax and mapping', 'a score for each profile attribute');
  b += down(218, 228);
  b += diamond(CX, 254, 113, 26, ['Top score ≥ 0.60?'], { s: 11 });
  b += right(254, 'Yes');
  b += box(R, 237, RW, 34, ['The classifier answers'], { fill: C.tint, text: { s: 11 } });
  b += down(280, 294, 'No');
  b += step(294, 'Semantic engine', 'rules + keywords + TF-IDF, fused');
  b += down(328, 338);
  b += diamond(CX, 364, 113, 26, ['Fused score ≥ 0.60?'], { s: 11 });
  b += right(364, 'Yes');
  b += box(R, 347, RW, 34, ['The engine answers'], { fill: C.tint, text: { s: 11 } });
  b += down(390, 404, 'No');
  b += box(X, 404, W, 34, ['No mapping: field left empty'], { dash: true, text: { s: 11 } });
  return wrap(470, 442, b);
}

// Figure 6.3  Dataset Collector pipeline
function fig6_3() {
  let b = '';
  const xs = [10, 172, 334, 496]; const w = 136; const h = 52;
  const r1 = 44, r2 = 134, r3 = 224;
  const s1 = [['Capture on request', 'structure only, every frame'], ['Clean and scrub', 'personal data removed twice'], ['Junk gate', 'ten rejection reasons'], ['Duplicate check', 'one row per field per site']];
  s1.forEach((t, k) => {
    b += box(xs[k], r1, w, h, [{ t: t[0], w: 600, s: 11.5 }, sub(t[1])]);
    if (k < 3) b += ln([[xs[k] + w, r1 + h / 2], [xs[k + 1], r1 + h / 2]]);
  });
  b += box(352, 4, 100, 22, [{ t: 'rejected, counted', s: 9.5, c: C.muted }], { dash: true, rx: 11 });
  b += ln([[402, r1], [402, 26]], { dash: true });
  b += box(514, 4, 100, 22, [{ t: 'duplicate, counted', s: 9.5, c: C.muted }], { dash: true, rx: 11 });
  b += ln([[564, r1], [564, 26]], { dash: true });
  b += ln([[564, r1 + h], [564, r2]]);
  const s2 = [['Leakage check', 'drop text seen in training'], ['Build release', 'whole sites go to one split'], ['Human review', 'accept, choose or reject'], ['Store as pending', 'a rule suggests a label']];
  s2.forEach((t, k) => {
    if (k === 2) b += dark(xs[k], r2, w, h, [{ t: t[0], s: 11.5 }, subOn(t[1])]);
    else b += box(xs[k], r2, w, h, [{ t: t[0], w: 600, s: 11.5 }, sub(t[1])]);
    if (k > 0) b += ln([[xs[k], r2 + h / 2], [xs[k - 1] + w, r2 + h / 2]]);
  });
  b += ln([[78, r2 + h], [78, r3]]);
  const s3 = [['Release files', 'train / val / test + card'], ['Model training', 'fine-tune, export ONNX'], ['CareerHub classifier', 'serves predictions']];
  s3.forEach((t, k) => {
    b += box(xs[k], r3, w, h, [{ t: t[0], w: 600, s: 11.5 }, sub(t[1])], k === 2 ? { fill: C.tint } : {});
    if (k < 2) b += ln([[xs[k] + w, r3 + h / 2], [xs[k + 1], r3 + h / 2]]);
  });
  b += tb(564, r3 + h / 2, [
    { t: 'Rules only suggest a label.', s: 10, c: C.navy, i: true, w: 600 },
    { t: 'A person always decides.', s: 10, c: C.navy, i: true, w: 600 },
  ]);
  return wrap(640, 284, b);
}

// Figure 7.1  Benchmark accuracy (single series, horizontal bars)
function fig7_1() {
  let b = '';
  const x0 = 196, span = 300; // 0..100 %
  const rows = [
    ['Semantic engine', '49 of 50 fields', 98.0],
    ['Hybrid service (as deployed)', '49 of 50 fields', 98.0],
    ['AI classifier, raw top class', '21 of 40 fields', 52.5],
    ['AI classifier, after ranking', '12 of 40 fields', 30.0],
  ];
  const pitch = 34, top = 8, h = 22;
  const yEnd = top + rows.length * pitch;
  [0, 25, 50, 75, 100].forEach((v) => {
    const x = x0 + (span * v) / 100;
    b += `<line x1="${x}" y1="${top - 4}" x2="${x}" y2="${yEnd - 6}" stroke="${v === 0 ? C.muted : C.grid}" stroke-width="${v === 0 ? 1 : 0.8}"/>`;
    b += lbl(x, yEnd + 8, `${v}%`, { s: 9.5 });
  });
  rows.forEach(([n, s2, v], k) => {
    const y = top + k * pitch, w = (span * v) / 100;
    const xe = x0 + w;
    b += `<path d="M${x0},${y} H${xe - 4} Q${xe},${y} ${xe},${y + 4} V${y + h - 4} Q${xe},${y + h} ${xe - 4},${y + h} H${x0} Z" fill="${C.navy}"/>`;
    b += lbl(xe + 6, y + h / 2 + 4, `${v.toFixed(1)}%`, { s: 11, w: 700, c: C.ink, anchor: 'start' });
    b += lbl(186, y + 9, n, { s: 11, w: 600, c: C.ink, anchor: 'end' });
    b += lbl(186, y + 21, s2, { s: 9.5, c: C.muted, anchor: 'end' });
  });
  return wrap(560, yEnd + 14, b);
}

export const FIGURES = {
  'fig1-1.svg': fig1_1,
  'fig4-1.svg': fig4_1,
  'fig5-1.svg': fig5_1,
  'fig5-2.svg': fig5_2,
  'fig5-3.svg': fig5_3,
  'fig6-2.svg': fig6_2,
  'fig6-3.svg': fig6_3,
  'fig7-1.svg': fig7_1,
};
