const { sql, poolPromise } = require('../db/connection')
const { generarQR } = require('../utils/qrGenerator')
require('dotenv').config()
const path = require('path')

// obtencion de todos los equipos
const obtenerEquipos = async (req, res) => {
  try {
    const pool = await poolPromise
    const result = await pool.request().query(`
      SELECT e.*, su.Nombre AS SubUbicacionNombre, u.Nombre AS UbicacionNombre
      FROM EquiposMedicos e
      LEFT JOIN SubUbicaciones su ON e.SubUbicacionId = su.Id
      LEFT JOIN Ubicaciones u ON su.UbicacionId = u.Id
      WHERE e.Habilitado = 1
    `)
    res.json(result.recordset)
  } catch (err) {
    console.error('❌ Error al obtener equipos:', err)
    res.status(500).json({ error: 'Error del servidor' })
  }
}

// GET /api/equipos/:id → obtener equipo por ID
const obtenerEquipoPorId = async (req, res) => {
  try {
    const { id } = req.params
    const pool = await poolPromise

    const result = await pool.request()
      .input('Id', sql.UniqueIdentifier, id)
      .query(`
        SELECT e.*, su.Nombre AS SubUbicacionNombre, u.Nombre AS UbicacionNombre
        FROM EquiposMedicos e
        LEFT JOIN SubUbicaciones su ON e.SubUbicacionId = su.Id
        LEFT JOIN Ubicaciones u ON su.UbicacionId = u.Id
        WHERE e.Id = @Id AND e.Habilitado = 1
      `)

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Equipo no encontrado' })
    }

    res.json(result.recordset[0])
  } catch (error) {
    console.error('Error al obtener equipo:', error)
    res.status(500).json({ error: 'Error del servidor' })
  }
}

// GET /api/equipos/:id/qr → devuelve imagen QR (base64)
const obtenerQR = async (req, res) => {
  try {
    const { id } = req.params
    const qrDataURL = await generarQR(id)

    // Extraer solo los datos base64
    const base64Data = qrDataURL.replace(/^data:image\/png;base64,/, '')
    const imgBuffer = Buffer.from(base64Data, 'base64')

    res.writeHead(200, {
      'Content-Type': 'image/png',
      'Content-Length': imgBuffer.length
    })
    res.end(imgBuffer)
  } catch (error) {
    console.error('Error al generar QR:', error)
    res.status(500).json({ error: 'No se pudo generar el QR' })
  }
}

// POST /api/equipos – Crear equipo
const crearEquipo = async (req, res) => {
  try {
    const {
      Codigo, Nombre, Marca, Modelo, NumeroSerie, EnlaceManual,
      Notas, Pendiente, SubUbicacionId, Pertenencia
    } = req.body

    const Imagen = req.file ? `/uploads/${req.file.filename}` : ''

    const pool = await poolPromise
    await pool.request()
      .input('Id', sql.UniqueIdentifier, require('uuid').v4())
      .input('Codigo', sql.VarChar, Codigo)
      .input('Nombre', sql.NVarChar, Nombre)
      .input('Marca', sql.NVarChar, Marca)
      .input('Modelo', sql.NVarChar, Modelo)
      .input('NumeroSerie', sql.NVarChar, NumeroSerie)
      .input('EnlaceManual', sql.NVarChar, EnlaceManual)
      .input('Notas', sql.NVarChar, Notas)
      .input('Pendiente', sql.Bit, Pendiente === 'true' || Pendiente === true)
      .input('SubUbicacionId', sql.UniqueIdentifier, SubUbicacionId || null)
      .input('Imagen', sql.NVarChar, Imagen)
      .input('Pertenencia', sql.NVarChar, Pertenencia)
      .input('FechaCreacion', sql.DateTime2, new Date())
      .input('FechaModificacion', sql.DateTime2, new Date())
      .input('Habilitado', sql.Bit, true)
      .query(`
        INSERT INTO EquiposMedicos (
          Id, Codigo, Nombre, Marca, Modelo, NumeroSerie, EnlaceManual,
          Notas, Pendiente, SubUbicacionId, Imagen, Pertenencia,
          FechaCreacion, FechaModificacion, Habilitado
        ) VALUES (
          @Id, @Codigo, @Nombre, @Marca, @Modelo, @NumeroSerie, @EnlaceManual,
          @Notas, @Pendiente, @SubUbicacionId, @Imagen, @Pertenencia,
          @FechaCreacion, @FechaModificacion, @Habilitado
        )
      `)

    res.status(201).json({ message: 'Equipo creado exitosamente' })
  } catch (err) {
    console.error('Error al crear equipo:', err)
    res.status(500).json({ error: 'Error al crear equipo' })
  }
}

