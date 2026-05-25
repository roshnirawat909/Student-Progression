const { getGradePoint } = require('./rgpvGrading');

// Each subject: { subjectCode, subjectName?, marks?, grade, credits }
// Supports computing:
// - SGPA for a semester (weighted by credits)
// - CGPA across semesters (weighted by total credits per semester)

const calculateSGPA = (subjects) => {
  if (!Array.isArray(subjects) || subjects.length === 0) return { sgpa: 0, totalCredits: 0, totalPoints: 0 };

  const totalPoints = subjects.reduce((sum, s) => {
    const credits = Number(s.credits) || 0;
    const gp = getGradePoint(s.grade);
    if (credits <= 0 || gp === null) return sum;
    return sum + gp * credits;
  }, 0);

  const totalCredits = subjects.reduce((sum, s) => sum + (Number(s.credits) || 0), 0);
  const sgpa = totalCredits > 0 ? Number((totalPoints / totalCredits).toFixed(2)) : 0;

  return { sgpa, totalCredits, totalPoints };
};

const calculateCGPA = (semesterResults) => {
  // semesterResults: [{ semesterName?, subjects: [...] }]
  if (!Array.isArray(semesterResults) || semesterResults.length === 0) {
    return { cgpa: 0, totalCredits: 0, totalPoints: 0 };
  }

  let totalCredits = 0;
  let totalPoints = 0;

  semesterResults.forEach((sem) => {
    const subjects = sem?.subjects || [];
    const { totalCredits: c, totalPoints: p } = calculateSGPA(subjects);
    totalCredits += c;
    totalPoints += p;
  });

  const cgpa = totalCredits > 0 ? Number((totalPoints / totalCredits).toFixed(2)) : 0;
  return { cgpa, totalCredits, totalPoints };
};

module.exports = {
  calculateSGPA,
  calculateCGPA
};

