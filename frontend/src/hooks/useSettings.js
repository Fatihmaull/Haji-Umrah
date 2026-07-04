import { useState, useEffect } from 'react';
import pb from '@/lib/pocketbaseClient.js';

let cachedSettings = null;
let listeners = [];

export function useSettings() {
  const [settings, setSettings] = useState(cachedSettings || {
    nama_perusahaan: 'PT Bahana Optimal Mandiri',
    alamat: 'Jl. H. Djairy, RT.4/RW.2, Rw. Buaya, Kecamatan Cengkareng, Kota Jakarta Barat, Daerah Khusus Ibukota Jakarta 11740',
    telepon: '0813-9612-3988',
    email_notif: 'Nurrwisataharamain@gmail.com',
    komisi_rate: 10,
    admin_whatsapp: '+6281396123988',
    tanggal_pencairan_komisi: 20
  });

  useEffect(() => {
    if (cachedSettings) {
      setSettings(cachedSettings);
      return;
    }

    const loadSettings = async () => {
      try {
        const records = await pb.collection('nwh_settings').getFullList({ $autoCancel: false });
        const mapped = {};
        
        records.forEach(r => {
          const key = r.setting_key || r.key;
          const val = r.setting_value || r.value;
          if (key) {
            mapped[key] = val;
          }
        });

        const merged = {
          nama_perusahaan: mapped.nama_perusahaan || 'PT Bahana Optimal Mandiri',
          alamat: mapped.alamat || 'Jl. H. Djairy, RT.4/RW.2, Rw. Buaya, Kecamatan Cengkareng, Kota Jakarta Barat, Daerah Khusus Ibukota Jakarta 11740',
          telepon: mapped.telepon || '0813-9612-3988',
          email_notif: mapped.email_notif || 'Nurrwisataharamain@gmail.com',
          komisi_rate: parseFloat(mapped.komisi_rate) || 10,
          admin_whatsapp: mapped.admin_whatsapp || '+6281396123988',
          tanggal_pencairan_komisi: parseInt(mapped.tanggal_pencairan_komisi) || 20
        };

        cachedSettings = merged;
        setSettings(merged);
        listeners.forEach(l => l(merged));
      } catch (err) {
        console.warn("Failed to load settings from DB, using defaults:", err);
      }
    };

    listeners.push(setSettings);
    loadSettings();

    return () => {
      listeners = listeners.filter(l => l !== setSettings);
    };
  }, []);

  const refreshSettings = async () => {
    cachedSettings = null;
    try {
      const records = await pb.collection('nwh_settings').getFullList({ $autoCancel: false });
      const mapped = {};
      records.forEach(r => {
        const key = r.setting_key || r.key;
        const val = r.setting_value || r.value;
        if (key) mapped[key] = val;
      });
      const merged = {
        nama_perusahaan: mapped.nama_perusahaan || 'PT Bahana Optimal Mandiri',
        alamat: mapped.alamat || 'Jl. H. Djairy, RT.4/RW.2, Rw. Buaya, Kecamatan Cengkareng, Kota Jakarta Barat, Daerah Khusus Ibukota Jakarta 11740',
        telepon: mapped.telepon || '0813-9612-3988',
        email_notif: mapped.email_notif || 'Nurrwisataharamain@gmail.com',
        komisi_rate: parseFloat(mapped.komisi_rate) || 10,
        admin_whatsapp: mapped.admin_whatsapp || '+6281396123988',
        tanggal_pencairan_komisi: parseInt(mapped.tanggal_pencairan_komisi) || 20
      };
      cachedSettings = merged;
      listeners.forEach(l => l(merged));
    } catch (e) {
      console.error(e);
    }
  };

  return { settings, refreshSettings };
}
