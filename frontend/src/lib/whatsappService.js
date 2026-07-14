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
  if (!phone) return '#';
  // Clean phone number (remove +, spaces, dashes, parentheses)
  let cleanPhone = phone.replace(/[\s\-\+\(\)]/g, '');
  if (cleanPhone.startsWith('0')) {
    cleanPhone = '62' + cleanPhone.slice(1);
  }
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

/**
 * Helper to get a ready-to-use admin contact link for forgot password
 */
export const getForgotPasswordLink = async () => {
  const adminPhone = await getAdminWhatsappNumber();
  const message = `Halo Admin, saya lupa password akun saya. Mohon bantuannya untuk melakukan reset password.`;
  return generateWhatsappLink(adminPhone, message);
};