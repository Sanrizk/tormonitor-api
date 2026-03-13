// Test setup file
// Reset database sebelum test suite

beforeAll(async () => {
  // Setup test database connection
  // Note: Pastikan environment TEST_DB_* sudah diatur
});

afterAll(async () => {
  // Cleanup dan close connections
});

// Mock console methods untuk menghindari noise di test output
global.console = {
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
  debug: jest.fn(),
};
