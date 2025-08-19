import { useEffect, useState } from 'react'
import api from '../../services/api'
import { Table, Button, Container, Form, Row, Col, Spinner, Alert, Modal, Dropdown } from 'react-bootstrap'
import { FiEdit, FiAlertTriangle, FiCheckCircle, FiTrash, FiX, FiTool } from 'react-icons/fi'
import { MdQrCode } from 'react-icons/md'
import ModalEquipo from '../../components/ModalEquipo'
import ModalQR from '../../components/ModalQR'
import ModalUbicaciones from '../../components/ModalUbicaciones'
import ModalBitacora from '../../components/ModalBitacora'
import Paginacion from '../../components/Paginacion'

function EquipoLista() {
  const [mostrarQR, setMostrarQR] = useState(false)
  const [qrInfo, setQrInfo] = useState({ id: null, codigo: '', nombre: '' })
  const [equipos, setEquipos] = useState([])
  const [filtrado, setFiltrado] = useState([])
  const [filtros, setFiltros] = useState({ busqueda: '', ubicacion: '', pertenencia: '', pendiente: '' })
  const [showModal, setShowModal] = useState(false)
  const [modo, setModo] = useState('nuevo')
  const [equipoId, setEquipoId] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [mostrarBitacora, setMostrarBitacora] = useState(false)
  const [equipoBitacoraId, setEquipoBitacoraId] = useState(null)
  const [mostrarModalUbicaciones, setMostrarModalUbicaciones] = useState(false)
  const [paginaActual, setPaginaActual] = useState(1)
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false)
  const [equipoAEliminar, setEquipoAEliminar] = useState(null)
  const [mensajeFeedback, setMensajeFeedback] = useState('')
  const [errorFeedback, setErrorFeedback] = useState('')
  const [mostrarHabilitados, setMostrarHabilitados] = useState(true)
  const equiposPorPagina = 10

  const obtenerEquipos = () => {
    setCargando(true)
    api.get('/equipos')
      .then(res => {
        const filtrados = res.data.filter(e => e.Habilitado === (mostrarHabilitados ? true : false))
        const ordenados = filtrados.sort((a, b) => {
          const codigoA = a.Codigo || ''
          const codigoB = b.Codigo || ''
          return codigoA.localeCompare(codigoB)
        })
        setEquipos(ordenados)
        setFiltrado(ordenados)
      })
      .catch(err => console.error('Error al cargar equipos', err))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    obtenerEquipos()
  }, [mostrarHabilitados])

  const abrirModal = (modo, id = null) => {
    setModo(modo)
    setEquipoId(id)
    setShowModal(true)
  }

  const cerrarModal = () => {
    setShowModal(false)
    setEquipoId(null)
    obtenerEquipos()
  }

  const handleFiltros = (e) => {
    const { name, value, type, checked } = e.target
    setFiltros(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
    setPaginaActual(1)
  }

  const limpiarFiltros = () => {
    setFiltros({ busqueda: '', ubicacion: '', pertenencia: '', pendiente: '' })
  }

  useEffect(() => {
    let resultados = equipos

    if (filtros.busqueda) {
      resultados = resultados.filter(e =>
        e.Nombre?.toLowerCase().includes(filtros.busqueda.toLowerCase()) ||
        e.Codigo?.toLowerCase().includes(filtros.busqueda.toLowerCase())
      )
    }
    if (filtros.ubicacion) {
      resultados = resultados.filter(e => e.UbicacionNombre === filtros.ubicacion)
    }
    if (filtros.pertenencia) {
      resultados = resultados.filter(e => e.Pertenencia === filtros.pertenencia)
    }
    if (filtros.pendiente !== '') {
      const esPendiente = filtros.pendiente === 'true'
      resultados = resultados.filter(e => e.Pendiente === esPendiente)
    }

    setFiltrado(resultados)
  }, [filtros, equipos])

  const totalPaginas = Math.ceil(filtrado.length / equiposPorPagina)
  const equiposPaginados = filtrado.slice(
    (paginaActual - 1) * equiposPorPagina,
    paginaActual * equiposPorPagina
  )

  const cambiarPagina = (num) => {
    setPaginaActual(num)
  }

  const deshabilitarEquipo = async () => {
    if (!equipoAEliminar) return

    try {
      await api.put(`/equipos/${equipoAEliminar}/deshabilitar`)
      setMensajeFeedback('Equipo deshabilitado correctamente')
      setErrorFeedback('')
      obtenerEquipos()
    } catch (error) {
      console.error('Error al deshabilitar:', error)
      setErrorFeedback('No se pudo deshabilitar el equipo')
      setMensajeFeedback('')
    } finally {
      setMostrarConfirmacion(false)
      setEquipoAEliminar(null)
      setTimeout(() => {
        setMensajeFeedback('')
        setErrorFeedback('')
      }, 3000)
    }
  }

  const ubicacionesUnicas = [...new Set(equipos.map(e => e.UbicacionNombre).filter(Boolean))]

  return (
    <Container className="mt-5">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Equipos Médicos</h2>
        <Dropdown>
          <Dropdown.Toggle variant="outline-primary" id="dropdown-basic">
            Opciones
          </Dropdown.Toggle>
          <Dropdown.Menu>
            <Dropdown.Item onClick={() => abrirModal('nuevo')}>Nuevo equipo</Dropdown.Item>
            <Dropdown.Item onClick={() => setMostrarModalUbicaciones(true)}>Ubicaciones</Dropdown.Item>
            <Dropdown.Item onClick={() => setMostrarHabilitados(!mostrarHabilitados)}>
              Ver {mostrarHabilitados ? 'deshabilitados' : 'habilitados'}
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>

      {mensajeFeedback && <Alert variant="success">{mensajeFeedback}</Alert>}
      {errorFeedback && <Alert variant="danger">{errorFeedback}</Alert>}

      {/* Filtros */}
      <Row className="mb-4">
        <Col md={4}>
          <Form.Control
            type="text"
            placeholder="Buscar por nombre o código..."
            name="busqueda"
            value={filtros.busqueda}
            onChange={handleFiltros}
          />
        </Col>
        <Col md={2}>
          <Form.Select name="ubicacion" value={filtros.ubicacion} onChange={handleFiltros}>
            <option value="">Ubicación</option>
            {ubicacionesUnicas.map((u, i) => (
              <option key={i} value={u}>{u}</option>
            ))}
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Select name="pertenencia" value={filtros.pertenencia} onChange={handleFiltros}>
            <option value="">Pertenencia</option>
            {['Activo', 'Comodato', 'Otro'].map((p, i) => (
              <option key={i} value={p}>{p}</option>
            ))}
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Select name="pendiente" value={filtros.pendiente} onChange={handleFiltros}>
            <option value="">Pendiente</option>
            <option value="true">Sí</option>
            <option value="false">No</option>
          </Form.Select>
        </Col>
        <Col md={2}>
          <Button variant="secondary" onClick={limpiarFiltros}>
            <FiX /> Limpiar
          </Button>
        </Col>
      </Row>

      {/* Tabla */}
      {cargando ? (
        <div className="text-center py-5">
          <Spinner animation="border" />
        </div>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th></th>
              <th>Código</th>
              <th>Nombre</th>
              <th>Sub-Ubicación</th>
              <th>Notas</th>
              <th>Pertenencia</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {equiposPaginados.map(e => (
              <tr key={e.Id}>
                <td className="text-center">
                  {e.Pendiente
                    ? <FiAlertTriangle color="orange" />
                    : <FiCheckCircle color="green" />}
                </td>
                <td>{e.Codigo}</td>
                <td>{e.Nombre}</td>
                <td>{e.SubUbicacionNombre || 'N/A'}</td>
                <td>{e.Notas || '-'}</td>
                <td>{e.Pertenencia}</td>
                <td className="text-center">
                  <Button variant="warning" size="sm" onClick={() => abrirModal('editar', e.Id)}>
                    <FiEdit />
                  </Button>{' '}
                  <Button variant="info" size="sm" onClick={() => {
                    setEquipoBitacoraId(e.Id)
                    setMostrarBitacora(true)
                  }}>
                    <FiTool />
                  </Button>{' '}
                  <Button variant="secondary" size="sm" onClick={() => {
                    setQrInfo({ id: e.Id, codigo: e.Codigo, nombre: e.Nombre })
                    setMostrarQR(true)
                  }}>
                    <MdQrCode />
                  </Button>{' '}
                  {mostrarHabilitados && (
                    <Button variant="danger" size="sm" onClick={() => {
                      setEquipoAEliminar(e.Id)
                      setMostrarConfirmacion(true)
                    }}>
                      <FiTrash />
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {/* Paginación */}
      <Paginacion
        totalPaginas={totalPaginas}
        paginaActual={paginaActual}
        cambiarPagina={cambiarPagina}
      />

      {/* Modales */}
      <ModalEquipo
        show={showModal}
        handleClose={cerrarModal}
        modo={modo}
        equipoId={equipoId}
      />
      <ModalQR
        show={mostrarQR}
        onHide={() => setMostrarQR(false)}
        equipoId={qrInfo.id}
        codigo={qrInfo.codigo}
        nombre={qrInfo.nombre}
      />
      <ModalUbicaciones
        mostrar={mostrarModalUbicaciones}
        cerrar={() => setMostrarModalUbicaciones(false)}
      />
      <ModalBitacora
        mostrar={mostrarBitacora}
        cerrar={() => setMostrarBitacora(false)}
        equipoId={equipoBitacoraId}
      />
      <Modal show={mostrarConfirmacion} onHide={() => setMostrarConfirmacion(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirmar deshabilitado</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          ¿Estás seguro de que deseas deshabilitar este equipo?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setMostrarConfirmacion(false)}>Cancelar</Button>
          <Button variant="danger" onClick={deshabilitarEquipo}>Deshabilitar</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  )
}
export default EquipoLista
