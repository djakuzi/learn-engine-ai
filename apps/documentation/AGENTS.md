# AGENTS — documentation

Source: docs and curriculum manifest; do not copy lessons into src. UI uses Docusaurus, explicit slugs, generated sidebar, accessible buttons and labeled sliders. Keep SSR safe: no window/localStorage/WebGL on server. Heavy labs initialize only on request, clean up on unmount, and fall back to text. Code is generated from examples by prepare-site; never edit generated files. Use base URL utilities for internal links. Commands: npm ci, npm run verify. Verify desktop/mobile, dark/light, keyboard, progress and fallback; report unexecuted tests.
