'use client';

import React, { useState, useEffect } from 'react';
import { X, Download, Smartphone, Monitor, Tablet } from 'lucide-react';

interface InstallPromptProps {
  onInstall?: () => void;
  onDismiss?: () => void;
  className?: string;
}

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export function InstallPrompt({ onInstall, onDismiss, className = '' }: InstallPromptProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [deviceType, setDeviceType] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [isInstalled, setIsInstalled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if app is already installed
    const checkIfInstalled = () => {
      // Check for standalone mode (iOS)
      if (window.matchMedia('(display-mode: standalone)').matches) {
        setIsInstalled(true);
        return;
      }

      // Check for PWA installation (Android)
      if (navigator.userAgent.includes('wv') ||
          window.matchMedia('(display-mode: standalone)').matches ||
          (window as any).navigator?.standalone === true) {
        setIsInstalled(true);
        return;
      }

      // Check for installation prompt availability
      if (localStorage.getItem('pwa-install-dismissed') === 'true') {
        return;
      }

      setIsInstalled(false);
    };

    // Detect device type
    const detectDeviceType = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      const width = window.innerWidth;

      if (/mobile|android|iphone|ipod/.test(userAgent) || width < 768) {
        setDeviceType('mobile');
      } else if (/ipad|tablet/.test(userAgent) || (width >= 768 && width < 1024)) {
        setDeviceType('tablet');
      } else {
        setDeviceType('desktop');
      }
    };

    // Listen for beforeinstallprompt event (Chrome/Edge)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      console.log('[InstallPrompt] Before install prompt event fired');
      setDeferredPrompt(e as BeforeInstallPromptEvent);

      // Show prompt after a short delay (better UX)
      setTimeout(() => {
        if (!isInstalled) {
          setShowPrompt(true);
        }
      }, 2000);
    };

    // Listen for app installation
    const handleAppInstalled = () => {
      console.log('[InstallPrompt] PWA was installed');
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
    };

    checkIfInstalled();
    detectDeviceType();

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [isInstalled]);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      console.log('[InstallPrompt] No deferred prompt available');
      handleManualInstall();
      return;
    }

    setIsLoading(true);

    try {
      // Show the install prompt
      await deferredPrompt.prompt();

      // Wait for the user's response
      const choiceResult = await deferredPrompt.userChoice;

      console.log('[InstallPrompt] User choice:', choiceResult.outcome);

      if (choiceResult.outcome === 'accepted') {
        onInstall?.();
        setShowPrompt(false);
      } else {
        localStorage.setItem('pwa-install-dismissed', 'true');
      }

      // Clear the deferred prompt
      setDeferredPrompt(null);
    } catch (error) {
      console.error('[InstallPrompt] Installation failed:', error);
      handleManualInstall();
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualInstall = () => {
    // Show manual installation instructions based on device/browser
    const instructions = getManualInstallInstructions();

    // You could show a modal with instructions here
    // For now, we'll just show an alert
    alert(instructions);

    onInstall?.();
  };

  const getManualInstallInstructions = (): string => {
    const userAgent = navigator.userAgent.toLowerCase();

    if (userAgent.includes('safari') && !userAgent.includes('chrome')) {
      // iOS Safari
      return 'To install this app:\n1. Tap the Share button (square with arrow)\n2. Scroll down and tap "Add to Home Screen"\n3. Tap "Add" to confirm';
    } else if (userAgent.includes('chrome')) {
      // Chrome
      if (deviceType === 'mobile') {
        return 'To install this app:\n1. Tap the three dots menu (⋮)\n2. Tap "Add to Home screen"\n3. Tap "Add" to confirm';
      } else {
        return 'To install this app:\n1. Click the three dots menu (⋮)\n2. Click "Install SportApp..."\n3. Click "Install" to confirm';
      }
    } else if (userAgent.includes('firefox')) {
      // Firefox
      return 'To install this app:\n1. Click the three lines menu (☰)\n2. Click "Install SportApp"\n3. Click "Add" to confirm';
    } else if (userAgent.includes('edge')) {
      // Edge
      return 'To install this app:\n1. Click the three dots menu (...)\n2. Click "Apps" > "Install SportApp"\n3. Click "Install" to confirm';
    }

    return 'To install this app, look for an "Install" or "Add to Home Screen" option in your browser menu.';
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-install-dismissed', 'true');
    onDismiss?.();
  };

  const getDeviceIcon = () => {
    switch (deviceType) {
      case 'mobile':
        return <Smartphone className="h-6 w-6" />;
      case 'tablet':
        return <Tablet className="h-6 w-6" />;
      default:
        return <Monitor className="h-6 w-6" />;
    }
  };

  const getInstallText = () => {
    switch (deviceType) {
      case 'mobile':
        return 'Add SportApp to your home screen for quick access';
      case 'tablet':
        return 'Install SportApp for a better tablet experience';
      default:
        return 'Install SportApp as a desktop app for the best experience';
    }
  };

  // Don't show if app is already installed or user dismissed
  if (isInstalled || !showPrompt) {
    return null;
  }

  return (
    <div className={`fixed bottom-4 left-4 right-4 z-50 ${className}`}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 max-w-sm mx-auto">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            {getDeviceIcon()}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
              Install SportApp
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
              {getInstallText()}
            </p>

            <div className="flex gap-2">
              <button
                onClick={handleInstallClick}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    Installing...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    Install
                  </>
                )}
              </button>

              <button
                onClick={handleDismiss}
                className="px-3 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
              >
                Not now
              </button>
            </div>
          </div>

          <button
            onClick={handleDismiss}
            className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            aria-label="Dismiss install prompt"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Hook for managing install prompt state
export function useInstallPrompt() {
  const [canInstall, setCanInstall] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const checkInstallState = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
                           (window as any).navigator?.standalone === true;

      setIsInstalled(isStandalone);
      setCanInstall(!isStandalone && 'serviceWorker' in navigator);
    };

    checkInstallState();

    const handleBeforeInstallPrompt = () => {
      setCanInstall(true);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setCanInstall(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  return {
    canInstall,
    isInstalled,
    isPWASupported: 'serviceWorker' in navigator
  };
}

export default InstallPrompt;