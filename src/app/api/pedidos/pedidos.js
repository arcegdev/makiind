export const pedidos = Array.from({ length: 5 }, (_, i) => ({
  id: i + 1,
  total: Math.floor(Math.random() * 5000) + 1000,
  date: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString(),
    metodo: ['Tarjeta', 'Efectivo', 'MercadoPago'][Math.floor(Math.random() * 3)],
  estado: ['Pendiente', 'Enviado', 'Entregado'][Math.floor(Math.random() * 3)],
    productos: Array.from({ length: Math.floor(Math.random() * 5) + 1 }, () => ({
        name: `Producto ${Math.floor(Math.random() * 100)}`,
        precio: Math.floor(Math.random() * 2000) + 500,
        color: ['rojo', 'azul', 'verde', 'negro'][Math.floor(Math.random() * 4)],
    })  

)}));