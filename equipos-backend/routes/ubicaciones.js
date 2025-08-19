const express = require('express')
const router = express.Router()
const {
  obtenerUbicaciones,
  obtenerSubUbicaciones,
  crearUbicacion,
  crearSubUbicacion
} = require('../controllers/ubicacionesController')

router.get('/', obtenerUbicaciones)
router.get('/sububicaciones', obtenerSubUbicaciones)
router.post('/', crearUbicacion)
router.post('/sububicaciones', crearSubUbicacion)

module.exports = router
