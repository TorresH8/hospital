import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import pool from '../../db.js';

const router = Router();

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');
const fuera = (valor, min, max) => valor.length < min || valor.length > max;
const correoValido = (correo) => correo.length <= 150 && CORREO.test(correo);
const telefonoValido = (telefono) => telefono.length <= 20 && /^\d{10}$/.test(telefono.replace(/[\s()+-]/g, ''));
const hayErrores = (campos) => Object.keys(campos).length > 0;
const idDe = (req) => (Number.isInteger(Number(req.params.id)) ? Number(req.params.id) : 0);

const invalido = (res, campos) => res.status(400).json({ error: 'Revisa los datos del formulario.', campos });
const noExiste = (res) => res.status(404).json({ error: 'No se encontró el registro.' });

async function transaccion(trabajo) {
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    const resultado = await trabajo(conexion);
    await conexion.commit();
    return resultado;
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}

async function repetido(tabla, columna, nombre, id) {
  const [filas] = await pool.execute(`SELECT 1 FROM ${tabla} WHERE ${columna} = ? AND id <> ? LIMIT 1`, [nombre, id]);
  return filas.length > 0;
}

async function borrar(res, sentencia, id) {
  const [resultado] = await pool.execute(sentencia, [id]);
  return resultado.affectedRows ? res.sendStatus(204) : noExiste(res);
}

const sesiones = new Map();

const soloAdmin = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!(sesiones.get(token) > Date.now())) {
    sesiones.delete(token);
    return res.status(401).json({ error: 'Inicia sesión para continuar.' });
  }
  req.token = token;
  next();
};

router.post('/login', (req, res) => {
  const { ADMIN_USUARIO, ADMIN_PASSWORD } = process.env;
  const { usuario, password } = req.body ?? {};

  if (!ADMIN_USUARIO || !ADMIN_PASSWORD) console.error('Falta ADMIN_USUARIO o ADMIN_PASSWORD en el .env');

  if (!ADMIN_USUARIO || !ADMIN_PASSWORD || usuario !== ADMIN_USUARIO || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
  }

  const token = randomBytes(32).toString('hex');
  sesiones.set(token, Date.now() + 2 * 60 * 60 * 1000); // vence en 2 horas
  res.json({ token });
});

router.post('/logout', soloAdmin, (req, res) => {
  sesiones.delete(req.token);
  res.sendStatus(204);
});


async function leerDoctor(body) {
  const d = Object.fromEntries(
    ['nombre', 'apellido', 'consultorio', 'horario', 'telefono', 'correo'].map((c) => [c, texto(body?.[c])]),
  );
  d.especialistaId = Number(body?.especialistaId);

  const campos = {};
  if (fuera(d.nombre, 2, 100)) campos.nombre = 'Escribe el nombre del doctor.';
  if (fuera(d.apellido, 2, 100)) campos.apellido = 'Escribe el apellido del doctor.';
  if (fuera(d.consultorio, 0, 50)) campos.consultorio = 'El consultorio puede tener hasta 50 caracteres.';
  if (fuera(d.horario, 0, 100)) campos.horario = 'El horario puede tener hasta 100 caracteres.';
  if (d.telefono && !telefonoValido(d.telefono)) campos.telefono = 'Escribe el teléfono a 10 dígitos.';
  if (d.correo && !correoValido(d.correo)) campos.correo = 'Escribe un correo válido.';

  const [especialidad] = await pool.execute('SELECT 1 FROM especialista WHERE id = ?', [
    Number.isInteger(d.especialistaId) ? d.especialistaId : 0,
  ]);
  if (!especialidad.length) campos.especialistaId = 'Elige una especialidad.';

  return { d, campos };
}

const datosDoctor = (d) => [d.nombre, d.apellido, d.especialistaId, d.telefono || null, d.correo || null, d.horario || null];

router.get('/doctores', soloAdmin, async (req, res) => {
  const [filas] = await pool.query(
    `SELECT d.id, d.nombre, d.apellido, d.especialista_id AS especialistaId, e.nombre_especialidad AS especialidad,
            di.consultorio, d.horario, d.telefono, d.correo
       FROM doctor d
       JOIN especialista e ON e.id = d.especialista_id
       LEFT JOIN directorio di ON di.doctor_id = d.id
      ORDER BY d.apellido, d.nombre`,
  );
  res.json(filas);
});

