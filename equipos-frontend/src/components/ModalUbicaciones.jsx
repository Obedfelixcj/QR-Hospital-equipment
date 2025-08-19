import React, { useEffect, useState } from 'react'
import api from '../services/api' 

const ModalUbicaciones = ({ mostrar, cerrar }) => {
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [ubicaciones, setUbicaciones] = useState([])
  const [nuevaUbicacion, setNuevaUbicacion] = useState('')
  const [nuevaSubUbicacion, setNuevaSubUbicacion] = useState('')
  const [ubicacionSeleccionada, setUbicacionSeleccionada] = useState('')

  useEffect(() => {
    if (mostrar) cargarUbicaciones()
  }, [mostrar])

  useEffect(() => {
    if (mensaje || error) {
      const timer = setTimeout(() => {
        setMensaje('')
        setError('')
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [mensaje, error])

  const cargarUbicaciones = async () => {
    try {
      const res = await api.get('/ubicaciones')
      if (Array.isArray(res.data)) {
        setUbicaciones(res.data)
      } else {
        setUbicaciones([])
      }
    } catch (error) {
      console.error('Error al cargar ubicaciones', error)
    }
  }

  const agregarUbicacion = async () => {
    if (!nuevaUbicacion) return
    try {
      await api.post('/ubicaciones', { nombre: nuevaUbicacion })
      setMensaje('Ubicación añadida correctamente')
      setError('')
      setNuevaUbicacion('')
      cargarUbicaciones()
    } catch (err) {
      console.error('Error al añadir ubicación:', err)
      setError('Error al añadir ubicación')
      setMensaje('')
    }
  }

  const agregarSubUbicacion = async () => {
    if (!nuevaSubUbicacion || !ubicacionSeleccionada) return
    try {
      await api.post('/ubicaciones/sububicaciones', {
        nombre: nuevaSubUbicacion,
        ubicacionId: ubicacionSeleccionada
      })
      setMensaje('SubUbicación añadida correctamente')
      setError('')
      setNuevaSubUbicacion('')
      setUbicacionSeleccionada('')
    } catch (err) {
      console.error('Error al añadir sububicación:', err)
      setError('Error al añadir sububicación')
      setMensaje('')
    }
  }

  if (!mostrar) return null

  return (
    <div className="modal show d-block" tabIndex="-1" role="dialog">
      <div className="modal-dialog" role="document">
        <div className="modal-content p-4">
          {mensaje && <div className="alert alert-success">{mensaje}</div>}
          {error && <div className="alert alert-danger">{error}</div>}

          <h5>Agregar Ubicación</h5>
          <div className="mb-3">
            <label>Nombre</label>
            <input
              type="text"
              className="form-control"
              value={nuevaUbicacion}
              onChange={(e) => setNuevaUbicacion(e.target.value)}
            />
            <button className="btn btn-primary mt-2" onClick={agregarUbicacion}>Añadir</button>
          </div>
          <hr />
          <h5>Agregar SubUbicación</h5>
          <div className="mb-2">
            <label>Nombre</label>
            <input
              type="text"
              className="form-control"
              value={nuevaSubUbicacion}
              onChange={(e) => setNuevaSubUbicacion(e.target.value)}
            />
          </div>
          <div className="mb-3">
            <label>Ubicación</label>
            <select
              className="form-select"
              value={ubicacionSeleccionada}
              onChange={(e) => setUbicacionSeleccionada(e.target.value)}
            >
              <option value=''>Seleccione una ubicación</option>
              {ubicaciones.map((u) => (
                <option key={u.Id} value={u.Id}>{u.Nombre}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-primary" onClick={agregarSubUbicacion}>Añadir</button>
          <button className="btn btn-secondary mt-3" onClick={cerrar}>Cerrar</button>
        </div>
      </div>
    </div>
  )
}

export default ModalUbicaciones
