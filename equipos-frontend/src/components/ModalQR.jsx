import { Modal, Button } from 'react-bootstrap'
import { QRCodeCanvas } from 'qrcode.react'
import { useRef } from 'react'

function ModalQR({ show, onHide, equipoId, codigo = '', nombre = '' }) {
  const canvasRef = useRef(null)
  const url = `${window.location.origin}/tarjeta/${equipoId}`

  const descargarQR = () => {
    const canvas = canvasRef.current?.querySelector('canvas')
    if (!canvas) return

    const link = document.createElement('a')
    const nombreArchivo = `QR_${codigo}_${nombre}`.replace(/\s+/g, '_')
    link.download = `${nombreArchivo}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Código QR</Modal.Title>
      </Modal.Header>
      <Modal.Body className="text-center" ref={canvasRef}>
        <QRCodeCanvas value={url} size={256} />
        <p className="mt-3 small">{url}</p>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>Cerrar</Button>
        <Button variant="success" onClick={descargarQR}>
          Descargar QR
        </Button>
        <Button
            variant="outline-primary"
            className="me-2"
            onClick={() =>
              window.open(`${window.location.origin}/tarjeta/${equipoId}`, '_blank')
            }
          >Ver tarjeta
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

export default ModalQR
