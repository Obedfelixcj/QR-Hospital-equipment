const express = require('express')
const router = express.Router()
const upload = require('../utils/multer')
const {
  obtenerEquipos,
  obtenerEquipoPorId,
  obtenerQR,
  crearEquipo,
  editarEquipo,
  deshabilitarEquipo
} = require('../controllers/equiposController')

router.get('/', obtenerEquipos)
router.get('/:id', obtenerEquipoPorId)
router.get('/:id/qr', obtenerQR)

router.post('/', upload.single('Imagen'), crearEquipo)
router.put('/:id', upload.single('Imagen'), editarEquipo)
router.put('/:id/deshabilitar', deshabilitarEquipo)

module.exports = router
