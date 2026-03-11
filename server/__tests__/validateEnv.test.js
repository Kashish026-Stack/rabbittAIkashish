// Mock environment before requiring the module
const originalEnv = process.env;

beforeEach(() => {
  jest.resetModules();
  process.env = { ...originalEnv };
});

afterAll(() => {
  process.env = originalEnv;
});

describe('validateEnv', () => {
  it('should pass validation with valid groq config', () => {
    process.env.AI_PROVIDER = 'groq';
    process.env.GROQ_API_KEY = 'test_key';
    process.env.SMTP_USER = 'test@test.com';
    process.env.SMTP_PASS = 'password';

    const { validateEnv } = require('../src/utils/validateEnv');
    expect(() => validateEnv()).not.toThrow();
  });

  it('should pass validation with valid gemini config', () => {
    process.env.AI_PROVIDER = 'gemini';
    process.env.GEMINI_API_KEY = 'test_key';
    process.env.SMTP_USER = 'test@test.com';
    process.env.SMTP_PASS = 'password';

    const { validateEnv } = require('../src/utils/validateEnv');
    expect(() => validateEnv()).not.toThrow();
  });

  it('should exit on missing GROQ_API_KEY', () => {
    process.env.AI_PROVIDER = 'groq';
    delete process.env.GROQ_API_KEY;
    process.env.SMTP_USER = 'test@test.com';
    process.env.SMTP_PASS = 'password';

    const mockExit = jest.spyOn(process, 'exit').mockImplementation(() => {});
    const { validateEnv } = require('../src/utils/validateEnv');
    validateEnv();
    expect(mockExit).toHaveBeenCalledWith(1);
    mockExit.mockRestore();
  });

  it('should exit on missing SMTP credentials', () => {
    process.env.AI_PROVIDER = 'groq';
    process.env.GROQ_API_KEY = 'test_key';
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;

    const mockExit = jest.spyOn(process, 'exit').mockImplementation(() => {});
    const { validateEnv } = require('../src/utils/validateEnv');
    validateEnv();
    expect(mockExit).toHaveBeenCalledWith(1);
    mockExit.mockRestore();
  });
});
