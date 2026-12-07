import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { telHref } from '../data/sitio';
import '../css/inicio.css';
import Header from './vistas/Header.jsx';
import Footer from './vistas/Footer.jsx';
import Campo from './vistas/Campo.jsx';

const API_URL = '/api';
const CLAVE = 'tokenAdmin'; 
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SESION_VENCIDA = 'Tu sesión expiró. Inicia sesión de nuevo.';
const BOTON = 'btn btn--outline btn--outline-oscuro';
const CAMPO = {
  width: 'min(100%, 20rem)',
  boxSizing: 'border-box',
  padding: '0.55rem 1rem',
  border: '1px solid var(--azul)',
  borderRadius: '0.65rem',
  font: 'inherit',
};

const formatoMoneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const formatoFecha = (fecha) =>
  new Date(fecha.replace(' ', 'T')).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });
const textoCosto = (costo) =>
  costo === null ? 'por consultar en informes' : costo === 0 ? 'sin costo' : formatoMoneda.format(costo);

const revisarCorreo = ({ correo }) =>
  correo.trim() && !CORREO.test(correo.trim()) ? { correo: 'Escribe un correo válido.' } : null;

const recursos = {
  doctores: {
    etiqueta: 'Doctores',
    singular: 'doctor',
    ruta: '/admin/doctores',
    selector: '/especialidades',
    nota: <>Los doctores aparecen en el <Link to="/directorio">Directorio médico</Link>.</>,
    campos: [
      ['especialistaId', 'Especialidad', 'select', null, 'Si no aparece ninguna, regístrala primero en la pestaña Especialidades.'],
      ['nombre', 'Nombre', 'text', 100],
      ['apellido', 'Apellido', 'text', 100],
      ['consultorio', 'Consultorio (opcional)', 'text', 50],
      ['horario', 'Horario de atención (opcional)', 'text', 100],
      ['telefono', 'Teléfono a 10 dígitos (opcional)', 'tel', 20],
      ['correo', 'Correo (opcional)', 'email', 150],
    ],
    revisar: revisarCorreo,
    titulo: ({ nombre, apellido }) => `${nombre} ${apellido}`,
    detalle: (d) => [
      d.especialidad,
      d.consultorio && `Consultorio: ${d.consultorio}`,
      d.horario && `Horario: ${d.horario}`,
      d.telefono && `Teléfono: ${d.telefono}`,
      d.correo && `Correo: ${d.correo}`,
    ],
  },
  especialidades: {
    etiqueta: 'Especialidades',
    singular: 'especialidad',
    ruta: '/admin/especialidades',
    lista: '/especialidades',
    nota: <>Las especialidades aparecen en <Link to="/servicios">Servicios</Link> y en el <Link to="/directorio">Directorio médico</Link>. Una especialidad con doctores no se puede eliminar.</>,
    campos: [
      ['nombre', 'Nombre de la especialidad', 'text', 100],
      ['descripcion', 'Descripción (opcional)', 'textarea', 500],
    ],
    titulo: ({ nombre }) => nombre,
    detalle: (d) => [d.descripcion],
  },
  servicios: {
    etiqueta: 'Servicios',
    singular: 'servicio',
    ruta: '/admin/servicios',
    lista: '/servicios',
    nota: <>Los servicios aparecen en <Link to="/servicios">Servicios</Link>.</>,
    campos: [
      ['nombre', 'Nombre del servicio', 'text', 100],
      ['descripcion', 'Descripción (opcional)', 'textarea', 500],
      ['costo', 'Costo en pesos (opcional)', 'text', 11, 'Déjalo vacío para que se consulte en informes, o escribe 0 si no tiene costo.'],
      ['disponible', 'Disponible por el momento', 'checkbox'],
    ],
    titulo: ({ nombre }) => nombre,
    detalle: (d) => [d.descripcion, `Costo: ${textoCosto(d.costo)}`, d.disponible ? 'Disponible' : 'No disponible por el momento'],
  },
  solicitudes: {
    etiqueta: 'Solicitudes de contacto',
    singular: 'solicitud',
    ruta: '/admin/contactos',
    crear: false,
    nota: 'Personas que pidieron que las contactemos, de la más reciente a la más antigua.',
    campos: [
      ['nombre', 'Nombre', 'text', 150],
      ['correo', 'Correo', 'email', 150],
      ['telefono', 'Teléfono a 10 dígitos', 'tel', 20],
      ['mensaje', 'Mensaje', 'textarea', 2000],
    ],
    revisar: revisarCorreo,
    titulo: ({ nombre }) => nombre,
    detalle: (s) => [
      formatoFecha(s.fecha),
      <>Correo: <a href={`mailto:${s.correo}`}>{s.correo}</a></>,
      s.telefono && <>Teléfono: <a href={telHref(s.telefono)}>{s.telefono}</a></>,
      ...s.mensaje.split('\n').filter(Boolean),
    ],
  },
};

