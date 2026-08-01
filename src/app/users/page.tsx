'use client'
import React, { useEffect, useState } from 'react'

export default function page() {

    const [users, setUsers] = useState([])
     const fetchUsers = async () => {
            const response = await fetch('http://localhost:3000/api/users');
            const data = await response.json();
            setUsers(data);
        }
    useEffect(() => {
       fetchUsers();
    }, [])
    
  return (
    <div className='mt-4'>{users && users.map((user) => {
        return (
            <div key={user.id} className='border border-pink-400 rounded p-4 mb-4 bg-fuchsia-900/10 w-90 mx-auto max-w-md flex flex-col items-center'>
                <img src={user.avatar} alt={user.nombre} className='w-24 h-24 rounded-full mb-4'/>
                <p className='text-black'>Nombre: {user.nombre}</p>
                <p className='text-black'>Apellido: {user.apellido}</p>
                <p className='text-black'>Email: {user.email}</p>
            </div>
        )
    })}</div>
  )
}
