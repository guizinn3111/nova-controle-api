const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');

// Garante que a pasta exista (localmente e no servidor de produção)
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const sufixo = crypto.randomBytes(8).toString('hex');
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `${Date.now()}-${sufixo}${ext}`);
  }
});

function filtroArquivo(req, file, cb) {
  if (!file.mimetype.startsWith('image/')) {
    return cb(new Error('Apenas arquivos de imagem são aceitos.'));
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter: filtroArquivo,
  limits: { fileSize: 8 * 1024 * 1024 } // 8MB
});

module.exports = { upload, UPLOADS_DIR };