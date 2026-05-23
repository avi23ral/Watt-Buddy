import { formatDistanceToNow } from 'date-fns';

export function formatZar(value: number): string {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatKwh(value: number): string {
  return `${value.toLocaleString('en-ZA', { maximumFractionDigits: 1 })} kWh`;
}

export function formatKw(value: number): string {
  return `${value.toLocaleString('en-ZA', { maximumFractionDigits: 1 })} kW`;
}

export function formatPercent(value: number): string {
  return `${(value * 100).toLocaleString('en-ZA', { maximumFractionDigits: 0 })}%`;
}

export function formatRelativeTime(dateString: string): string {
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  } catch (e) {
    return dateString;
  }
}
