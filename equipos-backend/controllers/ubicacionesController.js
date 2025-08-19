const { sql, poolPromise } = require('../db/connection')

// GET /api/ubicaciones
const obtenerUbicaciones = async (req, res) => {
  try {
    const pool = await poolPromise
    const result = await pool.request().query(`
      SELECT Id, Nombre FROM Ubicaciones ORDER BY Nombre
    `)
    res.json(result.recordset)
  } catch (error) {
    console.error('Error al obtener ubicaciones:', error)
    res.status(500).json({ error: 'No se pudieron cargar las ubicaciones' })
  }
}

// GET /api/sububicaciones
const obtenerSubUbicaciones = async (req, res) => {
  try {
    const pool = await poolPromise
    const result = await pool.request().query(`
      SELECT Id, Nombre, UbicacionId FROM SubUbicaciones ORDER BY Nombre
    `)
    res.json(result.recordset)
  } catch (error) {
    console.error('Error al obtener sububicaciones:', error)
    res.status(500).json({ error: 'No se pudieron cargar las sububicaciones' })
  }
}

// POST /api/ubicaciones
const crearUbicacion = async (req, res) => {
  const { nombre } = req.body
  if (!nombre) return res.status(400).json({ error: 'Nombre requerido' })

  try {
    const pool = await poolPromise
    await pool.request()
      .input('Nombre', sql.NVarChar(100), nombre)
      .query('INSERT INTO Ubicaciones (Id, Nombre) VALUES (NEWID(), @Nombre)')
    res.sendStatus(201)
  } catch (error) {
    console.error('Error al crear ubicación:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}

// POST /api/sububicaciones
const crearSubUbicacion = async (req, res) => {
  const { nombre, ubicacionId } = req.body
  if (!nombre || !ubicacionId) return res.status(400).json({ error: 'Datos incompletos' })

  try {
    const pool = await poolPromise
    await pool.request()
      .input('Nombre', sql.NVarChar(100), nombre)
      .input('UbicacionId', sql.UniqueIdentifier, ubicacionId)
      .query('INSERT INTO SubUbicaciones (Id, UbicacionId, Nombre) VALUES (NEWID(), @UbicacionId, @Nombre)')
    res.sendStatus(201)
  } catch (error) {
    console.error('Error al crear sububicación:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}

module.exports = {
  obtenerUbicaciones,
  obtenerSubUbicaciones,
  crearUbicacion,
  crearSubUbicacion
}
