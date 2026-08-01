'use client'
import SuccessIcon from '@/icons/success'
import React from 'react'

export default function Success() {
  const onClick = () => {
    window.location.href = '/';
  }
  return (
    <div className='flex flex-col items-center h-screen justify-center text-black'>
        <p className='text-pink-400 font-bold text-3xl text-center'>Ya recibimos su pedido</p> 
      <SuccessIcon title="Success Icon" width={270} height={270} />
      <div className='mt-2 text-center text-sm md:text-base'>
        <p className='text-white-200'>En breve nos comunicaremos de <span className='font-bold text-pink-400'>Makiind</span> para coordinar con la entrega.
        </p>
        <p className='font-bold text-pink-400 mt-4 text-2xl'>Gracias por su compra!</p>
      </div>
      <button className='mt-10 bg-pink-500 text-white px-4 py-2 rounded hover:bg-pink-700' onClick={() => onClick()}>
        Volver al inicio
      </button>
    </div>
  )
}
