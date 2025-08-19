import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import EquipoLista from './features/equipos/EquipoLista'
import EquipoFormulario from './features/equipos/EquipoFormulario'
import EquipoDetalle from './features/equipos/EquipoDetalle'
import TarjetaEquipo from './features/equipos/TarjetaEquipo'
import Layout from './components/Layout'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<EquipoLista />} />
          <Route path="nuevo" element={<EquipoFormulario modo="nuevo" />} />
          <Route path="editar/:id" element={<EquipoFormulario modo="editar" />} />
          <Route path="/tarjeta/:id" element={<TarjetaEquipo />} />
          <Route path="detalle/:id" element={<EquipoDetalle />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
