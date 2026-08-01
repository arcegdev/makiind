"use client";
import React, { useState } from "react";

function page() {
  const [stepOne, setStepOne] = useState(true);
  const handleButton = () => {
    setStepOne(!stepOne);
    if (!stepOne) {
      // Aquí iría la lógica para enviar el formulario
    }
  };
  return (
    <div>
      <div className="divide-y-2 divide-fuchsia-500/30">
        <p className="text-2xl text-center py-2">Crear Usuario</p>
        <form className="flex flex-col gap-3 mt-5 items-center ">
          {stepOne ? (
            <div className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Nombre"
                className="flex text-sm px-4 border-1 rounded border-fuchsia-500/30 py-2 w-80"
              />
              <input
                type="text"
                placeholder="Apellido"
                className="flex text-sm px-4 border-1 rounded border-fuchsia-500/30 py-2 w-80"
              />
              <input
                type="text"
                placeholder="Teléfono"
                className="flex text-sm px-4 border-1 rounded border-fuchsia-500/30 py-2 w-80"
              />
              <input
                type="text"
                placeholder="Direccion"
                className="flex text-sm px-4 border-1 rounded border-fuchsia-500/30 py-2 w-80"
              />
              <input
                type="text"
                placeholder="Localidad"
                className="flex text-sm px-4 border-1 rounded border-fuchsia-500/30 py-2 w-80"
              />
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <input
                type="email"
                placeholder="Email"
                className="flex text-sm px-4 border-1 rounded border-fuchsia-500/30 py-2 w-80"
              />
              <input
                type="password"
                placeholder="Contraseña"
                className="flex text-sm px-4 border-1 rounded border-fuchsia-500/30 py-2 w-80"
              />
              <input
                type="password"
                placeholder="Confirmar Contraseña"
                className="flex text-sm px-4 border-1 rounded border-fuchsia-500/30 py-2 w-80"
              />
            </div>
          )}
          <button
            type="submit"
            className="bg-fuchsia-700 py-2 px-4 rounded-full"
            onClick={() => handleButton()}
          >
            {stepOne ? "Siguiente" : "Crear Usuario"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default page;
