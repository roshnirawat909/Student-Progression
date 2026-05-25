const Semester = require('../models/Semester');
const Subject = require('../models/Subject');
const { calculateGPA } = require('../utils/calculations');

const getSemesters = async (req, res) => {
  try {
    const semesters = await Semester.find({ userId: req.userId });
    res.json(semesters);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createSemester = async (req, res) => {
  try {
    const { name, year } = req.body;

    if (!name || year === undefined) {
      return res.status(400).json({ error: 'Name and year are required' });
    }

    const semester = new Semester({
      userId: req.userId,
      name,
      year
    });

    await semester.save();
    res.status(201).json(semester);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateSemester = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, year } = req.body;

    const semester = await Semester.findById(id);
    if (!semester) {
      return res.status(404).json({ error: 'Semester not found' });
    }

    if (semester.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (name) semester.name = name;
    if (year !== undefined) semester.year = year;

    // Calculate GPA
    const subjects = await Subject.find({ semesterId: id });
    semester.gpa = calculateGPA(subjects);

    await semester.save();
    res.json(semester);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteSemester = async (req, res) => {
  try {
    const { id } = req.params;

    const semester = await Semester.findById(id);
    if (!semester) {
      return res.status(404).json({ error: 'Semester not found' });
    }

    if (semester.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await Subject.deleteMany({ semesterId: id });
    await Semester.findByIdAndDelete(id);

    res.json({ message: 'Semester deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getSemesters,
  createSemester,
  updateSemester,
  deleteSemester
};
