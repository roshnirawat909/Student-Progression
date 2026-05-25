import React, { useState, useEffect } from 'react';
import { semesterService, subjectService } from '../services/apiService';
import { calculateGPA } from '../utils/constants';

const DashboardPage = ({ user, onLogout }) => {
  const [semesters, setSemesters] = useState([]);
  const [activeSemester, setActiveSemester] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [showAddSemester, setShowAddSemester] = useState(false);
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [loading, setLoading] = useState(false);

  const [newSemester, setNewSemester] = useState({ name: '', year: new Date().getFullYear() });
  const [newSubject, setNewSubject] = useState({ name: '', grade: 'O', credits: 1 });

  useEffect(() => {
    loadSemesters();
  }, []);

  useEffect(() => {
    if (activeSemester) {
      loadSubjects(activeSemester._id);
    }
  }, [activeSemester]);

  const loadSemesters = async () => {
    try {
      const response = await semesterService.getAll();
      setSemesters(response.data);
      if (response.data.length > 0) {
        setActiveSemester(response.data[0]);
      }
    } catch (err) {
      console.error('Error loading semesters:', err);
    }
  };

  const loadSubjects = async (semesterId) => {
    try {
      const response = await subjectService.getBysSemester(semesterId);
      setSubjects(response.data);
    } catch (err) {
      console.error('Error loading subjects:', err);
    }
  };

  const handleAddSemester = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await semesterService.create(newSemester);
      setNewSemester({ name: '', year: new Date().getFullYear() });
      setShowAddSemester(false);
      loadSemesters();
    } catch (err) {
      console.error('Error adding semester:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!activeSemester) return;
    
    setLoading(true);
    try {
      await subjectService.create({
        ...newSubject,
        semesterId: activeSemester._id
      });
      setNewSubject({ name: '', grade: 'O', credits: 1 });
      setShowAddSubject(false);
      loadSubjects(activeSemester._id);
    } catch (err) {
      console.error('Error adding subject:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSubject = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await subjectService.delete(id);
        loadSubjects(activeSemester._id);
      } catch (err) {
        console.error('Error deleting subject:', err);
      }
    }
  };

  const gpa = calculateGPA(subjects);

  return (
    <div className="dash-wrap">
      <div className="topbar">
        <div>
          <h2>Welcome, {user.name}</h2>
          <p>Track your academic progress</p>
        </div>
        <button className="btn-sm" onClick={onLogout}>Logout</button>
      </div>

      {/* Stats */}
      {activeSemester && (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="slabel">Semesters</div>
            <div className="sval">{semesters.length}</div>
          </div>
          <div className="stat-card">
            <div className="slabel">Subjects</div>
            <div className="sval">{subjects.length}</div>
          </div>
          <div className="stat-card accent">
            <div className="slabel">Current GPA</div>
            <div className="sval">{gpa}</div>
          </div>
        </div>
      )}

      {/* Semesters */}
      <div className="section-card">
        <h3>📚 Semesters</h3>
        <div className="tabs">
          {semesters.map(sem => (
            <button
              key={sem._id}
              className={`tab ${activeSemester?._id === sem._id ? 'active' : ''}`}
              onClick={() => setActiveSemester(sem)}
            >
              {sem.name} - {sem.year}
            </button>
          ))}
        </div>
        {!showAddSemester && (
          <button className="btn-sm" onClick={() => setShowAddSemester(true)}>
            + New Semester
          </button>
        )}

        {showAddSemester && (
          <form onSubmit={handleAddSemester} style={{ marginTop: '1rem' }}>
            <div className="form-row">
              <div className="form-group">
                <label>Semester Name</label>
                <input
                  type="text"
                  value={newSemester.name}
                  onChange={(e) => setNewSemester({ ...newSemester, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Year</label>
                <input
                  type="number"
                  value={newSemester.year}
                  onChange={(e) => setNewSemester({ ...newSemester, year: parseInt(e.target.value) })}
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Adding...' : 'Add Semester'}
            </button>
            <button
              type="button"
              className="btn-sm"
              onClick={() => setShowAddSemester(false)}
              style={{ marginLeft: '0.5rem' }}
            >
              Cancel
            </button>
          </form>
        )}
      </div>

      {/* Subjects */}
      {activeSemester && (
        <div className="section-card">
          <h3>📖 Subjects</h3>
          
          {subjects.length > 0 ? (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #2d3148' }}>
                  <th style={{ textAlign: 'left', padding: '0.75rem' }}>Subject</th>
                  <th style={{ textAlign: 'center', padding: '0.75rem' }}>Grade</th>
                  <th style={{ textAlign: 'center', padding: '0.75rem' }}>Credits</th>
                  <th style={{ textAlign: 'center', padding: '0.75rem' }}>Points</th>
                  <th style={{ textAlign: 'center', padding: '0.75rem' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map(subject => (
                  <tr key={subject._id} style={{ borderBottom: '1px solid #2d3148' }}>
                    <td style={{ padding: '0.75rem' }}>{subject.name}</td>
                    <td style={{ textAlign: 'center', padding: '0.75rem' }}>{subject.grade}</td>
                    <td style={{ textAlign: 'center', padding: '0.75rem' }}>{subject.credits}</td>
                    <td style={{ textAlign: 'center', padding: '0.75rem' }}>{subject.gradePoint}</td>
                    <td style={{ textAlign: 'center', padding: '0.75rem' }}>
                      <button
                        className="btn-sm"
                        onClick={() => handleDeleteSubject(subject._id)}
                        style={{ color: '#e24b4a' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ color: '#555' }}>No subjects yet</p>
          )}

          {!showAddSubject && (
            <button className="btn-sm" onClick={() => setShowAddSubject(true)} style={{ marginTop: '1rem' }}>
              + Add Subject
            </button>
          )}

          {showAddSubject && (
            <form onSubmit={handleAddSubject} style={{ marginTop: '1rem' }}>
              <div className="form-row">
                <div className="form-group">
                  <label>Subject Name</label>
                  <input
                    type="text"
                    value={newSubject.name}
                    onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Grade</label>
                  <select
                    value={newSubject.grade}
                    onChange={(e) => setNewSubject({ ...newSubject, grade: e.target.value })}
                  >
                    {['O', 'A+', 'A', 'B+', 'B', 'C+', 'C', 'F'].map(grade => (
                      <option key={grade} value={grade}>{grade}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Credits</label>
                <input
                  type="number"
                  value={newSubject.credits}
                  onChange={(e) => setNewSubject({ ...newSubject, credits: parseFloat(e.target.value) })}
                  min="0"
                  step="0.5"
                />
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Adding...' : 'Add Subject'}
              </button>
              <button
                type="button"
                className="btn-sm"
                onClick={() => setShowAddSubject(false)}
                style={{ marginLeft: '0.5rem' }}
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
