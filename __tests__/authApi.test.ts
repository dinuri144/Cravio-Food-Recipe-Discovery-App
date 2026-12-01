import {
  currentUserRequest,
  loginRequest,
} from '../src/features/auth/services/authApi';

afterEach(() => {
  jest.restoreAllMocks();
});

test('login sends the entered credentials and returns the user tokens', async () => {
  const body = {
    id: 1,
    username: 'emilys',
    firstName: 'Emily',
    lastName: 'Johnson',
    email: 'emily.johnson@x.dummyjson.com',
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
  };
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => body,
  } as Response);

  await expect(
    loginRequest({ username: 'entered-user', password: 'entered-pass' }),
  ).resolves.toEqual(body);
  expect(fetchMock).toHaveBeenCalledWith(
    'https://dummyjson.com/auth/login',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        username: 'entered-user',
        password: 'entered-pass',
      }),
    }),
  );
});

test('current-user lookup uses the access token as a bearer token', async () => {
  const user = {
    id: 1,
    username: 'emilys',
    firstName: 'Emily',
    lastName: 'Johnson',
    email: 'emily.johnson@x.dummyjson.com',
  };
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => user,
  } as Response);

  await expect(currentUserRequest('saved-access-token')).resolves.toEqual(user);
  expect(fetchMock).toHaveBeenCalledWith(
    'https://dummyjson.com/auth/me',
    expect.objectContaining({
      method: 'GET',
      headers: { Authorization: 'Bearer saved-access-token' },
    }),
  );
});
