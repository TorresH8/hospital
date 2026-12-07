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

export default Campo;