async function api(ruta, token, cuerpo, metodo = cuerpo ? 'POST' : 'GET') {
  const respuesta = await fetch(API_URL + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: cuerpo && JSON.stringify(cuerpo),
  });
  return { ok: respuesta.ok, estado: respuesta.status, datos: await respuesta.json().catch(() => ({})) };
}

const Aviso = ({ error, children }) => (
  <div className={error ? 'estado estado--error' : 'estado'} role={error ? 'alert' : 'status'}>
    {children}
  </div>
);

function useFormulario({ token, onSalir, ruta, metodo, inicial, mensaje = '', revisar, alGuardar }) {
  const [datos, setDatos] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [general, setGeneral] = useState(mensaje);
  const [enviando, setEnviando] = useState(false);

  const cambiar = ({ target: { name, value, type, checked } }) => {
    setDatos((anterior) => ({ ...anterior, [name]: type === 'checkbox' ? checked : value }));
    setErrores((anterior) => ({ ...anterior, [name]: undefined }));
  };

  const campo = (nombre) => ({
    id: nombre,
    name: nombre,
    value: datos[nombre],
    onChange: cambiar,
    'aria-invalid': errores[nombre] ? 'true' : undefined,
  });

  const enviar = async (evento) => {
    evento.preventDefault();
    if (enviando) return;
    setGeneral('');

    const locales = revisar?.(datos);
    if (locales) return setErrores(locales);

    setEnviando(true);
    try {
      const { ok, estado, datos: respuesta } = await api(ruta, token, datos, metodo);
      if (ok) return alGuardar(datos, respuesta);
      if (estado === 401 && token) return onSalir(SESION_VENCIDA);
      setErrores(respuesta.campos ?? {});
      setGeneral(respuesta.error || 'No pudimos guardar los cambios.');
    } catch {
      setGeneral('No pudimos conectar con el servidor.');
    }
    setEnviando(false);
  };

  return { datos, errores, general, enviando, campo, enviar };
}

function Entradas({ lista, registro: { datos, errores, campo }, opciones = [] }) {
  return lista.map(([nombre, etiqueta, tipo, largo, nota]) => {
    const propiedades = campo(nombre);

    if (tipo === 'checkbox') {
      return (
        <Campo key={nombre} id={nombre} error={errores[nombre]}>
          <input type="checkbox" checked={datos[nombre]} {...propiedades} />{' '}
          <label htmlFor={nombre}>{etiqueta}</label>
        </Campo>
      );
    }

    let control = <input type={tipo} maxLength={largo} {...propiedades} />;
    if (tipo === 'textarea') control = <textarea rows="4" maxLength={largo} {...propiedades} />;
    if (tipo === 'select') {
      control = (
        <select {...propiedades}>
          <option value="">Elige una opción</option>
          {opciones.map(({ id, nombre: texto }) => (
            <option key={id} value={id}>{texto}</option>
          ))}
        </select>
      );
    }

    return (
      <Campo key={nombre} id={nombre} etiqueta={etiqueta} nota={nota} error={errores[nombre]}>
        {control}
      </Campo>
    );
  });
}

