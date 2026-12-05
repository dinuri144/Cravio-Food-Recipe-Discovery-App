import {
  AuthApiError,
  currentUserRequest,
  loginRequest,
  registerRequest,
} from './authApi';
import {
  clearCredentials,
  getCredentials,
  saveCredentials,
} from './authStorage';
import type {
  AuthUser,
  LoginRequest,
  RegisterRequest,
  StoredCredentials,
} from '../types/authTypes';

export async function loginUser(credentials: LoginRequest): Promise<AuthUser> {
  const response = await loginRequest(credentials);
  if (!response.accessToken) {
    throw new AuthApiError(
      'The authentication service did not return a valid access token.',
    );
  }

  const storedCredentials: StoredCredentials = {
    accessToken: response.accessToken,
    ...(response.refreshToken ? { refreshToken: response.refreshToken } : {}),
    cachedUser: {
      id: response.id,
      username: response.username,
      firstName: response.firstName,
      lastName: response.lastName,
      email: response.email,
    },
  };
  await saveCredentials(storedCredentials);

  return {
    id: response.id,
    username: response.username,
    firstName: response.firstName,
    lastName: response.lastName,
    email: response.email,
  };
}

export async function registerUser(details: RegisterRequest): Promise<void> {
  await registerRequest(details);
}

export function getCurrentUser(accessToken: string): Promise<AuthUser> {
  return currentUserRequest(accessToken);
}

export async function restoreUserSession(): Promise<AuthUser | null> {
  const credentials = await getCredentials();
  if (!credentials) {
    return null;
  }

  try {
    return await getCurrentUser(credentials.accessToken);
  } catch (error) {
    if (
      error instanceof AuthApiError &&
      (error.status === 401 || error.status === 403)
    ) {
      await clearCredentials();
    }
    if (error instanceof AuthApiError && error.isNetworkError) {
      return credentials.cachedUser ?? null;
    }
    throw error;
  }
}

export function logoutUser(): Promise<void> {
  return clearCredentials();
}
