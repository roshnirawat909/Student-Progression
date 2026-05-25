const Subject = require('../models/Subject');
const Semester = require('../models/Semester');
const { calculateGPA } = require('../utils/calculations');

const getSubjects = async (req, res) => {
  try {
    const { semesterId } = req.params;
    
    const semester = await Semester.findById(semesterId);
    if (!semester || semester.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const subjects = await Subject.find({ semesterId });
    res.json(subjects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createSubject = async (req, res) => {
  try {
    const { semesterId, name, grade, credits } = req.body;

    if (!semesterId || !name || !grade) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const semester = await Semester.findById(semesterId);
    if (!semester || semester.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const subject = new Subject({
      semesterId,
      name,
      grade,
      credits: credits || 1
    });

    await subject.save();

    // Update semester GPA
    const allSubjects = await Subject.find({ semesterId });
    semester.gpa = calculateGPA(allSubjects);
    await semester.save();

    res.status(201).json(subject);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, grade, credits } = req.body;

    const subject = await Subject.findById(id);
    if (!subject) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    const semester = await Semester.findById(subject.semesterId);
    if (semester.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (name) subject.name = name;
    if (grade) subject.grade = grade;
    if (credits !== undefined) subject.credits = credits;

    await subject.save();

    // Update semester GPA
    const allSubjects = await Subject.find({ semesterId: subject.semesterId });
    semester.gpa = calculateGPA(allSubjects);
    await semester.save();

    res.json(subject);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;

    const subject = await Subject.findById(id);
    if (!subject) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    const semester = await Semester.findById(subject.semesterId);
    if (semester.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await Subject.findByIdAndDelete(id);

    // Update semester GPA
    const allSubjects = await Subject.find({ semesterId: subject.semesterId });
    semester.gpa = calculateGPA(allSubjects);
    await semester.save();

    res.json({ message: 'Subject deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject
};
