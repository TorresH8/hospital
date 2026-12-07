//Importamos las librerias
import { useNavigate } from 'react-router-dom';

function Formulario() {
  
  //Configuracion del HTML
  return (
    <div>

      <button onClick={()=>navigate('/')}>Guardar</button>

    </div>

  );
}

export default Formulario;