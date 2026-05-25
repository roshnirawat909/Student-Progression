export const GRADES = {
  'O': 10,
  'A+': 9,
  'A': 8,
  'B+': 7,
  'B': 6,
  'C+': 5,
  'C': 4,
  'F': 0
};

export const GRADE_KEYS = Object.keys(GRADES);

export const calculateGPA = (subjects) => {
  if (!subjects || subjects.length === 0) return 0;
  
  const totalPoints = subjects.reduce((sum, subject) => {
    return sum + ((GRADES[subject.grade] || 0) * (subject.credits || 1));
  }, 0);
  
  const totalCredits = subjects.reduce((sum, subject) => {
    return sum + (subject.credits || 1);
  }, 0);
  
  return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;
};
