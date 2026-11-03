/**
 * @file src/sidepanel/hooks/usePayment.ts
 * @description React hook for checking Pro subscription status.
 */

import { useState, useEffect } from 'react';
import type { ExtensionMessage } from '../../shared/types';

export function usePayment() {
  const [isPro, setIsPro] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chrome.runtime.sendMessage({ action: 'CHECK_PRO_STATUS' } as ExtensionMessage, (res) => {
      if (res?.payload) setIsPro(res.payload.isPro as boolean);
      setLoading(false);
    });
  }, []);

  return { isPro, loading };
}

