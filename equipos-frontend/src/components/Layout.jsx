import { Container, Navbar, Nav } from 'react-bootstrap'
import { Outlet } from 'react-router-dom'
import logo from '../assets/logo.png' // Coloca tu logo real en src/assets

function Layout() {
  return (
    <>
      {/* Header */}
      <Navbar bg="light" expand="lg" className="mb-4 border-bottom shadow-sm">
        <Container>
          <Navbar.Brand>
            <img src={logo} alt="Logo" height="40" className="me-2" />
          </Navbar.Brand>
          <Nav className="ms-auto">
            {/* Puedes agregar navegación aquí */}
          </Nav>
        </Container>
      </Navbar>

      {/* Contenido */}
      <Container className="mb-5">
        <Outlet />
      </Container>

      {/* Footer */}
      <footer className="bg-light text-center py-3 border-top mt-auto">
        <small className="text-muted">© {new Date().getFullYear()} Hospital San Benito</small>
      </footer>
    </>
  )
}

export default Layout
