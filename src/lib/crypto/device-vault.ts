/**
 * Client-only encrypted local vault (IndexedDB + Web Crypto API).
 *
 * Security notes:
 * - Zero network requests: data never leaves the user's device.
 * - Uses PBKDF2-SHA256 (210,000 iterations) + random 16-byte salt -> AES-256-GCM.
 * - Uses a neutral IndexedDB name ("dn_local_store") so storage inspection
 *   does not reveal health or safety context.
 * - NEVER use this vault for abuse-check answers (OQ-11).
 */

const DB_NAME = "dn_local_store";
const DB_VERSION = 1;
const STORE_NAME = "vault";
const PBKDF2_ITERATIONS = 210_000;

export type VaultSlot = "period_entries" | "pain_diary";

interface EncryptedRecord {
  version: 1;
  salt: ArrayBuffer;
  iv: ArrayBuffer;
  ciphertext: ArrayBuffer;
}

export function isValidPin(pin: string): boolean {
  return /^\d{6,}$/.test(pin.trim());
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Failed to open local vault"));
  });
}

async function deriveKey(pin: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(pin.trim()),
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
}

export async function hasVaultData(slot: VaultSlot): Promise<boolean> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.getKey(slot);
    req.onsuccess = () => resolve(req.result !== undefined);
    req.onerror = () => reject(req.error ?? new Error("Failed to check local vault"));
  });
}

export async function saveVaultData<T>(
  slot: VaultSlot,
  pin: string,
  payload: T,
): Promise<void> {
  if (!isValidPin(pin)) {
    throw new Error("PIN must be at least 6 digits.");
  }

  const salt = crypto.getRandomValues(new Uint8Array(16)) as Uint8Array<ArrayBuffer>;
  const iv = crypto.getRandomValues(new Uint8Array(12)) as Uint8Array<ArrayBuffer>;
  const key = await deriveKey(pin, salt);
  const enc = new TextEncoder();
  const plaintext = enc.encode(JSON.stringify(payload));
  const aad = enc.encode(`dn-vault-v1:${slot}`);

  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: aad },
    key,
    plaintext,
  );

  const record: EncryptedRecord = {
    version: 1,
    salt: toArrayBuffer(salt),
    iv: toArrayBuffer(iv),
    ciphertext,
  };

  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(record, slot);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error("Failed to save local vault"));
  });
}

export async function loadVaultData<T>(
  slot: VaultSlot,
  pin: string,
): Promise<T | null> {
  if (!isValidPin(pin)) {
    throw new Error("PIN must be at least 6 digits.");
  }

  const db = await openDb();
  const record = await new Promise<EncryptedRecord | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(slot);
    req.onsuccess = () => resolve(req.result as EncryptedRecord | undefined);
    req.onerror = () => reject(req.error ?? new Error("Failed to read local vault"));
  });

  if (!record) return null;

  const salt = new Uint8Array(record.salt) as Uint8Array<ArrayBuffer>;
  const iv = new Uint8Array(record.iv) as Uint8Array<ArrayBuffer>;
  const key = await deriveKey(pin, salt);
  const aad = new TextEncoder().encode(`dn-vault-v1:${slot}`);

  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv, additionalData: aad },
    key,
    record.ciphertext,
  );

  const decoded = new TextDecoder().decode(plaintext);
  return JSON.parse(decoded) as T;
}

export async function deleteVaultData(slot: VaultSlot): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(slot);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error("Failed to delete local vault"));
  });
}
