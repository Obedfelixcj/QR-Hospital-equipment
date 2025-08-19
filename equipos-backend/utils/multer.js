const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/')
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    const nombre = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`
    cb(null, nombre)
  }
})

const fileFilter = (req, file, cb) => {
  const tiposValidos = ['image/jpeg', 'image/png', 'image/jpg']
  if (tiposValidos.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Tipo de archivo no permitido'), false)
  }
}

const upload = multer({
  storage,
  fileFilter
})

module.exports = upload
