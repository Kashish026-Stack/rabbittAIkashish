
function validateEnv() {
  const errors = [];

  if (!process.env.SMTP_USER) errors.push('SMTP_USER is required');
  if (!process.env.SMTP_PASS) errors.push('SMTP_PASS is required');

  if (errors.length > 0) {
    console.error('\n❌ Environment validation failed:\n');
    errors.forEach((e) => console.error(`   • ${e}`));
    console.error('\n   See .env.example for reference.\n');
    process.exit(1);
  }

  const hasGroq = !!process.env.GROQ_API_KEY;
  const hasGemini = !!process.env.GEMINI_API_KEY;

  if (hasGroq && hasGemini) {
    console.log('✅ AI providers: Groq + Gemini (both available)');
  } else if (hasGroq) {
    console.log('✅ AI provider: Groq (auto-detected)');
  } else if (hasGemini) {
    console.log('✅ AI provider: Gemini (auto-detected)');
  } else {
    console.log('⚠️  No AI API keys in env — users must provide keys via the UI');
  }

  console.log('✅ Environment validated');
}

/**
 * Detect which providers are available from env vars.
 * @returns {{ providers: string[], defaultProvider: string|null }}
 */
function getAvailableProviders() {
  const providers = [];
  if (process.env.GROQ_API_KEY) providers.push('groq');
  if (process.env.GEMINI_API_KEY) providers.push('gemini');

  const explicit = (process.env.AI_PROVIDER || '').toLowerCase();
  let defaultProvider = null;

  if (explicit && providers.includes(explicit)) {
    defaultProvider = explicit;
  } else if (providers.length > 0) {
    defaultProvider = providers[0];
  }

  return { providers, defaultProvider };
}

module.exports = { validateEnv, getAvailableProviders };
