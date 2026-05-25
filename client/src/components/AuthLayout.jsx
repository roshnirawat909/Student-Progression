import { motion } from 'framer-motion';
import { FaGraduationCap, FaMoon, FaSun } from 'react-icons/fa';

const AuthLayout = ({ title, subtitle, children, darkMode, onToggleDarkMode }) => {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <div className="absolute inset-0 overflow-hidden">
        <div className="pointer-events-none absolute left-[-10%] top-10 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl animate-float" />
        <div className="pointer-events-none absolute right-[-10%] top-1/4 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl animate-float delay-1500" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="w-full rounded-[32px] border border-slate-200/10 bg-white/90 p-6 text-slate-950 shadow-glass backdrop-blur-xl transition duration-300 dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-100 sm:p-10"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-3 rounded-full bg-slate-800/80 px-4 py-2 text-sm text-slate-200 shadow-inner shadow-slate-900/20">
                <FaGraduationCap className="h-5 w-5 text-cyan-300" />
                <span className="font-medium">GradeTrack University</span>
              </div>
              <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                {title}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                {subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={onToggleDarkMode}
              className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/70 px-4 py-3 text-sm font-medium text-slate-100 transition hover:border-slate-500"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <FaSun className="h-4 w-4 text-amber-300" /> : <FaMoon className="h-4 w-4 text-cyan-300" />}
              {darkMode ? 'Light mode' : 'Dark mode'}
            </button>
          </div>

          <div className="mt-8 rounded-[28px] bg-slate-100/90 p-6 shadow-2xl shadow-slate-950/10 ring-1 ring-slate-900/10 transition duration-300 dark:bg-slate-900/85 dark:shadow-slate-950/30 dark:ring-white/10 sm:p-10">
            {children}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;
