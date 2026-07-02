import Pocketbase from 'pocketbase';

const POCKETBASE_API_URL = process.env.VITE_PB_URL || '/api';

const pocketbaseClient = new Pocketbase(POCKETBASE_API_URL);

export default pocketbaseClient;

export { pocketbaseClient };
