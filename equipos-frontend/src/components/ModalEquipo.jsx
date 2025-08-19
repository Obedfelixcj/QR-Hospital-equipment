import { Modal } from 'react-bootstrap'
import EquipoFormulario from '../features/equipos/EquipoFormulario'

function ModalEquipo({ show, handleClose, modo, equipoId }) {
  return (
    <Modal show={show} onHide={handleClose} size="lg" backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title>{modo === 'nuevo' ? 'Registrar Equipo' : 'Editar Equipo'}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <EquipoFormulario
          modo={modo}
          equipoId={equipoId}
          onSuccess={handleClose}
        />
      </Modal.Body>
    </Modal>
  )
}

export default ModalEquipo