// PUT /api/equipos/:id – Editar equipo
const editarEquipo = async (req, res) => {
  try {
    const { clave, desdeTarjeta } = req.body
    const { id } = req.params

    const pool = await poolPromise
    const request = pool.request()
      .input('Id', sql.UniqueIdentifier, id)
      .input('FechaModificacion', sql.DateTime2, new Date())

    // Edición desde la tarjeta pública
    if (desdeTarjeta === 'true' || desdeTarjeta === true) {
      if (clave !== process.env.CLAVE_TARJETA) {
        return res.status(401).json({ error: 'Clave inválida' })
      }

      request
        .input('Notas', sql.NVarChar, req.body.Notas)
        .input('Pendiente', sql.Bit, req.body.Pendiente === 'true' || req.body.Pendiente === true)

      await request.query(`
        UPDATE EquiposMedicos SET
          Notas = @Notas,
          Pendiente = @Pendiente,
          FechaModificacion = @FechaModificacion
        WHERE Id = @Id
      `)

      return res.json({ message: 'Actualizado desde tarjeta QR' })
    }

    // Edición completa (desde backend/admin)
    const {
      Codigo, Nombre, Marca, Modelo, NumeroSerie,
      EnlaceManual, Notas, Pendiente, SubUbicacionId, Pertenencia
    } = req.body

    const Imagen = req.file ? `/uploads/${req.file.filename}` : null

    request
      .input('Codigo', sql.VarChar, Codigo)
      .input('Nombre', sql.NVarChar, Nombre)
      .input('Marca', sql.NVarChar, Marca)
      .input('Modelo', sql.NVarChar, Modelo)
      .input('NumeroSerie', sql.NVarChar, NumeroSerie)
      .input('EnlaceManual', sql.NVarChar, EnlaceManual)
      .input('Notas', sql.NVarChar, Notas)
      .input('Pendiente', sql.Bit, Pendiente === 'true' || Pendiente === true)
      .input('SubUbicacionId', sql.UniqueIdentifier, SubUbicacionId || null)
      .input('Pertenencia', sql.NVarChar, Pertenencia)

    if (Imagen) {
      request.input('Imagen', sql.NVarChar, Imagen)
    }

    const query = `
      UPDATE EquiposMedicos SET
        Codigo = @Codigo,
        Nombre = @Nombre,
        Marca = @Marca,
        Modelo = @Modelo,
        NumeroSerie = @NumeroSerie,
        EnlaceManual = @EnlaceManual,
        Notas = @Notas,
        Pendiente = @Pendiente,
        SubUbicacionId = @SubUbicacionId,
        ${Imagen ? 'Imagen = @Imagen,' : ''}
        Pertenencia = @Pertenencia,
        FechaModificacion = @FechaModificacion
      WHERE Id = @Id
    `

    await request.query(query)

    res.json({ message: 'Equipo actualizado correctamente' })
  } catch (err) {
    console.error('Error al editar equipo:', err)
    res.status(500).json({ error: 'Error al editar equipo' })
  }
}

// PUT /api/equipos/:id – Deshabilitar Equipo
const deshabilitarEquipo = async (req, res) => {
  const { id } = req.params
  try {
    const pool = await poolPromise
    await pool.request()
      .input('Id', sql.UniqueIdentifier, id)
      .query('UPDATE EquiposMedicos SET Habilitado = 0 WHERE Id = @Id')

    res.json({ message: 'Equipo deshabilitado' })
  } catch (error) {
    console.error('Error al deshabilitar equipo:', error)
    res.status(500).json({ error: 'No se pudo deshabilitar el equipo' })
  }
}

module.exports = {
  obtenerEquipos,
  obtenerEquipoPorId,
  obtenerQR,
  editarEquipo,
  crearEquipo,
  deshabilitarEquipo
}
