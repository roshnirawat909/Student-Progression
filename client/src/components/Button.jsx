const Button = ({ children, loading, className = '', type = 'button', ...props }) => {
  return (
    <button
      type={type}
      disabled={loading || props.disabled}
      className={`inline-flex w-full items-center justify-center gap-3 rounded-3xl bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01] hover:shadow-xl hover:shadow-cyan-500/20 focus:outline-none focus:ring-4 focus:ring-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      aria-busy={loading}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
      )}
      {children}
    </button>
  );
};

export default Button;
