export const formatCurrency = (number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(number || 0);
};

export const formatRupiah = (number) => {
  if (!number && number !== 0) return 'Rp0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(number);
};

export const formatDate = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const calculateConversionRate = (leads, conversions) => {
  if (!leads || leads === 0) return 0;
  return ((conversions / leads) * 100).toFixed(1);
};

export const calculateDaysInStage = (startDate) => {
  if (!startDate) return 0;
  const start = new Date(startDate);
  const now = new Date();
  const diffTime = Math.abs(now - start);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const getStatusColor = (status) => {
  const map = {
    'Done': 'bg-emerald-500/10 text-emerald-600 border-emerald-200',
    '✅': 'bg-emerald-500/10 text-emerald-600 border-emerald-200',
    'In Progress': 'bg-blue-500/10 text-blue-600 border-blue-200',
    'Pending': 'bg-amber-500/10 text-amber-600 border-amber-200',
    '⏳': 'bg-amber-500/10 text-amber-600 border-amber-200',
    'Dibatalkan': 'bg-red-500/10 text-red-600 border-red-200',
    '❌': 'bg-red-500/10 text-red-600 border-red-200',
  };
  return map[status] || 'bg-slate-100 text-slate-600 border-slate-200';
};

export const getStageIcon = (stage) => {
  const map = {
    'LEAD': '🎯',
    'INQUIRY': '💬',
    'QUOTATION': '📄',
    'BOOKING': '🤝',
    'AKAD': '✍️',
    'BERANGKAT': '✈️',
    'PULANG': '🏠',
    'Pendaftaran': '📝',
    'Cicilan': '💳',
    'Persiapan': '🎒',
    'Ibadah': '🕋'
  };
  return map[stage] || '📌';
};

export const calculateProgress = (current, total) => {
  if (!total || total === 0) return 0;
  const raw = (current / total) * 100;
  return Math.min(Math.max(raw, 0), 100).toFixed(0);
};