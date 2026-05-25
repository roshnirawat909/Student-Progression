import { AnimatePresence, motion } from 'framer-motion';

const Toast = ({ toast, onClose }) => {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.25 }}
          className="fixed right-4 top-4 z-50 w-80 rounded-3xl border border-white/10 bg-slate-900/95 p-4 shadow-2xl shadow-slate-950/40"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-100">{toast.title}</p>
              <p className="mt-1 text-sm text-slate-400">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-slate-100"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Toast;
