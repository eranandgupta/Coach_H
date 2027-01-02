'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import CreatePromoCodeModal from '@/components/admin/CreatePromoCodeModal';
import PromoCodeList, { type PromoCode } from '@/components/admin/PromoCodeList';

interface PromoCodesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clients: { id: number; name: string; email: string }[];
}

/** Promo codes on the coach dashboard: see, create, switch on for sales, delete. */
export default function PromoCodesModal({ open, onOpenChange, clients }: PromoCodesModalProps) {
  const [promoCodes, setPromoCodes] = useState<PromoCode[] | null>(null);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await fetch('/api/admin/promo-codes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token') ?? ''}` },
      });
      if (!res.ok) throw new Error();
      setPromoCodes((await res.json()).promoCodes ?? []);
    } catch {
      setError('Could not load promo codes. Close this and try again.');
    }
  }, []);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[85vh] overflow-y-auto border-white/10 bg-brand-navy text-white sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle>Promo codes</DialogTitle>
          </DialogHeader>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 font-semibold text-snow hover:bg-brand-blue-dark"
          >
            <Plus className="h-4 w-4" /> Create a code
          </button>
          {error ? (
            <p className="text-sm text-red-400">{error}</p>
          ) : promoCodes ? (
            <PromoCodeList promoCodes={promoCodes} onChanged={load} />
          ) : (
            <p className="flex items-center justify-center gap-2 py-10 text-gray-400">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading codes
            </p>
          )}
        </DialogContent>
      </Dialog>
      <CreatePromoCodeModal open={createOpen} onOpenChange={setCreateOpen} onSuccess={load} clients={clients} />
    </>
  );
}
