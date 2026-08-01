import axios from 'axios';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import '../../styles/globals.css'; // Ensure global styles are imported
import CardProduct from '../../src/app/productos/[categoria]/components/cardProduct';
import Header from '@/components/Header';
import CartDrawer from '@/components/CartDrawer';
import CheckoutModal from '@/components/CheckoutModal';

export default function Categoria() {
  const router = useRouter();
  const { categoria } = router.query;

  const [productos, setProductos] = useState([]);
  const [categoriaData, setCategoria] = useState(null);
  const [subcategorias, setSubcategorias] = useState([]);
  const [subcategoriasFiltrada, setSubcategoriasFiltrada] = useState([]);
  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.id === product.id);
      if (existing) {
        return prevCart.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id));
  };

  useEffect(() => {
    if (categoria) {
      axios.get(`http://localhost:4000/api/categorias`)
        .then(res => {
          const encontrada = res.data.find(c => c.nombre.toLowerCase() === categoria.toLowerCase());
          setCategoria(encontrada);
        });
    }
  }, [categoria]);

  
  useEffect(() => {
    if (categoriaData) {
      axios.get(`http://localhost:4000/api/products`)
        .then(res => {
          const filtrados = res.data.filter(p => p.categoria_id === categoriaData.id);
          setProductos(filtrados);
        });

      axios.get(`http://localhost:4000/api/subcategorias`)
        .then(res => {
          const filtrados = res.data.filter(s => s.categoria_id === categoriaData.id);
          filtrados.push({ id: 0, nombre: 'Todas' }); // Agregar opción "Todas"
          setSubcategorias(filtrados);
        });
    }
  }, [categoriaData]);

  useEffect(() => {
    console.log('Subcategorías filtradas:', subcategoriasFiltrada);
  }, [subcategoriasFiltrada]);


  const handleSubcategoriaChange = (subcategoriaId) => {
    console.log(`Filtrando por subcategoría: ${subcategoriaId}`);
    if (subcategoriaId === 0) {
      setSubcategoriasFiltrada([]);
      return;
    }
    const filtrados = productos.filter(p => p.subcategoria_id === subcategoriaId);
    // setProductos(filtrados);
    setSubcategoriasFiltrada(filtrados);
  }

  return (
    <>
    <div className="p-4">
      {/* <h2 className="text-2xl font-semibold mb-4 capitalize text-fuchsia-600">{categoria?.toLocaleString().toUpperCase()}</h2> */}
      <div className="mb-4 flex flex-wrap gap-2">
        {subcategorias.map(sub => (
          <button key={sub.id} className="text-fuchsia-600 decoration p-2 bg-fuchsia-300/10 rounded underline-offset-2 hover:bg-fuchsia-900 hover:text-black transition" onClick={(e)=>{handleSubcategoriaChange(sub.id)}}>
            <div className="font-bold">{sub.nombre}</div>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {subcategoriasFiltrada.length > 0 ? subcategoriasFiltrada.map(prod => (
         <CardProduct key={prod.id} prod={prod} addToCart={addToCart}/>
        )) : productos.map(prod => (
         <CardProduct key={prod.id} prod={prod} addToCart={addToCart}/>
        ))}
      </div>
    </div>
    </>
  );
}