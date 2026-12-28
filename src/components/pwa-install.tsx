'use client';

import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

export function PwaInstall() {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => undefined);
      });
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
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === 'accepted') setInstalled(true);
    setInstallEvent(null);
  }

  if (installed) return null;

  return (
    <div className="pwa-install-wrap">
      {showHelp && (
        <div className="pwa-install-help" role="status">
          <button type="button" className="pwa-install-close" onClick={() => setShowHelp(false)} aria-label="Close">
            <X size={15} />
          </button>
          <strong>Install VORTEX on your phone</strong>
          <p>Open your browser menu, then choose “Install app” or “Add to Home screen”.</p>
          <span>On iPhone: tap Share, then Add to Home Screen.</span>
        </div>
      )}
      <button type="button" className="pwa-install-button" onClick={install}>
        <Download size={16} />
        <span>Install app</span>
      </button>
    </div>
  );
}
