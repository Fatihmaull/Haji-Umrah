import Pocketbase, { BaseAuthStore } from 'pocketbase';

// PocketBase SDK selalu menambah prefix "/api/" pada setiap request,
// jadi base URL cukup root ("/"). Hasil akhir: /api/collections/...
const POCKETBASE_API_URL = import.meta.env.VITE_PB_URL || '/';

// Sesi login dibatasi per-tab-browser: begitu tab/browser ditutup, sesi harus
// hilang dan user wajib login ulang (permintaan client). SDK PocketBase secara
// default pakai LocalAuthStore yang menyimpan ke localStorage (bertahan lintas
// restart browser) -- di sini diganti custom store berbasis sessionStorage,
// yang otomatis dibersihkan browser saat tab/window ditutup. Implementasinya
// mengikuti pola persis LocalAuthStore bawaan SDK, cuma beda storage backend.
class SessionAuthStore extends BaseAuthStore {
  constructor(storageKey = 'pb_auth_session') {
    super();
    this.storageKey = storageKey;
  }

  get token() {
    return (this._storageGet() || {}).token || '';
  }

  get record() {
    const raw = this._storageGet() || {};
    return raw.record || raw.model || null;
  }

  get model() {
    return this.record;
  }

  save(token, record) {
    this._storageSet({ token, record });
    super.save(token, record);
  }

  clear() {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.removeItem(this.storageKey);
    }
    super.clear();
  }

  _storageGet() {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(this.storageKey) || '';
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  _storageSet(value) {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(this.storageKey, JSON.stringify(value));
  }
}

const pocketbaseClient = new Pocketbase(POCKETBASE_API_URL, new SessionAuthStore());

export default pocketbaseClient;

export { pocketbaseClient };
