import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft,
  KeyRound,
  Timer,
} from 'lucide-react';
import {
  verifyAdminPassword,
  getRemainingLockoutSeconds,
} from '../../lib/adminAuth';
import { BrandLogo } from '../common/BrandLogo';

interface AdminLoginGateProps {
  onAuthenticated: () => void;
}

export const AdminLoginGate: React.FC<AdminLoginGateProps> = ({ onAuthenticated }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [lockSeconds, setLockSeconds] = useState<number>(() => getRemainingLockoutSeconds());

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      const rem = getRemainingLockoutSeconds();
      setLockSeconds(rem);
      if (rem <= 0) {
        setErrorMsg(null);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0 || isVerifying) return;

    setIsVerifying(true);
    setErrorMsg(null);
    try {
      const result = await verifyAdminPassword(password);
      if (result.ok) {
        setPassword('');
        onAuthenticated();
      } else {
        setErrorMsg(result.error || 'Authentication failed.');
        if (result.lockedSeconds && result.lockedSeconds > 0) {
          setLockSeconds(result.lockedSeconds);
        }
      }
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D1017] text-[#F7F7F5] flex flex-col justify-between px-4 py-8 sm:px-6">
      {/* Top Return Bar */}
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <BrandLogo variant="light" imgClassName="h-6 sm:h-7 w-auto" />
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-mono text-[#9CA3AF] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Public Site</span>
        </Link>
      </div>

      {/* Centered Security Vault Card */}
      <div className="w-full max-w-md mx-auto my-auto py-12">
        <div className="bg-[#141821] border border-white/10 rounded-[8px] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.75)] overflow-hidden">
          {/* Top Accent Strip */}
          <div className="h-1 w-full bg-gradient-to-r from-[#286BFF] via-[#60A5FA] to-[#286BFF]" />

          <div className="p-7 sm:p-9 space-y-7">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[4px] bg-[#286BFF]/10 border border-[#286BFF]/30 text-[10px] font-mono uppercase tracking-[0.18em] text-[#60A5FA]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Restricted Operations Vault</span>
              </div>

              <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-white">
                AIRGOCABS Admin Console
              </h1>

              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Authorized personnel only. Enter your security passkey to manage fleet pricing, dispatch allocations, and live settings.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="admin-passkey"
                  className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#9CA3AF]"
                >
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="w-3 h-3 text-[#60A5FA]" />
                    <span>Security Passkey</span>
                  </span>
                  <span className="text-[10px] text-[#6B7280]">SHA-256 Verified</span>
                </label>

                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-passkey"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter administrator passkey"
                    disabled={lockSeconds > 0 || isVerifying}
                    autoComplete="current-password"
                    autoFocus
                    required
                    className="w-full bg-[#0B0E14] border border-white/15 focus:border-[#286BFF] focus:ring-1 focus:ring-[#286BFF] rounded-[6px] pl-10 pr-11 py-3 text-sm text-white placeholder-[#4B5563] font-mono tracking-wider focus:outline-none transition-all disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-white transition-colors"
                    aria-label={showPassword ? 'Hide passkey' : 'Show passkey'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {lockSeconds > 0 ? (
                <div className="p-3.5 rounded-[6px] bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-center gap-2.5">
                  <Timer className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
                  <span>
                    Security cooldown active. Retry allowed in{' '}
                    <strong className="font-mono text-white">{lockSeconds}s</strong>.
                  </span>
                </div>
              ) : (
                errorMsg && (
                  <div className="p-3.5 rounded-[6px] bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2.5">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )
              )}

              <button
                type="submit"
                disabled={lockSeconds > 0 || isVerifying || !password.trim()}
                className="w-full py-3.5 rounded-[6px] bg-[#286BFF] hover:bg-[#1E58D8] disabled:bg-[#1F2937] disabled:text-[#6B7280] text-white font-display font-semibold text-xs uppercase tracking-wider transition-all shadow-[0_8px_24px_-6px_rgba(40,107,255,0.45)] flex items-center justify-center gap-2"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{isVerifying ? 'Verifying Credentials...' : 'Unlock Operations Console'}</span>
              </button>
            </form>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-[#6B7280]">
              <span>60-MIN IDLE SESSION TIMEOUT</span>
              <span>BRUTE-FORCE GUARD ON</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <div className="max-w-7xl w-full mx-auto text-center text-[11px] font-mono text-[#4B5563]">
        AIRGOCABS Operations Control • Indore Airport (IDR) & Madhya Pradesh Fleet
      </div>
    </div>
  );
};