const vacio = (campos) =>
  Object.fromEntries(campos.map(([nombre, , tipo]) => [nombre, tipo === 'checkbox' ? true : '']));

function Edicion({ recurso, item, opciones, token, onSalir, onListo, onCancelar }) {
  const registro = useFormulario({
    token,
    onSalir,
    ruta: item ? `${recurso.ruta}/${item.id}` : recurso.ruta,
    metodo: item ? 'PUT' : 'POST',
    inicial: item
      ? Object.fromEntries(recurso.campos.map(([nombre]) => [nombre, item[nombre] ?? '']))
      : vacio(recurso.campos),
    revisar: recurso.revisar,
    alGuardar: (datos) =>
      onListo(`${item ? 'Se guardaron los cambios de' : 'Se registró:'} ${recurso.titulo(datos).trim()}.`),
  });

  return (
    <form onSubmit={registro.enviar} noValidate>
      {registro.general && <Aviso error><p>{registro.general}</p></Aviso>}
      <ul className="aseguradoras__lista">
        <Entradas lista={recurso.campos} registro={registro} opciones={opciones} />
      </ul>
      <div className="hero__acciones">
        <button type="submit" className="btn btn--teal" disabled={registro.enviando}>
          {registro.enviando ? 'Guardando…' : item ? 'Guardar cambios' : `Registrar ${recurso.singular}`}
        </button>
        <button type="button" className={BOTON} onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

function Gestor({ id, token, onSalir }) {
  const recurso = recursos[id];
  const [lista, setLista] = useState(null); 
  const [opciones, setOpciones] = useState([]);
  const [modo, setModo] = useState(null); 
  const [mensaje, setMensaje] = useState(null); 
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    Promise.all([api(recurso.lista ?? recurso.ruta, token), recurso.selector && api(recurso.selector)])
      .then(([principal, selector]) => {
        if (principal.estado === 401) return onSalir(SESION_VENCIDA);
        setLista(principal.ok ? principal.datos : false);
        if (selector?.ok) setOpciones(selector.datos);
      })
      .catch(() => setLista(false));
  }, [recurso, token, onSalir, recarga]);

  const abrir = (nuevoModo) => {
    setMensaje(null);
    setModo(nuevoModo);
  };

  const listo = (texto) => {
    setMensaje({ texto });
    setModo(null);
    setRecarga((n) => n + 1);
  };

  const eliminar = async (item) => {
    const nombre = recurso.titulo(item).trim();
    if (!window.confirm(`¿Eliminar ${nombre}? Esta acción no se puede deshacer.`)) return;

    setMensaje(null);
    try {
      const { ok, estado, datos } = await api(`${recurso.ruta}/${item.id}`, token, undefined, 'DELETE');
      if (estado === 401) return onSalir(SESION_VENCIDA);
      if (ok) listo(`Se eliminó: ${nombre}.`);
      else setMensaje({ texto: datos.error || 'No pudimos eliminarlo.', error: true });
    } catch {
      setMensaje({ texto: 'No pudimos conectar con el servidor.', error: true });
    }
  };

  return (
    <section>
      <h2>{modo === null ? recurso.etiqueta : `${modo === 'nuevo' ? 'Registrar' : 'Editar'} ${recurso.singular}`}</h2>
      {modo === null && <p className="aseguradoras__nota">{recurso.nota}</p>}
      {mensaje && <Aviso error={mensaje.error}><p>{mensaje.texto}</p></Aviso>}

      {modo !== null ? (
        <Edicion
          key={modo === 'nuevo' ? 'nuevo' : modo.id}
          recurso={recurso}
          item={modo === 'nuevo' ? null : modo}
          opciones={opciones}
          token={token}
          onSalir={onSalir}
          onListo={listo}
          onCancelar={() => abrir(null)}
        />
      ) : (
        <>
          {recurso.crear !== false && (
            <div className="hero__acciones">
              <button type="button" className="btn btn--teal" onClick={() => abrir('nuevo')}>
                Registrar {recurso.singular}
              </button>
            </div>
          )}

          {lista === null && <Aviso><p>Cargando…</p></Aviso>}
          {lista === false && <Aviso error><p>No pudimos cargar la lista. Recarga la página.</p></Aviso>}
          {lista?.length === 0 && <Aviso><p>Todavía no hay registros.</p></Aviso>}

          {lista?.length > 0 && (
            <ul className="aseguradoras__lista">
              {lista.map((item) => (
                <li key={item.id}>
                  {recurso.titulo(item)}
                  {recurso.detalle(item).filter(Boolean).map((linea, i) => (
                    <p key={i} className="aseguradoras__nota">{linea}</p>
                  ))}
                  <div className="hero__acciones">
                    <button type="button" className={BOTON} onClick={() => abrir(item)}>
                      Editar
                    </button>
                    <button type="button" className={BOTON} onClick={() => eliminar(item)}>
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

function Panel({ token, onSalir }) {
  const [vista, setVista] = useState('doctores');
  const clase = (activa) => (activa ? 'btn btn--teal' : BOTON);

  return (
    <div className="bienvenida__rejilla">
      <div className="hero__acciones">
        {Object.entries(recursos).map(([id, { etiqueta }]) => (
          <button key={id} type="button" className={clase(vista === id)} aria-pressed={vista === id} onClick={() => setVista(id)}>
            {etiqueta}
          </button>
        ))}
        <button type="button" className={clase(false)} onClick={() => onSalir()}>
          Cerrar sesión
        </button>
      </div>

      <Gestor key={vista} id={vista} token={token} onSalir={onSalir} />
    </div>
  );
}

function Acceso({ aviso, onEntrar }) {
  const { general, enviando, campo, enviar } = useFormulario({
    ruta: '/admin/login',
    metodo: 'POST',
    inicial: { usuario: '', password: '' },
    mensaje: aviso,
    alGuardar: (_, { token }) => onEntrar(token),
  });

  return (
    <>
      <h2>Iniciar sesión</h2>
      <p className="aseguradoras__nota">Acceso solo para personal autorizado.</p>

      <form onSubmit={enviar}>
        {general && <Aviso error><p>{general}</p></Aviso>}
        <ul className="aseguradoras__lista">
          <Campo id="usuario" etiqueta="Usuario">
            <input type="text" autoComplete="username" style={CAMPO} {...campo('usuario')} />
          </Campo>
          <Campo id="password" etiqueta="Contraseña">
            <input type="password" autoComplete="current-password" style={CAMPO} {...campo('password')} />
          </Campo>
        </ul>
        <button type="submit" className="btn btn--teal" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </>
  );
}

function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(CLAVE));
  const [aviso, setAviso] = useState('');

  const entrar = (nuevo) => {
    sessionStorage.setItem(CLAVE, nuevo);
    setToken(nuevo);
  };

  const salir = (mensaje = '') => {
    if (token) api('/admin/logout', token, {}).catch(() => {});
    sessionStorage.removeItem(CLAVE);
    setToken(null);
    setAviso(mensaje);
  };

  return (
    <>
      <Header />
      <main>
        <section className="page-head">
          <div className="container">
            <h1>Administración</h1>
            <p>Doctores, especialidades, servicios y solicitudes de contacto.</p>
          </div>
        </section>
        <section className="seccion">
          <div className="container">
            {token ? <Panel token={token} onSalir={salir} /> : <Acceso aviso={aviso} onEntrar={entrar} />}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Admin;