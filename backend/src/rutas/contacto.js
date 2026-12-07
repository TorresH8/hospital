import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import pool from '../../db.js';
import { envolver } from '../utilidades.js';

const router = Router();

const HORARIOS = ['Por la mañana', 'Por la tarde', 'Cualquier horario'];
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEFONO = /^[\d\s()+-]+$/;

const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');

const limitador = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Enviaste demasiadas solicitudes. Inténtalo más tarde.' },
});


router.get(
  '/areas',
  envolver(async (req, res) => {
    const [filas] = await pool.query(
      `SELECT id, area_o_nombre, correo, telefono, mensaje
         FROM contacto
        WHERE tipo_registro = 'area_hospital'
        ORDER BY id`,
    );

    res.json(
      filas.map((f) => ({
        id: f.id,
        nombre: f.area_o_nombre,
        correo: f.correo,
        telefono: f.telefono,
        horario: f.mensaje,
      })),
    );
  }),
);

router.post(
  '/',
  limitador,
  envolver(async (req, res) => {
    const cuerpo = req.body ?? {};
    const datos = {
      nombre: texto(cuerpo.nombre),
      correo: texto(cuerpo.correo),
      telefono: texto(cuerpo.telefono),
      area: texto(cuerpo.area),
      mensaje: texto(cuerpo.mensaje),
      horario: texto(cuerpo.horario),
    };

    const campos = {};
    if (datos.nombre.length < 3 || datos.nombre.length > 150) campos.nombre = 'Escribe tu nombre completo.';
    if (!CORREO.test(datos.correo) || datos.correo.length > 150) campos.correo = 'Escribe un correo válido.';
    if (
      !TELEFONO.test(datos.telefono) ||
      datos.telefono.length > 20 ||
      datos.telefono.replace(/\D/g, '').length !== 10
    ) {
      campos.telefono = 'Escribe tu teléfono a 10 dígitos.';
    }
    if (datos.mensaje.length < 10 || datos.mensaje.length > 2000) {
      campos.mensaje = 'El mensaje debe tener entre 10 y 2000 caracteres.';
    }
    if (!HORARIOS.includes(datos.horario)) campos.horario = 'Elige un horario de contacto válido.';
    if (cuerpo.acepta !== true) campos.acepta = 'Necesitamos tu autorización para contactarte.';

    if (!campos.area && datos.area) {
      const [area] = await pool.execute(
        "SELECT 1 FROM contacto WHERE tipo_registro = 'area_hospital' AND area_o_nombre = ? LIMIT 1",
        [datos.area],
      );
      if (area.length === 0) campos.area = 'Elige un área válida.';
    } else {
      campos.area = 'Elige el área con la que quieres hablar.';
    }

    if (Object.keys(campos).length > 0) {
      return res.status(400).json({ error: 'Revisa los datos del formulario.', campos });
    }

    const mensajeCompleto = `Área solicitada: ${datos.area}\nHorario preferido: ${datos.horario}\n\n${datos.mensaje}`;

    let resultado;
    try {
      [resultado] = await pool.execute(
        `INSERT INTO contacto (tipo_registro, area_o_nombre, correo, telefono, mensaje)
         VALUES ('solicitud_usuario', ?, ?, ?, ?)`,
        [datos.nombre, datos.correo, datos.telefono, mensajeCompleto],
      );
    } catch (error) {
      if (error.code === 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD' || error.errno === 1366) {
        return res.status(400).json({
          error: 'Tu solicitud tiene caracteres que no podemos guardar, como los emojis. Quítalos e inténtalo de nuevo.',
        });
      }
      throw error;
    }

    res.status(201).json({ id: resultado.insertId });
  }),
);

export default router;