import Pocketbase from 'pocketbase';

// PocketBase SDK selalu menambah prefix "/api/" pada setiap request,
// jadi base URL cukup root ("/"). Hasil akhir: /api/collections/...
const POCKETBASE_API_URL = import.meta.env.VITE_PB_URL || '/';

const pocketbaseClient = new Pocketbase(POCKETBASE_API_URL);

export default pocketbaseClient;

export { pocketbaseClient };
