import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { sitio, telHref } from '../data/sitio.js';
import '../css/inicio.css';
import Header from './vistas/Header.jsx';
import Footer from './vistas/Footer.jsx';

const API_URL = '/api';

const formatoMoneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

const pedir = (ruta, signal) =>
  fetch(`${API_URL}/${ruta}`, { signal }).then((respuesta) => {
    if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);
    return respuesta.json();
  });

function Costo({ costo }) {
  if (costo === null) {
    return (
      <>
        Costo: consúltalo en informes, <a href={telHref(sitio.telefono)}>{sitio.telefono}</a>
      </>
    );
  }
  if (costo === 0) return <>Costo: sin costo</>;
  return <>Costo: {formatoMoneda.format(costo)}</>;
}

function Servicios() {
  const [servicios, setServicios] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [estado, setEstado] = useState('cargando'); 
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const control = new AbortController();

    Promise.all([pedir('servicios', control.signal), pedir('especialidades', control.signal)])
      .then(([listaServicios, listaEspecialidades]) => {
        setServicios(listaServicios);
        setEspecialidades(listaEspecialidades);
        setEstado('listo');
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setEstado('error');
      });

    return () => control.abort();
  }, [intento]);

  const reintentar = () => {
    setEstado('cargando');
    setIntento((n) => n + 1);
  };

  return (
    <>
      <Header />
      <main>
        <section className="page-head">
          <div className="container">
            <h1>Servicios</h1>
            <p>Conoce los servicios y las especialidades que operan dentro del hospital.</p>
          </div>
        </section>

        <section className="seccion">
          <div className="container">
            {estado === 'cargando' && (
              <div className="estado" role="status">
                <p>Cargando servicios…</p>
              </div>
            )}

            {estado === 'error' && (
              <div className="estado estado--error" role="alert">
                <p>No pudimos cargar los servicios.</p>
                <button type="button" className="btn btn--teal" onClick={reintentar}>
                  Reintentar
                </button>
              </div>
            )}

            {estado === 'listo' && (
              <div className="bienvenida__rejilla">
                <section>
                  <h2>Servicios</h2>
                  {servicios.length === 0 ? (
                    <div className="estado">
                      <p>Todavía no hay servicios registrados.</p>
                    </div>
                  ) : (
                    <ul className="aseguradoras__lista">
                      {servicios.map((servicio) => (
                        <li key={servicio.id}>
                          {servicio.nombre}
                          {servicio.descripcion && (
                            <p className="aseguradoras__nota">{servicio.descripcion}</p>
                          )}
                          <p className="aseguradoras__nota">
                            <Costo costo={servicio.costo} />
                          </p>
                          <p className="aseguradoras__nota">
                            {servicio.disponible ? 'Disponible' : 'No disponible por el momento'}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section>
                  <h2>Especialidades médicas</h2>
                  <p className="aseguradoras__nota">
                    Conoce a los doctores de cada una en el <Link to="/directorio">Directorio médico</Link>.
                  </p>
                  {especialidades.length === 0 ? (
                    <div className="estado">
                      <p>Todavía no hay especialidades registradas.</p>
                    </div>
                  ) : (
                    <ul className="aseguradoras__lista">
                      {especialidades.map((especialidad) => (
                        <li key={especialidad.id}>
                          {especialidad.nombre}
                          {especialidad.descripcion && (
                            <p className="aseguradoras__nota">{especialidad.descripcion}</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Servicios;