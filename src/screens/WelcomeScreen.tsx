import React from 'react';
import { Mail, Sparkles, Flower2, ChevronRight } from 'lucide-react';
import { GlowButton } from '../components/common/GlowButton';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onContinueEmail: () => void;
  onGuestAccess: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onGetStarted,
  onContinueEmail,
  onGuestAccess
}) => {
  return (
    <div className="relative w-full min-h-screen bg-[#0b1326] text-slate-100 flex flex-col justify-between px-5 py-8 overflow-hidden max-w-md mx-auto">
      {/* Background glow Orbs */}
      <div className="absolute -top-20 -right-20 w-80 h-80 bg-purple-900/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-amber-400/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Header */}
      <div className="relative z-10 text-center mt-6 animate-fadeIn">
        <div className="flex justify-center mb-5">
          <div className="w-16 h-16 rounded-full bg-[#171f33]/60 backdrop-blur-xl border border-white/10 flex items-center justify-center shadow-[0_0_25px_rgba(242,202,80,0.2)]">
            <Flower2 className="w-8 h-8 text-amber-300" />
          </div>
        </div>
        <h2 className="font-['EB_Garamond'] text-3xl sm:text-4xl text-amber-100 font-medium mb-2">
          Connect with the Divine
        </h2>
        <p className="font-['Plus_Jakarta_Sans'] text-sm text-slate-400 max-w-[280px] mx-auto leading-relaxed">
          A sanctuary for your daily spiritual reflection, IoT prayer detection, and peace.
        </p>
      </div>

      {/* Visual Anchor - Lotus Image Card */}
      <div className="relative flex-grow flex items-center justify-center py-6">
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full overflow-hidden border border-white/10 shadow-2xl group">
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1326] via-transparent to-transparent z-10" />
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDl_WKCN2yyIilgmXRIJAFiiQqc3MnjuK518rBRXX944Go7tgI3pb2D5ayC_jBDW0PhV8yytyyZKa1W16KfxvWoPD1zHjvlWt9REdeVLODQkmlOj5L0OmglH_MJdvwhhDf01gJjydY6f1lMgSAHf-XRF53zPewn9zlUEP78QC6fUlSVaJWjdBuXaAOB5vF_6Xi2veixxFWqq3oI2eE16g4HGdkYspBwLJlmx3CbIBkBQeBiYvVjfYXj"
            alt="Glowing lotus flower in meditative temple waters"
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
          />
        </div>
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-[110%] h-[110%] bg-amber-400/5 blur-3xl rounded-full" />
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="relative z-10 space-y-3">
        <GlowButton onClick={onGetStarted} variant="primary">
          <span>Get Started</span>
          <ChevronRight className="w-4 h-4 ml-1" />
        </GlowButton>

        <GlowButton onClick={onContinueEmail} variant="glass">
          <Mail className="w-4 h-4 mr-1 text-amber-300" />
          <span>Continue with Email OTP</span>
        </GlowButton>

        <button
          onClick={onGuestAccess}
          className="w-full text-center text-xs text-amber-300/80 hover:text-amber-300 font-medium py-2 transition-colors"
        >
          Explore as Demo Guest Devotee →
        </button>

        <p className="text-center text-[11px] text-slate-500 px-6 pt-2">
          By continuing, you agree to our Terms of Service and Privacy Policy. Inclusive design representing all spiritual traditions.
        </p>
      </div>
    </div>
  );
};
