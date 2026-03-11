const multer = require('multer');
const path = require('path');

// ── Multer config ────────────────────────────────────────────────
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.csv', '.xlsx', '.xls'].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only .csv and .xlsx/.xls files are allowed.'));
    }
  },
});

/**
 * Validate email format.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Express middleware: validate that file and email are present and valid.
 */
function validateInputs(req, res, next) {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded. Please attach a .csv or .xlsx file.' });
  }

  const email = req.body.email?.trim();
  if (!email || !isValidEmail(email)) {
    return res.status(400).json({ error: 'A valid recipient email address is required.' });
  }

  // Sanitize — attach cleaned email to req
  req.cleanEmail = email;
  next();
}

module.exports = { upload, validateInputs, isValidEmail };
