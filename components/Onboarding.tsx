'use client';

import { useState } from 'react';
import { UserType, NotificationFrequency } from '@/types';

interface OnboardingProps {
  onComplete: (prefs: { userType: UserType; notificationFrequency: NotificationFrequency }) => void;
}

const USER_TYPES: { id: UserType; label: string; icon: string; description: string }[] = [
  {
    id: 'business',
    label: 'Business Traveler',
    icon: '💼',
    description: 'I travel for work — reliability matters more than price',
  },
  {
    id: 'budget',
    label: 'Budget Traveler',
    icon: '💰',
    description: 'Getting the lowest price is my top priority',
  },
  {
    id: 'frequent',
    label: 'Frequent Flyer',
    icon: '🏅',
    description: 'I care about miles, loyalty perks, and specific airlines',
  },
  {
    id: 'leisure',
    label: 'Leisure Traveler',
    icon: '🌴',
    description: "I travel for fun, I'm somewhat flexible on timing",
  },
];

const NOTIFICATION_OPTIONS: {
  id: NotificationFrequency;
  label: string;
  icon: string;
  description: string;
}[] = [
  {
    id: 'immediate',
    label: 'Any Price Drop',
    icon: '⚡',
    description: 'Notify me the moment prices fall, even slightly',
  },
  {
    id: 'significant',
    label: 'Big Savings Only',
    icon: '🎯',
    description: 'Only contact me when prices drop 20% or more',
  },
  {
    id: 'daily',
    label: 'Daily Digest',
    icon: '📅',
    description: 'One email per day summarizing any changes',
  },
];

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [userType, setUserType] = useState<UserType | null>(null);
  const [frequency, setFrequency] = useState<NotificationFrequency | null>(null);

  function handleUserTypeSelect(type: UserType) {
    setUserType(type);
    setStep(2);
  }

  function handleFrequencySelect(freq: NotificationFrequency) {
    setFrequency(freq);
    if (userType) {
      onComplete({ userType, notificationFrequency: freq });
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-blue-800 to-blue-600 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">✈️</div>
          <h1 className="text-3xl font-bold text-white">FlightWatch</h1>
          <p className="text-blue-200 mt-1">Your AI-powered flight price tracker</p>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-8">
          <div className={`h-2 w-8 rounded-full transition-colors ${step >= 1 ? 'bg-white' : 'bg-white/30'}`} />
          <div className={`h-2 w-8 rounded-full transition-colors ${step >= 2 ? 'bg-white' : 'bg-white/30'}`} />
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-6">
          {step === 1 && (
            <>
              <h2 className="text-xl font-semibold text-gray-900 mb-1">What kind of traveler are you?</h2>
              <p className="text-gray-500 text-sm mb-5">
                This helps us tailor recommendations to what matters most to you.
              </p>
              <div className="grid grid-cols-1 gap-3">
                {USER_TYPES.map((ut) => (
                  <button
                    key={ut.id}
                    onClick={() => handleUserTypeSelect(ut.id)}
                    className="flex items-center gap-4 p-4 rounded-xl border-2 border-gray-100 hover:border-blue-500 hover:bg-blue-50 transition-all text-left group"
                  >
                    <span className="text-2xl">{ut.icon}</span>
                    <div>
                      <div className="font-semibold text-gray-900 group-hover:text-blue-700">{ut.label}</div>
                      <div className="text-sm text-gray-500">{ut.description}</div>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <button
                onClick={() => setStep(1)}
                className="text-sm text-blue-600 hover:text-blue-800 mb-4 flex items-center gap-1"
              >
                ← Back
              </button>
              <h2 className="text-xl font-semibold text-gray-900 mb-1">How should we notify you?</h2>
              <p className="text-gray-500 text-sm mb-5">
                We only email you when it's actually worth your attention.
              </p>
              <div className="grid grid-cols-1 gap-3">
                {NOTIFICATION_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => handleFrequencySelect(opt.id)}
                    className="flex items-center gap-4 p-4 rounded-xl border-2 border-gray-100 hover:border-blue-500 hover:bg-blue-50 transition-all text-left group"
                  >
                    <span className="text-2xl">{opt.icon}</span>
                    <div>
                      <div className="font-semibold text-gray-900 group-hover:text-blue-700">{opt.label}</div>
                      <div className="text-sm text-gray-500">{opt.description}</div>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <p className="text-center text-blue-200 text-xs mt-4">
          You can update these preferences anytime
        </p>
      </div>
    </div>
  );
}
