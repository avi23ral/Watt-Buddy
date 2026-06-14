import { formatDistanceToNow } from 'date-fns';

const THIN = '\u202F'; // narrow no-break space between number and unit

function groupThousands(intStr: string): string {
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/**
 * Canonical ZAR formatter. South African convention: space-separated
 * thousands, e.g. "R 4 888". Negative values render as "-R 2 568".
 * Pass { showUnit: true } to append the monthly unit ("/mo").
 */
export function formatZar(
  value: number,
  opts?: { showUnit?: boolean; unit?: string },
): string {
  const rounded = Math.round(Math.abs(value));
  const sign = value < 0 ? '-' : '';
  const grouped = groupThousands(String(rounded));
  const unit = opts?.showUnit ? opts.unit ?? '/mo' : '';
  return `${sign}R${THIN}${grouped}${unit}`;
}

/** Alias matching the brief's naming. */
export const formatZAR = formatZar;

/** Format a power/energy value with a narrow no-break space: "6 kWp". */
export function formatPower(value: number, unit: string): string {
  const num = value.toLocaleString('en-ZA', { maximumFractionDigits: 1 });
  return `${num}${THIN}${unit}`;
}

export function formatKwh(value: number): string {
  return formatPower(value, 'kWh');
}

export function formatKw(value: number): string {
  return formatPower(value, 'kW');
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
