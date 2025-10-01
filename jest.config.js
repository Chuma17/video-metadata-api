module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    roots: ['<rootDir>/tests', '<rootDir>/src'],
    testMatch: ['**/tests/**/*.test.ts'],
    collectCoverageFrom: [
      'src/**/*.ts',
      '!src/app.ts',
    ],
    moduleNameMapper: {
      '^@/(.*)$': '<rootDir>/src/$1',
    },
    testTimeout: 10000,
  };