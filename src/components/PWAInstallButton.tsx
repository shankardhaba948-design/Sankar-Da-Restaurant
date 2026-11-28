import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../types';
import { translate } from '../i18n/translations';

interface PWAInstallButtonProps {
  language: Language;
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const t = (k: string) => translate(language, k);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          variant === 'header'
            ? 'inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg bg-[#f5c51b] text-[#19321f] font-bold text-xs hover:bg-[#e5b611] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#075b2b] text-white font-semibold text-sm hover:bg-[#097036] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="w-4 h-4" />
        <span>{t('Install App')}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'header'
              ? 'inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[#dce5d7] bg-white text-[#075b2b] font-semibold text-xs hover:bg-[#f3f6ee] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
              : 'inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#dce5d7] bg-white text-[#075b2b] font-semibold text-sm hover:bg-[#f3f6ee] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
          }
        >
          <Smartphone className="w-4 h-4" />
          <span>{t('Install on iOS')}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white border border-[#dce5d7] p-6 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-[#1a241c]">
                  Install on iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-9 h-9 flex items-center justify-center rounded-lg text-[#5d6b5f] hover:bg-[#f3f6ee]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#435246] leading-relaxed">
                1. Tap the <strong>Share</strong> button in Safari toolbar.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#075b2b] text-white text-sm font-semibold hover:bg-[#097036]"
              >
                {t('Close')}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
