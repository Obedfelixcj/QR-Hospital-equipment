import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../../services/api'
import { Container, Spinner, Row, Col, Alert, Button } from 'react-bootstrap'

function EquipoDetalle() {
  const { id } = useParams()
  const [equipo, setEquipo] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.get(`/equipos/${id}`)
      .then(res => setEquipo(res.data))
      .catch(() => setError('Equipo no encontrado'))
      .finally(() => setCargando(false))
  }, [id])

  if (cargando) return <div className="text-center py-5"><Spinner animation="border" /></div>
  if (error) return <Alert variant="danger">{error}</Alert>
  if (!equipo) return null

  return (
    <Container className="mt-5">
      <h3 className="mb-4">Detalle del Equipo</h3>
      <Row>
        <Col md={6}><strong>Nombre:</strong> {equipo.Nombre}</Col>
        <Col md={6}><strong>Código:</strong> {equipo.Codigo}</Col>
      </Row>
      <Row className="mt-3">
        <Col md={6}><strong>Marca:</strong> {equipo.Marca}</Col>
        <Col md={6}><strong>Modelo:</strong> {equipo.Modelo}</Col>
      </Row>
      <Row className="mt-3">
        <Col md={6}><strong>Serie:</strong> {equipo.NumeroSerie}</Col>
        <Col md={6}><strong>Ubicación:</strong> {equipo.UbicacionNombre || 'N/A'}</Col>
      </Row>
      <Row className="mt-3">
        <Col md={6}><strong>Pertenencia:</strong> {equipo.Pertenencia}</Col>
        <Col md={6}><strong>Pendiente:</strong> {equipo.Pendiente ? 'Sí' : 'No'}</Col>
      </Row>
      <Row className="mt-3">
        <Col><strong>Notas:</strong><br />{equipo.Notas || 'N/A'}</Col>
      </Row>
      {equipo.EnlaceManual && (
        <Row className="mt-3">
          <Col><strong>Manual:</strong> <a href={equipo.EnlaceManual} target="_blank" rel="noreferrer">Ver</a></Col>
        </Row>
      )}
      {equipo.Imagen && (
        <Row className="mt-3">
          <Col md={6}><img src={equipo.Imagen} alt="Imagen equipo" className="img-fluid" /></Col>
        </Row>
      )}
      <div className="mt-4">
        <Link to="/">
          <Button variant="secondary">← Volver</Button>
        </Link>
      </div>
    </Container>
  )
}

export default EquipoDetalle
