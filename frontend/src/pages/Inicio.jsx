//Importar funciones de navegacion
import { Link, useNavigate } from 'react-router-dom';
import { sitio, telHref } from '../data/sitio.js';
import './../css/inicio.css'
import Header from '../pages/vistas/Header.jsx';
import Footer from '../pages/vistas/Footer.jsx';

const queEncuentras = [
  
  {to: '/directorio', titulo: 'Consulta con especialistas', texto: 'Doctores de varias especialidades para atenderte.' },
  {to: '/servicios', titulo: 'Consulta nuestros servicios', texto: 'Servicios de la mas alta calidad del bajio' },
  {to: '/contacto', titulo: 'Agenta tu sita', texto: 'Te estamos esperando'}
  
];


//Creamos una funcion de Inicio de pagina
function Inicio() {
  const navigate = useNavigate();
  //useTitulo('');

  //Retorno de la vista del HTML
  return (
    <>
      <Header />
      <main>
      <section className='hero'>
    <div className='container hero__rejilla'>
        <div className='hero__texto'> 
          <h1 id='hero-titulo'>Bienveido al doctor</h1>
          <p className='hero__lead'>Hospital de alta especialidad de Guanajuato</p>
          <div className='hero__acciones'>
            <Link to="/directorio" className='btn btn--solid'>Buscar un doctor </Link>
            <Link to="/contacto" className="btn btn--outline btn--outline-claro">Contacto</Link>
          </div>
        </div>
        <div className='hero-horario'>
          <h2 className='hero__horarios-titulo'>Horarios de atencion</h2>
            <dl>
              {sitio.horarios.map((item) => (
                <div key={item.area} className='hero__horario'>
                  <dt>{item.area}</dt>
                  <dd>{item.horario}</dd>
                </div>
              ))}
          </dl>
        </div>
    </div>
      </section>
    
      <section className='seccion bienvenida' aria-labelledby='bienvenido-titulo'>
      <div className='container bienvenida__rejilla'>
          <div>
            <h2 id='bienvenida-titulo'>Bienvenida al Hostpital Especializado de Guanajuato</h2>
            <p>
              Reunimos el mejor talento de todo el estado, del pais y del mundo en un mismo edificio para brindar una mejor atencion a todos los pacientes
            </p>
          </div>
          <ul className='bienvenida__lista'>
            {queEncuentras.map((item) => (
              <li key={item.to}>
                <Link to={item.to}>
                  <strong>{item.titulo}</strong>
                  <span>{item.texto}</span>
                </Link>
              </li>
            ))}
          </ul>
      </div>
      </section>
    
      <section id='mision' className='section mision' aria-labelledby='mision-titulo'>
      <div className='container'>
        <div className='mision__rejilla'>
          <div>
            <h2 id='mision-titulo'>Mision</h2>
            <p>
              Nuestra mision es brindar atencion medica segura, oportuna y de alta calidad, con profesionales comprometidos y tecnologia de ultima generacion, tratando a cada paciente y a su familia con respeto.
            </p>
          </div>
          <div>
            <h2>Vision</h2>
            <p>
              Ser el hospital de confianza de los Guanajuatenses por la alta calidad de su atencion, la confianza de sus pacientes y la mejora constante de sus servicios.
            </p>
          </div>
        </div>
        <p className='mision__valores'>
          Lo que guia a nuestro trabajo es toda la familias de Guanajuato, trabajamos con respeto, seguridad, trabajo en equipo y honestidad
        </p>
      </div>
      </section>
    
      <section id='aseguradora' className='seccion aseguradora' aria-labelledby='aseguradoras-titulo'>
        <div className='container'>
          <h2 id='aseguradoras-titulo'>Seguros</h2>
          <p>
            Este hospital tiene convenios con el ISSTE, IMSS, entre otros
          </p>
          <ul className='aseguradoras__lista'>
            {sitio.aseguradoras.map((nombre) => (
              <li key={nombre}>{nombre}</li>
            ))}
          </ul>
          <p className='aseguradoras__nota'>
            <Link to='/contacto'>Escribenos</Link> y revisamos tu caso. La cobertura esta abierto al publico en
          </p>
        </div>
        </section>
      </main>
      <Footer/>
    </>
    
  );

}

export default Inicio;