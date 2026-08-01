"use client";
import { useCategoriesStore } from "@/stores/categoriesStore";
import { useUserStore } from "@/stores/userStore";
import axios from "axios";
import { useParams } from "next/navigation";
import { use, useEffect, useState } from "react";
import CardProduct from "./components/cardProduct";
import supabase from "@/config/supabase";
import Link from "next/link";

const Categoria = ({}) => {
  const { categoria }: any = useParams();
  const [products, setProducts] = useState<any[]>([]);
  const [productsFilters, setProductsFilters] = useState<any[]>([]);
  const [filter, setFilter] = useState(0);
  const [cart, setCart] = useState([]);

  const categoriesStore = useCategoriesStore((state) => state);
  const userStore = useUserStore((state) => state);
  let filters = categoriesStore.subcategories.filter(
    (sub) => sub.category_id === parseInt(categoria),
  );
  filters = [{ id: 0, name: "Todas", category_id: categoria }, ...filters];
  const addToCart = (product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  useEffect(() => {
    (async () => {
      try {
        const { data, error } =
          filter > 0
            ? await supabase
                .from("products")
                .select(`*, 
                  product_variants(* , sizes: variant_sizes (*))`)
                .eq("category_id", parseInt(categoria))
                .eq("subcategory_id", filter)
            : await supabase
                .from("products")
                .select(`*, 
                  product_variants(* , sizes: variant_sizes (*))`)
                .eq("category_id", parseInt(categoria));
        if (error) {
          console.error("Error fetching products:", error);
        } else {
          console.log('data: ', data)
          setProducts(data);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    })();
  }, [filter]);

  if (!products) return <p className="text-black">Cargando productos...</p>;

  return (
    <div>
      <div className="flex flex-wrap gap-2 mt-4 mb-2">
        <ul>
          {filters.map((sub) => (
            <button
              key={sub.id}
              className={` decoration p-2 ${sub.id === filter ? "bg-pink-400 text-white" : "bg-pink-300/10 text-pink-400"} rounded underline-offset-2 hover:bg-pink-400 hover:text-black transition ml-2 mb-2`}
              onClick={(e) => {
                setFilter(sub.id);
              }}
            >
              <div className="text-md">{sub.name}</div>
            </button>
          ))}
          {userStore.role === "admin" && (
            <Link href={`/producto/add?category=${categoria}`}>
              <button
                className={` decoration p-2 bg-green-400 text-white rounded underline-offset-2 hover:bg-green-500 hover:text-black transition ml-2 mb-2`}
              >
                <div className="text-md">Agregar Producto</div>
              </button>
            </Link>
          )}
        </ul>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 ml-3 mr-3">
        {products.map((product) => (
          <CardProduct key={product.id} prod={product} addToCart={addToCart} />
        ))}
      </div>
    </div>
  );
};

export default Categoria;
