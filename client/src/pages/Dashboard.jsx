import { useState } from 'react';
import { motion } from 'framer-motion';
import Button from '../components/Button';
import { marksheetService } from '../services/apiService';

const Dashboard = ({ user, onLogout }) => {
  const [ocrText, setOcrText] = useState('');
  const [parseResult, setParseResult] = useState(null);
  const [parseLoading, setParseLoading] = useState(false);
  const [parseError, setParseError] = useState('');

  const handleParse = async () => {
    setParseError('');
    setParseResult(null);

    if (!ocrText.trim()) {
      setParseError('Paste the OCR text from the RGPV marksheet before parsing.');
      return;
    }

    setParseLoading(true);
    try {
      const { data } = await marksheetService.parse({ ocrText });
      setParseResult(data);
    } catch (error) {
      setParseError(error.response?.data?.error || 'Unable to parse the marksheet text.');
    } finally {
      setParseLoading(false);
    }
  };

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
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300/80">Student Progression</p>
            <h1 className="mt-4 text-4xl font-semibold text-white sm:text-5xl">Welcome back, {user.name}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
              Your enrollment number is <span className="font-medium text-cyan-300">{user.enrollment}</span>. Continue tracking grades, GPA progress, and academic planning.
            </p>
          </div>
          <button
            onClick={onLogout}
            className="inline-flex items-center justify-center rounded-3xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Logout
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-[32px] border border-white/10 bg-slate-900/85 p-6 shadow-glass backdrop-blur-xl">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Enrollment</p>
            <p className="mt-4 text-3xl font-semibold text-white">{user.enrollment}</p>
          </div>
          <div className="rounded-[32px] border border-white/10 bg-slate-900/85 p-6 shadow-glass backdrop-blur-xl">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Your progress</p>
            <p className="mt-4 text-3xl font-semibold text-white">Getting started</p>
          </div>
          <div className="rounded-[32px] border border-white/10 bg-slate-900/85 p-6 shadow-glass backdrop-blur-xl">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Support</p>
            <p className="mt-4 text-3xl font-semibold text-white">Student Help</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[32px] border border-white/10 bg-slate-900/85 p-6 shadow-glass backdrop-blur-xl">
            <h2 className="text-xl font-semibold text-white">Next steps</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">Review your performance, add new courses, and set semester goals from the student dashboard.</p>
          </div>
          <div className="rounded-[32px] border border-white/10 bg-slate-900/85 p-6 shadow-glass backdrop-blur-xl">
            <h2 className="text-xl font-semibold text-white">Need help?</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">Contact your advisor or campus IT if you experience login or enrollment issues.</p>
          </div>
        </div>

        <div className="rounded-[32px] border border-white/10 bg-slate-900/85 p-6 shadow-glass backdrop-blur-xl">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">RGPV Marksheet Extractor & CGPA Predictor</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">Upload marksheets, extract data, compute SGPA/CGPA, and predict targets.</p>
              </div>
              <a
                href="/rgpv"
                className="inline-flex items-center justify-center rounded-3xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
              >
                Open Predictor
              </a>
            </div>


            <textarea
              value={ocrText}
              onChange={(event) => setOcrText(event.target.value)}
              rows={10}
              placeholder="Paste the OCR text here..."
              className="min-h-[220px] w-full rounded-3xl border border-white/10 bg-slate-950/80 p-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            />

            {parseError && <p className="text-sm text-rose-300">{parseError}</p>}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Button onClick={handleParse} loading={parseLoading} className="max-w-max px-8">
                {parseLoading ? 'Parsing...' : 'Parse Marksheet'}
              </Button>
              <p className="text-sm text-slate-400">Paste full OCR lines from your RGPV statement of marks.</p>
            </div>

            {parseResult && (
              <div className="rounded-3xl border border-cyan-500/20 bg-slate-950/80 p-4 text-slate-100">
                <h3 className="text-lg font-semibold text-white">Parsed Output</h3>
                <pre className="mt-3 max-h-[320px] overflow-auto rounded-3xl bg-slate-900 p-4 text-xs leading-5 text-slate-200">
                  {JSON.stringify(parseResult, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
