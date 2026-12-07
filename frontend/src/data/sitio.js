//Aqui vamos a poner los datos generales del sitio
//Con este archimos evitamos duplicar codigo
export const sitio = {
  nombre: 'Hospital Especializado de Guanajuato',
  telefono: '473 172 67676',
  urgencias: '473 100 3030',
  correo: 'contacto@hosgto.mx',
  direccion: 'Carretera Puentecillas 100',
  horarios: [
    { area: 'Urgencias', horario: 'Las 24 horas, todos los días' },
    { area: 'Consulta externa', horario: 'Lunes a sábado, 7:00 a 20:00' },
    { area: 'Laboratorio e imagenología', horario: 'Todos los días, 6:00 a 22:00' },
    { area: 'Farmacia', horario: 'Las 24 horas' },
  ],
  aseguradoras: [
    'GNP Seguros',
    'IMSS',
    'ISTE',
  ],

};
export const telHref = (telefono) => `tel:${telefono.replace(/\D/g, '')}`;