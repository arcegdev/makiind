import React from 'react'

export default function Perfil() {
    const user = {
    name: "Gustavo",
    email: "gustavo@example.com",
    avatar: "https://i.pravatar.cc/150?img=3",
    address: "123 Main St, City, Country",
    phone: "+1234567890",
    memberSince: "2022-01-01",
    orders: [
        { id: 1, date: "2023-01-01", total: 100, status: "Delivered" },
        { id: 2, date: "2023-02-15", total: 50, status: "Processing" },
    ],  
    }
  return (
    <div className='flex flex-col items-center mt-4 space-y-4'>
      <div className='bg-pink-700/5 p-6 rounded-lg shadow-md w-70 flex flex-col items-center space-y-4 '>
      <img className='rounded-full border border-gray-300' src={user.avatar} alt={user.name} />
      <p className='text-black'>{user.email}</p>
      <p className='text-black'>{user.address}</p>
      <p className='text-black'>Teléfono: {user.phone}</p>
      <p className='text-black'>Miembro desde: {user.memberSince}</p>
      {/* <h2>Órdenes</h2>
      <ul className='space-y-2'>
        {user.orders.map(order => (
          <li key={order.id} className='p-2 border border-gray-300 rounded'>
            <p className='font-semibold'>Fecha: {order.date}</p>
            <p className='font-semibold'>Total: ${order.total}</p>
            <p className='font-semibold'>Estado: {order.status}</p>
          </li>
        ))}
      </ul> */}
      </div>
    </div>
  )
}
