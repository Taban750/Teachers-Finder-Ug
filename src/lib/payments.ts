// Provider IDs stay empty until a payment integration is selected.
export const PAYMENT_METHODS = [
  { id: 'mtn', label: 'MTN MoMo', provider: null },
  { id: 'airtel', label: 'Airtel Money', provider: null },
  { id: 'card', label: 'Bank card', provider: null },
] as const;

export const DEMO_PAYMENTS_ENABLED = import.meta.env.VITE_ENABLE_DEMO_PAYMENTS === 'true';
