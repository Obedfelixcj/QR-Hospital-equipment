import React from "react";
import { Button } from "react-bootstrap";

const Paginacion = ({ totalPaginas, paginaActual, cambiarPagina }) => {
  const renderizarBotones = () => {
    const botones = [];

    if (paginaActual > 1) {
      botones.push(
        <Button
          key="prev"
          variant="light"
          size="sm"
          className="mx-1"
          onClick={() => cambiarPagina(paginaActual - 1)}
        >
          &lt;
        </Button>
      );
    }

    for (let i = 1; i <= totalPaginas; i++) {
      const mostrar =
        i === 1 ||
        i === totalPaginas ||
        (i >= paginaActual - 2 && i <= paginaActual + 2);

      const mostrarPuntos =
        i === paginaActual - 3 || i === paginaActual + 3;

      if (mostrar) {
        botones.push(
          <Button
            key={i}
            variant={paginaActual === i ? "primary" : "light"}
            size="sm"
            className="mx-1"
            onClick={() => cambiarPagina(i)}
          >
            {i}
          </Button>
        );
      } else if (mostrarPuntos) {
        botones.push(
          <span key={`dots-${i}`} className="mx-2 align-self-center">
            ...
          </span>
        );
      }
    }

    if (paginaActual < totalPaginas) {
      botones.push(
        <Button
          key="next"
          variant="light"
          size="sm"
          className="mx-1"
          onClick={() => cambiarPagina(paginaActual + 1)}
        >
          &gt;
        </Button>
      );
    }

    return botones;
  };

  if (totalPaginas <= 1) return null;

  return (
    <div className="d-flex justify-content-center mt-3 flex-wrap">
      {renderizarBotones()}
    </div>
  );
};

export default Paginacion;
