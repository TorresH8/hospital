import { Link } from 'react-router-dom';
import { sitio, telHref } from '../../data/sitio';
import '../../css/footer.css';

const enlacesInternos = [
  { to: '/', texto: 'Inicio' },
  { to: '/#mision', texto: 'Misión y visión' },
  { to: '/directorio', texto: 'Directorio médico' },
];
const enlacesPagina = [
  { to: '/servicios', texto: 'Servicios' },
  { to: '/contacto', texto: 'Contacto' },
  { to: '/admin', texto: 'Administración' },
]

function Footer() {
   return (
      <footer className="footer">
        <div className="container footer__rejilla">
          <div className="footer__marca">
            <p className="footer__nombre">
              <span>{sitio.nombre}</span>
            </p>
            <p>{sitio.direccion}</p>
            <p>
              Informes: <Link to="/contacto">Contactanos</Link>
            </p>
          </div>
  
          <nav aria-labelledby="footer-sitio">
            <h2 id="footer-sitio" className="footer__titulo">
              En este sitio
            </h2>
            <ul>
              {enlacesInternos.map((enlace) => (
                <li key={enlace.to}>
                  <Link to={enlace.to}>{enlace.texto}</Link>
                </li>
              ))}
            </ul>
          </nav>
  
          <nav aria-labelledby="footer-externos">
            <h2 id="footer-externos" className="footer__titulo">
              Enlaces de interés
            </h2>
           <ul>
             {enlacesPagina.map((enlace) => (
               <li key={enlace.to}>
                 <Link to={enlace.to}>{ enlace.texto}</Link>
               </li>
             ))}
              
            </ul>
          </nav>
        </div>
  
        <div className="container footer__legal">
          <p>
            © 2026 Programacion Web.
          </p>
        </div>
      </footer>
    );
}

export default Footer;