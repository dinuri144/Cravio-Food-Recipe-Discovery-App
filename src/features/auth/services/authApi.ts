import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  AuthUser,
} from '../types/authTypes';

const API_BASE_URL = 'https://dummyjson.com';

export class AuthApiError extends Error {
  status?: number;
  isNetworkError: boolean;

  constructor(message: string, status?: number, isNetworkError = false) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

async function request(path: string, options: RequestInit): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch {
    throw new AuthApiError(
      'Unable to reach the authentication service. Check your internet connection and try again.',
      undefined,
      true,
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new AuthApiError(
      'The authentication service returned an invalid response.',
      response.status,
    );
  }

  if (!response.ok) {
    const message =
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      typeof body.message === 'string'
        ? body.message
        : 'The request could not be completed. Please try again.';
    throw new AuthApiError(message, response.status);
  }

  return body;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseAuthUser(value: unknown): AuthUser {
  if (
    !isRecord(value) ||
    typeof value.id !== 'number' ||
    typeof value.username !== 'string' ||
    typeof value.firstName !== 'string' ||
    typeof value.lastName !== 'string' ||
    typeof value.email !== 'string'
  ) {
    throw new AuthApiError(
      'The authentication service returned an invalid user profile.',
    );
  }

  return {
    id: value.id,
    username: value.username,
    firstName: value.firstName,
    lastName: value.lastName,
    email: value.email,
  };
}

export async function loginRequest(
  credentials: LoginRequest,
): Promise<LoginResponse> {
  const response = await request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });

  if (
    !isRecord(response) ||
    typeof response.accessToken !== 'string' ||
    response.accessToken.length === 0 ||
    (response.refreshToken !== undefined &&
      typeof response.refreshToken !== 'string')
  ) {
    throw new AuthApiError(
      'The authentication service returned invalid credentials.',
    );
  }

  return {
    ...parseAuthUser(response),
    accessToken: response.accessToken,
    ...(typeof response.refreshToken === 'string'
      ? { refreshToken: response.refreshToken }
      : {}),
  };
}

export async function registerRequest(
  details: RegisterRequest,
): Promise<RegisterResponse> {
  const response = await request('/users/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(details),
  });
  return parseAuthUser(response);
}

export async function currentUserRequest(
  accessToken: string,
): Promise<AuthUser> {
  const response = await request('/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return parseAuthUser(response);
}
