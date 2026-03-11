const Groq = require('groq-sdk');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// ── Cached clients for env-based keys ───────────────────────────
let _groqEnv = null;
let _geminiEnv = null;

/**
 * Get or create a Groq client.
 * @param {string} apiKey — API key (from UI or env)
 */
function getGroqClient(apiKey) {
  // If using env key, reuse cached client
  if (apiKey === process.env.GROQ_API_KEY && _groqEnv) return _groqEnv;
  const client = new Groq({ apiKey });
  if (apiKey === process.env.GROQ_API_KEY) _groqEnv = client;
  return client;
}

/**
 * Get or create a Gemini model.
 * @param {string} apiKey — API key (from UI or env)
 * @param {string} model — Model name
 */
function getGeminiModel(apiKey, model) {
  if (apiKey === process.env.GEMINI_API_KEY && _geminiEnv) return _geminiEnv;
  const genAI = new GoogleGenerativeAI(apiKey);
  const gemini = genAI.getGenerativeModel({ model });
  if (apiKey === process.env.GEMINI_API_KEY) _geminiEnv = gemini;
  return gemini;
}

// ── Shared prompt builder ───────────────────────────────────────
function buildPrompt(data, fileName) {
  const sample = data.slice(0, 80);
  const columns = Object.keys(sample[0] || {});
  const totalRows = data.length;

  return `You are a senior business analyst. Analyze the following sales data and produce a **professional narrative summary report** in clean HTML (use <h2>, <p>, <ul>, <strong>, <table> tags as appropriate).

FILE: "${fileName}"
COLUMNS: ${columns.join(', ')}
TOTAL ROWS: ${totalRows}
DATA SAMPLE (JSON, first ${sample.length} rows):
${JSON.stringify(sample, null, 2)}

Your report MUST include:
1. **Executive Summary** — 2-3 sentence overview of the dataset and its key story.
2. **Key Metrics** — Revenue totals, averages, counts, top performers (if identifiable from columns).
3. **Trends & Insights** — Any noticeable patterns, outliers, or seasonality.
4. **Recommendations** — 2-3 actionable, data-driven suggestions.

Use clear business language. Format monetary values with commas and currency symbols. Do NOT wrap in \`\`\`html code fences — output raw HTML only.`;
}

// ── Provider-specific calls ─────────────────────────────────────
async function callGroq(prompt, apiKey, model) {
  const groq = getGroqClient(apiKey);
  const completion = await groq.chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    model: model || process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
    temperature: 0.4,
    max_tokens: 4096,
  });
  return completion.choices[0]?.message?.content || '<p>Unable to generate report.</p>';
}

async function callGemini(prompt, apiKey, model) {
  const gemini = getGeminiModel(apiKey, model || process.env.GEMINI_MODEL || 'gemini-2.0-flash');
  const result = await gemini.generateContent(prompt);
  const response = result.response;
  return response.text() || '<p>Unable to generate report.</p>';
}

// ── Public API ──────────────────────────────────────────────────

/**
 * Generate a professional narrative sales summary from parsed data.
 *
 * @param {Array<Object>} data      — Array of row objects
 * @param {string}        fileName  — Original file name
 * @param {Object}        options   — Optional overrides from UI
 * @param {string}        options.provider  — 'groq' or 'gemini'
 * @param {string}        options.apiKey    — User-provided API key
 * @param {string}        options.model     — Model name override
 * @returns {Promise<string>} — HTML report
 */
async function generateSalesReport(data, fileName, options = {}) {
  const prompt = buildPrompt(data, fileName);

  // Resolve provider: UI override → env AI_PROVIDER → auto-detect
  let provider = options.provider?.toLowerCase();
  let apiKey = options.apiKey;
  const model = options.model;

  if (!provider) {
    if (process.env.GROQ_API_KEY) provider = 'groq';
    else if (process.env.GEMINI_API_KEY) provider = 'gemini';
  }

  if (!apiKey) {
    if (provider === 'groq') apiKey = process.env.GROQ_API_KEY;
    else if (provider === 'gemini') apiKey = process.env.GEMINI_API_KEY;
  }

  if (!provider || !apiKey) {
    throw Object.assign(
      new Error('No AI provider configured. Please provide an API key in Settings or set it in the server .env file.'),
      { status: 400 }
    );
  }

  console.log(`[AI] Generating report via ${provider}${model ? ` (${model})` : ''}...`);

  if (provider === 'gemini') {
    return callGemini(prompt, apiKey, model);
  }
  return callGroq(prompt, apiKey, model);
}

module.exports = { generateSalesReport };
