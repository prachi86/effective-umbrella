'use client';

import { PricePrediction as Prediction } from '@/types';

interface Props {
  prediction: Prediction;
  route: string;
  currentPrice: number;
}

export default function PricePrediction({ prediction, route, currentPrice }: Props) {
  const { trend, trendPercent, confidence, recommendation, waitDays, reasoning, bestDayToBook, priceFactors } = prediction;

  const projectedPrice = Math.round(currentPrice * (1 + trendPercent / 100));
  const isBookNow = recommendation === 'book_now';

  const trendConfig = {
    increasing: { icon: '↑', color: 'text-red-600', bg: 'bg-red-50', label: 'Rising' },
    decreasing: { icon: '↓', color: 'text-green-600', bg: 'bg-green-50', label: 'Falling' },
    stable:     { icon: '→', color: 'text-gray-600', bg: 'bg-gray-50', label: 'Stable'  },
  }[trend];

  return (
    <div className="rounded-2xl border-2 border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
        <h3 className="font-semibold text-gray-800">
          AI Price Forecast · <span className="text-gray-500 font-normal">{route} · Next 10 Days</span>
        </h3>
      </div>

      <div className="p-5 bg-white space-y-5">
        {/* Recommendation badge */}
        <div
          className={`flex items-center gap-4 p-4 rounded-xl ${
            isBookNow ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'
          }`}
        >
          <span className="text-3xl">{isBookNow ? '🟢' : '⏳'}</span>
          <div>
            <div className={`text-lg font-bold ${isBookNow ? 'text-green-800' : 'text-amber-800'}`}>
              {isBookNow ? 'Book Now' : `Wait ${waitDays} Day${waitDays !== 1 ? 's' : ''}`}
            </div>
            <div className={`text-sm ${isBookNow ? 'text-green-700' : 'text-amber-700'}`}>
              {isBookNow
                ? 'Prices are likely to increase — act now'
                : `Prices may dip — check back ${waitDays === 1 ? 'tomorrow' : `in ${waitDays} days`}`}
            </div>
          </div>
        </div>

        {/* Trend + Confidence row */}
        <div className="grid grid-cols-2 gap-4">
          {/* Trend */}
          <div className={`rounded-xl p-4 ${trendConfig.bg}`}>
            <div className="text-xs text-gray-500 font-medium mb-1">10-Day Trend</div>
            <div className={`text-2xl font-bold ${trendConfig.color}`}>
              {trendConfig.icon} {Math.abs(trendPercent)}%
            </div>
            <div className="text-sm text-gray-600 mt-0.5">{trendConfig.label}</div>
          </div>

          {/* Projected price */}
          <div className="rounded-xl p-4 bg-blue-50">
            <div className="text-xs text-gray-500 font-medium mb-1">Projected in 10 Days</div>
            <div className="text-2xl font-bold text-blue-700">${projectedPrice}</div>
            <div className="text-sm text-gray-600 mt-0.5">vs. current ${currentPrice}</div>
          </div>
        </div>

        {/* Confidence */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">AI Confidence</span>
            <span className="font-semibold text-gray-900">{confidence}%</span>
          </div>
          <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                confidence >= 70 ? 'bg-green-500' : confidence >= 40 ? 'bg-amber-400' : 'bg-red-400'
              }`}
              style={{ width: `${confidence}%` }}
            />
          </div>
          <div className="text-xs text-gray-400 mt-1">
            {confidence >= 70 ? 'High confidence' : confidence >= 40 ? 'Moderate confidence' : 'Low confidence — treat as guidance only'}
          </div>
        </div>

        {/* Reasoning */}
        <div className="bg-blue-50 rounded-xl p-4">
          <div className="text-xs font-semibold text-blue-800 uppercase tracking-wide mb-1">Analysis</div>
          <p className="text-sm text-blue-900 leading-relaxed">{reasoning}</p>
          <div className="mt-2 text-xs font-medium text-blue-700">💡 {bestDayToBook}</div>
        </div>

        {/* Price factors */}
        <div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Key Price Factors</div>
          <ul className="space-y-1">
            {priceFactors.map((factor, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="text-blue-400 mt-0.5">•</span>
                {factor}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
