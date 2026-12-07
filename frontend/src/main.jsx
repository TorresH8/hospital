import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './css/base.css'
import './css/index.css'
createRoot(document.getElementById('root')).render(
  <StrictMode>
      <App />
  </StrictMode>,
)

//function Footer() {
//  return (
//      <footer className="footer">
//        <div className="container footer__rejilla">
//          <div className="footer__marca">
//            <p className="footer__nombre">
//              <Logo />
//              <span>{sitio.nombre}</span>
//            </p>
//            <p>{sitio.direccion}</p>
//            <p>
//              Informes: <a href={telHref(sitio.telefono)}>{sitio.telefono}</a>
//              <br />
//              Urgencias: <a href={telHref(sitio.urgencias)}>{sitio.urgencias}</a>
//              <br />
//              <a href={`mailto:${sitio.correo}`}>{sitio.correo}</a>
//            </p>
//          </div>
//  
//          <nav aria-labelledby="footer-sitio">
//            <h2 id="footer-sitio" className="footer__titulo">
//              En este sitio
//            </h2>
//            <ul>
//              {enlacesInternos.map((enlace) => (
//                <li key={enlace.to}>
//                  <Link to={enlace.to}>{enlace.texto}</Link>
//                </li>
//              ))}
//            </ul>
//          </nav>
//  
//          <nav aria-labelledby="footer-externos">
//            <h2 id="footer-externos" className="footer__titulo">
//              Enlaces de interés
//            </h2>
//            <ul>
//              {enlacesExternos.map((enlace) => (
//                <li key={enlace.href}>
//                  <a href={enlace.href} target="_blank" rel="noopener noreferrer">
//                    {enlace.texto}
//                    <span className="sr-only"> (se abre en una pestaña nueva)</span>
//                  </a>
//                </li>
//              ))}
//            </ul>
//          </nav>
//        </div>
//  
//       
//      </footer>
//    );
//}