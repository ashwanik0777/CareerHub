// Page numbering, contents and lists, shared by the PDF and the Word builders.
import { BODY } from './content.mjs';

export const FRONT_PAGES = [
  { key: 'cover', title: null },
  { key: 'trainingCertificate', title: 'Training Certificate' },
  { key: 'certificate', title: 'Certificate' },
  { key: 'declaration', title: 'Declaration' },
  { key: 'acknowledgement', title: 'Acknowledgement' },
  { key: 'abstract', title: 'Abstract' },
  { key: 'contents', title: 'Contents' },
  { key: 'lists', title: 'List of Figures and Tables' },
];

export const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];

export function collect() {
  const toc = [];
  const figures = [];
  const tables = [];
  FRONT_PAGES.forEach((f, i) => { if (f.title && f.key !== 'contents') toc.push({ level: 0, text: f.title, page: ROMAN[i] }); });
  BODY.forEach((pg, i) => {
    const page = String(i + 1);
    for (const b of pg.blocks) {
      if (b[0] === 'h1') toc.push({ level: 1, num: b[1], text: b[2], page });
      if (b[0] === 'h2') toc.push({ level: 2, num: b[1], text: b[2], page });
      if (b[0] === 'refs') toc.push({ level: 1, num: null, text: 'References', page });
      if (b[0] === 'fig' || b[0] === 'figpair') figures.push({ id: b[1].id, text: b[1].caption, page });
      if (b[0] === 'table') tables.push({ id: b[1].id, text: b[1].caption, page });
    }
  });
  return { toc, figures, tables, totalPages: FRONT_PAGES.length + BODY.length };
}
