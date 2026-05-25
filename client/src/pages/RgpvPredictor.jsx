import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import Button from '../components/Button';
import { marksheetService } from '../services/apiService';

// (reserved for future validations)


const format2 = (n) => {
  const x = Number(n);
  if (Number.isNaN(x) || x === null || x === undefined) return '--';
  return x.toFixed(2);
};

const ProgressChart = ({ data }) => {
  // Simple SVG line chart for CGPA progress / predictions
  const points = data?.filter((d) => typeof d.value === 'number').map((d, idx) => ({
    x: idx,
    y: d.value
  })) || [];

  if (points.length < 2) {
    return (
      <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-300">
        Add marksheet data to see chart.
      </div>
    );
  }

  const minY = Math.min(...points.map((p) => p.y));
  const maxY = Math.max(...points.map((p) => p.y));
  const range = Math.max(0.0001, maxY - minY);

  const w = 720;
  const h = 220;
  const pad = 28;

  const xy = points.map((p, idx) => {
    const tX = points.length === 1 ? 0 : idx / (points.length - 1);
    const x = pad + tX * (w - pad * 2);
    const tY = (p.y - minY) / range;
    const y = h - pad - tY * (h - pad * 2);
    return { x, y };
  });

  const d = xy
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ');

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">CGPA Progress</h3>
        <p className="text-xs text-slate-400">Estimated trajectory</p>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-[220px] w-full">
        <defs>
          <linearGradient id="cgpaStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#22d3ee" />
            <stop offset="1" stopColor="#60a5fa" />
          </linearGradient>
        </defs>
        <path d={`M ${pad} ${h - pad} L ${w - pad} ${h - pad}`} stroke="#ffffff22" strokeWidth="2" />
        <path d={`M ${pad} ${pad} L ${pad} ${h - pad}`} stroke="#ffffff22" strokeWidth="2" />
        <path d={d} fill="none" stroke="url(#cgpaStroke)" strokeWidth="3" strokeLinecap="round" />
        {xy.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={6} fill="#0ea5e9" />
            <text x={p.x} y={p.y - 12} textAnchor="middle" fill="#e5e7eb" fontSize="12">
              {format2(points[i].y)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

const ExtractedEditor = ({ extracted, onChange }) => {
  const handleField = (key, value) => {
    onChange({ ...extracted, [key]: value });
  };

  const handleSubject = (idx, key, value) => {
    const next = [...(extracted?.subjects || [])];
    next[idx] = { ...next[idx], [key]: value };
    onChange({ ...extracted, subjects: next });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white">Extracted Data (editable)</h3>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-sm text-slate-300">Student Name</span>
          <input
            className="mt-1 w-full rounded-3xl border border-white/10 bg-slate-950/60 px-4 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            value={extracted?.studentName || ''}
            onChange={(e) => handleField('studentName', e.target.value)}
            placeholder="Student Name"
          />
        </label>

        <label className="block">
          <span className="text-sm text-slate-300">Enrollment Number</span>
          <input
            className="mt-1 w-full rounded-3xl border border-white/10 bg-slate-950/60 px-4 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            value={extracted?.rollNumber || ''}
            onChange={(e) => handleField('rollNumber', e.target.value)}
            placeholder="Enrollment/Roll No"
          />
        </label>

        <label className="block">
          <span className="text-sm text-slate-300">Semester</span>
          <input
            className="mt-1 w-full rounded-3xl border border-white/10 bg-slate-950/60 px-4 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            value={extracted?.semester || ''}
            onChange={(e) => handleField('semester', e.target.value)}
            placeholder="e.g., 4 / Sem-4"
          />
        </label>

        <label className="block">
          <span className="text-sm text-slate-300">Credits (if available)</span>
          <input
            className="mt-1 w-full rounded-3xl border border-white/10 bg-slate-950/60 px-4 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            value={extracted?._meta?.totalCredits || ''}
            onChange={(e) => handleField('_meta', { ...(extracted?._meta || {}), totalCredits: e.target.value })}
            placeholder="(optional)"
          />
        </label>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-4">
        <h4 className="mb-3 text-sm font-semibold text-white">Subjects</h4>
        {(extracted?.subjects || []).length === 0 ? (
          <p className="text-sm text-slate-400">No subjects extracted. Upload a clearer marksheet.</p>
        ) : (
          <div className="overflow-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="text-left text-slate-300">
                  <th className="p-2">Subject</th>
                  <th className="p-2">Credits</th>
                  <th className="p-2">Grade</th>
                </tr>
              </thead>
              <tbody>
                {(extracted?.subjects || []).map((s, idx) => (
                  <tr key={idx} className="border-t border-white/10">
                    <td className="p-2">
                      <input
                        className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-1 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                        value={s?.subjectCode || s?.subjectName || ''}
                        onChange={(e) => handleSubject(idx, 'subjectCode', e.target.value)}
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        step="0.5"
                        className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-1 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                        value={s?.credits ?? ''}
                        onChange={(e) => handleSubject(idx, 'credits', Number(e.target.value))}
                      />
                    </td>
                    <td className="p-2">
                      <select
                        className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-1 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                        value={s?.grade || ''}
                        onChange={(e) => handleSubject(idx, 'grade', e.target.value)}
                      >
                        {['O', 'A+', 'A', 'B+', 'B', 'C+', 'C', 'F'].map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const PredictionPanel = ({ lastSemester, nextSubjects, onChangeNextSubjects, onPredict }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white">Next Semester Prediction</h3>
      <p className="text-sm text-slate-300">Enter expected marks (or directly select grades) to estimate next SGPA and future CGPA growth.</p>

      <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-4">
        <h4 className="mb-2 text-sm font-semibold text-white">Expected Marks / Grades for Next Semester</h4>
        {(nextSubjects || []).length === 0 ? (
          <p className="text-sm text-slate-400">Extract a semester first, then set subject expectations.</p>
        ) : (
          <div className="overflow-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="text-left text-slate-300">
                  <th className="p-2">Subject</th>
                  <th className="p-2">Credits</th>
                  <th className="p-2">Expected Marks (0-100)</th>
                </tr>
              </thead>
              <tbody>
                {(nextSubjects || []).map((s, idx) => (
                  <tr key={idx} className="border-t border-white/10">
                    <td className="p-2">{s?.subjectCode || '--'}</td>
                    <td className="p-2">{s?.credits ?? '--'}</td>
                    <td className="p-2">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-1 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                        value={s?.expectedMarks ?? ''}
                        onChange={(e) => {
                          const next = [...nextSubjects];
                          next[idx] = { ...next[idx], expectedMarks: e.target.value === '' ? null : Number(e.target.value) };
                          onChangeNextSubjects(next);
                        }}
                        placeholder="e.g., 75"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">Current CGPA (optional)</p>
            <p className="mt-1 text-xl font-semibold text-white">{format2(lastSemester?.cgpa)}</p>
            <p className="mt-2 text-xs text-slate-300">If you extracted CGPA from marksheet, it will be used.</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">Remaining Semesters</p>
            <p className="mt-1 text-xl font-semibold text-white">{lastSemester?.remainingSemesters ?? '—'}</p>
            <p className="mt-2 text-xs text-slate-300">Set in the Target Calculator section.</p>
          </div>
          <div className="flex items-end justify-end">
            <Button onClick={onPredict} className="px-8">Predict</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const TargetCalculator = ({ currentCGPA, completedCredits, remainingSemesters, creditsPerSemester, onChange, result }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white">Target CGPA/SGPA Calculator</h3>
      <p className="text-sm text-slate-300">Enter your target and remaining timeline. The system computes required SGPA and expected performance.</p>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-sm text-slate-300">Target CGPA</span>
          <input
            type="number"
            step="0.01"
            className="mt-1 w-full rounded-3xl border border-white/10 bg-slate-950/60 px-4 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            value={result?.targetValue ?? ''}
            onChange={(e) => onChange({ targetValue: e.target.value === '' ? null : Number(e.target.value) })}
            placeholder="e.g., 8.5"
          />
        </label>
        <label className="block">
          <span className="text-sm text-slate-300">Remaining Semesters</span>
          <input
            type="number"
            step="1"
            className="mt-1 w-full rounded-3xl border border-white/10 bg-slate-950/60 px-4 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            value={remainingSemesters ?? ''}
            onChange={(e) => onChange({ remainingSemesters: e.target.value === '' ? null : Number(e.target.value) })}
            placeholder="e.g., 4"
          />
        </label>

        <label className="block">
          <span className="text-sm text-slate-300">Completed Credits</span>
          <input
            type="number"
            step="0.5"
            className="mt-1 w-full rounded-3xl border border-white/10 bg-slate-950/60 px-4 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            value={completedCredits ?? ''}
            onChange={(e) => onChange({ completedCredits: e.target.value === '' ? null : Number(e.target.value) })}
            placeholder="e.g., 56"
          />
        </label>

        <label className="block">
          <span className="text-sm text-slate-300">Credits Per Semester (assumption)</span>
          <input
            type="number"
            step="0.5"
            className="mt-1 w-full rounded-3xl border border-white/10 bg-slate-950/60 px-4 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            value={creditsPerSemester ?? ''}
            onChange={(e) => onChange({ creditsPerSemester: e.target.value === '' ? null : Number(e.target.value) })}
            placeholder="e.g., 32"
          />
        </label>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-4">
        <h4 className="mb-2 text-sm font-semibold text-white">Result</h4>
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">Current CGPA</p>
            <p className="mt-1 text-xl font-semibold text-white">{format2(currentCGPA)}</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">Required SGPA (for remaining)</p>
            <p className="mt-1 text-xl font-semibold text-white">{result?.requiredSgpa === null || result?.requiredSgpa === undefined ? '--' : format2(result.requiredSgpa)}</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">Assumed remaining credits</p>
            <p className="mt-1 text-xl font-semibold text-white">{result?.remainingCredits ?? '--'}</p>
          </div>
        </div>
        {result?.message && <p className="mt-2 text-sm text-slate-300">{result.message}</p>}
      </div>
    </div>
  );
};

const RgpvPredictor = ({ user, onLogout }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [extractError, setExtractError] = useState('');

  const [extracted, setExtracted] = useState(null);

  const [predictLoading, setPredictLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);

  const [targetState, setTargetState] = useState({
    targetValue: 8.5,
    remainingSemesters: 4,
    completedCredits: null,
    creditsPerSemester: 32
  });

  const [targetResult, setTargetResult] = useState(null);



  const [nextSubjects, setNextSubjects] = useState([]);

  // lastSemesterMeta kept for UI/logic expansion (currently not used)
  // eslint-disable-next-line no-unused-vars
  const [lastSemesterMeta, setLastSemesterMeta] = useState({
    cgpa: null,
    remainingSemesters: null
  });



  // lastSemesterMeta is currently unused (kept for future prediction context)
  const handleExtract = async () => {
    if (!file) {
      setExtractError('Please choose a PDF/JPG/PNG file first.');
      return;
    }

    setExtractError('');
    setLoading(true);
    setPredictionResult(null);
    setTargetResult(null);

    try {
      const { data } = await marksheetService.extract(file);
      setExtracted(data);

      // Prepare next semester subject expectations from extracted semester subjects
      const next = (data?.subjects || []).map((s) => {
        // Backend parser returns `earnedCredit` + `totalCredit` (not `credits`).
        const extractedCredits =
          s.earnedCredit ??
          s.totalCredit ??
          // fallback for any older/alternate parser outputs
          s.credits ??
          null;

        return {
          subjectCode: s.subjectCode,
          credits: extractedCredits,
          expectedMarks: null
        };
      });

      // normalize credits field (backend prediction requires numeric credits)
      const nextNormalized = next.map((s) => ({ ...s, credits: Number(s.credits) || 0 }));
      setNextSubjects(nextNormalized);

      const cgpa = typeof data.cgpa === 'number' ? data.cgpa : null;
      setLastSemesterMeta({
        cgpa,
        remainingSemesters: targetState.remainingSemesters
      });

      // If parser produced credits per subject, we can approximate completedCredits.
      // Otherwise leave null.
      const approxCredits = (data?.subjects || []).reduce((sum, s) => {
        const earned = Number(s.earnedCredit);
        const credits = Number(s.credits);
        return sum + (Number.isNaN(earned) ? 0 : earned) + (Number.isNaN(credits) ? 0 : 0);
      }, 0);

      setTargetState((prev) => ({
        ...prev,
        completedCredits: prev.completedCredits ?? (approxCredits || null)
      }));
    } catch (e) {
      setExtractError(e.response?.data?.error || e.message || 'Failed to extract marksheet');
    } finally {
      setLoading(false);
    }
  };

  const handlePredictNext = async () => {
    setPredictLoading(true);
    setPredictionResult(null);
    try {
      const payload = {
        currentSemester: {
          semester: extracted?.semester,
          subjects: extracted?.subjects || []
        },
        nextSemester: {
          subjects: nextSubjects.map((s) => ({
            subjectCode: s.subjectCode,
            credits: s.credits,
            expectedMarks: s.expectedMarks
          }))
        },
        currentCGPA: typeof extracted?.cgpa === 'number' ? extracted.cgpa : null,
        completedCredits: targetState.completedCredits ?? 0,
        remainingSemesters: targetState.remainingSemesters ?? 0,
        creditsPerSemester: targetState.creditsPerSemester
      };

      const { data } = await marksheetService.predictNext(payload);
      setPredictionResult(data);
    } catch (e) {
      setPredictionResult({ error: e.response?.data?.error || 'Prediction failed' });
    } finally {
      setPredictLoading(false);
    }
  };

  const handlePredictTarget = async () => {
    setTargetResult(null);
    try {
      const currentCGPA = typeof extracted?.cgpa === 'number' ? extracted.cgpa : Number(extracted?.sgpa);
      const completedCredits = targetState.completedCredits;
      if (currentCGPA === null || completedCredits === null || targetState.targetValue === null) return;

      const payload = {
        target: { type: 'CGPA', value: targetState.targetValue },
        current: { currentCGPA, completedCredits },
        remainingSemesters: targetState.remainingSemesters,
        creditsPerSemester: targetState.creditsPerSemester
      };

      const { data } = await marksheetService.predictTarget(payload);
      setTargetResult(data);
    } catch (e) {
      setTargetResult({ error: e.response?.data?.error || 'Target calc failed' });
    }
  };

  const progressChartData = useMemo(() => {
    const base = [];
    if (typeof extracted?.cgpa === 'number') base.push({ label: extracted?.semester || 'Current', value: extracted.cgpa });
    if (typeof predictionResult?.nextSgpa === 'number') base.push({ label: 'Next SGPA', value: predictionResult.nextSgpa });
    if (typeof predictionResult?.projection?.estimatedFutureCgpa === 'number') {
      base.push({ label: 'Future CGPA', value: predictionResult.projection.estimatedFutureCgpa });
    }
    return base.length ? base : [];
  }, [extracted, predictionResult]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-6 rounded-[32px] border border-white/10 bg-slate-900/85 p-6 shadow-glass backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">RGPV Predictor</p>
            <h1 className="mt-4 text-4xl font-semibold text-white sm:text-5xl">RGPV Marksheet Extractor & CGPA Predictor</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
              Upload your marksheet, correct any extraction errors, and instantly get SGPA/CGPA calculations, predictions, and target requirements.
            </p>
          </div>
          <button
            onClick={onLogout}
            className="inline-flex items-center justify-center rounded-3xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Logout
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[32px] border border-white/10 bg-slate-900/85 p-6 shadow-glass backdrop-blur-xl">
            <h2 className="text-xl font-semibold text-white">1) Upload Marksheet</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">Accepts PDF, JPG, or PNG. We extract OCR text server-side then parse RGPV marksheet structure.</p>

            <div className="mt-4 space-y-3">
              <input
                type="file"
                accept="application/pdf,image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full cursor-pointer rounded-3xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-slate-200 file:mr-4 file:rounded-3xl file:border-0 file:bg-cyan-400 file:px-4 file:py-2 file:text-slate-950 file:text-sm file:font-semibold hover:file:bg-cyan-300"
              />

              {extractError && <p className="text-sm text-rose-300">{extractError}</p>}

              <div className="flex items-center gap-3 flex-wrap">
                <Button onClick={handleExtract} loading={loading} className="px-8">
                  {loading ? 'Extracting...' : 'Extract Data'}
                </Button>
                <p className="text-xs text-slate-400">Tip: ensure the subject table is clearly visible.</p>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-slate-900/85 p-6 shadow-glass backdrop-blur-xl">
            <h2 className="text-xl font-semibold text-white">2) Calculations & Analytics</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">SGPA/CGPA and analytics will use extracted subject grades & credits.</p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                <p className="text-xs text-slate-400">Extracted SGPA</p>
                <p className="mt-1 text-2xl font-semibold text-white">{typeof extracted?.sgpa === 'number' ? extracted.sgpa.toFixed(2) : '--'}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                <p className="text-xs text-slate-400">Extracted CGPA</p>
                <p className="mt-1 text-2xl font-semibold text-white">{typeof extracted?.cgpa === 'number' ? extracted.cgpa.toFixed(2) : '--'}</p>
              </div>
            </div>

            <div className="mt-4">
              <ProgressChart data={progressChartData} />
            </div>
          </div>
        </div>

        {extracted && (
          <div className="rounded-[32px] border border-white/10 bg-slate-900/85 p-6 shadow-glass backdrop-blur-xl">
            <ExtractedEditor
              extracted={extracted}
              onChange={(next) => {
                setExtracted(next);
              }}
            />
          </div>
        )}

        {extracted && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[32px] border border-white/10 bg-slate-900/85 p-6 shadow-glass backdrop-blur-xl">
              <PredictionPanel
                lastSemester={{ cgpa: extracted?.cgpa, remainingSemesters: targetState.remainingSemesters }}
                nextSubjects={nextSubjects}
                onChangeNextSubjects={setNextSubjects}
                onPredict={handlePredictNext}
              />

              {predictLoading && <p className="mt-3 text-sm text-slate-300">Predicting...</p>}

              {predictionResult && (
                <div className="mt-4 rounded-3xl border border-white/10 bg-slate-950/40 p-4">
                  <h4 className="text-sm font-semibold text-white">Prediction Result</h4>
                  {predictionResult?.error ? (
                    <p className="mt-2 text-sm text-rose-300">{predictionResult.error}</p>
                  ) : (
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-slate-400">Next Semester SGPA (estimated)</p>
                        <p className="text-xl font-semibold text-white">{typeof predictionResult.nextSgpa === 'number' ? format2(predictionResult.nextSgpa) : '--'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Estimated Future CGPA</p>
                        <p className="text-xl font-semibold text-white">{typeof predictionResult?.projection?.estimatedFutureCgpa === 'number' ? format2(predictionResult.projection.estimatedFutureCgpa) : '--'}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-[32px] border border-white/10 bg-slate-900/85 p-6 shadow-glass backdrop-blur-xl">
              <TargetCalculator
                currentCGPA={typeof extracted?.cgpa === 'number' ? extracted.cgpa : null}
                completedCredits={targetState.completedCredits}
                remainingSemesters={targetState.remainingSemesters}
                creditsPerSemester={targetState.creditsPerSemester}
                onChange={(patch) => {
                  const next = { ...targetState, ...patch };
                  setTargetState(next);
                  // Auto-run when we have enough data
                  setTimeout(() => {
                    handlePredictTarget();
                  }, 0);
                }}
                result={targetResult || { requiredSgpa: null, remainingCredits: null, targetValue: targetState.targetValue }}
              />

              <div className="mt-4 flex items-center gap-3 flex-wrap">
                <Button
                  onClick={handlePredictTarget}
                  className="px-8"
                >
                  Calculate Target Requirements
                </Button>
                <p className="text-xs text-slate-400">Uses CGPA equation with assumed credits per semester.</p>
              </div>

              {targetResult?.error && <p className="mt-3 text-sm text-rose-300">{targetResult.error}</p>}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default RgpvPredictor;

