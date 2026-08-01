'use client'
import React, { useState } from 'react'

export default function page() {
    const [stepOne, setStepOne] = useState(false);
    const handleButton = () => {
        setStepOne(!stepOne);
    }
  return (
    <div>
        <div className='divide-y-2 divide-fuchsia-500/30'>
            <p className='text-2xl text-center py-2'>Recuperar Contraseña</p>
            <form className='flex flex-col gap-3 mt-5 items-center '>
                <input 
                    type="email" 
                    placeholder='Email' 
                    className='flex text-sm px-4 border-1 rounded border-fuchsia-500/30 py-2 w-80'
                />
                <button type="submit" className='bg-fuchsia-700 py-2 px-20 rounded-full'>Recuperar</button>
            </form>
        </div>
    </div>
  )
}
