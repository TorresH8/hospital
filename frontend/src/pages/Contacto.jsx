import { useEffect, useState } from 'react';
import { sitio, telHref } from '../data/sitio.js';
import '../css/inicio.css';
import Header from './vistas/Header.jsx';
import Footer from './vistas/Footer.jsx';

const API_URL = '/api';
const HORARIOS = ['Por la mañana', 'Por la tarde', 'Cualquier horario'];
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const vacio = {
  nombre: '',
  correo: '',
  telefono: '',
  area: '',
  horario: 'Cualquier horario',
  mensaje: '',
  acepta: false,
};

const textos = [
  ['nombre', 'Nombre completo', 'text', 'name', 150],
  ['correo', 'Correo electrónico', 'email', 'email', 150],
  ['telefono', 'Teléfono a 10 dígitos', 'tel', 'tel', 20],
];

function Campo({ id, etiqueta, nota, error, children }) {
  return (
    <li>
      {etiqueta && <label htmlFor={id}>{etiqueta}</label>}
      <p>{children}</p>
      {nota && <p className="aseguradoras__nota">{nota}</p>}
      {error && (
        <div className="estado estado--error" id={`${id}-error`}>
          <p>{error}</p>
        </div>
      )}
    </li>
  );
}

function Contacto() {
  const [areas, setAreas] = useState([]);
  const [estado, setEstado] = useState('cargando');
  const [intento, setIntento] = useState(0);

  const [datos, setDatos] = useState(vacio);
  const [errores, setErrores] = useState({});
  const [general, setGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [folio, setFolio] = useState(null);

  useEffect(() => {
    const control = new AbortController();

    fetch(`${API_URL}/contacto/areas`, { signal: control.signal })
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);
        return respuesta.json();
      })
      .then((lista) => {
        setAreas(lista);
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

  const cambiar = (evento) => {
    const { name, type, value, checked } = evento.target;
    setDatos((anterior) => ({ ...anterior, [name]: type === 'checkbox' ? checked : value }));
    setErrores((anterior) => ({ ...anterior, [name]: undefined }));
  };

  const campo = (nombre) => ({
    id: nombre,
    name: nombre,
    onChange: cambiar,
    'aria-invalid': errores[nombre] ? 'true' : undefined,
    'aria-describedby': errores[nombre] ? `${nombre}-error` : undefined,
  });

  const enviar = async (evento) => {
    evento.preventDefault();
    if (enviando) return;
    setGeneral('');

    if (!CORREO.test(datos.correo.trim())) {
      setErrores({ correo: 'Escribe un correo válido.' });
      evento.currentTarget.elements.correo.focus();
      return;
    }

    setEnviando(true);
    try {
      const respuesta = await fetch(`${API_URL}/contacto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos),
      });
      const cuerpo = await respuesta.json().catch(() => ({}));

      if (respuesta.status === 201) {
        setDatos(vacio);
        setErrores({});
        setFolio(cuerpo.id);
      } else {
        setErrores(cuerpo.campos ?? {});
        setGeneral(cuerpo.error || 'No pudimos enviar tu solicitud. Inténtalo de nuevo.');
      }
    } catch {
      setGeneral('No pudimos enviar tu solicitud. Revisa tu conexión e inténtalo de nuevo.');
    }
    setEnviando(false);
  };

  return (
    <>
      <Header />
      <main>
        <section className="page-head">
          <div className="container">
            <h1>Contacto</h1>
            <p>Encuentra a cada área del hospital o déjanos tus datos para que te contactemos.</p>
          </div>
        </section>

        <section className="seccion">
          <div className="container">
            <h2>Áreas del hospital</h2>
            <p className="aseguradoras__nota">
              ¿Es una urgencia? Llama al <a href={telHref(sitio.urgencias)}>{sitio.urgencias}</a>.
            </p>

            {estado === 'cargando' && (
              <div className="estado" role="status">
                <p>Cargando áreas…</p>
              </div>
            )}

            {estado === 'error' && (
              <div className="estado estado--error" role="alert">
                <p>No pudimos cargar las áreas.</p>
                <button type="button" className="btn btn--teal" onClick={reintentar}>
                  Reintentar
                </button>
              </div>
            )}

            {estado === 'listo' && areas.length === 0 && (
              <div className="estado">
                <p>Todavía no hay áreas registradas.</p>
              </div>
            )}

            {estado === 'listo' && areas.length > 0 && (
              <ul className="aseguradoras__lista">
                {areas.map((area) => (
                  <li key={area.id}>
                    {area.nombre}
                    {area.horario && <p className="aseguradoras__nota">Horario: {area.horario}</p>}
                    {area.telefono && (
                      <p className="aseguradoras__nota">
                        Teléfono: <a href={telHref(area.telefono)}>{area.telefono}</a>
                      </p>
                    )}
                    {area.correo && (
                      <p className="aseguradoras__nota">
                        Correo: <a href={`mailto:${area.correo}`}>{area.correo}</a>
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {estado === 'listo' && areas.length > 0 && (
          <section className="seccion mision" aria-labelledby="solicitud-titulo">
            <div className="container">
              <h2 id="solicitud-titulo">Déjanos tus datos</h2>
              <p className="aseguradoras__nota">
                Elige el área y te contactaremos en el horario que prefieras.
              </p>

              {folio !== null ? (
                <div className="estado" role="status">
                  <p>
                    Gracias, recibimos tu solicitud (folio {folio}). Nos pondremos en contacto
                    contigo en el horario que elegiste.
                  </p>
                  <button type="button" className="btn btn--teal" onClick={() => setFolio(null)}>
                    Enviar otra solicitud
                  </button>
                </div>
              ) : (
                <form onSubmit={enviar} noValidate>
                  {general && (
                    <div className="estado estado--error" role="alert">
                      <p>{general}</p>
                    </div>
                  )}

                  <ul className="aseguradoras__lista">
                    {textos.map(([nombre, etiqueta, tipo, autocompletar, largo]) => (
                      <Campo key={nombre} id={nombre} etiqueta={etiqueta} error={errores[nombre]}>
                        <input
                          type={tipo}
                          autoComplete={autocompletar}
                          maxLength={largo}
                          value={datos[nombre]}
                          {...campo(nombre)}
                        />
                      </Campo>
                    ))}

                    <Campo id="area" etiqueta="Área con la que quieres hablar" error={errores.area}>
                      <select value={datos.area} {...campo('area')}>
                        <option value="">Elige un área</option>
                        {areas.map((area) => (
                          <option key={area.id} value={area.nombre}>
                            {area.nombre}
                          </option>
                        ))}
                      </select>
                    </Campo>

                    <Campo id="horario" etiqueta="Horario para contactarte" error={errores.horario}>
                      <select value={datos.horario} {...campo('horario')}>
                        {HORARIOS.map((horario) => (
                          <option key={horario}>{horario}</option>
                        ))}
                      </select>
                    </Campo>

                    <Campo
                      id="mensaje"
                      etiqueta="Mensaje"
                      nota="Por tu privacidad, no incluyas diagnósticos ni datos médicos."
                      error={errores.mensaje}
                    >
                      <textarea rows={5} maxLength={2000} value={datos.mensaje} {...campo('mensaje')} />
                    </Campo>

                    <Campo id="acepta" error={errores.acepta}>
                      <input type="checkbox" checked={datos.acepta} {...campo('acepta')} />{' '}
                      <label htmlFor="acepta">
                        Autorizo que el hospital me contacte con los datos que escribí.
                      </label>
                    </Campo>
                  </ul>

                  <button type="submit" className="btn btn--teal" disabled={enviando}>
                    {enviando ? 'Enviando…' : 'Enviar solicitud'}
                  </button>
                </form>
              )}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}

export default Contacto;