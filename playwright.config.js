// Configurazione dei test di fumo: serve la cartella site/ e la apre con Chromium.
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.js',
  use: { baseURL: 'http://127.0.0.1:8000' },
  webServer: {
    command: 'python3 -m http.server 8000 --directory site',
    url: 'http://127.0.0.1:8000',
    reuseExistingServer: true,
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
  ],
});
