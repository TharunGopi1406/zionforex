import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, User, Phone, KeyRound, ArrowRight } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';

export default function AuthPage() {
  const { verifyCredentials, verifyOtpLogin, registerCustomer } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [step, setStep] = useState('credentials'); // 'credentials' | '2fa'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 2FA state
  const [pendingEmail, setPendingEmail] = useState('');
  const [expectedOtp, setExpectedOtp] = useState('');
  const [otpDelivery, setOtpDelivery] = useState('demo'); // 'email' | 'demo'
  const [otpInput, setOtpInput] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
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

    navigate('/', { replace: true });
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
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
    setStep('2fa');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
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
                  setError('');
                }}
              >
                Create Customer Account
              </button>
            </div>

            {error && <div className="auth-error">{error}</div>}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="auth-form">
                <div>
                  <label className="field-label">Email Address</label>
                  <div className="auth-input-wrap">
                    <Mail size={16} color="#64748b" />
                    <input
                      type="email"
                      required
                      placeholder="name@zionforex.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Password</label>
                  <div className="auth-input-wrap">
                    <Lock size={16} color="#64748b" />
                    <input
                      type="password"
                      required
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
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
                    <User size={16} color="#64748b" />
                    <input
                      type="text"
                      required
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Email Address</label>
                  <div className="auth-input-wrap">
                    <Mail size={16} color="#64748b" />
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Phone Number</label>
                  <div className="auth-input-wrap">
                    <Phone size={16} color="#64748b" />
                    <input
                      type="tel"
                      required
                      placeholder="+91 98XXX XXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Password</label>
                  <div className="auth-input-wrap">
                    <Lock size={16} color="#64748b" />
                    <input
                      type="password"
                      required
                      placeholder="Minimum 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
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
              <ShieldCheck size={20} color="#2563eb" />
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
                <KeyRound size={16} color="#64748b" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="Enter 6-digit OTP"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  style={{ letterSpacing: 4, fontWeight: 700 }}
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
              onClick={() => {
                setStep('credentials');
                setExpectedOtp('');
                setOtpDelivery('demo');
                setOtpInput('');
                setError('');
              }}
            >
              Back to Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}