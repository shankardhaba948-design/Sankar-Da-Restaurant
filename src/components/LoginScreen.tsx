import React, { useState } from 'react';
import { Eye, EyeOff, Languages } from 'lucide-react';
import { Language, UserRole } from '../types';
import { translate } from '../i18n/translations';

interface LoginScreenProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onLogin: (role: UserRole, remember: boolean) => void;
}

const OWNER_MOBILE = '9696021093';

export const LoginScreen: React.FC<LoginScreenProps> = ({
  language,
  onChangeLanguage,
  onLogin,
}) => {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const t = (k: string) => translate(language, k);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = userId.trim();
    const ownerPass = localStorage.getItem('sd_owner_password') || '1234';
    const staffPass = localStorage.getItem('sd_staff_password') || '1234';

    if (id === OWNER_MOBILE && password === ownerPass) {
      setError('');
      onLogin('Owner', remember);
      return;
    }

    if (id === 'staff' && password === staffPass) {
      setError('');
      onLogin('Staff', remember);
      return;
    }

    setError(t('Invalid Login ID or Password. Please try again.'));
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-[#f6f7f4]">
      <div className="w-full max-w-[420px] bg-white border border-[#dce5d7] rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt="Sankar Da Restaurant"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-xl object-cover border border-[#dce5d7]"
            />
            <div>
              <h1 className="text-lg font-bold text-[#075b2b] leading-tight">
                {t('Sankar Da Restaurant')}
              </h1>
              <p className="text-xs text-[#5d6b5f]">
                {t('Pure Veg')} · {t('Restaurant Manager')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChangeLanguage(language === 'en' ? 'hi' : 'en')}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#dce5d7] text-xs font-semibold text-[#243227] hover:bg-[#f3f6ee] transition-colors whitespace-nowrap shrink-0"
          >
            <Languages className="w-4 h-4 text-[#075b2b]" />
            <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
          </button>
        </div>

        <h2 className="text-xl font-bold text-[#1a241c] mb-1">
          {t('Restaurant Manager Login')}
        </h2>
        <p className="text-sm text-[#5d6b5f] mb-6">
          {t('Owner Mobile:')} <span className="font-mono font-semibold text-[#1a241c]">9696021093</span> · {t('Staff Login ID:')} <span className="font-mono font-semibold text-[#1a241c]">staff</span>
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="loginUser"
              className="block text-xs font-semibold text-[#435246] mb-1.5"
            >
              {t('Mobile Number / Staff ID')}
            </label>
            <input
              id="loginUser"
              type="text"
              inputMode="tel"
              autoComplete="username"
              required
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder={t('Owner mobile or Staff ID')}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#dce5d7] bg-[#fafbf9] text-[#1a241c] text-sm focus:bg-white focus:border-[#075b2b] focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="loginPass"
              className="block text-xs font-semibold text-[#435246] mb-1.5"
            >
              {t('Password')}
            </label>
            <div className="relative">
              <input
                id="loginPass"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('Enter Password')}
                className="w-full min-h-[44px] px-3.5 py-2.5 pr-11 rounded-xl border border-[#dce5d7] bg-[#fafbf9] text-[#1a241c] text-sm focus:bg-white focus:border-[#075b2b] focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg text-[#5d6b5f] hover:text-[#1a241c]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-[#243227] cursor-pointer py-1">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="w-4 h-4 accent-[#075b2b] rounded"
            />
            <span>{t('Remember Me (keep logged in next time)')}</span>
          </label>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-[#b83232]">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-[#075b2b] hover:bg-[#097036] text-white font-bold text-sm transition-colors cursor-pointer"
          >
            {t('Login')}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#e8ede5] text-center text-xs text-[#5d6b5f] tabular-nums">
          {t('Owner')}: 9696021093 / 1234 · {t('Staff')}: staff / 1234
        </div>
      </div>
    </div>
  );
};
