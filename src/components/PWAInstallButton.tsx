import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { SatinBowIllustration } from './CoquetteMotifs';

interface PWAInstallButtonProps {
  variant?: 'inline' | 'card';
}

export function PWAInstallButton({ variant = 'inline' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    if (variant === 'card') {
      return (
        <button
          type="button"
          onClick={install}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#405C78] text-[#F8F7F2] text-xs font-medium hover:bg-[#2F465E] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Install App</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#405C78] hover:text-[#2F465E] underline underline-offset-4 cursor-pointer whitespace-nowrap"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install App</span>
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
            variant === 'card'
              ? 'inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#DCEBFA] border border-[#8FB5DC] text-[#405C78] text-xs font-medium hover:bg-[#BBD5F0] transition-colors cursor-pointer whitespace-nowrap'
              : 'inline-flex items-center gap-1.5 text-xs font-medium text-[#405C78] hover:text-[#2F465E] underline underline-offset-4 cursor-pointer whitespace-nowrap'
          }
        >
          <Download className="w-3.5 h-3.5" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2F465E]/35 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm bg-[#F8F7F2] border border-[#BBD5F0] rounded-3xl p-6 shadow-stationery space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <SatinBowIllustration className="w-7 h-5" tone="baby" />
                  <h3
                    id="ios-install-title"
                    className="font-serif-editorial text-2xl font-semibold text-[#405C78]"
                  >
                    Install Little Rituals
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-[#637F9D] hover:text-[#2F465E] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-[#DCEBFA]/45 border border-[#BBD5F0] rounded-2xl p-4 space-y-2.5 text-sm text-[#405C78]">
                <p className="flex items-center gap-2">
                  <span className="font-semibold tabular-nums">1.</span>
                  <span>
                    Tap the <strong className="inline-flex items-center gap-1">Share <Share className="w-3.5 h-3.5 inline" /></strong> button in Safari.
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="font-semibold tabular-nums">2.</span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-[#405C78] text-[#F8F7F2] text-sm font-medium hover:bg-[#2F465E] transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
