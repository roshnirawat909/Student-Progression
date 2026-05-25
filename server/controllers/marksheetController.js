const path = require('path');
const fs = require('fs/promises');
const multer = require('multer');

const { parseMarksheetWithFallback } = require('../utils/rgpvParseWithFallback');
const { extractTextFromUpload } = require('../utils/ocr');


const parseMarksheet = async (req, res) => {
  try {
    const { ocrText } = req.body;
    if (!ocrText || typeof ocrText !== 'string') {
      return res.status(400).json({ error: 'OCR text is required' });
    }

    const parsed = await parseMarksheetWithFallback(ocrText);
    return res.json(parsed);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to parse marksheet text' });
  }
};

const upload = multer({
  dest: path.join(__dirname, '..', 'uploads'),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  }
});

const extractMarksheet = async (req, res) => {
  // multer middleware-style handler without using extra router config
  upload.single('file')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: 'Upload failed', details: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'file is required (multipart/form-data)' });
    }

    try {
      const ocrText = await extractTextFromUpload(req.file);
      if (!ocrText.trim()) {
        return res.status(422).json({ error: 'OCR produced empty text. Try a clearer image/PDF.' });
      }

      const parsed = await parseMarksheetWithFallback(ocrText);
      return res.json({
        ...parsed,
        _debug: { extractedTextLength: ocrText.length }
      });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to extract marksheet', details: e.message });
    } finally {
      // Cleanup uploaded file
      try {
        if (req.file?.path) await fs.unlink(req.file.path);
      } catch (_) {
        // ignore
      }
    }
  });
};

module.exports = {
  parseMarksheet,
  extractMarksheet
};

