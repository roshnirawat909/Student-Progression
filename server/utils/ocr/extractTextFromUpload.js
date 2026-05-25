const path = require('path');
const fs = require('fs/promises');
const { createWorker } = require('tesseract.js');
const pdfPoppler = require('pdf-poppler');

// Supports:
// - image (jpg/png/jpeg)
// - pdf (converts first page(s) to images then OCR)

const SUPPORTED_MIMES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp'
]);

const extractOcrTextFromImage = async (filePath) => {
  const worker = await createWorker('eng');
  try {
    const { data } = await worker.recognize(filePath);
    return data?.text || '';
  } finally {
    await worker.terminate();
  }
};

const extractOcrTextFromPdf = async (filePath, { maxPages = 2 } = {}) => {
  // Convert up to maxPages to PNGs
  const outDir = path.join(path.dirname(filePath), `__ocr_${path.basename(filePath)}_${Date.now()}`);
  await fs.mkdir(outDir, { recursive: true });

  try {
    const pdfPath = filePath;
    const opts = {
      format: 'png',
      out_dir: outDir,
      page: null
    };

    // pdf-poppler renders all pages by default; we will limit by reading only first N files.
    const result = await pdfPoppler.convert(pdfPath, opts);
    // result is an array of output filenames (implementation varies)
    const dirFiles = await fs.readdir(outDir);
    const imageFiles = dirFiles
      .filter((f) => f.toLowerCase().endsWith('.png'))
      .sort()
      .slice(0, maxPages);

    let combined = '';
    for (const img of imageFiles) {
      const imgPath = path.join(outDir, img);
      // OCR sequentially to reduce CPU spikes
      combined += `\n\n---PAGE---\n${await extractOcrTextFromImage(imgPath)}`;
    }

    return combined;
  } finally {
    // Cleanup
    try {
      const dirFiles = await fs.readdir(outDir);
      await Promise.all(dirFiles.map((f) => fs.unlink(path.join(outDir, f))));
      await fs.rmdir(outDir);
    } catch (_) {
      // ignore cleanup errors
    }
  }
};

const extractTextFromUpload = async (file) => {
  if (!file || !file.path) {
    throw new Error('No file provided');
  }

  if (file.mimetype && !SUPPORTED_MIMES.has(file.mimetype)) {
    throw new Error(`Unsupported file type: ${file.mimetype}`);
  }

  if (file.mimetype === 'application/pdf' || path.extname(file.originalname).toLowerCase() === '.pdf') {
    return extractOcrTextFromPdf(file.path, { maxPages: 2 });
  }

  return extractOcrTextFromImage(file.path);
};

module.exports = {
  extractTextFromUpload
};

