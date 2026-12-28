'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { Download, X } from 'lucide-react';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

export function PwaInstall() {
  const locale = useLocale();
  const ar = locale === 'ar';
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [installed, setInstalled] = useState(false);

  const copy = ar
    ? {
        install: 'تثبيت التطبيق',
        close: 'إغلاق',
        title: 'ثبّت VORTEX على هاتفك',
        android: 'افتح قائمة المتصفح، ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».',
        iphone: 'على iPhone: اضغط «مشاركة»، ثم «إضافة إلى الشاشة الرئيسية».',
      }
    : {
        install: 'Install app',
        close: 'Close',
        title: 'Install VORTEX on your phone',
        android: 'Open your browser menu, then choose “Install app” or “Add to Home screen”.',
        iphone: 'On iPhone: tap Share, then Add to Home Screen.',
      };

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
      setShowHelp(false);
    };

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function install() {
    if (!installEvent) {
      setShowHelp((value) => !value);
      return;
    }

    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === 'accepted') setInstalled(true);
      setInstallEvent(null);
    } catch {
      setShowHelp(true);
      setInstallEvent(null);
    }
  }

  if (installed) return null;

  return (
    <div className="pwa-install-wrap">
      {showHelp && (
        <div className="pwa-install-help" role="status">
          <button
            type="button"
            className="pwa-install-close"
            onClick={() => setShowHelp(false)}
            aria-label={copy.close}
          >
            <X size={15} />
          </button>
          <strong>{copy.title}</strong>
          <p>{copy.android}</p>
          <span>{copy.iphone}</span>
        </div>
      )}
      <button
        type="button"
        className="pwa-install-button"
        onClick={install}
        aria-label={copy.install}
      >
        <Download size={16} />
        <span>{copy.install}</span>
      </button>
    </div>
  );
}