router.post('/doctores', soloAdmin, async (req, res) => {
  const { d, campos } = await leerDoctor(req.body);
  if (hayErrores(campos)) return invalido(res, campos);

  const id = await transaccion(async (conexion) => {
    const [doctor] = await conexion.execute(
      `INSERT INTO doctor (nombre, apellido, especialista_id, telefono, correo, horario) VALUES (?, ?, ?, ?, ?, ?)`,
      datosDoctor(d),
    );
    await conexion.execute('INSERT INTO directorio (doctor_id, consultorio, estado_activo) VALUES (?, ?, 1)', [
      doctor.insertId,
      d.consultorio || null,
    ]);
    return doctor.insertId;
  });
  res.status(201).json({ id });
});

router.put('/doctores/:id', soloAdmin, async (req, res) => {
  const { d, campos } = await leerDoctor(req.body);
  if (hayErrores(campos)) return invalido(res, campos);

  const id = idDe(req);
  const existe = await transaccion(async (conexion) => {
    const [doctor] = await conexion.execute(
      `UPDATE doctor SET nombre = ?, apellido = ?, especialista_id = ?, telefono = ?, correo = ?, horario = ? WHERE id = ?`,
      [...datosDoctor(d), id],
    );
    if (!doctor.affectedRows) return false;

    const [directorio] = await conexion.execute('UPDATE directorio SET consultorio = ? WHERE doctor_id = ?', [
      d.consultorio || null,
      id,
    ]);
    if (!directorio.affectedRows) {
      await conexion.execute('INSERT INTO directorio (doctor_id, consultorio, estado_activo) VALUES (?, ?, 1)', [
        id,
        d.consultorio || null,
      ]);
    }
    return true;
  });
  existe ? res.json({ id }) : noExiste(res);
});

router.delete('/doctores/:id', soloAdmin, (req, res) => borrar(res, 'DELETE FROM doctor WHERE id = ?', idDe(req)));

async function leerEspecialidad(body, id = 0) {
  const e = { nombre: texto(body?.nombre), descripcion: texto(body?.descripcion) };

  const campos = {};
  if (fuera(e.nombre, 3, 100)) campos.nombre = 'Escribe el nombre de la especialidad (de 3 a 100 caracteres).';
  else if (await repetido('especialista', 'nombre_especialidad', e.nombre, id)) {
    campos.nombre = 'Ya existe una especialidad con ese nombre.';
  }
  if (fuera(e.descripcion, 0, 500)) campos.descripcion = 'La descripción puede tener hasta 500 caracteres.';

  return { e, campos };
}

router.post('/especialidades', soloAdmin, async (req, res) => {
  const { e, campos } = await leerEspecialidad(req.body);
  if (hayErrores(campos)) return invalido(res, campos);

  const [resultado] = await pool.execute('INSERT INTO especialista (nombre_especialidad, descripcion) VALUES (?, ?)', [
    e.nombre,
    e.descripcion || null,
  ]);
  res.status(201).json({ id: resultado.insertId });
});

router.put('/especialidades/:id', soloAdmin, async (req, res) => {
  const id = idDe(req);
  const { e, campos } = await leerEspecialidad(req.body, id);
  if (hayErrores(campos)) return invalido(res, campos);

  const [resultado] = await pool.execute('UPDATE especialista SET nombre_especialidad = ?, descripcion = ? WHERE id = ?', [
    e.nombre,
    e.descripcion || null,
    id,
  ]);
  resultado.affectedRows ? res.json({ id }) : noExiste(res);
});

router.delete('/especialidades/:id', soloAdmin, async (req, res) => {
  const id = idDe(req);
  const [[{ total }]] = await pool.execute('SELECT COUNT(*) AS total FROM doctor WHERE especialista_id = ?', [id]);
  if (total) {
    return res.status(409).json({ error: 'No se puede eliminar: todavía tiene doctores. Elimínalos o cámbialos de especialidad primero.' });
  }
  borrar(res, 'DELETE FROM especialista WHERE id = ?', id);
});

