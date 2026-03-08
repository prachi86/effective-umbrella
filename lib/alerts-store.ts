/**
 * In-memory price alert store.
 * In production this should be replaced with a database (Prisma + PostgreSQL/SQLite).
 */

import { PriceAlert } from '@/types';
import { randomUUID } from 'crypto';

// Module-level store persists across requests in dev (single process).
const alerts: Map<string, PriceAlert> = new Map();

export function createAlert(data: Omit<PriceAlert, 'id' | 'createdAt' | 'lastCheckedAt'>): PriceAlert {
  const alert: PriceAlert = {
    ...data,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    lastCheckedAt: new Date().toISOString(),
  };
  alerts.set(alert.id, alert);
  return alert;
}

export function getAllAlerts(): PriceAlert[] {
  return Array.from(alerts.values());
}

export function getAlertById(id: string): PriceAlert | undefined {
  return alerts.get(id);
}

export function updateAlertCheckedAt(id: string, price: number): void {
  const alert = alerts.get(id);
  if (alert) {
    alert.lastCheckedAt = new Date().toISOString();
    alert.baselinePrice = price;
    alerts.set(id, alert);
  }
}

export function deleteAlert(id: string): void {
  alerts.delete(id);
}
