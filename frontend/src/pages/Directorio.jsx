import { useEffect, useState } from 'react';
import { telHref } from '../data/sitio.js';
import '../css/inicio.css';
import Header from './vistas/Header.jsx';
import Footer from './vistas/Footer.jsx';

const API_URL = '/api';

const pedir = (ruta, signal) =>
  fetch(`${API_URL}/${ruta}`, { signal }).then((respuesta) => {
    if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);
    return respuesta.json();
  });

function Directorio() {
  const [especialidades, setEspecialidades] = useState([]);
  const [doctores, setDoctores] = useState([]);
  const [estado, setEstado] = useState('cargando'); 
  const [seleccion, setSeleccion] = useState(null); 
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const control = new AbortController();

    Promise.all([pedir('especialidades', control.signal), pedir('directorio', control.signal)])
      .then(([listaEspecialidades, listaDoctores]) => {
        setEspecialidades(listaEspecialidades);
        setDoctores(listaDoctores);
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

  const visibles = especialidades.filter(
    (especialidad) => seleccion === null || especialidad.id === seleccion,
  );

  const claseFiltro = (activo) =>
    activo ? 'btn btn--teal' : 'btn btn--outline btn--outline-oscuro';

  return (
    <>
      <Header />
      <main>
        <section className="page-head">
          <div className="container">
            <h1>Directorio médico</h1>
            <p>Consulta los doctores que te atienden.</p>
          </div>
        </section>

        <section className="seccion">
          <div className="container">
            {estado === 'cargando' && (
              <div className="estado" role="status">
                <p>Cargando directorio…</p>
              </div>
            )}

            {estado === 'error' && (
              <div className="estado estado--error" role="alert">
                <p>No pudimos cargar el directorio.</p>
                <button type="button" className="btn btn--teal" onClick={reintentar}>
                  Reintentar
                </button>
              </div>
            )}

            {estado === 'listo' && especialidades.length === 0 && (
              <div className="estado">
                <p>Todavía no hay especialidades registradas.</p>
              </div>
            )}

            {estado === 'listo' && especialidades.length > 0 && (
              <div className="bienvenida__rejilla">
                <div className="hero__acciones" role="group" aria-label="Filtrar por especialidad">
                  <button
                    type="button"
                    className={claseFiltro(seleccion === null)}
                    aria-pressed={seleccion === null}
                    onClick={() => setSeleccion(null)}
                  >
                    Todas
                  </button>
                  {especialidades.map((especialidad) => (
                    <button
                      key={especialidad.id}
                      type="button"
                      className={claseFiltro(seleccion === especialidad.id)}
                      aria-pressed={seleccion === especialidad.id}
                      onClick={() => setSeleccion(especialidad.id)}
                    >
                      {especialidad.nombre}
                    </button>
                  ))}
                </div>

                {visibles.map((especialidad) => {
                  const lista = doctores.filter((d) => d.especialidad === especialidad.nombre);

                  return (
                    <section key={especialidad.id}>
                      <h2>{especialidad.nombre}</h2>
                      <p className="aseguradoras__nota">{especialidad.descripcion}</p>

                      {lista.length === 0 ? (
                        <div className="estado">
                          <p>Por ahora no hay doctores disponibles en esta especialidad.</p>
                        </div>
                      ) : (
                        <ul className="aseguradoras__lista">
                          {lista.map((doctor) => (
                            <li key={doctor.id}>
                              {doctor.nombre} {doctor.apellido}
                              {doctor.consultorio && (
                                <p className="aseguradoras__nota">Consultorio: {doctor.consultorio}</p>
                              )}
                              {doctor.horario && (
                                <p className="aseguradoras__nota">Horario: {doctor.horario}</p>
                              )}
                              {doctor.telefono && (
                                <p className="aseguradoras__nota">
                                  Teléfono: <a href={telHref(doctor.telefono)}>{doctor.telefono}</a>
                                </p>
                              )}
                              {doctor.correo && (
                                <p className="aseguradoras__nota">
                                  Correo: <a href={`mailto:${doctor.correo}`}>{doctor.correo}</a>
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Directorio;