async function leerServicio(body, id = 0) {
  const s = {
    nombre: texto(body?.nombre),
    descripcion: texto(body?.descripcion),
    costo: String(body?.costo ?? '').trim(),
    disponible: body?.disponible === true,
  };

  const campos = {};
  if (fuera(s.nombre, 3, 100)) campos.nombre = 'Escribe el nombre del servicio (de 3 a 100 caracteres).';
  else if (await repetido('servicio', 'nombre_servicio', s.nombre, id)) campos.nombre = 'Ya existe un servicio con ese nombre.';
  if (fuera(s.descripcion, 0, 500)) campos.descripcion = 'La descripción puede tener hasta 500 caracteres.';
  if (s.costo && !/^\d{1,8}(\.\d{1,2})?$/.test(s.costo)) campos.costo = 'Escribe el costo con números, por ejemplo 350 o 350.50.';

  return { s, campos };
}

const datosServicio = (s) => [s.nombre, s.descripcion || null, s.costo || null, s.disponible ? 1 : 0];

router.post('/servicios', soloAdmin, async (req, res) => {
  const { s, campos } = await leerServicio(req.body);
  if (hayErrores(campos)) return invalido(res, campos);

  const [resultado] = await pool.execute(
    'INSERT INTO servicio (nombre_servicio, descripcion, costo, disponible) VALUES (?, ?, ?, ?)',
    datosServicio(s),
  );
  res.status(201).json({ id: resultado.insertId });
});

router.put('/servicios/:id', soloAdmin, async (req, res) => {
  const id = idDe(req);
  const { s, campos } = await leerServicio(req.body, id);
  if (hayErrores(campos)) return invalido(res, campos);

  const [resultado] = await pool.execute(
    'UPDATE servicio SET nombre_servicio = ?, descripcion = ?, costo = ?, disponible = ? WHERE id = ?',
    [...datosServicio(s), id],
  );
  resultado.affectedRows ? res.json({ id }) : noExiste(res);
});

router.delete('/servicios/:id', soloAdmin, (req, res) => borrar(res, 'DELETE FROM servicio WHERE id = ?', idDe(req)));

router.get('/contactos', soloAdmin, async (req, res) => {
  const [filas] = await pool.query(
    `SELECT id, area_o_nombre AS nombre, correo, telefono, mensaje, fecha_registro AS fecha
       FROM contacto
      WHERE tipo_registro = 'solicitud_usuario'
      ORDER BY id DESC
      LIMIT 200`,
  );
  res.json(filas);
});

router.put('/contactos/:id', soloAdmin, async (req, res) => {
  const s = Object.fromEntries(['nombre', 'correo', 'telefono', 'mensaje'].map((c) => [c, texto(req.body?.[c])]));

  const campos = {};
  if (fuera(s.nombre, 3, 150)) campos.nombre = 'Escribe el nombre completo.';
  if (!correoValido(s.correo)) campos.correo = 'Escribe un correo válido.';
  if (!telefonoValido(s.telefono)) campos.telefono = 'Escribe el teléfono a 10 dígitos.';
  if (fuera(s.mensaje, 10, 2000)) campos.mensaje = 'El mensaje debe tener entre 10 y 2000 caracteres.';
  if (hayErrores(campos)) return invalido(res, campos);

  const id = idDe(req);
  const [resultado] = await pool.execute(
    `UPDATE contacto SET area_o_nombre = ?, correo = ?, telefono = ?, mensaje = ?
      WHERE id = ? AND tipo_registro = 'solicitud_usuario'`,
    [s.nombre, s.correo, s.telefono, s.mensaje, id],
  );
  resultado.affectedRows ? res.json({ id }) : noExiste(res);
});

router.delete('/contactos/:id', soloAdmin, (req, res) =>
  borrar(res, "DELETE FROM contacto WHERE id = ? AND tipo_registro = 'solicitud_usuario'", idDe(req)),
);

export default router;