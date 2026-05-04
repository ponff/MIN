// Простое шифрование для демонстрации (не для production!)
// В production используйте TweetNaCl.js или similar

// Генерируем простой ключ (только для демонстрации)
export const generateSimpleKey = () => {
  return Math.random().toString(36).substring(2, 15);
};

// Простое XOR шифрование (только для демонстрации)
const xorEncrypt = (text, key) => {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  }
  return btoa(result); // Base64 encode
};

// Простое XOR дешифрование (только для демонстрации)
const xorDecrypt = (encrypted, key) => {
  try {
    const text = atob(encrypted); // Base64 decode
    let result = '';
    for (let i = 0; i < text.length; i++) {
      result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }
    return result;
  } catch (e) {
    return encrypted; // Return original if decryption fails
  }
};

// Методы шифрования
export const encryptMessage = (message, publicKey) => {
  if (!publicKey) {
    return message; // Если ключ не задан, отправляем без шифрования
  }
  return xorEncrypt(message, publicKey);
};

export const decryptMessage = (encryptedMessage, publicKey) => {
  if (!publicKey) {
    return encryptedMessage; // Если ключ не задан, отправляем как есть
  }
  return xorDecrypt(encryptedMessage, publicKey);
};

// Генерируем nonce (для будущей поддержки режима)
export const generateNonce = () => {
  return Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15);
};
