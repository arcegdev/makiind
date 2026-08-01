import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useCartStore } from '@/stores/cartStore';
import axios from 'axios';
import Header from '@/components/Header';
import Toast from '@/components/Toast';
import CartDrawer from '@/components/CartDrawer';
import CheckoutModal from '@/components/CheckoutModal';

export default function Producto() {
  const router = useRouter();
  const { id } = router.query;

  const [producto, setProducto] = useState(null);
  const addToCart =  useCartStore((state) => state.addToCart);

  useEffect(() => {
    if (id) {
      axios.get(`http://localhost:4000/api/products`)
        .then(res => {
          const encontrado = res.data.find(p => p.id === parseInt(id));
          setProducto(encontrado);
        });
    }
  }, [id]);

  if (!producto) {
    return <p className="p-4">Cargando producto...</p>;
  }

  return (
    <>
      <Header />
      <CartDrawer />
      <CheckoutModal />
      
      <Toast />
      <div className="p-2 max-w-xl mx-auto">
      <img
        src={producto.imagen}
        alt={producto.nombre}
        className="w-full h-64 object-cover rounded mb-4"
      />
      <div className="p-4 shadow rounded">
      <h1 className="text-3xl font-bold mb-2">{producto.nombre}</h1>
      <p className="text-xl mb-4">${producto.precio}</p>
      <p className="text-lg mb-4">{producto.descripcion}</p>
      <button className="flex bg-fuchsia-800 text-dark px-5 py-2 rounded hover:bg-fuchsia-800/50" onClick={() => addToCart(producto)}>
        Agregar al carrito
      </button>
    </div>
    </div>
    </>

  );
}