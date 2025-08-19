import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { Modal, Button, Form, Table, Alert } from 'react-bootstrap'

function ModalBitacora({ mostrar, cerrar, equipoId }) {
  const [fecha, setFecha] = useState('')
  const [proximo, setProximo] = useState('')
  const [notas, setNotas] = useState('')
  const [historial, setHistorial] = useState([])
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (mostrar && equipoId) {
      cargarHistorial()
    }
  }, [mostrar, equipoId])

  const cargarHistorial = async () => {
    try {
      const res = await api.get(`/equipos/${equipoId}/bitacora`)
      setHistorial(res.data)
    } catch (err) {
      console.error('Error al obtener historial:', err)
      setHistorial([])
    }
  }
  
  const guardarMantenimiento = async () => {
    if (!fecha) return setError('La fecha de mantenimiento es obligatoria')
    try {
      await api.post(`/equipos/${equipoId}/bitacora`, {
        Fecha: fecha,
        ProximoMantenimiento: proximo || null,
        Notas: notas
      })
      setMensaje('Registro guardado')
      setError('')
      setFecha('')
      setProximo('')
      setNotas('')
      cargarHistorial()
    } catch (err) {
      console.error('Error al guardar mantenimiento:', err)
      setError('Error al guardar el mantenimiento')
      setMensaje('')
    }
  }

  return (
    <Modal show={mostrar} onHide={cerrar} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Bitácora de Mantenimiento</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {mensaje && <Alert variant="success">{mensaje}</Alert>}
        {error && <Alert variant="danger">{error}</Alert>}

        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Fecha de mantenimiento</Form.Label>
            <Form.Control type="datetime-local" value={fecha} onChange={e => setFecha(e.target.value)} />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Próximo mantenimiento</Form.Label>
            <Form.Control type="datetime-local" value={proximo} onChange={e => setProximo(e.target.value)} />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Notas</Form.Label>
            <Form.Control as="textarea" rows={2} value={notas} onChange={e => setNotas(e.target.value)} />
          </Form.Group>

          <Button variant="primary" onClick={guardarMantenimiento}>Guardar</Button>
        </Form>

        <hr />
        <h5>Historial</h5>
        {historial.length === 0 ? (
          <p className="text-muted">No hay mantenimientos registrados.</p>
        ) : (
          <Table striped size="sm" responsive>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Próximo</th>
                <th>Notas</th>
              </tr>
            </thead>
            <tbody>
              {historial.map((h, idx) => (
                <tr key={idx}>
                  <td>{new Date(h.Fecha).toLocaleString()}</td>
                  <td>{h.ProximoMantenimiento ? new Date(h.ProximoMantenimiento).toLocaleString() : '-'}</td>
                  <td>{h.Notas}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={cerrar}>Cerrar</Button>
      </Modal.Footer>
    </Modal>
  )
}

export default ModalBitacora
