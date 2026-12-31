'use client';

import { useEffect, useState } from 'react';

/** Whether to offer PayGlocal as a second gateway. False until the server says yes. */
export function usePayglocalOption(open: boolean): boolean {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (!open) return;
    const token = localStorage.getItem('token');
    fetch('/api/payment/options', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setAvailable(data?.payglocal === true))
      .catch(() => setAvailable(false));
  }, [open]);
  return available;
}
