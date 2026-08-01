"use client";
import supabase from "@/config/supabase";
import { useCartStore } from "@/stores/cartStore";
import { useUserStore } from "@/stores/userStore";
import axios from "axios";
import Link from "next/link";
import React, { use, useEffect, useState } from "react";

type ProductVariant = {
  id: number;
  color: string;
  talle: string;
  cantidad: number;
  precio: string;
  images: string[];
};
 
function Producto({ params }: { params: { id: string } }) {
  const { id } = use(params);
  const [producto, setProducto] = useState(null);
  const [variantIdSelected, setVariantIdSelected] = useState<number | null>(null);
  const [colorSelected, setColorSelected] = useState("");
  const [sizeSelected, setSizeSelected] = useState("");
  const addToCart = useCartStore((state) => state.addToCart);
  const [imageUrl, setImageUrl] = useState("");
  const [variant, setVariant] = useState<any>(null);
  const [selectedSizeObj, setSelectedSizeObj] = useState<any>(null);
  const role = useUserStore((state) => state.role);
  const addProduct = (producto) => {
    delete producto.variantes;
    const newProduct = {
      ...producto,
      size: sizeSelected,
      color: colorSelected,
    };
    addToCart(newProduct);
    history.back();
  };

  const colores = {
    beige: "bg-red-200",
    rojo: "bg-red-500",
    azul: "bg-blue-500",
    verde: "bg-green-500",
    negro: "bg-black",
    blanco: "bg-white",
    gris: "bg-gray-500",
    marrón: "bg-orange-900",
  };

  const dowloadImage = (url) => {
    supabase.storage
      .from("products")
      .download(url)
      .then(({ data, error }) => {
        if (error) {
          console.error("Error downloading image:", error);
        } else {
          const url = URL.createObjectURL(data);
          setImageUrl(url);
        }
      });
  };

  const normalizeVariant = (variants) => {
    let map = {};
    variants.forEach((v) => {
      if (!map[v.color]) {
        map[v.color] = {
          image: v.image,
          color: v.color,
          talles: [
            {
              talle: v.talle,
              cantidad: v.cantidad,
              precio: v.precio,
              id: v.id,
            },
          ],
        };
      } else {
        map[v.color].talles.push({
          talle: v.talle,
          cantidad: v.cantidad,
          precio: v.precio,
          id: v.id,
        });
      }
    });
    return map;
  };

  useEffect(() => {
    if (id) {
      supabase
        .from("products")
          .select(`
    *,
    variants:product_variants (
      *,
      sizes:variant_sizes (*)
    )
  `)
        // .select("*, product_variants(*, variant_sizes(*))")
        .eq("id", parseInt(id))
        .single()

        .then((res) => {
          console.log('res:', res.data)
          // console.log('res: ', res.data)
          // let producto = {
          //   ...res.data[0],
          //   product_variants: normalizeVariant(res.data[0].variants),
          // };
          setProducto(res.data);
          if (res.data.variants.length > 0) {
            const firstVariant = res.data.variants[0];
            setVariantIdSelected(firstVariant.id);
            setColorSelected(firstVariant.color);
            setSizeSelected(firstVariant.sizes?.[0]?.size || "");
            setSelectedSizeObj(firstVariant.sizes?.[0] || null);
          }
        });
    }
  }, []);

  const currentVariant = producto?.variants.find(
    (v) => v.id === variantIdSelected,
  ) ?? producto?.variants[0];

  const selectedColorVariant = producto?.variants.find(
    (v) => v.color === colorSelected,
  ) ?? currentVariant;

  const selectedSizeVariant = selectedColorVariant?.sizes?.find(
    (s) => s.size === sizeSelected,
  ) ?? selectedColorVariant?.sizes?.[0];

  useEffect(() => {
    if (variantIdSelected && producto) {
      const variant = producto?.variants.find(
        (v) => v.id === variantIdSelected,
      );
      if (variant) {
        setColorSelected(variant.color);
        setVariant(variant);
        setSizeSelected(variant.sizes?.[0]?.size || "");
        setSelectedSizeObj(variant.sizes?.[0] || null);
      }
    }
  }, [variantIdSelected, producto]);

  useEffect(() => {
    if (selectedSizeVariant) {
      setSelectedSizeObj(selectedSizeVariant);
    }
  }, [selectedSizeVariant]);

  useEffect(() => {
    if (!currentVariant?.image) return;

    if (currentVariant.image.startsWith("http")) {
      setImageUrl(currentVariant.image);
      return;
    }

    setImageUrl("");
    dowloadImage(currentVariant.image);
  }, [currentVariant?.image]);

  if (!producto) {
    console.log("producto: ", producto);
    return (
      <p className="text-center p-4 text-pink-400 text-lg font-semibold">
        Cargando..
      </p>
    );
  }

  return (
    <div className="flex flex-col md:flex-row p-4">
      <img
        src={imageUrl || currentVariant?.image}
        alt={producto.name}
        className="w-auto h-120 object-cover rounded"
      />
      <div className="w-auto p-7 shadow rounded border border-pink-400/20 flex flex-col justify-between ml-1 md:w-1/2">
        <div className="flex flex-col">
          <h1 className="text-xl font-bold text-black">{producto.name}</h1>
          <p className="text-xl font-bold text-pink-400">
            ${selectedSizeObj?.price ?? producto.price}
          </p>

          <p className="text-sm mt-3 text-black">{producto.description}</p>
          {producto?.variants.length > 0 && (
            <div className="mt-4 mb-4">
              <label className="block mb-1 font-semibold text-lg text-black">
                Color:
              </label>
              <div className="flex gap-2">

                {
                  // let coloresUnicos = [... new Set v.colors]
                  // let colores = []
                  // if(!colores.includes(v.color)){
                  //   return (
                  //     <button onClick={() => {setColorSelected(v.color) ; setVariantIdSelected(v.id)}} key={v.id} className={`w-12 h-12 rounded-full ${v.color === colorSelected ? "border-3 border-pink-400" : "border-1 border-gray-300"}`}>
                  //   <div className={`w-10.2 h-98/100 rounded-full ${v.color === "beige" ? "bg-red-200" : v.color === "rojo" ? "bg-red-500" : v.color === "azul" ? "bg-blue-500" : v.color === "verde" ? "bg-green-500" : v.color === "negro" ? "bg-black" : v.color === "blanco" ? "bg-white" : v.color === "gris" ? "bg-gray-500" : v.color === "marrón" ? "bg-orange-900" : v.color === "rosa" ? "bg-pink-400" : v.color === "amarillo" ? "bg-yellow-500" : v.color === "naranja" ? "bg-orange-500" : "bg-pink-400"}`} />
                  // </button>
                  //   )
                  // } else {
                  //   colores.push(v.color)
                  // }
                }
                {/* {Object.values(producto?.product_variants).map((v) => (
                  <button
                    onClick={() => {    setColorSelected(v.color); setVariantIdSelected(v.talles[0].id);}}
                    key={v.color}
                    className={`w-12 h-12 rounded-full ${v.color === colorSelected ? "border-3 border-pink-400" : "border-1 border-gray-300"}`}
                  >
                    <div
                      className={`w-10.2 h-98/100 rounded-full ${colores[v.color] ? colores[v.color] : "bg-pink-400"}`}
                    />
                  </button>
                ))} */}
                {producto.variants.map((v) => (
                  <button
                    onClick={() => {
                      setColorSelected(v.color);
                      setVariantIdSelected(v.id);
                      setSizeSelected(v.sizes?.[0]?.size || "");
                    }}
                    key={`${v.color}-${v.id}`}
                    className={`w-12 h-12 rounded-full ${v.color === colorSelected ? "border-3 border-pink-400" : "border-1 border-gray-300"}`}
                  >
                    <div
                      className={`w-10.2 h-98/100 rounded-full ${colores[v.color] ? colores[v.color] : "bg-pink-400"}`}
                    />
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                {colorSelected &&
                  selectedColorVariant?.sizes?.map((size) => (
                    <button
                      key={size.id}
                      className={`mr-4 px-5 py-2 ${size.size === sizeSelected ? "bg-pink-400 text-white" : "bg-transparent text-pink-400 border border-pink-400"} rounded hover:bg-pink-300/50`}
                      onClick={() => {
                        setSizeSelected(size.size);
                        setSelectedSizeObj(size);
                      }}
                    >
                      {size.size}
                    </button>
                  ))}
              </div>
              {selectedSizeObj && (
                <p className="text-sm mt-4 text-black">
                  Cant disponibles: {selectedSizeObj.stock ?? "N/A"}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex text-sm mt-4 text-white justify-end">
          {role === "admin" && (
            <Link href={`/producto/edit/${id}`}>
              <button className="bg-blue-400 text-dark px-9 py-2 rounded hover:bg-blue-800/50 mt-12 mr-4">
                Editar
              </button>
            </Link>
          )}
          <button
            className="bg-pink-400 text-dark px-9 py-2 rounded hover:bg-pink-800/50 mt-12 "
            onClick={() => addProduct(producto)}
          >
            Agregar al carrito
          </button>
        </div>
      </div>
    </div>
  );
}

export default Producto;
