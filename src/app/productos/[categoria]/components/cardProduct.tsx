import React, { useEffect } from 'react'
import Link from 'next/link'
import supabase from '@/config/supabase'
import { de } from '@faker-js/faker';

const CardProduct = ({ prod }) => {
  const [imageUrl, setImageUrl] = React.useState("");
  const dowloadImage = (url) => {
    const fullUrl = url
    const filePath = fullUrl.split("/products").pop();
    supabase.storage.from('products').download(filePath).then(({ data, error }) => {
      if (error) {
        console.error('Error downloading image:', error);
      } else {
        const url = URL.createObjectURL(data);
        setImageUrl(url);
      }
    });
  };

  useEffect(() => {
    console.log('prod: ', prod)
    if (prod.product_variants && prod.product_variants.length > 0) {
      dowloadImage(prod.product_variants[0].image);
    }
  }, [])
  
  return (
     <Link href={`/producto/${prod.id}`} className="block bg-white rounded p-6 shadow hover:shadow-md shadow-pink-200 transition">
            <img src={imageUrl || prod.product_variants[0].image} alt={prod.name} className="w-full h-42 object-cover rounded mb-2" />
            <h3 className="text-lg text-black">{prod.name}</h3>
            <p className="text-xl text-black font-bold">${prod.product_variants[0].sizes[0].price}</p>
          </Link>
  )
}

export default CardProduct