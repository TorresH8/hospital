import { Routes, Router, Route, Link, BrowserRouter } from 'react-router-dom';
import Inicio from './pages/Inicio.jsx';
import Formulario from './pages/Formulario.jsx';
import Directorio from './pages/Directorio.jsx';
import Servicios from './pages/Servicios.jsx';
import Contacto from './pages/Contacto.jsx';
import Admin from './pages/Admin.jsx';

//import './App.css'

function App() {

  return (
    <BrowserRouter>
     <Routes>
       <Route path='/' element={<Inicio/>}></Route>
       <Route path='/directorio' element={<Directorio/>}></Route>
       <Route path='/formulario' element={<Formulario />}></Route>
       <Route path='servicios' element={<Servicios/>}></Route>
       <Route path='/contacto' element={<Contacto/>}></Route>
       <Route path='/admin' element={<Admin/>}></Route>
     </Routes>
    </BrowserRouter>
  );
}

export default App
