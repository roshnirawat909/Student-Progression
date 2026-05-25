const GRADES = {
  'O': 10,
  'A+': 9,
  'A': 8,
  'B+': 7,
  'B': 6,
  'C+': 5,
  'C': 4,
  'F': 0
};

const calculateGPA = (subjects) => {
  if (subjects.length === 0) return 0;
  
  const totalPoints = subjects.reduce((sum, subject) => {
    return sum + (GRADES[subject.grade] * subject.credits);
  }, 0);
  
  const totalCredits = subjects.reduce((sum, subject) => {
    return sum + subject.credits;
  }, 0);
  
  return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;
};

module.exports = {
  GRADES,
  calculateGPA
};
