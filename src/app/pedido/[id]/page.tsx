"use client";
import axios from "axios";
import { useParams } from "next/navigation";
import React, { useEffect } from "react";

export default function Producto() {
  const { id }: any = useParams();
  const [pedido, setPedido] = React.useState(null);

  useEffect(() => {
    axios.get(`http://localhost:3000/api/pedido/${id}`).then((res) => {
      setPedido(res.data);
    });
  }, []);

  if (!pedido) {
    return <p>Cargando pedido...</p>;
  }
  return (
    <div className="p-4 bg-pink-400/35 rounded-xl mx-auto max-w-md mt-4 text-black w-99">
      <h1 className="text-3xl text-pink-400 mb-3">Tu pedido</h1>
      <span className="">Precio: ${pedido.total}</span>
      <p className="">Estado: {pedido.estado}</p>
      <p>Método de pago: {pedido.metodo}</p>
      {/* <h2 className="text-pink-400 text-2xl">Productos</h2> */}
      <div className="flex flex-col mt-2 gap-2">
        {pedido.productos.map((producto, index) => (
          <div className="flex">
            <div key={index} className=" flex mb-4 pb-2 rounded p-2 w-60">
               <br />
              <img
                src={producto.imagen}
                alt={producto.name}
                className="w-3/2 h-20 object-cover mb-2"
              />
            </div>
            <div className="ml-4">
              {producto.name} <br />    
              ${producto.precio}<br/>
              {/* {producto.color} */}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
