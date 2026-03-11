const express = require('express');
const { upload, validateInputs } = require('../middleware/validateUpload');
const { parseFile } = require('../utils/fileParser');
const { generateSalesReport } = require('../services/aiService');
const { sendReport } = require('../services/emailService');
const { getAvailableProviders } = require('../utils/validateEnv');

const router = express.Router();

// ── Config endpoint ──────────────────────────────────────────────

/**
 * @swagger
 * /api/config:
 *   get:
 *     summary: Get server configuration and available AI providers
 *     description: |
 *       Returns which AI providers are available (configured via env) and
 *       whether the user needs to provide their own API key.
 *     tags:
 *       - Config
 *     responses:
 *       200:
 *         description: Server config
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 providers:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["groq", "gemini"]
 *                 defaultProvider:
 *                   type: string
 *                   nullable: true
 *                   example: "groq"
 *                 requiresUserKey:
 *                   type: boolean
 *                   example: false
 */
router.get('/config', (_req, res) => {
  const { providers, defaultProvider } = getAvailableProviders();

  // Expose which model is locked via ENV per provider (empty string = no lock)
  const envModels = {
    groq: process.env.GROQ_MODEL || '',
    gemini: process.env.GEMINI_MODEL || '',
  };

  res.json({
    providers,
    defaultProvider,
    requiresUserKey: providers.length === 0,
    envModels,
    availableModels: {
      groq: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768'],
      gemini: ['gemini-3-flash-preview', 'gemini-2.5-flash'],
    },
  });
});

// ── Upload endpoint ──────────────────────────────────────────────

/**
 * @swagger
 * /api/upload:
 *   post:
 *     summary: Upload sales data and generate AI report
 *     description: |
 *       Accepts a `.csv` or `.xlsx` file containing sales data along with a
 *       recipient email. Parses the data, generates a narrative report via AI,
 *       and emails the report to the provided address.
 *
 *       AI provider can be configured via server env vars or overridden per-request
 *       using the optional `aiProvider`, `aiApiKey`, and `aiModel` fields.
 *     tags:
 *       - Reports
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *               - email
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: A .csv or .xlsx file with sales data (max 10 MB)
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Recipient email address for the report
 *               aiProvider:
 *                 type: string
 *                 enum: [groq, gemini]
 *                 description: Override AI provider (optional — falls back to server config)
 *               aiApiKey:
 *                 type: string
 *                 description: Override AI API key (optional — use if server has no key configured)
 *               aiModel:
 *                 type: string
 *                 description: Override AI model name (optional)
 *     responses:
 *       200:
 *         description: Report generated and sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Report generated and sent to user@example.com
 *                 report:
 *                   type: string
 *                   description: The generated HTML report
 *                 rowsProcessed:
 *                   type: integer
 *                   example: 100
 *       400:
 *         description: Bad request (missing file, invalid email, no AI provider)
 *       413:
 *         description: File too large
 *       429:
 *         description: Rate limit exceeded
 *       500:
 *         description: Server or AI error
 */
router.post(
  '/upload',
  upload.single('file'),
  validateInputs,
  async (req, res, next) => {
    const startTime = Date.now();

    try {
      // ── Parse file ───────────────────────────────────────────
      const { data, rowCount } = parseFile(req.file.buffer, req.file.originalname);

      if (!data || data.length === 0) {
        return res.status(400).json({ error: 'The uploaded file contains no data rows.' });
      }

      console.log(`[UPLOAD] ${req.file.originalname} — ${rowCount} rows, sending to AI...`);

      // ── AI options (from UI or env) ──────────────────────────
      const aiOptions = {
        provider: req.body.aiProvider || undefined,
        apiKey: req.body.aiApiKey || undefined,
        model: req.body.aiModel || undefined,
      };

      // ── Generate AI report ───────────────────────────────────
      const report = await generateSalesReport(data, req.file.originalname, aiOptions);

      // ── Send email ───────────────────────────────────────────
      await sendReport(req.cleanEmail, report, req.file.originalname);

      const duration = Date.now() - startTime;
      console.log(`[DONE] Report delivered in ${duration}ms`);

      // ── Respond ──────────────────────────────────────────────
      res.json({
        success: true,
        message: `Report generated and sent to ${req.cleanEmail}`,
        report,
        rowsProcessed: rowCount,
        durationMs: duration,
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
