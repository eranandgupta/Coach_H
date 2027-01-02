'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

interface Client {
  id: number;
  name: string;
  email: string;
}

interface CreatePromoCodeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  clients: Client[];
}

// Must match SubscriptionPlan names (lib/pricing.ts), which is what checkout sends.
const APPLICABLE_PLANS = [
  'Kickstart Plan',
  'Consistency Plan',
  'Strength Plan',
  'Mastery Plan',
  'Rehabilitation Plan',
  'Home Workout',
  'Couple Strength',
  'Couple Mastery',
  'Couple Home Workout Plan',
  'Couple Rehabilitation Plan',
  'Elite 1:1 - 1 Month (24 Sessions)',
  'Elite 1:1 - 1 Month (12 Sessions)',
  'Elite 1:1 - 3 Months (72 Sessions)',
  'Elite 1:1 - 3 Months (36 Sessions)',
  'Elite 1:1 Couple - 1 Month (12 Sessions)',
  'Elite 1:1 Couple - 1 Month (24 Sessions)',
  'Elite 1:1 Couple - 3 Months (36 Sessions)',
  'Elite 1:1 Couple - 3 Months (72 Sessions)',
];

export default function CreatePromoCodeModal({
  open,
  onOpenChange,
  onSuccess,
  clients,
}: CreatePromoCodeModalProps) {
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('');
  const [discountValue, setDiscountValue] = useState('');
  const [maxUses, setMaxUses] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [description, setDescription] = useState('');
  const [targetClient, setTargetClient] = useState('');
  const [applicablePlans, setApplicablePlans] = useState<string[]>([]);
  const [broadcast, setBroadcast] = useState(true);
  const [worksInSales, setWorksInSales] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function generateCode() {
    // No O/0 or I/1/L: customers misread them when typing the code.
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCode(result);
  }

  function handlePlanToggle(plan: string) {
    setApplicablePlans((prev) =>
      prev.includes(plan)
        ? prev.filter((p) => p !== plan)
        : [...prev, plan]
    );
  }

  function resetForm() {
    setCode('');
    setDiscountType('');
    setDiscountValue('');
    setMaxUses('');
    setExpiryDate('');
    setDescription('');
    setTargetClient('');
    setApplicablePlans([]);
    setBroadcast(true);
    setWorksInSales(true);
    setError('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');

      const body: Record<string, unknown> = {
        code,
        discountType,
        discountValue: Number(discountValue),
        applicablePlans,
      };

      if (maxUses) body.maxUses = Number(maxUses);
      if (expiryDate) body.expiryDate = expiryDate;
      if (description) body.description = description;
      if (targetClient && targetClient !== 'all') body.targetUserId = Number(targetClient);
      body.broadcast = broadcast;
      body.worksInSales = worksInSales;

      const res = await fetch('/api/admin/promo-codes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || data.error || 'Failed to create promo code');
        return;
      }

      resetForm();
      onSuccess();
      onOpenChange(false);
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) resetForm();
        onOpenChange(value);
      }}
    >
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Promo Code</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">Code *</Label>
            <div className="flex gap-2">
              <Input
                id="code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                placeholder="Enter promo code"
                required
              />
              <Button
                type="button"
                variant="outline"
                onClick={generateCode}
                className="shrink-0"
              >
                Auto-generate
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="discountType">Discount Type</Label>
            <Select value={discountType} onValueChange={setDiscountType} required>
              <SelectTrigger id="discountType">
                <SelectValue placeholder="Select discount type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="percentage">Percentage</SelectItem>
                <SelectItem value="fixed">Fixed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="discountValue">Discount Value *</Label>
            <Input
              id="discountValue"
              type="number"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              placeholder={discountType === 'percentage' ? 'e.g. 20' : 'e.g. 500'}
              required
              min={1}
              max={discountType === 'percentage' ? 99 : undefined}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxUses">Max Uses</Label>
            <Input
              id="maxUses"
              type="number"
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
              placeholder="Leave empty for unlimited"
              min={1}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="expiryDate">Expiry Date</Label>
            <Input
              id="expiryDate"
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="targetClient">Target Client</Label>
            <Select
              value={targetClient}
              onValueChange={(value) => {
                setTargetClient(value);
                // Picking a specific person implies a private code — default it off.
                // Choosing "All Clients" restores the public default.
                setBroadcast(value === '' || value === 'all');
              }}
            >
              <SelectTrigger id="targetClient">
                <SelectValue placeholder="All Clients" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Clients</SelectItem>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={String(client.id)}>
                    {client.name} ({client.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <div className="flex items-start space-x-2">
              <Checkbox
                id="worksInSales"
                checked={worksInSales}
                onCheckedChange={(value) => setWorksInSales(value === true)}
                className="mt-0.5"
              />
              <div className="space-y-0.5">
                <Label htmlFor="worksInSales" className="text-sm font-medium cursor-pointer">
                  Works during sales
                </Label>
                <p className="text-xs text-gray-400">
                  The code comes off the sale price, so the client gets both discounts. Uncheck to
                  block it while a sale is running.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <div className="flex items-start space-x-2">
              <Checkbox
                id="broadcast"
                checked={broadcast}
                onCheckedChange={(value) => setBroadcast(value === true)}
                className="mt-0.5"
              />
              <div className="space-y-0.5">
                <Label htmlFor="broadcast" className="text-sm font-medium cursor-pointer">
                  Broadcast on the announcement bar
                </Label>
                <p className="text-xs text-gray-400">
                  Show this code publicly in the scrolling announcement bar. Uncheck for a private
                  code you share only with a specific person.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Applicable Plans</Label>
            <div className="space-y-2">
              {APPLICABLE_PLANS.map((plan) => (
                <div key={plan} className="flex items-center space-x-2">
                  <Checkbox
                    id={`plan-${plan}`}
                    checked={applicablePlans.includes(plan)}
                    onCheckedChange={() => handlePlanToggle(plan)}
                  />
                  <Label
                    htmlFor={`plan-${plan}`}
                    className="text-sm font-normal cursor-pointer"
                  >
                    {plan}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                resetForm();
                onOpenChange(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !code || !discountType || !discountValue}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? 'Creating...' : 'Create Promo Code'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
