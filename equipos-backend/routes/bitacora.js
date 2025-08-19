const express = require('express')
const router = express.Router()
const { obtenerBitacora, agregarBitacora, obtenerFechasMantenimiento } = require('../controllers/bitacoraController')

router.get('/:id/bitacora', obtenerBitacora)
router.get('/:id/mantenimiento-fechas', obtenerFechasMantenimiento)
router.post('/:id/bitacora', agregarBitacora)

module.exports = router
