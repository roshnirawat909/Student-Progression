import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaLock, FaUserAlt, FaEye, FaEyeSlash } from 'react-icons/fa';
import AuthLayout from '../components/AuthLayout';
import Button from '../components/Button';
import InputField from '../components/InputField';
import Toast from '../components/Toast';
import { Link } from "react-router-dom";

// Format: collegeCode(4 digits) + branch(2 letters) + year(2 digits) + roll(4 digits)
// Example: 0133CI231227
const ENROLLMENT_PATTERN = /^\d{4}[A-Z]{2}\d{2}\d{4}$/i;


const getPasswordStrength = (value) => {
  if (!value) return 'Empty';
  const score = [/[A-Z]/, /[a-z]/, /\d/, /[^A-Za-z0-9]/].reduce(
    (sum, regex) => sum + Number(regex.test(value)),
    0
  );
  if (value.length >= 9 && score >= 3) return 'Strong';
  if (value.length >= 6) return 'Moderate';
  return 'Weak';
};

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const [enrollment, setEnrollment] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [darkMode, setDarkMode] = useState(true);
  const [passwordTouched, setPasswordTouched] = useState(false);

  useEffect(() => {
    const remembered = localStorage.getItem('rememberedEnrollment');
    if (remembered) {
      setEnrollment(remembered);
      setPassword(remembered);
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (!passwordTouched) {
      setPassword(enrollment);
    }
  }, [enrollment, passwordTouched]);

  const passwordStrength = useMemo(() => getPasswordStrength(password), [password]);

  const showToast = (toastData) => {
    setToast(toastData);
    window.setTimeout(() => setToast(null), 3400);
  };

  const validate = () => {
    const nextErrors = {};
    if (!enrollment.trim()) {
      nextErrors.enrollment = 'Enrollment number is required.';
    } else if (!ENROLLMENT_PATTERN.test(enrollment.trim())) {
      nextErrors.enrollment = 'Enter a valid format: XXBTCSXXX.';
    }
    if (!password.trim()) {
      nextErrors.password = 'Password is required.';
    } else if (password.trim() !== enrollment.trim()) {
      nextErrors.password = 'Password must match the enrollment number.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) {
      showToast({
        title: 'Validation failed',
        message: 'Please fix the highlighted fields to continue.',
      });
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

const user = {
        name: `Student ${enrollment.slice(10, 14)}`,
        enrollment: enrollment.toUpperCase(),
      };

      if (rememberMe) {
        localStorage.setItem('rememberedEnrollment', enrollment);
      } else {
        localStorage.removeItem('rememberedEnrollment');
      }

      localStorage.setItem('token', 'student-demo-token');
      localStorage.setItem('user', JSON.stringify(user));
      onLogin(user);
      showToast({
        title: 'Welcome aboard!',
        message: 'Your credentials are valid. Redirecting to dashboard.',
      });
      window.setTimeout(() => navigate('/dashboard'), 500);
    } catch (error) {
      showToast({
        title: 'Authentication error',
        message: 'Invalid Enrollment Number or Password.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthLayout
        title="Student Progression System"
        subtitle="Log in with your enrollment number and track academic growth with confidence."
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-5">
            <div className="space-y-4">
              <InputField
                id="enrollment"
                label="Enrollment Number"
                type="text"
                value={enrollment}
                onChange={(event) => {
                  setEnrollment(event.target.value.toUpperCase());
                  setPasswordTouched(false);
                }}
placeholder="Example: 0133CI231227"
                autoComplete="username"
                error={errors.enrollment}
                icon={<FaUserAlt className="h-4 w-4" />}
              />

              <InputField
                id="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setPasswordTouched(true);
                }}
                placeholder="Enter your password"
                autoComplete="current-password"
                error={errors.password}
                icon={<FaLock className="h-4 w-4" />}
                endAdornment={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="inline-flex h-9 items-center rounded-full bg-slate-900/80 px-3 text-slate-300 transition hover:bg-slate-800"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
                  </button>
                }
              />

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="inline-flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-400 focus:ring-cyan-300"
                  />
                  Remember Me
                </label>
               {/* <a href="#" className="text-sm text-cyan-300 transition hover:text-cyan-100">
                  Forgot Password?
                </a>
                */}
                <Link
  to="/forgot-password"
  className="text-sm text-cyan-300 transition hover:text-cyan-100"
>
  Forgot Password?
</Link>
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-3xl border border-white/10 bg-slate-900/85 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-300">Password Strength</p>
                <p className="mt-1 text-base font-semibold text-slate-100">{passwordStrength}</p>
              </div>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    passwordStrength === 'Strong'
                      ? 'w-3/4 bg-emerald-400'
                      : passwordStrength === 'Moderate'
                      ? 'w-1/2 bg-amber-400'
                      : 'w-1/4 bg-rose-400'
                  }`}
                />
              </div>
            </div>
            <Button type="submit" loading={loading}>
              {loading ? 'Signing in...' : 'Login with Enrollment'}
            </Button>
          </div>
        </form>
      </AuthLayout>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
};

export default Login;
