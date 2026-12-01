import * as Keychain from 'react-native-keychain';
import type { StoredCredentials } from '../types/authTypes';

const KEYCHAIN_SERVICE = 'com.cravio.authentication';
const KEYCHAIN_USERNAME = 'cravio-session';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export async function saveCredentials(
  credentials: StoredCredentials,
): Promise<void> {
  const saved = await Keychain.setGenericPassword(
    KEYCHAIN_USERNAME,
    JSON.stringify(credentials),
    { service: KEYCHAIN_SERVICE },
  );
  if (!saved) {
    throw new Error('Secure credential storage is unavailable.');
  }
}

export async function getCredentials(): Promise<StoredCredentials | null> {
  const result = await Keychain.getGenericPassword({
    service: KEYCHAIN_SERVICE,
  });

  if (!result) {
    return null;
  }

  try {
    const credentials: unknown = JSON.parse(result.password);
    if (
      isRecord(credentials) &&
      typeof credentials.accessToken === 'string' &&
      credentials.accessToken.length > 0 &&
      (credentials.refreshToken === undefined ||
        typeof credentials.refreshToken === 'string')
    ) {
      return {
        accessToken: credentials.accessToken,
        ...(typeof credentials.refreshToken === 'string'
          ? { refreshToken: credentials.refreshToken }
          : {}),
      };
    }
  } catch {
    // Malformed secure-store data is removed below.
  }

  await clearCredentials();
  return null;
}

export async function clearCredentials(): Promise<void> {
  const cleared = await Keychain.resetGenericPassword({
    service: KEYCHAIN_SERVICE,
  });
  if (
    !cleared &&
    (await Keychain.hasGenericPassword({ service: KEYCHAIN_SERVICE }))
  ) {
    throw new Error('Secure credentials could not be cleared.');
  }
}
