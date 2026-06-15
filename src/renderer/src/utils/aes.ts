import CryptoJS from 'crypto-js';

// 密钥
const key = CryptoJS.enc.Utf8.parse('bGvnMc62sh5RV6zP');
// 偏移量
const iv = CryptoJS.enc.Utf8.parse('1eZ43DLcYtV2xb3Y');

// 解密
export function decrypt(encrypted: string): string {
  if (!encrypted) return '';

  const decrypted = CryptoJS.AES.decrypt(encrypted, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });

  return decrypted.toString(CryptoJS.enc.Utf8);
}

// 加密
export function encrypt(data: string): string {
  if (!data) return '';
  const srcs = CryptoJS.enc.Utf8.parse(data);
  const encrypted = CryptoJS.AES.encrypt(srcs, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });

  return encrypted.ciphertext.toString().toUpperCase();
}
