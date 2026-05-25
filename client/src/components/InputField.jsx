const InputField = ({
  label,
  id,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  icon,
  endAdornment,
  error,
  ...props
}) => {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-slate-100">
        {label}
      </label>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span>}
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`w-full rounded-3xl border border-slate-700/80 bg-slate-950/90 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/20 ${icon ? 'pl-11' : 'pl-4'} ${endAdornment ? 'pr-20' : 'pr-4'}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        />
        {endAdornment && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">{endAdornment}</div>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="text-xs text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
};

export default InputField;
