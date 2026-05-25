// server/utils/rgpvOllamaParser.js

const DEFAULT_MODEL = process.env.OLLAMA_MODEL || 'phi3';

const DEFAULT_BASE_URL =
  process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

const OLLAMA_ENABLED =
  String(process.env.OLLAMA_ENABLED ?? 'true').toLowerCase() !== 'false';

const fetchFn =
  global.fetch ||
  ((...args) =>
    import('node-fetch').then(({ default: f }) => f(...args)));



/* ------------------------------------------------ */
/* HELPERS */
/* ------------------------------------------------ */

const safeJsonParse = (str) => {
  try {
    return {
      value: JSON.parse(str),
      error: null
    };
  } catch (e) {
    return {
      value: null,
      error: e?.message || 'Invalid JSON'
    };
  }
};

const clamp01 = (n) => {
  const x = Number(n);

  if (Number.isNaN(x)) return 0;

  return Math.min(1, Math.max(0, x));
};



/* ------------------------------------------------ */
/* VALIDATION */
/* ------------------------------------------------ */

const isValidSubject = (s) => {
  if (!s) return false;

  const hasCode =
    typeof s.subjectCode === 'string' &&
    s.subjectCode.trim().length > 0;

  const total = Number(s.totalCredit);

  const earned = Number(s.earnedCredit);

  const hasCredits =
    !Number.isNaN(total) &&
    !Number.isNaN(earned);

  const grade =
    typeof s.grade === 'string' &&
    s.grade.trim().length > 0;

  return hasCode && hasCredits && grade;
};



/* ------------------------------------------------ */
/* CONFIDENCE */
/* ------------------------------------------------ */

const scoreFromParsed = (parsed) => {
  if (!parsed || typeof parsed !== 'object') {
    return 0.05;
  }

  const sgpaOk =
    typeof parsed.sgpa === 'number' &&
    !Number.isNaN(parsed.sgpa);

  const cgpaOk =
    typeof parsed.cgpa === 'number' &&
    !Number.isNaN(parsed.cgpa);

  const subjects =
    Array.isArray(parsed.subjects)
      ? parsed.subjects
      : [];

  const subjectCount = subjects.length;

  const subjectOk =
    subjects.filter(isValidSubject).length;

  let score = 0.2;

  if (parsed.studentName) score += 0.05;

  if (parsed.rollNumber) score += 0.05;

  if (sgpaOk) score += 0.2;

  if (cgpaOk) score += 0.2;

  score += Math.min(
    0.25,
    subjectCount >= 10
      ? 0.25
      : subjectCount * 0.02
  );

  score += Math.min(
    0.25,
    subjectOk >= 10
      ? 0.25
      : subjectOk * 0.02
  );

  if (subjectCount === 0) {
    score -= 0.15;
  }

  return clamp01(score);
};



/* ------------------------------------------------ */
/* SUBJECT NORMALIZATION */
/* ------------------------------------------------ */

const normalizeSubjects = (subjects) => {
  if (!Array.isArray(subjects)) {
    return [];
  }

  return subjects
    .map((s) => {
      if (!s || typeof s !== 'object') {
        return null;
      }

      const subjectCode =
        typeof s.subjectCode === 'string'
          ? s.subjectCode.trim()
          : typeof s.subject === 'string'
          ? s.subject.trim()
          : null;

      const totalCredit =
        s.totalCredit !== undefined &&
        s.totalCredit !== null
          ? Number(s.totalCredit)
          : s.credits !== undefined &&
            s.credits !== null
          ? Number(s.credits)
          : s.totalCredits !== undefined &&
            s.totalCredits !== null
          ? Number(s.totalCredits)
          : null;

      const earnedCredit =
        s.earnedCredit !== undefined &&
        s.earnedCredit !== null
          ? Number(s.earnedCredit)
          : s.earnedCredits !== undefined &&
            s.earnedCredits !== null
          ? Number(s.earnedCredits)
          : s.credits !== undefined &&
            s.credits !== null
          ? Number(s.credits)
          : null;

      const grade =
        typeof s.grade === 'string'
          ? s.grade
              .trim()
              .toUpperCase()
              .replace(/\s+/g, '')
          : null;

      if (
        !subjectCode ||
        Number.isNaN(totalCredit) ||
        Number.isNaN(earnedCredit) ||
        !grade
      ) {
        return null;
      }

      return {
        subjectCode,
        totalCredit,
        earnedCredit,
        grade
      };
    })
    .filter(Boolean);
};



