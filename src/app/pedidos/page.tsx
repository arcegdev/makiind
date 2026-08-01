 'use client';
import axios from 'axios';
import Link from 'next/link';
import React, { useEffect, useState } from 'react'

function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  useEffect(() => {
    axios.get('http://localhost:3000/api/pedidos').then(
      res => {
        setPedidos(res.data)
      }
    ) 
  }, [])
  

  return (
    <div className='flex justify-center'>
      <ul className='flex flex-col items-center'>
        {pedidos.map(pedido => (
          <Link key={pedido.id}
          href={`/pedido/${pedido.id}`}
          className='mb-2 p-2 border border-pink-300 rounded w-80 hover:bg-pink-200/20 transition w-72 mt-4 bg-gradient-to-r from-pink-700/10 via-pink-700/20 to-pink-700/10'>
            <p className='font-bold text-black text-lg'>Pedido #{pedido.id}</p>
            <p className='text-black'><span className='text-pink-400 font-bold text-lg'>Total: </span>${pedido.total}</p>
            <p className='text-black'><span className='text-pink-400 font-bold text-lg'>Fecha: </span> {pedido.date} </p>
            <p className='text-black'><span className='text-pink-400 font-bold text-lg'>Método de pago: </span> {pedido.metodo}</p>
            <p className='text-black'><span className='text-pink-400 font-bold text-lg'>Estado: </span> {pedido.estado}</p>
          </Link>
        ))}
      </ul>
    </div>
  )
}

export default Pedidos;