import { defineConfig } from 'cypress'
import path from 'node:path'

// Read ADMIN_EMAIL / ADMIN_PASSWORD from the project's .env file (one folder up), if it exists
try {
  process.loadEnvFile(path.resolve(import.meta.dirname, '..', '.env'))
} catch {
  // no .env file (e.g. in GitHub Actions the values come from environment variables)
}

export default defineConfig({
  e2e: {
    // The app being tested. Override with CYPRESS_BASE_URL, e.g. to test the deployed site.
    baseUrl: 'http://localhost:5173',
    specPattern: 'cypress/e2e/**/*.cy.js',
    // The AI (cy.prompt) test needs a Cypress Cloud login, so it only runs with "npm run cy:ai"
    excludeSpecPattern: process.env.CYPRESS_AI ? [] : ['cypress/e2e/ai/**'],
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1280,
    viewportHeight: 800,
    defaultCommandTimeout: 10000,
    // Record a video of every "cypress run" (saved in cypress/videos)
    video: true,
  },
  // Secrets read in tests with cy.env([...]) - never shown in the Command Log
  env: {
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  },
})
