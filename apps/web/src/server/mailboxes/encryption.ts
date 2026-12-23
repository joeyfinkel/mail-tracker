const IV_BYTES = 12;

function decodeBase64(value: string) {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

function encodeBase64(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes));
}

function importKey(encryptionKey: string) {
  return crypto.subtle.importKey('raw', decodeBase64(encryptionKey), 'AES-GCM', false, ['decrypt', 'encrypt']);
}

/** Encrypts a value for one context, such as an account ID. Decrypting it for any other context fails. */
export async function encrypt(value: string, encryptionKey: string, context: string) {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const algorithm = { name: 'AES-GCM', additionalData: new TextEncoder().encode(context), iv };
  const ciphertext = await crypto.subtle.encrypt(algorithm, await importKey(encryptionKey), new TextEncoder().encode(value));

  return `v1.${encodeBase64(iv)}.${encodeBase64(new Uint8Array(ciphertext))}`;
}

export async function decrypt(encrypted: string, encryptionKey: string, context: string) {
  const [version, iv, ciphertext] = encrypted.split('.');

  if (version !== 'v1' || !iv || !ciphertext) {
    throw new Error('Unknown encryption format');
  }

  const algorithm = { name: 'AES-GCM', additionalData: new TextEncoder().encode(context), iv: decodeBase64(iv) };
  const value = await crypto.subtle.decrypt(algorithm, await importKey(encryptionKey), decodeBase64(ciphertext));

  return new TextDecoder().decode(value);
}
