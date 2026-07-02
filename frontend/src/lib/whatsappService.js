import pb from './pocketbaseClient.js';

/**
 * Fetches the admin WhatsApp number from settings.
 * Fallbacks to default if not found.
 */
export const getAdminWhatsappNumber = async () => {
  try {
    const record = await pb.collection('nwh_settings').getFirstListItem(`setting_key="admin_whatsapp"`, {
      $autoCancel: false
    });
    return record.setting_value || '628161435489';
  } catch (error) {
    console.warn('Admin WA setting not found, using default.');
    return '628161435489';
  }
};

/**
 * Generates a WhatsApp wa.me link
 * @param {string} phone - Phone number (must include country code, e.g., 62...)
 * @param {string} message - Pre-filled message
 * @returns {string} - WhatsApp URL
 */
export const generateWhatsappLink = (phone, message) => {
  // Clean phone number (remove +, spaces, dashes)
  const cleanPhone = phone.replace(/[\s\-\+]/g, '');
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
};

/**
 * Helper to get a ready-to-use admin contact link for a specific jamaah
 */
export const getAdminContactLinkForJamaah = async (jamaahName) => {
  const adminPhone = await getAdminWhatsappNumber();
  const message = `Halo Admin, saya ingin menanyakan tentang kesiapan jamaah ${jamaahName || ''}`;
  return generateWhatsappLink(adminPhone, message);
};