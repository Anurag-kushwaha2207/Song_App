import React, { useState } from 'react';
import { Mail, KeyRound, User, ArrowLeft, CheckCircle2, Sparkles, ShieldCheck } from 'lucide-react';
import { EmailJsService } from '../services/emailJsService';
import { useAuth } from '../contexts/AuthContext';
import { GlowButton } from '../components/common/GlowButton';

interface AuthScreenProps {
  onBack: () => void;
}

type AuthStep = 'email' | 'otp' | 'register';

export const AuthScreen: React.FC<AuthScreenProps> = ({ onBack }) => {
  const { loginWithEmail, loginWithGoogle } = useAuth();
  
  const [step, setStep] = useState<AuthStep>('email');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [name, setName] = useState('Rahul');
  const [language, setLanguage] = useState('en');
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await EmailJsService.sendOtp(email.trim());
      setInfoMsg(res.message);
      setStep('otp');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send OTP code.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode.trim() || otpCode.trim().length < 6) {
      setErrorMsg('Please enter the 6-digit verification code.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    const isValid = EmailJsService.verifyOtp(email, otpCode);

    if (isValid) {
      setStep('register');
      setLoading(false);
    } else {
      setErrorMsg('Invalid or expired OTP code. Try entering demo code 123456.');
      setLoading(false);
    }
  };

  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginWithEmail(email, name);
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full min-h-screen bg-[#0b1326] text-slate-100 flex flex-col justify-between px-5 py-8 max-w-md mx-auto">
      {/* Top Header with Back button */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => {
            if (step === 'otp') setStep('email');
            else if (step === 'register') setStep('otp');
            else onBack();
          }}
          className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="font-['EB_Garamond'] text-xl font-medium text-amber-300">
          Divine Presence
        </span>
        <div className="w-9" />
      </div>

      <div className="flex-1 flex flex-col justify-center my-auto space-y-6">
        {/* STEP 1: ENTER EMAIL */}
        {step === 'email' && (
          <form onSubmit={handleSendOtp} className="space-y-6 animate-fadeIn">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 mx-auto rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center">
                <Mail className="w-7 h-7 text-amber-300" />
              </div>
              <h3 className="font-['EB_Garamond'] text-3xl font-semibold text-amber-100">
                Email OTP Login
              </h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Enter your email address to receive a secure 6-digit one-time password code.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300 text-center">
                {errorMsg}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm focus:border-amber-400 focus:outline-none transition-colors"
                />
                <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
              </div>
            </div>

            <GlowButton type="submit" disabled={loading}>
              {loading ? 'Generating OTP...' : 'Generate OTP'}
            </GlowButton>

            <div className="relative py-2 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10" />
              </div>
              <span className="relative bg-[#0b1326] px-3 text-xs text-slate-500 uppercase">
                Or continue with
              </span>
            </div>

            <GlowButton
              type="button"
              variant="glass"
              onClick={loginWithGoogle}
            >
              <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              Google Account
            </GlowButton>
          </form>
        )}

        {/* STEP 2: VERIFY OTP */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-6 animate-fadeIn">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 mx-auto rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center">
                <KeyRound className="w-7 h-7 text-amber-300" />
              </div>
              <h3 className="font-['EB_Garamond'] text-3xl font-semibold text-amber-100">
                Verify OTP Code
              </h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Sent code to <span className="text-amber-300 font-semibold">{email}</span>.
              </p>
              {infoMsg && (
                <p className="text-xs text-amber-300/80 bg-amber-400/10 p-2 rounded-xl border border-amber-400/20">
                  {infoMsg}
                </p>
              )}
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300 text-center">
                {errorMsg}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">Enter 6-Digit OTP</label>
              <input
                type="text"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="1 2 3 4 5 6"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-center text-xl font-mono tracking-widest text-amber-300 focus:border-amber-400 focus:outline-none"
              />
              <p className="text-[11px] text-slate-400 text-center">
                Demo quick code: <button type="button" onClick={() => setOtpCode('123456')} className="text-amber-300 underline font-mono">123456</button>
              </p>
            </div>

            <GlowButton type="submit" disabled={loading}>
              {loading ? 'Verifying Code...' : 'Verify OTP'}
            </GlowButton>
          </form>
        )}

        {/* STEP 3: REGISTER USER PROFILE */}
        {step === 'register' && (
          <form onSubmit={handleCompleteRegistration} className="space-y-6 animate-fadeIn">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 mx-auto rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center">
                <User className="w-7 h-7 text-amber-300" />
              </div>
              <h3 className="font-['EB_Garamond'] text-3xl font-semibold text-amber-100">
                Sacred Profile Setup
              </h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Personalize your name and spiritual preferences for the app dashboard.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Devotee Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rahul"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Preferred Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:outline-none text-slate-200"
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi (हिंदी)</option>
                  <option value="sa">Sanskrit (संस्कृतम्)</option>
                  <option value="ta">Tamil (தமிழ்)</option>
                  <option value="te">Telugu (తెలుగు)</option>
                </select>
              </div>
            </div>

            <GlowButton type="submit" disabled={loading}>
              {loading ? 'Entering Sanctuary...' : 'Complete Registration & Enter App'}
            </GlowButton>
          </form>
        )}
      </div>

      <div className="text-center text-[11px] text-slate-500 pt-4 border-t border-white/5 flex items-center justify-center gap-1">
        <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
        <span>Secured by EmailJS & Firebase Firestore</span>
      </div>
    </div>
  );
};
