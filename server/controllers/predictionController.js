const { getGradePointFromMarks } = require('../utils/rgpvGrading');


// Predict next semester SGPA using expected marks per subject.
// Payload example:
// {
//   currentSemester: { semester: '4', subjects: [{ subjectCode, credits, grade?, marks? }] },
//   nextSemester: { subjects: [{ subjectCode, credits, expectedMarks }] }
// }

const predictNextSemester = async (req, res) => {
  try {
    const { nextSemester, currentSemester } = req.body || {};

    if (!nextSemester || !Array.isArray(nextSemester.subjects)) {
      return res.status(400).json({ error: 'nextSemester.subjects[] is required' });
    }

    const subjects = nextSemester.subjects.map((s) => {
      const marks = s?.expectedMarks ?? s?.marks;
      const gp = getGradePointFromMarks(marks);
      return {
        subjectCode: s?.subjectCode || null,
        credits: Number(s?.credits) || 0,
        grade: gp === null ? s?.grade || null : null,
        expectedMarks: marks,
        gradePoint: gp
      };
    });

    // Convert gradePoint back into grade label for calculateSGPA compatibility
    // calculateSGPA uses getGradePoint(grade) where grade is O/A+/...
    // Here we instead pass grade by reverse mapping.
    // We’ll approximate by computing sgpa directly using gradePoint.

    const totalCredits = subjects.reduce((sum, s) => sum + (Number(s.credits) || 0), 0);
    const totalPoints = subjects.reduce((sum, s) => {
      const gp = s.gradePoint;
      if (gp === null || (Number(s.credits) || 0) <= 0) return sum;
      return sum + gp * Number(s.credits);
    }, 0);

    const nextSgpa = totalCredits > 0 ? Number((totalPoints / totalCredits).toFixed(2)) : 0;

    // Future CGPA projection:
    // If currentSemester CGPA provided, we use it. Otherwise return nextSgpa only.
    // Payload can include currentCGPA and completedCredits.
    const { currentCGPA, completedCredits, remainingSemesters } = req.body || {};

    if (typeof currentCGPA !== 'number' || typeof completedCredits !== 'number' || typeof remainingSemesters !== 'number') {
      return res.json({ nextSgpa, projection: null });
    }

    // Assume each remaining semester earns nextSgpa.
    // CGPA = (currentCGPA*completedCredits + nextSgpa*creditsPerSem*remaining) / (completedCredits + creditsPerSem*remaining)
    // We don’t know credits per semester, so we assume completedCredits/semesters if creditsPerSem not provided.
    const creditsPerSem = Number(req.body.creditsPerSemester) || (completedCredits / Math.max(1, remainingSemesters + 1));
    const futureCredits = creditsPerSem * remainingSemesters;
    const futurePoints = nextSgpa * futureCredits;
    const currentPoints = currentCGPA * completedCredits;
    const futureCgpa = (completedCredits + futureCredits) > 0 ? Number(((currentPoints + futurePoints) / (completedCredits + futureCredits)).toFixed(2)) : 0;

    return res.json({
      nextSgpa,
      projection: {
        estimatedFutureCgpa: futureCgpa,
        assumedCreditsPerSemester: Number(creditsPerSem.toFixed ? creditsPerSem.toFixed(2) : creditsPerSem)
      }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Prediction failed' });
  }
};

// Target CGPA/SGPA calculator
// Payload example:
// {
//   target: { type: 'CGPA', value: 8.5 },
//   current: { currentCGPA: 7.1, completedCredits: 64 },
//   remainingSemesters: 2,
//   creditsPerSemester: 32
// }

const predictTarget = async (req, res) => {
  try {
    const { target, current, remainingSemesters } = req.body || {};
    if (!target || typeof target.value !== 'number' || !current || typeof current.completedCredits !== 'number') {
      return res.status(400).json({ error: 'target.value and current.completedCredits are required' });
    }

    const currentCGPA = typeof current.currentCGPA === 'number' ? current.currentCGPA : 0;
    const completedCredits = current.completedCredits;
    const creditsPerSemester = Number(req.body.creditsPerSemester) || 0;

    if (remainingSemesters === undefined || remainingSemesters === null || Number.isNaN(Number(remainingSemesters))) {
      return res.status(400).json({ error: 'remainingSemesters is required' });
    }

    const remainingSem = Number(remainingSemesters);
    const futureCredits = creditsPerSemester > 0 ? creditsPerSemester * remainingSem : 0;

    if (futureCredits <= 0) {
      return res.json({
        requiredSgpa: null,
        message: 'creditsPerSemester required to compute required SGPA'
      });
    }

    const requiredTotalPoints = target.value * (completedCredits + futureCredits);
    const currentPoints = currentCGPA * completedCredits;
    const remainingPointsNeeded = requiredTotalPoints - currentPoints;
    const requiredSgpa = futureCredits > 0 ? Number((remainingPointsNeeded / futureCredits).toFixed(2)) : null;

    return res.json({
      requiredSgpa,
      remainingCredits: futureCredits,
      assumptions: { creditsPerSemester }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Target prediction failed' });
  }
};

module.exports = {
  predictNextSemester,
  predictTarget
};

