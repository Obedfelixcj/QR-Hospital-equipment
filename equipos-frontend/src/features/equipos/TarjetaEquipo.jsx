import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../../services/api'
import { Container, Card, Form, Button, Modal, Spinner, Alert, Row, Col } from 'react-bootstrap'
import logo from '../../assets/fondo_sb.png'

function TarjetaEquipo() {
  const { id } = useParams()
  const [equipo, setEquipo] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [mostrarClave, setMostrarClave] = useState(false)
  const [clave, setClave] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    api.get(`/equipos/${id}`)
      .then(res => setEquipo(res.data))
      .catch(() => setError('No se pudo cargar la información del equipo'))
      .finally(() => setCargando(false))
  }, [id])

  useEffect(() => {
    api.get(`/equipos/${id}/mantenimiento-fechas`)
      .then(res => {
        setEquipo(prev => ({
          ...prev,
          UltimoMantenimiento: res.data.Fecha,
          ProximoMantenimiento: res.data.ProximoMantenimiento
        }))
      })
      .catch(() => console.warn('No se pudieron cargar las fechas de mantenimiento'))
  }, [id])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setEquipo(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const abrirModalClave = () => {
    setMostrarClave(true)
  }

  const guardarCambios = async () => {
    if (!clave) return
    setGuardando(true)

    try {
      const formData = new FormData()
      formData.append('Notas', equipo.Notas)
      formData.append('Pendiente', equipo.Pendiente)
      formData.append('clave', clave)
      formData.append('desdeTarjeta', true)

      await api.put(`/equipos/${id}`, formData)

      alert('¡Equipo actualizado correctamente!')
      setMostrarClave(false)
      setClave('')
    } catch (err) {
      console.error('Error al guardar cambios:', err)
      alert('Clave incorrecta o error al guardar.')
    } finally {
      setGuardando(false)
    }
  }

  const vencido = equipo?.ProximoMantenimiento && new Date(equipo.ProximoMantenimiento) < new Date()
  const URL_BASE_IMAGENES = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')

  if (cargando) return <div className="text-center py-5"><Spinner animation="border" /></div>
  if (error) return <Alert variant="danger">{error}</Alert>
  if (!equipo) return null

  return (
    <Container className="d-flex justify-content-center align-items-center bg-light py-5" style={{ minHeight: '100vh' }}>
      <Card className="shadow" style={{ width: '100%', maxWidth: '600px', borderRadius: '12px', overflow: 'hidden' }}>
        
        {/* encabezado claro */}
        <div className="d-flex justify-content-between align-items-center px-4 py-3 border-bottom">
          <h4 className="mb-0 fw-semibold text-primary text-uppercase">{equipo.Nombre}</h4>
          <img
            src={logo}
            alt="Logo"
            style={{ height: '50px', opacity: 0.85 }}
          />
        </div>

        {/* Imagen del equipo (si existe) */}
        {equipo.Imagen && (
          <div className="text-center mt-3">
            <img
              src={`${URL_BASE_IMAGENES}${equipo.Imagen}`}
              alt="Imagen del equipo"
              style={{
                maxWidth: '100%',
                maxHeight: '280px',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                objectFit: 'contain'
              }}
            />
          </div>
        )}

        <Card.Body className="p-4">
          {/* Información técnica */}
          <h6 className="text-secondary mb-3">Información técnica</h6>
          <Row className="mb-2">
            <Col md={6}><strong>Código:</strong> {equipo.Codigo}</Col>
            <Col md={6}><strong>Serie:</strong> {equipo.NumeroSerie || '-'}</Col>
          </Row>
          <Row className="mb-2">
            <Col md={6}><strong>Marca:</strong> {equipo.Marca || '-'}</Col>
            <Col md={6}><strong>Modelo:</strong> {equipo.Modelo || '-'}</Col>
          </Row>
          <Row className="mb-2">
            <Col md={6}><strong>Ubicación:</strong> {equipo.UbicacionNombre || '-'}</Col>
            <Col md={6}><strong>SubUbicación:</strong> {equipo.SubUbicacionNombre || '-'}</Col>
          </Row>
          <Row className="mb-2">
            <Col md={6}><strong>Pertenencia:</strong> {equipo.Pertenencia || '-'}</Col>
            <Col md={6}>
              <strong>Manual:</strong>{' '}
              {equipo.EnlaceManual
                ? <a href={equipo.EnlaceManual} target="_blank" rel="noopener noreferrer">Ver manual</a>
                : '-'}
            </Col>
          </Row>

          {/* Fechas de mantenimiento */}
          <h6 className="text-secondary mt-4 mb-3">Mantenimiento</h6>
          <Row className="mb-2">
            <Col md={6}><strong>Último:</strong> {equipo.UltimoMantenimiento ? new Date(equipo.UltimoMantenimiento).toLocaleDateString() : '-'}</Col>
            <Col md={6}>
              <strong>Próximo:</strong>{' '}
              {equipo.ProximoMantenimiento ? (
                <span className={vencido ? 'text-danger fw-bold' : 'text-success'}>
                  {new Date(equipo.ProximoMantenimiento).toLocaleDateString()}
                  {vencido ? ' (Vencido)' : ''}
                </span>
              ) : '-'}
            </Col>
          </Row>

          {/* Notas y estado */}
          <Form className="mt-4">
            <Form.Group controlId="Notas" className="mb-3">
              <Form.Label><strong>Notas</strong></Form.Label>
              <Form.Control
                as="textarea"
                name="Notas"
                rows={3}
                value={equipo.Notas || ''}
                onChange={handleChange}
                placeholder="Escribe una observación..."
              />
            </Form.Group>

            <Form.Group controlId="Pendiente" className="mb-4">
              <Form.Check
                type="checkbox"
                label="¿Pendiente?"
                name="Pendiente"
                checked={equipo.Pendiente}
                onChange={handleChange}
              />
            </Form.Group>

            <div className="d-flex justify-content-end">
              <Button variant="primary" onClick={abrirModalClave}>
                Guardar cambios
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>

      {/* Modal de Clave */}
      <Modal show={mostrarClave} onHide={() => setMostrarClave(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirmar cambios</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group controlId="clave">
            <Form.Label>Ingrese la clave</Form.Label>
            <Form.Control
              type="password"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              autoFocus
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setMostrarClave(false)}>Cancelar</Button>
          <Button variant="primary" onClick={guardarCambios} disabled={guardando}>
            {guardando ? <Spinner size="sm" animation="border" /> : 'Confirmar'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  )
}

export default TarjetaEquipo
