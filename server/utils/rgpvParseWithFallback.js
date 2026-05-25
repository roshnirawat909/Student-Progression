const { parseRGPVMarksheet } = require('./rgpvMarksheetParser');
const { parseWithOllama } = require('./rgpvOllamaParser');

const hasEnoughSubjects = (parsed) => {
  const subjects = Array.isArray(parsed?.subjects) ? parsed.subjects : [];
  return subjects.length >= 5;
};

const hasAnyCgpaSgpa = (parsed) => {
  const sgpaOk = typeof parsed?.sgpa === 'number' && !Number.isNaN(parsed.sgpa);
  const cgpaOk = typeof parsed?.cgpa === 'number' && !Number.isNaN(parsed.cgpa);
  return sgpaOk || cgpaOk;
};

const deterministicConfidence = (parsed) => {
  // 1. Prefer deterministic results; Ollama is fallback/correction.
  const subjects = Array.isArray(parsed?.subjects) ? parsed.subjects : [];
  const subjectOk = subjects.filter((s) =>
    s &&
    typeof s.subjectCode === 'string' &&
    s.subjectCode.trim().length > 0 &&
    s.totalCredit !== null &&
    s.earnedCredit !== null &&
    typeof s.grade === 'string'
  ).length;

  let score = 0.6;
  score += Math.min(0.25, subjectOk >= 10 ? 0.25 : subjectOk * 0.02);

  const sgpaOk = typeof parsed?.sgpa === 'number' && !Number.isNaN(parsed.sgpa);
  const cgpaOk = typeof parsed?.cgpa === 'number' && !Number.isNaN(parsed.cgpa);
  if (sgpaOk) score += 0.05;
  if (cgpaOk) score += 0.05;

  // Penalize missing
  if (!sgpaOk && !cgpaOk) score -= 0.15;
  if (subjects.length === 0) score -= 0.3;

  return Math.min(1, Math.max(0, score));
};

const parseMarksheetWithFallback = async (ocrText) => {
  const deterministic = (() => {
    try {
      return parseRGPVMarksheet(ocrText);
    } catch (e) {
      return null;
    }
  })();

  const detConf = deterministic ? deterministicConfidence(deterministic) : 0;

  // Use fallback when confidence is low:
  // - subjects too few OR
  // - sgpa/cgpa both missing
  const needsFallback =
    !deterministic ||
    !hasEnoughSubjects(deterministic) ||
    !hasAnyCgpaSgpa(deterministic);

  if (!needsFallback) {
    return { ...(deterministic || {}), confidence: detConf, _source: 'deterministic' };
  }

  const ollamaResult = await parseWithOllama(ocrText);
  // If Ollama failed, still return deterministic result if present.
  if (ollamaResult?.error) {
    return {
      ...(deterministic || {}),
      confidence: detConf,
      _source: 'deterministic',
      _debug: { ...((deterministic?._debug) || {}), ollamaError: ollamaResult.error }
    };
  }

  // Prefer Ollama parsed structure (especially subjects/credits/grades)
  return {
    ...ollamaResult,
    confidence: typeof ollamaResult.confidence === 'number' ? ollamaResult.confidence : 0,
    _debug: { deterministicConfidence: detConf, ollamaConfidence: ollamaResult.confidence }
  };
};

module.exports = {
  parseMarksheetWithFallback
};

