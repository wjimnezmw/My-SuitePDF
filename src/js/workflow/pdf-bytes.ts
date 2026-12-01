import { trText } from '../i18n/i18n.js';

/** Independent copy. pdf.js transfers ArrayBuffers and would empty the original. */
export function copyPdfBytes(bytes: Uint8Array): Uint8Array {
  return bytes.slice();
}

/** Blob safe to hand to PyMuPDF. Rejects an empty or detached buffer. */
export function pdfBlob(bytes: Uint8Array): Blob {
  const copy = copyPdfBytes(bytes);
  const head = new TextDecoder('latin1').decode(
    copy.subarray(0, Math.min(copy.length, 1024))
  );
  if (!head.includes('%PDF-')) {
    throw new Error(trText('This file is not a valid PDF.'));
  }
  return new Blob([copy], { type: 'application/pdf' });
}
