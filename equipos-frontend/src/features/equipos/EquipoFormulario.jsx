import { useEffect, useState } from 'react'
import { Form, Button, Row, Col, Spinner, Alert } from 'react-bootstrap'
import api from '../../services/api'

function EquipoFormulario({ modo, equipoId = null, onSuccess }) {
  const [equipo, setEquipo] = useState({
    Nombre: '',
    Codigo: '',
    Marca: '',
    Modelo: '',
    NumeroSerie: '',
    EnlaceManual: '',
    Notas: '',
    Imagen: '',
    SubUbicacionId: '',
    Pertenencia: '',
    Pendiente: false
  })
  const [sububicaciones, setSubUbicaciones] = useState([])
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)
  const [aviso, setAviso] = useState(null)
  const [camposFaltantes, setCamposFaltantes] = useState([])
  const [imagenActual, setImagenActual] = useState(null)
  const [imagenNueva, setImagenNueva] = useState(null)

  useEffect(() => {
    const cargarSubUbicaciones = async () => {
      try {
        const res = await api.get('/ubicaciones/sububicaciones')
        setSubUbicaciones(res.data)
      } catch (e) {
        console.error(e)
        setSubUbicaciones([])
      }
    }

    cargarSubUbicaciones()

    if (modo === 'editar' && equipoId) {
      setCargando(true)
      api.get(`/equipos/${equipoId}`)
        .then(res => {
          setEquipo(res.data)
          setImagenActual(res.data.Imagen || null)
        })
        .catch(() => setError('No se pudo cargar el equipo'))
        .finally(() => setCargando(false))
    }
  }, [modo, equipoId])

  const handleChange = (e) => {
  const { name, value, type, checked, files } = e.target

  if (name === 'Imagen' && files.length > 0) {
    setImagenNueva(files[0])
    return
  }

  setEquipo(prev => ({
    ...prev,
    [name]: type === 'checkbox' ? checked : value
  }))
}

  const handleSubmit = async (e) => {
    e.preventDefault()
    setAviso(null)
    setError(null)

    const camposObligatorios = ['Codigo', 'Nombre', 'Marca', 'Pertenencia', 'SubUbicacionId']
    const faltan = camposObligatorios.filter(c => !equipo[c]?.toString().trim())

    if (faltan.length > 0) {
      setAviso('Por favor completa todos los campos obligatorios.')
      setCamposFaltantes(faltan)
      return
    }

    setCamposFaltantes([])
    setCargando(true)

    try {
      const formData = new FormData()
      for (const campo in equipo) {
        if (campo !== 'Imagen') {
          formData.append(campo, equipo[campo])
        }
      }
      if (imagenNueva) {
        formData.append('Imagen', imagenNueva)
      }

      if (modo === 'nuevo') {
        await api.post('/equipos', formData)
      } else {
        await api.put(`/equipos/${equipoId}`, formData)
      }

      onSuccess?.()
    } catch (err) {
      console.error('❌ Error al guardar:', err)
      setError('Hubo un error al guardar el equipo')
    } finally {
      setCargando(false)
    }
  }

  const campoInvalido = (campo) => camposFaltantes.includes(campo)
  const URL_BASE_IMAGENES = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')

  return (
    <>
      {error && <Alert variant="danger">{error}</Alert>}
      {aviso && <Alert variant="warning">{aviso}</Alert>}

      <Form onSubmit={handleSubmit} encType="multipart/form-data">
        <Row className="mb-3">
          <Col md={6}>
            <Form.Group controlId="Nombre">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                name="Nombre"
                value={equipo.Nombre}
                onChange={handleChange}
                isInvalid={campoInvalido('Nombre')}
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="Codigo">
              <Form.Label>Código</Form.Label>
              <Form.Control
                name="Codigo"
                value={equipo.Codigo}
                onChange={handleChange}
                isInvalid={campoInvalido('Codigo')}
              />
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col md={4}>
            <Form.Group controlId="Marca">
              <Form.Label>Marca</Form.Label>
              <Form.Control
                name="Marca"
                value={equipo.Marca}
                onChange={handleChange}
                isInvalid={campoInvalido('Marca')}
              />
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group controlId="Modelo">
              <Form.Label>Modelo</Form.Label>
              <Form.Control name="Modelo" value={equipo.Modelo} onChange={handleChange} />
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group controlId="NumeroSerie">
              <Form.Label>Número de serie</Form.Label>
              <Form.Control name="NumeroSerie" value={equipo.NumeroSerie} onChange={handleChange} />
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col md={6}>
            <Form.Group controlId="SubUbicacionId">
              <Form.Label>Sub-Ubicación</Form.Label>
              <Form.Select
                name="SubUbicacionId"
                value={equipo.SubUbicacionId || ''}
                onChange={handleChange}
                isInvalid={campoInvalido('SubUbicacionId')}
              >
                <option value="">-- Selecciona una sububicación --</option>
                {sububicaciones.map((s) => (
                  <option key={s.Id} value={s.Id}>{s.Nombre}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="Pertenencia">
              <Form.Label>Pertenencia</Form.Label>
              <Form.Select
                name="Pertenencia"
                value={equipo.Pertenencia}
                onChange={handleChange}
                isInvalid={campoInvalido('Pertenencia')}
              >
                <option value="">-- Selecciona una opción --</option>
                <option value="Activo">Activo</option>
                <option value="Comodato">Comodato</option>
                <option value="Otro">Otro</option>
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col md={6}>
            <Form.Group controlId="EnlaceManual">
              <Form.Label>Enlace de manual</Form.Label>
              <Form.Control
                name="EnlaceManual"
                type="url"
                value={equipo.EnlaceManual}
                onChange={handleChange}
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="Imagen">
              {imagenActual && (
                <div className="mb-3 text-center">
                  <img
                    src={`${URL_BASE_IMAGENES}${imagenActual}`}
                    alt="Imagen del equipo"
                    style={{ maxWidth: '180px', borderRadius: '8px', boxShadow: '0 2px 6px rgba(0,0,0,0.15)' }}
                  />
                  <div className="text-muted mt-1" style={{ fontSize: '0.85rem' }}>Imagen actual</div>
                </div>
              )}
              <Form.Label>Imagen (opcional)</Form.Label>
              <Form.Control name="Imagen" type="file" onChange={handleChange} />
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col>
            <Form.Group controlId="Notas">
              <Form.Label>Notas</Form.Label>
              <Form.Control
                as="textarea"
                name="Notas"
                rows={2}
                value={equipo.Notas}
                onChange={handleChange}
              />
            </Form.Group>
          </Col>
        </Row>

        <Form.Group controlId="Pendiente" className="mb-4">
          <Form.Check
            type="checkbox"
            label="¿Está pendiente?"
            name="Pendiente"
            checked={equipo.Pendiente}
            onChange={handleChange}
          />
        </Form.Group>

        <div className="d-flex justify-content-end gap-2">
          <Button variant="secondary" onClick={onSuccess}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={cargando}>
            {cargando ? <Spinner size="sm" animation="border" /> : 'Guardar'}
          </Button>
        </div>
      </Form>
    </>
  )
}

export default EquipoFormulario