/* ------------------------------------------------ */
/* JSON EXTRACTION */
/* ------------------------------------------------ */

const extractJsonFromText = (text) => {
  if (typeof text !== 'string') {
    return null;
  }

  // direct parse
  const parsed = safeJsonParse(text);

  if (parsed.value) {
    return parsed.value;
  }

  // remove markdown
  const cleaned = text
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  const parsed2 = safeJsonParse(cleaned);

  if (parsed2.value) {
    return parsed2.value;
  }

  // extract first object
  const match = cleaned.match(/\{[\s\S]*\}/);

  if (!match) {
    return null;
  }

  const parsed3 = safeJsonParse(match[0]);

  return parsed3.value || null;
};



/* ------------------------------------------------ */
/* PROMPT */
/* ------------------------------------------------ */

const buildPrompt = (ocrText) => {
  return `
Extract ONLY the missing student marksheet fields.

Return ONLY strict JSON.

NO markdown.
NO explanation.
NO comments.

Schema:

{
  "studentName": string|null,
  "rollNumber": string|null,
  "semester": string|null,
  "result": string|null,
  "sgpa": number|null,
  "cgpa": number|null
}

OCR TEXT:
${ocrText}
`;
};



/* ------------------------------------------------ */
/* MAIN */
/* ------------------------------------------------ */

const parseWithOllama = async (
  ocrText,
  {
    model = DEFAULT_MODEL,
    baseUrl = DEFAULT_BASE_URL
  } = {}
) => {
  try {
    if (!OLLAMA_ENABLED) {
      return {
        error: 'OLLAMA_ENABLED=false',
        confidence: 0,
        _source: 'ollama'
      };
    }

    if (!ocrText || typeof ocrText !== 'string') {
      return {
        error: 'ocrText must be a string',
        confidence: 0,
        _source: 'ollama'
      };
    }

    const prompt = buildPrompt(ocrText);

    const url =
      `${baseUrl.replace(/\/$/, '')}/api/generate`;

    const resp = await fetchFn(url, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },

      body: JSON.stringify({
        model,

        prompt,

        stream: false,

        format: 'json',

        options: {
          temperature: 0.1,
          num_predict: 200
        }
      })
    });

    if (!resp.ok) {
      const msg =
        await resp.text().catch(() => '');

      return {
        error: `Ollama request failed: ${resp.status} ${msg}`,
        confidence: 0,
        _source: 'ollama'
      };
    }

    const data = await resp.json();

    const text =
      data?.response ??
      data?.message?.content ??
      '';

    console.log('\n========== RAW OLLAMA ==========\n');
    console.log(text);

    const parsed =
      extractJsonFromText(text);

    if (!parsed) {
      return {
        error:
          'Ollama did not return valid JSON',

        confidence: 0,

        _source: 'ollama',

        raw: text
      };
    }

    const normalized = {
      studentName:
        parsed.studentName ?? null,

      rollNumber:
        parsed.rollNumber ?? null,

      semester:
        parsed.semester ?? null,

      result:
        parsed.result ?? null,

      sgpa:
        parsed.sgpa !== undefined &&
        parsed.sgpa !== null
          ? Number(parsed.sgpa)
          : null,

      cgpa:
        parsed.cgpa !== undefined &&
        parsed.cgpa !== null
          ? Number(parsed.cgpa)
          : null,

      subjects: [],

      confidence: 0,

      _source: 'ollama'
    };

    if (Number.isNaN(normalized.sgpa)) {
      normalized.sgpa = null;
    }

    if (Number.isNaN(normalized.cgpa)) {
      normalized.cgpa = null;
    }

    normalized.confidence =
      scoreFromParsed(normalized);

    return normalized;
  } catch (err) {
    return {
      error:
        err?.message || 'Unknown Ollama error',

      confidence: 0,

      _source: 'ollama'
    };
  }
};



module.exports = {
  parseWithOllama
};