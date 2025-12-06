import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function formatPhoneNumber(phone: string | null | undefined): string {
  if (!phone) return '—';
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  // Format as (XX) XXXXX-XXXX for Brazilian format
  if (cleaned.length === 11) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
  }
  // Fallback to original if format doesn't match
  return phone;
}

export function getInitials(name: string): string {
  if (!name) return '??';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0]?.slice(0, 2).toUpperCase();
  }
  return (parts[0]?.[0] + parts.at(-1)?.[0]).toUpperCase();
}
