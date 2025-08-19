const { sql, poolPromise } = require('../db/connection')
const { v4: uuidv4 } = require('uuid')

// Obtener historial de mantenimiento de un equipo
const obtenerBitacora = async (req, res) => {
  const { id } = req.params
  try {
    const pool = await poolPromise
    const result = await pool.request()
      .input('EquipoId', sql.UniqueIdentifier, id)
      .query(`
        SELECT Fecha, ProximoMantenimiento, Notas
        FROM BitacoraMantenimiento
        WHERE EquipoId = @EquipoId
        ORDER BY Fecha DESC
      `)
    res.json(result.recordset)
  } catch (error) {
    console.error('Error al obtener bitácora:', error)
    res.status(500).json({ error: 'No se pudo obtener la bitácora' })
  }
}

// Agregar entrada a la bitácora
const agregarBitacora = async (req, res) => {
  const { id } = req.params
  const { Fecha, ProximoMantenimiento, Notas } = req.body

  if (!Fecha) {
    return res.status(400).json({ error: 'La fecha de mantenimiento es obligatoria' })
  }

  try {
    const pool = await poolPromise
    await pool.request()
      .input('Id', sql.UniqueIdentifier, uuidv4())
      .input('EquipoId', sql.UniqueIdentifier, id)
      .input('Fecha', sql.DateTime2(7), new Date(Fecha))
      .input('ProximoMantenimiento', sql.DateTime2(7), ProximoMantenimiento ? new Date(ProximoMantenimiento) : null)
      .input('Notas', sql.NVarChar(500), Notas || '')
      .query(`
        INSERT INTO BitacoraMantenimiento (Id, EquipoId, Fecha, ProximoMantenimiento, Notas)
        VALUES (@Id, @EquipoId, @Fecha, @ProximoMantenimiento, @Notas)
      `)

    res.status(201).json({ message: 'Mantenimiento registrado' })
  } catch (error) {
    console.error('Error al registrar mantenimiento:', error)
    res.status(500).json({ error: 'No se pudo guardar el mantenimiento' })
  }
}

//FECHAS DE MANTENIMIENTO
const obtenerFechasMantenimiento = async (req, res) => {
  const { id } = req.params
  try {
    const pool = await poolPromise
    const result = await pool.request()
      .input('EquipoId', sql.UniqueIdentifier, id)
      .query(`
        SELECT TOP 1 Fecha, ProximoMantenimiento
        FROM BitacoraMantenimiento
        WHERE EquipoId = @EquipoId
        ORDER BY Fecha DESC
      `)

    if (result.recordset.length === 0) {
      return res.json({ Fecha: null, ProximoMantenimiento: null })
    }

    const { Fecha, ProximoMantenimiento } = result.recordset[0]
    res.json({ Fecha, ProximoMantenimiento })

  } catch (err) {
    console.error('Error al obtener fechas de mantenimiento:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}

module.exports = { obtenerBitacora, agregarBitacora, obtenerFechasMantenimiento }
