import {
  MAX_FILE_SIZE_BYTES,
  extractExtension,
  getFileVisualGroup,
  stripExtension,
  validateClientFile,
} from './file-validation';

describe('file-validation utilities', () => {
  it('extracts and strips file extensions accurately', () => {
    expect(extractExtension('report.PDF')).toBe('pdf');
    expect(extractExtension('archive.tar.gz')).toBe('gz');
    expect(extractExtension('noext')).toBe('');
    expect(stripExtension('Q1 Summary.docx')).toBe('Q1 Summary');
  });

  it('maps extensions to visual icon groups', () => {
    expect(getFileVisualGroup('pdf')).toBe('pdf');
    expect(getFileVisualGroup('docx')).toBe('word');
    expect(getFileVisualGroup('xlsx')).toBe('excel');
    expect(getFileVisualGroup('png')).toBe('image');
    expect(getFileVisualGroup('txt')).toBe('other');
  });

  it('validates allowed extensions, non-empty size, and 10 MB cap', () => {
    const validPdf = new File([new Uint8Array(100)], 'contract.pdf', { type: 'application/pdf' });
    expect(validateClientFile(validPdf)).toEqual({ valid: true, extension: 'pdf' });

    const emptyFile = new File([], 'empty.pdf', { type: 'application/pdf' });
    expect(validateClientFile(emptyFile).valid).toBe(false);

    const badExt = new File([new Uint8Array(50)], 'script.svg', { type: 'image/svg+xml' });
    expect(validateClientFile(badExt).valid).toBe(false);

    const tooBig = new File([new Uint8Array(1)], 'huge.pdf', { type: 'application/pdf' });
    Object.defineProperty(tooBig, 'size', { value: MAX_FILE_SIZE_BYTES + 1 });
    expect(validateClientFile(tooBig).valid).toBe(false);
  });
});
