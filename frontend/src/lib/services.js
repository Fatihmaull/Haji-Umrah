import pb from '@/lib/pocketbaseClient';
import { toast } from 'sonner';

export const storageService = {
  getItem: (key) => JSON.parse(localStorage.getItem(key) || 'null'),
  setItem: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
  removeItem: (key) => localStorage.removeItem(key),
  clearAll: () => localStorage.clear()
};

// Exponential backoff retry mechanism
const fetchWithRetry = async (fn, retries = 3, delay = 1000) => {
  try {
    return await fn();
  } catch (error) {
    if (retries <= 0) throw error;
    console.warn(`API call failed, retrying in ${delay}ms... (${retries} retries left)`);
    await new Promise(res => setTimeout(res, delay));
    return fetchWithRetry(fn, retries - 1, delay * 2);
  }
};

// Creates a structured response that behaves like an array for backward compatibility
const createStructuredResponse = (dataArray, error = null, isFromCache = false) => {
  const result = Object.assign([...dataArray], { data: dataArray, error, isFromCache });
  return result;
};

// Generic handler for fetching collections with cache fallback
const handleGetCollection = async (collectionName) => {
  try {
    const records = await fetchWithRetry(() => 
      pb.collection(collectionName).getFullList({ sort: '-created', $autoCancel: false })
    );
    // Update cache
    storageService.setItem(collectionName, records);
    return createStructuredResponse(records, null, false);
  } catch (error) {
    console.error(`[Service Error] Failed to fetch ${collectionName}:`, error.message);
    const cachedData = storageService.getItem(collectionName);
    
    if (cachedData && cachedData.length > 0) {
      toast.info(`Koneksi bermasalah. Menggunakan data offline untuk ${collectionName.replace('nwh_', '')}.`);
      return createStructuredResponse(cachedData, null, true);
    }
    
    toast.error(`Gagal memuat data ${collectionName.replace('nwh_', '')}. Coba lagi nanti.`);
    return createStructuredResponse([], error.message, false);
  }
};

// Generic handler for mutations
const handleMutation = async (collectionName, action, data = null, id = null) => {
  try {
    let result;
    if (action === 'create') result = await pb.collection(collectionName).create(data, { $autoCancel: false });
    if (action === 'update') result = await pb.collection(collectionName).update(id, data, { $autoCancel: false });
    if (action === 'delete') { await pb.collection(collectionName).delete(id, { $autoCancel: false }); result = true; }
    
    // In a real scenario, we'd also invalidate/update cache here.
    return { data: result, error: null };
  } catch (error) {
    console.error(`[Mutation Error] ${action} on ${collectionName} failed:`, error.message);
    
    // Offline simulation for showcase (fallback to localStorage mutations)
    toast.info(`Mode offline aktif. Perubahan disimpan secara lokal.`);
    let cache = storageService.getItem(collectionName) || [];
    if (action === 'create') {
      const newItem = { ...data, id: `local_${Date.now()}`, created: new Date().toISOString() };
      cache = [newItem, ...cache];
    }
    if (action === 'update') {
      cache = cache.map(item => item.id === id ? { ...item, ...data } : item);
    }
    if (action === 'delete') {
      cache = cache.filter(item => item.id !== id);
    }
    storageService.setItem(collectionName, cache);
    
    return { data: action === 'delete' ? true : data, error: null, isFromCache: true };
  }
};

export const jamaahService = {
  getAll: () => handleGetCollection('nwh_jamaah'),
  create: (data) => handleMutation('nwh_jamaah', 'create', data),
  update: (id, data) => handleMutation('nwh_jamaah', 'update', data, id),
  delete: (id) => handleMutation('nwh_jamaah', 'delete', null, id)
};

export const paymentService = {
  getAll: () => handleGetCollection('nwh_pembayaran'),
  create: (data) => handleMutation('nwh_pembayaran', 'create', data),
  update: (id, data) => handleMutation('nwh_pembayaran', 'update', data, id),
  delete: (id) => handleMutation('nwh_pembayaran', 'delete', null, id)
};

export const invoiceService = {
  getAll: () => handleGetCollection('nwh_invoice'),
  create: (data) => handleMutation('nwh_invoice', 'create', data),
  update: (id, data) => handleMutation('nwh_invoice', 'update', data, id),
  delete: (id) => handleMutation('nwh_invoice', 'delete', null, id)
};

export const komisiService = {
  getAll: () => handleGetCollection('nwh_komisi'),
  create: (data) => handleMutation('nwh_komisi', 'create', data),
  update: (id, data) => handleMutation('nwh_komisi', 'update', data, id),
  delete: (id) => handleMutation('nwh_komisi', 'delete', null, id)
};

export const expenseService = {
  getAll: () => handleGetCollection('nwh_pengeluaran'),
  create: (data) => handleMutation('nwh_pengeluaran', 'create', data),
  update: (id, data) => handleMutation('nwh_pengeluaran', 'update', data, id),
  delete: (id) => handleMutation('nwh_pengeluaran', 'delete', null, id)
};