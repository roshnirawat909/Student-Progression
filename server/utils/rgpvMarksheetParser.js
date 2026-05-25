const normalizeLine = (line) => {
  let text = line.replace(/\r/g, '').trim();
  text = text.replace(/\s+/g, ' ');

  const corrections = [
    [/\bCouse\b/gi, 'Course'],
    [/\bBrnch\b/gi, 'Branch'],
    [/\bStaus\b/gi, 'Status'],
    [/\bReval(ua|u)tion\b/gi, 'Revaluation'],
    [/\bRoll\s*No\b/gi, 'Roll No.'],
    [/\bTotal\s*Cred(i?t)\b/gi, 'Total Credit'],
    [/\bEarned\s*Cred(i?t)\b/gi, 'Earned Credit'],
    [/\bGrdae\b/gi, 'Grade'],
    [/\bStatement\s*of\s*Marks\b/gi, 'Statement of Marks'],
    [/\bMarksheet\b/gi, 'Marksheet'],
    [/\bLate\s*Fee\b/gi, 'Late Fee']
  ];

  corrections.forEach(([pattern, replacement]) => {
    text = text.replace(pattern, replacement);
  });

  return text;
};

const parseField = (lines, regex) => {
  const match = lines.map((line) => line.match(regex)).find(Boolean);
  return match ? match[1].trim() : null;
};

const parseSubjects = (lines) => {
  const subjects = [];
  const startIndex = lines.findIndex((line) => /\bSubjects\b/i.test(line) || /\bSubject\b/i.test(line));

  if (startIndex === -1) return subjects;

  for (let i = startIndex + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line || /\b(Result|SGPA|CGPA|Revaluation Date)\b/i.test(line)) break;

    const parts = line.split('|').map((part) => part.trim());
    if (parts.length < 4) continue;

    const subjectCode = parts[0].replace(/\s+/g, ' ').trim();
    const fields = {
      totalCredit: null,
      earnedCredit: null,
      grade: null
    };

    parts.slice(1).forEach((part) => {
      const totalCredit = part.match(/Total Credit\s*[:\-]\s*(\d+)/i);
      const earnedCredit = part.match(/Earned Credit\s*[:\-]\s*(\d+)/i);
      const grade = part.match(/Grade\s*[:\-]\s*([A-Za-z0-9+]+)/i);
      if (totalCredit) fields.totalCredit = Number(totalCredit[1]);
      if (earnedCredit) fields.earnedCredit = Number(earnedCredit[1]);
      if (grade) fields.grade = grade[1].trim().toUpperCase();
    });

    if (subjectCode && fields.totalCredit !== null && fields.earnedCredit !== null && fields.grade) {
      subjects.push({
        subjectCode,
        totalCredit: fields.totalCredit,
        earnedCredit: fields.earnedCredit,
        grade: fields.grade
      });
    }
  }

  return subjects;
};

const parseRGPVMarksheet = (ocrText) => {
  const normalized = ocrText
    .split('\n')
    .map((line) => normalizeLine(line))
    .filter((line) => line.trim().length > 0);

  const universityName = parseField(normalized, /^(Rajiv Gandhi.*)$/i) || null;
  const examSession = parseField(normalized, /Statement of Marks\s*[-:]*\s*(.+)$/i) || null;
  const studentName = parseField(normalized, /Name\s*[:\-]\s*(.+)$/i) || null;
  const rollNumber = parseField(normalized, /Roll\s*No\.?\s*[:\-]\s*(.+)$/i) || null;
  const course = parseField(normalized, /Course\s*[:\-]\s*(.+)$/i) || null;
  const branch = parseField(normalized, /Branch\s*[:\-]\s*(.+)$/i) || null;
  const semester = parseField(normalized, /Semester\s*[:\-]\s*(.+)$/i) || null;
  const status = parseField(normalized, /Status\s*[:\-]\s*(.+)$/i) || null;
  const result = parseField(normalized, /Result\s*[:\-]\s*(.+)$/i) || null;
  const sgpaText = parseField(normalized, /SGPA\s*[:\-]\s*([0-9]+(?:\.[0-9]+)?)/i);
  const cgpaText = parseField(normalized, /CGPA\s*[:\-]\s*([0-9]+(?:\.[0-9]+)?)/i);
  const revaluationDate = parseField(normalized, /Revaluation Date\s*[:\-]\s*([0-9\/]+)/i) || null;
  const revaluationDateWithLateFee = parseField(normalized, /Revaluation Date with Late Fee\s*[:\-]\s*([0-9\/]+)/i) || null;

  const sgpa = sgpaText ? Number(sgpaText) : null;
  const cgpa = cgpaText ? Number(cgpaText) : null;
  const subjects = parseSubjects(normalized);

  return {
    universityName,
    studentName,
    rollNumber,
    course,
    branch,
    semester,
    status,
    examSession,
    subjects,
    result,
    sgpa,
    cgpa,
    revaluationDate,
    revaluationDateWithLateFee
  };
};

module.exports = {
  parseRGPVMarksheet
};
