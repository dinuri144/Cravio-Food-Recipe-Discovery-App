import {
  loginSchema,
  registerSchema,
} from '../src/features/auth/validation/authSchemas';

test('requires a username and a sufficiently long password for login', () => {
  expect(
    loginSchema.safeParse({ username: '', password: 'short' }).success,
  ).toBe(false);
  expect(
    loginSchema.safeParse({ username: 'emilys', password: 'emilyspass' })
      .success,
  ).toBe(true);
});

test('validates registration email, password length, and confirmation', () => {
  const validRegistration = {
    fullName: 'Emily Stone',
    username: 'emily',
    email: 'emily@example.com',
    password: 'securepass',
    confirmPassword: 'securepass',
  };

  expect(registerSchema.safeParse(validRegistration).success).toBe(true);
  expect(
    registerSchema.safeParse({
      ...validRegistration,
      email: 'not-an-email',
    }).success,
  ).toBe(false);
  expect(
    registerSchema.safeParse({
      ...validRegistration,
      confirmPassword: 'different',
    }).success,
  ).toBe(false);
});
