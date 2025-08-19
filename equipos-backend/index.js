const express = require('express')
const cors = require('cors')
const equiposRoutes = require('./routes/equipos')
const ubicacionesRoutes = require('./routes/ubicaciones')
const bitacoraRoutes = require('./routes/bitacora')
require('dotenv').config()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use('/uploads', express.static('uploads'))

// Rutas
app.use('/api/equipos', equiposRoutes)
app.use('/api/ubicaciones', ubicacionesRoutes)
app.use('/api/equipos', bitacoraRoutes)

// Ruta no encontrada
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }))

// Iniciar servidor
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`)
})
