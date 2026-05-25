// Official (common) RGPV grade-point mapping used for SGPA/CGPA calculations.
// Note: If your institution uses a different mapping/thresholds, update here.

const GRADE_POINT = {
  O: 10,
  'A+': 9,
  A: 8,
  'B+': 7,
  B: 6,
  'C+': 5,
  C: 4,
  F: 0
};

// Thresholds (marks out of 100) -> grade
// These are widely used for RGPV-style schemes.
// You can adjust if your college uses a different scale.
const MARKS_TO_GRADE = [
  { min: 91, grade: 'O' },
  { min: 81, grade: 'A+' },
  { min: 71, grade: 'A' },
  { min: 61, grade: 'B+' },
  { min: 51, grade: 'B' },
  { min: 41, grade: 'C+' },
  { min: 35, grade: 'C' },
  { min: 0, grade: 'F' }
];

const getGradePoint = (grade) => {
  if (!grade) return null;
  const normalized = String(grade).trim().toUpperCase();
  // Keep A+ casing
  const variants = {
    'A+': 'A+',
    'B+': 'B+',
    'C+': 'C+'
  };
  const key = variants[normalized] || normalized;
  return Object.prototype.hasOwnProperty.call(GRADE_POINT, key) ? GRADE_POINT[key] : null;
};

const getGradeFromMarks = (marks) => {
  const m = Number(marks);
  if (Number.isNaN(m)) return null;
  const item = MARKS_TO_GRADE.find((x) => m >= x.min);
  return item ? item.grade : null;
};

const getGradePointFromMarks = (marks) => {
  const grade = getGradeFromMarks(marks);
  if (!grade) return null;
  return getGradePoint(grade);
};

module.exports = {
  GRADE_POINT,
  MARKS_TO_GRADE,
  getGradePoint,
  getGradeFromMarks,
  getGradePointFromMarks
};

