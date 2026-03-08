'use client';

import { PriceAlert } from '@/types';

interface Props {
  alert: PriceAlert;
  onDismiss: () => void;
}

const FREQ_LABELS: Record<string, string> = {
  immediate: 'any price drop',
  significant: '20%+ price drops',
  daily: 'daily digest',
};

export default function AlertConfirmation({ alert, onDismiss }: Props) {
  return (
    <div className="rounded-2xl border-2 border-green-300 bg-green-50 p-5">
      <div className="flex items-start gap-3">
        <span className="text-2xl">✅</span>
        <div className="flex-1">
          <div className="font-semibold text-green-800 text-base">Price alert is active!</div>
          <p className="text-sm text-green-700 mt-1">
            We're tracking <strong>{alert.search.origin} → {alert.search.destination}</strong> on{' '}
            <strong>{alert.search.departDate}</strong>. You'll receive an email at{' '}
            <strong>{alert.email}</strong> for{' '}
            <strong>{FREQ_LABELS[alert.notificationFrequency]}</strong>.
          </p>
          <p className="text-xs text-green-600 mt-2">
            Current baseline: <strong>${alert.baselinePrice}</strong> · Monitoring in the background
          </p>
        </div>
        <button
          onClick={onDismiss}
          className="text-green-600 hover:text-green-800 text-lg font-bold leading-none"
          aria-label="Dismiss"
        >
          ×
        </button>
      </div>
    </div>
  );
}
