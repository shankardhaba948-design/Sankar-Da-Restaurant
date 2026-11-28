import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Language, UserRole } from '../types';
import { translate } from '../i18n/translations';

interface PasswordModalProps {
  role: UserRole;
  language: Language;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export const PasswordModal: React.FC<PasswordModalProps> = ({
  role,
  language,
  onClose,
  onSuccess,
}) => {
  const [current, setCurrent] = useState('');
  const [nextPass, setNextPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [error, setError] = useState('');

  const t = (k: string) => translate(language, k);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const key = role === 'Owner' ? 'sd_owner_password' : 'sd_staff_password';
    const expected = localStorage.getItem(key) || '1234';

    if (current !== expected) {
      setError(t('Current password is incorrect'));
      return;
    }
    if (nextPass.length < 4) {
      setError(t('Password must be at least 4 characters'));
      return;
    }
    if (confirmPass !== nextPass) {
      setError(t('Passwords do not match'));
      return;
    }

    localStorage.setItem(key, nextPass);
    onSuccess(t('Password updated successfully'));
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-[#dce5d7] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#1a241c]">
            {t('Change Password')} · {t(role)}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[#5d6b5f] hover:bg-[#f3f6ee]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#435246] mb-1">
              {t('Current Password')}
            </label>
            <input
              type="password"
              required
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#435246] mb-1">
              {t('New Password (min 4 characters)')}
            </label>
            <input
              type="password"
              required
              value={nextPass}
              onChange={(e) => setNextPass(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#435246] mb-1">
              {t('Confirm New Password')}
            </label>
            <input
              type="password"
              required
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#dce5d7] text-sm"
            />
          </div>

          {error && (
            <p className="text-xs font-semibold text-[#b83232] bg-red-50 border border-red-200 rounded-lg p-2.5">
              {error}
            </p>
          )}

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-[#dce5d7] text-sm font-semibold text-[#435246] hover:bg-[#f3f6ee]"
            >
              {t('Cancel')}
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#075b2b] text-white text-sm font-bold hover:bg-[#097036]"
            >
              {t('Save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
