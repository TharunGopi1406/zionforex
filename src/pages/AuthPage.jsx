import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Mail,
  User,
  Phone,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useApp } from '../shared/context/AppContext';
import { api } from '../shared/services/api';

export default function AuthPage() {
  const { verifyCredentials, verifyOtpLogin, registerCustomer } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [mode, setMode] = useState(
    searchParams.get('mode') === 'register' ? 'register' : 'login'
  ); // 'login' | 'register'
  // 'credentials' | '2fa' | 'forgot-email' | 'forgot-otp' | 'forgot-new-password'
  const [step, setStep] = useState('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 2FA & Forgot Password OTP state
  const [pendingEmail, setPendingEmail] = useState('');
  const [expectedOtp, setExpectedOtp] = useState('');
  const [otpDelivery, setOtpDelivery] = useState('demo'); // 'email' | 'demo'
  const [otpInput, setOtpInput] = useState('');

  // Forgot Password reset state
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const resetToLogin = (prefillEmail = '', successMessage = '') => {
    setMode('login');
    setStep('credentials');
    if (prefillEmail) setEmail(prefillEmail);
    setPassword('');
    setShowPassword(false);
    setPendingEmail('');
    setExpectedOtp('');
    setOtpDelivery('demo');
    setOtpInput('');
    setResetToken('');
    setNewPassword('');
    setConfirmPassword('');
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setError('');
    setNotice(successMessage);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    const res = await verifyCredentials(email, password);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setPendingEmail(res.email);
    setExpectedOtp(res.otpCode || '');
    setOtpDelivery(res.delivery || (res.otpCode ? 'demo' : 'email'));
    setOtpInput('');
    setShowPassword(false);
    setStep('2fa');
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await verifyOtpLogin(pendingEmail, otpInput);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!fullName.trim() || !email.trim() || !phone.trim() || password.length < 6) {
      setError('Please complete all fields (password must be at least 6 characters).');
      return;
    }

    setSubmitting(true);
    const res = await registerCustomer({ full_name: fullName, email, phone, password });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setPendingEmail(res.email);
    setExpectedOtp(res.otpCode || '');
    setOtpDelivery(res.delivery || (res.otpCode ? 'demo' : 'email'));
    setOtpInput('');
    setShowPassword(false);
    setStep('2fa');
  };

  const sendResetOtp = async (targetEmail) => {
    setError('');
    setNotice('');
    const cleanTarget = String(targetEmail || '').trim().toLowerCase();
    if (!cleanTarget) {
      setError('Please enter your registered email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.forgotPassword(cleanTarget);
      setPendingEmail(res.email || cleanTarget);
      setExpectedOtp(res.demo_otp || '');
      setOtpDelivery(res.delivery || (res.demo_otp ? 'demo' : 'email'));
      setOtpInput('');
      setStep('forgot-otp');
      if (step === 'forgot-otp') {
        setNotice('A new 6-digit reset code has been generated.');
      }
    } catch (err) {
      setError(err.message || 'Could not send reset code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotEmailSubmit = async (e) => {
    e.preventDefault();
    await sendResetOtp(forgotEmail);
  };

  const handleVerifyResetOtp = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (otpInput.length !== 6) {
      setError('Please enter the 6-digit code sent to your email.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.verifyResetOtp(pendingEmail, otpInput);
      setResetToken(res.resetToken);
      setOtpInput('');
      setExpectedOtp('');
      setStep('forgot-new-password');
    } catch (err) {
      setError(err.message || 'Invalid or expired reset code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await api.resetPassword(resetToken, newPassword);
      resetToLogin(
        pendingEmail,
        'Password updated successfully! Sign in with your new password.'
      );
    } catch (err) {
      setError(err.message || 'Could not reset password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const successBoxStyle = {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 8,
    background: '#dcfce7',
    border: '1px solid #bbf7d0',
    color: '#166534',
    padding: '10px 12px',
    borderRadius: 9,
    fontSize: 12.5,
    fontWeight: 500,
    marginBottom: 12,
  };

  const linkBtnStyle = {
    background: 'transparent',
    border: 'none',
    color: '#2563eb',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
    padding: 0,
  };

  const eyeBtnStyle = {
    background: 'transparent',
    border: 'none',
    color: '#64748b',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
    flexShrink: 0,
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link
          to="/"
          style={{
            display: 'inline-block',
            fontSize: 12.5,
            fontWeight: 600,
            color: '#2563eb',
            marginBottom: 14,
          }}
        >
          ← Back to Home
        </Link>

        <div className="auth-brand">
          <div className="brand-logo" style={{ width: 44, height: 44, fontSize: 20 }}>
            ZF
          </div>
          <div>
            <h1 style={{ fontSize: 22, color: '#0f172a' }}>Zion Forex</h1>
            <p style={{ fontSize: 12.5, color: '#64748b' }}>Integrated Forex Management System</p>
          </div>
        </div>

        {step === 'credentials' && (
          <>
            <div className="calc-tabs" style={{ marginBottom: 20 }}>
              <button
                type="button"
                className={'calc-tab ' + (mode === 'login' ? 'active' : '')}
                onClick={() => {
                  setMode('login');
                  setShowPassword(false);
                  setError('');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={'calc-tab ' + (mode === 'register' ? 'active' : '')}
                onClick={() => {
                  setMode('register');
                  setShowPassword(false);
                  setError('');
                  setNotice('');
                }}
              >
                Create Customer Account
              </button>
            </div>

            {notice && (
              <div style={successBoxStyle}>
                <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{notice}</span>
              </div>
            )}

            {error && <div className="auth-error">{error}</div>}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="auth-form">
                <div>
                  <label className="field-label">Email Address</label>
                  <div className="auth-input-wrap">
                    <Mail size={16} color="#64748b" style={{ flexShrink: 0 }} />
                    <input
                      type="email"
                      required
                      placeholder="name@zionforex.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={{ minWidth: 0 }}
                    />
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 5,
                    }}
                  >
                    <label className="field-label" style={{ marginBottom: 0 }}>
                      Password
                    </label>
                    <button
                      type="button"
                      style={linkBtnStyle}
                      onClick={() => {
                        setForgotEmail(email.trim());
                        setShowPassword(false);
                        setError('');
                        setNotice('');
                        setStep('forgot-email');
                      }}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="auth-input-wrap">
                    <Lock size={16} color="#64748b" style={{ flexShrink: 0 }} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{ minWidth: 0 }}
                    />
                    <button
                      type="button"
                      style={eyeBtnStyle}
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary"
                  style={{ width: '100%', padding: 12 }}
                >
                  {submitting ? 'Verifying...' : 'Continue'} <ArrowRight size={16} />
                </button>

                <p className="auth-hint">
                  Protected by Role-Based Access Control & Two-Factor Authentication. Your dashboard
                  loads automatically based on your account.
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="auth-form">
                <div>
                  <label className="field-label">Full Name</label>
                  <div className="auth-input-wrap">
                    <User size={16} color="#64748b" style={{ flexShrink: 0 }} />
                    <input
                      type="text"
                      required
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      style={{ minWidth: 0 }}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Email Address</label>
                  <div className="auth-input-wrap">
                    <Mail size={16} color="#64748b" style={{ flexShrink: 0 }} />
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={{ minWidth: 0 }}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Phone Number</label>
                  <div className="auth-input-wrap">
                    <Phone size={16} color="#64748b" style={{ flexShrink: 0 }} />
                    <input
                      type="tel"
                      required
                      placeholder="+91 98XXX XXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      style={{ minWidth: 0 }}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Password</label>
                  <div className="auth-input-wrap">
                    <Lock size={16} color="#64748b" style={{ flexShrink: 0 }} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Minimum 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{ minWidth: 0 }}
                    />
                    <button
                      type="button"
                      style={eyeBtnStyle}
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary"
                  style={{ width: '100%', padding: 12 }}
                >
                  {submitting ? 'Creating Account...' : 'Register & Continue'} <ArrowRight size={16} />
                </button>
              </form>
            )}
          </>
        )}

        {step === '2fa' && (
          <form onSubmit={handleVerifyOtp} className="auth-form">
            <div className="otp-info-box">
              <ShieldCheck size={20} color="#2563eb" style={{ flexShrink: 0 }} />
              <div>
                <strong>Two-Factor Verification</strong>
                <p style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                  {otpDelivery === 'email'
                    ? <>Enter the 6-digit security code emailed to <b>{pendingEmail}</b>.</>
                    : <>Enter the 6-digit security code for <b>{pendingEmail}</b>.</>}
                </p>
              </div>
            </div>

            {otpDelivery === 'email' ? (
              <div
                style={{
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  color: '#1e40af',
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontSize: 12.5,
                  textAlign: 'center',
                }}
              >
                Verification code sent! Check your inbox (and spam folder) for an email from{' '}
                <strong>Zion Forex Security</strong>.
              </div>
            ) : (
              expectedOtp && (
                <div className="otp-demo-pill">
                  Demo 2FA Code: <strong>{expectedOtp}</strong>
                </div>
              )
            )}

            {error && <div className="auth-error">{error}</div>}

            <div>
              <label className="field-label">6-Digit Code</label>
              <div className="auth-input-wrap">
                <KeyRound size={16} color="#64748b" style={{ flexShrink: 0 }} />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="Enter 6-digit OTP"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  style={{ letterSpacing: 4, fontWeight: 700, minWidth: 0 }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{ width: '100%', padding: 12 }}
            >
              {submitting ? 'Verifying OTP...' : 'Verify & Enter Dashboard'}
            </button>

            <button
              type="button"
              className="btn-outline"
              onClick={() => resetToLogin(pendingEmail)}
            >
              Back to Sign In
            </button>
          </form>
        )}

        {step === 'forgot-email' && (
          <form onSubmit={handleForgotEmailSubmit} className="auth-form">
            <div className="otp-info-box">
              <KeyRound size={20} color="#2563eb" style={{ flexShrink: 0 }} />
              <div>
                <strong>Reset Your Password</strong>
                <p style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                  Enter your registered email address and we&apos;ll send you a 6-digit verification
                  code to reset your password.
                </p>
              </div>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <div>
              <label className="field-label">Registered Email Address</label>
              <div className="auth-input-wrap">
                <Mail size={16} color="#64748b" style={{ flexShrink: 0 }} />
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  style={{ minWidth: 0 }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{ width: '100%', padding: 12 }}
            >
              {submitting ? 'Sending Code...' : 'Send Reset Code'} <ArrowRight size={16} />
            </button>

            <button
              type="button"
              className="btn-outline"
              onClick={() => resetToLogin(forgotEmail)}
            >
              Back to Sign In
            </button>
          </form>
        )}

        {step === 'forgot-otp' && (
          <form onSubmit={handleVerifyResetOtp} className="auth-form">
            <div className="otp-info-box">
              <ShieldCheck size={20} color="#2563eb" style={{ flexShrink: 0 }} />
              <div>
                <strong>Verify Reset Code</strong>
                <p style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                  {otpDelivery === 'email'
                    ? <>Enter the 6-digit password reset code sent to <b>{pendingEmail}</b>.</>
                    : <>Enter the 6-digit password reset code for <b>{pendingEmail}</b>.</>}
                </p>
              </div>
            </div>

            {otpDelivery === 'email' ? (
              <div
                style={{
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  color: '#1e40af',
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontSize: 12.5,
                  textAlign: 'center',
                }}
              >
                Reset code sent! Check your inbox (and spam folder) for an email from{' '}
                <strong>Zion Forex Security</strong>.
              </div>
            ) : (
              expectedOtp && (
                <div className="otp-demo-pill">
                  Demo Reset Code: <strong>{expectedOtp}</strong>
                </div>
              )
            )}

            {notice && (
              <div style={successBoxStyle}>
                <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{notice}</span>
              </div>
            )}

            {error && <div className="auth-error">{error}</div>}

            <div>
              <label className="field-label">6-Digit Reset Code</label>
              <div className="auth-input-wrap">
                <KeyRound size={16} color="#64748b" style={{ flexShrink: 0 }} />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="Enter 6-digit code"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  style={{ letterSpacing: 4, fontWeight: 700, minWidth: 0 }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{ width: '100%', padding: 12 }}
            >
              {submitting ? 'Verifying...' : 'Verify Code'} <ArrowRight size={16} />
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                style={linkBtnStyle}
                disabled={submitting}
                onClick={() => sendResetOtp(pendingEmail)}
              >
                Resend code
              </button>
              <button
                type="button"
                style={{ ...linkBtnStyle, color: '#64748b' }}
                onClick={() => {
                  setError('');
                  setNotice('');
                  setStep('forgot-email');
                }}
              >
                Change email
              </button>
            </div>
          </form>
        )}

        {step === 'forgot-new-password' && (
          <form onSubmit={handleResetPasswordSubmit} className="auth-form">
            <div className="otp-info-box">
              <Lock size={20} color="#2563eb" style={{ flexShrink: 0 }} />
              <div>
                <strong>Create New Password</strong>
                <p style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                  Code verified for <b>{pendingEmail}</b>. Choose a new password (min 6 characters).
                </p>
              </div>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <div>
              <label className="field-label">New Password</label>
              <div className="auth-input-wrap">
                <Lock size={16} color="#64748b" style={{ flexShrink: 0 }} />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  style={{ minWidth: 0 }}
                />
                <button
                  type="button"
                  style={eyeBtnStyle}
                  onClick={() => setShowNewPassword((v) => !v)}
                  aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                  title={showNewPassword ? 'Hide password' : 'Show password'}
                >
                  {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="field-label">Confirm New Password</label>
              <div className="auth-input-wrap">
                <Lock size={16} color="#64748b" style={{ flexShrink: 0 }} />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={{ minWidth: 0 }}
                />
                <button
                  type="button"
                  style={eyeBtnStyle}
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  title={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{ width: '100%', padding: 12 }}
            >
              {submitting ? 'Updating Password...' : 'Update Password'}
            </button>

            <button
              type="button"
              className="btn-outline"
              onClick={() => resetToLogin(pendingEmail)}
            >
              Cancel & Back to Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}