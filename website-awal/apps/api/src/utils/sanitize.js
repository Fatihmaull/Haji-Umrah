// Sanitize and validate user input
export function sanitizeMessage(message) {
  if (typeof message !== 'string') {
    throw new Error('Message must be a string');
  }
  
  const trimmed = message.trim();
  
  if (trimmed.length === 0) {
    throw new Error('Message cannot be empty');
  }
  
  if (trimmed.length > 2000) {
    throw new Error('Message is too long (max 2000 characters)');
  }
  
  // Remove potentially harmful characters but keep normal text
  const sanitized = trimmed
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/\0/g, ''); // Remove null bytes
  
  return sanitized;
}