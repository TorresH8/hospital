import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
//import Logo from './Logo.jsx';
import { sitio, telHref } from '../../data/sitio';
import '../../css/header.css';

const enlaces = [
  { to: '/', texto: 'Inicio', end: true },
  { to: '/directorio', texto: 'Directorio' },
  { to: '/servicios', texto: 'Servicios' },
  { to: '/contacto', texto: 'Contacto' },
  {to: '/admin', texto: 'Administración' }
];

function Header() {
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);

  return (
    <header className="header">
      <div className="container header__barra">
        <Link to="/" className="header__marca" onClick={cerrar}>
          <span>{sitio.nombre}</span>
        </Link>

        <button
          type="button"
          className="header__boton"
          hidden
          aria-expanded={abierto}
          aria-controls="menu-principal"
          onClick={() => setAbierto(!abierto)}
        >
          {abierto ? 'Cerrar' : 'Menú'}
        </button>

        <nav
          id="menu-principal"
          className={`header__nav${abierto ? ' header__nav--abierto' : ''}`}
          aria-label="Principal"
        >
          <ul className="header__lista">
            {enlaces.map((enlace) => (
              <li key={enlace.to}>
                <NavLink
                  to={enlace.to}
                  end={enlace.end}
                  onClick={cerrar}
                  className={({ isActive }) =>
                    `btn btn--outline-claro${isActive ? ' btn--outline' : ''}`
                  }
                >
                  {enlace.texto}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
export default Header;