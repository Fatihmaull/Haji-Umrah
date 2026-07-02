import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount || 0);
};

export const formatRupiah = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount || 0);
};

export const formatDate = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const calculateStatus = (dibayar, tagihan) => {
  if (!dibayar || dibayar <= 0) return 'Belum Bayar';
  if (dibayar >= tagihan) return 'Lunas';
  return 'Cicilan';
};

export const generateId = (prefix) => {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-NWH-2026-${random}`;
};