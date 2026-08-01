"use client";
import supabase from "@/config/supabase";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";

type Category = {
  id: number;
  name: string;
};

type Subcategory = {
  id: number;
  name: string;
  category_id: number;
};

type Variant = {
  id: number;
  color: string;
  images: string[];
  imageFiles: File[];
  talle: string;
  cantidad: number;
};

type ColorOption = {
  name: string;
  hex: string;
};

type ProductInfo = {
  nombre: string;
  descripcion: string;
  precio: string;
  categoria: string | null;
  subcategoria: number | null;
};

type CurrentVariant = {
  color: string;
};

type ProductErrors = {
  nombre?: string;
  descripcion?: string;
  precio?: string;
  subcategoria?: string;
};

type VariantErrors = {
  precioBase?: string;
  color?: string;
  talle?: string;
  cantidad?: string;
  precioVariante?: string;
  image?: string;
  imageLimit?: string;
  customColorName?: string;
  duplicate?: string;
  customSubcategoryName?: string;
  customTalleName?: string;
  customSubcategoryAction?: string;
};

function add() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = searchParams?.get("category");
  const [categories, setCategories] = useState<Category[]>([]);
  const [categorySelected, setCategorySelected] = useState<number | null>(null);
  const [talleSelected, setTalleSelected] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [subcategorySelected, setSubcategorySelected] = useState<number | null>(
    null,
  );
  const [cant, setCant] = useState(1);
  const [variantPrice, setVariantPrice] = useState("");
  const [customColorName, setCustomColorName] = useState("");
  const [customColorHex, setCustomColorHex] = useState("#000000");
  const [customSubcategoryName, setCustomSubcategoryName] = useState("");
  const [customTalleName, setCustomTalleName] = useState("");
  const [showCustomColorForm, setShowCustomColorForm] = useState(false);
  const [showCustomSubcategoryForm, setShowCustomSubcategoryForm] =
    useState(false);
  const [showCustomTalleForm, setShowCustomTalleForm] = useState(false);
  const [sessionSubcategoryIds, setSessionSubcategoryIds] = useState<number[]>(
    [],
  );
  const [editingVariantId, setEditingVariantId] = useState<number | null>(null);
  const [dragImageIndex, setDragImageIndex] = useState<number | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [productErrors, setProductErrors] = useState<ProductErrors>({});
  const [variantErrors, setVariantErrors] = useState<VariantErrors>({});
  const [publishError, setPublishError] = useState("");
  const [publishSuccess, setPublishSuccess] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const [colors, setColors] = useState<ColorOption[]>([
    { name: "beige", hex: "#F5D7B2" },
    { name: "rojo", hex: "#EF4444" },
    { name: "azul", hex: "#3B82F6" },
    { name: "verde", hex: "#22C55E" },
    { name: "negro", hex: "#111827" },
    { name: "blanco", hex: "#FFFFFF" },
    { name: "gris", hex: "#6B7280" },
    { name: "marrón", hex: "#7C2D12" },
    { name: "rosa", hex: "#EC4899" },
    { name: "amarillo", hex: "#EAB308" },
    { name: "naranja", hex: "#F97316" },
  ]);
  const [availableTalles, setAvailableTalles] = useState<string[]>([
    "S",
    "M",
    "L",
    "XL",
  ]);
  const [productInfo, setProductInfo] = useState<ProductInfo>({
    nombre: "",
    descripcion: "",
    precio: "",
    categoria: category ?? null,
    subcategoria: null,
  });
  const [currentVariant, setCurrentVariant] = useState<CurrentVariant>({
    color: "",
  });
  //obtener categoria por query y setearla al estado para que se muestre seleccionada al ingresar desde el boton de agregar producto en la pagina de categoria

  useEffect(() => {
    if (category) {
      setCategorySelected(parseInt(category));
    }
  }, [category]);

  const MAX_IMAGES_PER_VARIANT = 6;

  const compressImageFile = (file: File): Promise<File> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxWidth = 1600;
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("No se pudo procesar la imagen."));
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error("No se pudo comprimir la imagen."));
                return;
              }
              resolve(
                new File([blob], file.name, {
                  type: "image/jpeg",
                  lastModified: Date.now(),
                }),
              );
            },
            "image/jpeg",
            0.8,
          );
        };
        img.onerror = () => reject(new Error("No se pudo leer la imagen."));
        img.src = reader.result as string;
      };
      reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
      reader.readAsDataURL(file);
    });

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files ?? []);
    if (selectedFiles.length === 0) return;

    const validFiles = selectedFiles.filter((file) =>
      file.type.startsWith("image/"),
    );
    if (validFiles.length === 0) return;

    const allowedCount = MAX_IMAGES_PER_VARIANT - images.length;
    if (allowedCount <= 0) {
      setVariantErrors((prev) => ({
        ...prev,
        imageLimit: `Solo puedes subir hasta ${MAX_IMAGES_PER_VARIANT} imagenes por variante.`,
      }));
      return;
    }

    const filesToProcess = validFiles.slice(0, allowedCount);
    const compressedFiles = await Promise.all(
      filesToProcess.map((file) => compressImageFile(file)),
    );

    setImages((prev) => [...prev, ...compressedFiles]);
    setPreviews((prev) => [
      ...prev,
      ...compressedFiles.map((file) => URL.createObjectURL(file)),
    ]);
    if (variantErrors.image) {
      setVariantErrors((prev) => ({ ...prev, image: undefined }));
    }
    if (variantErrors.imageLimit) {
      setVariantErrors((prev) => ({ ...prev, imageLimit: undefined }));
    }
  };

  const removeImageFromDraft = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const setDraftCoverImage = (index: number) => {
    setImages((prev) => {
      const copy = [...prev];
      const [selected] = copy.splice(index, 1);
      copy.unshift(selected);
      return copy;
    });
    setPreviews((prev) => {
      const copy = [...prev];
      const [selected] = copy.splice(index, 1);
      copy.unshift(selected);
      return copy;
    });
  };

  const reorderDraftImages = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    setImages((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, moved);
      return copy;
    });
    setPreviews((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, moved);
      return copy;
    });
  };

  const isPositiveNumber = (value: string) => {
    const parsed = Number(value);
    return !Number.isNaN(parsed) && parsed > 0;
  };

  const validateProduct = () => {
    const errors: ProductErrors = {};

    if (!productInfo.nombre.trim()) {
      errors.nombre = "El nombre del producto es obligatorio.";
    } else if (productInfo.nombre.trim().length < 3) {
      errors.nombre = "El nombre debe tener al menos 3 caracteres.";
    }

    if (!productInfo.descripcion.trim()) {
      errors.descripcion = "La descripción es obligatoria.";
    } else if (productInfo.descripcion.trim().length < 10) {
      errors.descripcion = "La descripción debe tener al menos 10 caracteres.";
    }

    if (!productInfo.precio.trim()) {
      errors.precio = "El precio base es obligatorio.";
    } else if (!isPositiveNumber(productInfo.precio)) {
      errors.precio = "El precio base debe ser mayor a 0.";
    }

    if (!subcategorySelected) {
      errors.subcategoria = "Debes elegir una subcategoría.";
    }

    setProductErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateVariant = () => {
    const errors: VariantErrors = {};

    if (!subcategorySelected) {
      errors.precioBase = "Primero selecciona una subcategoría.";
    }

    if (!productInfo.precio.trim()) {
      errors.precioBase = "Debe tener un precio base para crear una variante.";
    } else if (!isPositiveNumber(productInfo.precio)) {
      errors.precioBase =
        "El precio base debe ser mayor a 0 para crear variantes.";
    }

    if (!currentVariant.color) {
      errors.color = "Debes seleccionar un color.";
    }

    if (!talleSelected) {
      errors.talle = "Debes seleccionar un talle.";
    }

    if (!Number.isFinite(cant) || cant < 1) {
      errors.cantidad = "La cantidad debe ser mayor o igual a 1.";
    }

    if (variantPrice && !isPositiveNumber(variantPrice)) {
      errors.precioVariante = "El precio de variante debe ser mayor a 0.";
    }

    if (images.length === 0 || previews.length === 0) {
      errors.image = "Debes subir al menos una imagen para esta variante.";
    }

    if (
      currentVariant.color &&
      talleSelected &&
      variants.some(
        (variant) =>
          variant.id !== editingVariantId &&
          variant.color.toLowerCase() === currentVariant.color.toLowerCase() &&
          variant.talle.toLowerCase() === talleSelected.toLowerCase(),
      )
    ) {
      errors.duplicate = "Ya existe una variante con el mismo color y talle.";
    }

    setVariantErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const addCustomColor = () => {
    const normalizedName = customColorName.trim().toLowerCase();

    if (!normalizedName) {
      setVariantErrors((prev) => ({
        ...prev,
        customColorName: "Debes escribir un nombre para el color.",
      }));
      return;
    }

    if (colors.some((color) => color.name.toLowerCase() === normalizedName)) {
      setVariantErrors((prev) => ({
        ...prev,
        customColorName: "Ese color ya existe en la lista.",
      }));
      return;
    }

    setColors((prev) => [
      ...prev,
      { name: normalizedName, hex: customColorHex },
    ]);
    setCurrentVariant((prev) => ({ ...prev, color: normalizedName }));
    setCustomColorName("");
    setCustomColorHex("#000000");
    setShowCustomColorForm(false);
    setVariantErrors((prev) => ({
      ...prev,
      customColorName: undefined,
      color: undefined,
    }));
  };

  const addCustomSubcategory = async () => {
    const normalizedName = customSubcategoryName.trim();

    if (!normalizedName) {
      setVariantErrors((prev) => ({
        ...prev,
        customSubcategoryName: "Debes escribir un nombre para la subcategoría.",
      }));
      return;
    }

    if (!categorySelected) {
      setVariantErrors((prev) => ({
        ...prev,
        customSubcategoryName: "Primero selecciona una categoría válida.",
      }));
      return;
    }

    if (
      subcategories.some(
        (sub) =>
          sub.category_id === categorySelected &&
          sub.name.toLowerCase() === normalizedName.toLowerCase(),
      )
    ) {
      setVariantErrors((prev) => ({
        ...prev,
        customSubcategoryName: "Esa subcategoría ya existe.",
      }));
      return;
    }

    const { data, error } = await supabase
      .from("subcategories")
      .insert([{ name: normalizedName, category_id: categorySelected }])
      .select("*")
      .single();

    if (error || !data) {
      setVariantErrors((prev) => ({
        ...prev,
        customSubcategoryName: "No se pudo crear la subcategoría.",
      }));
      return;
    }

    setSubcategories((prev) => [...prev, data as Subcategory]);
    setSessionSubcategoryIds((prev) => [...prev, data.id]);
    setSubcategorySelected(data.id);
    setCustomSubcategoryName("");
    setShowCustomSubcategoryForm(false);
    setVariantErrors((prev) => ({ ...prev, customSubcategoryName: undefined }));
  };

  const removeSessionSubcategory = async (subcategoryId: number) => {
    if (!sessionSubcategoryIds.includes(subcategoryId)) return;
    if (variants.length > 0 && subcategorySelected === subcategoryId) return;

    const { error } = await supabase
      .from("subcategories")
      .delete()
      .eq("id", subcategoryId);
    if (error) {
      setVariantErrors((prev) => ({
        ...prev,
        customSubcategoryAction: "No se pudo eliminar la subcategoría.",
      }));
      return;
    }

    setSubcategories((prev) =>
      prev.filter((subcat) => subcat.id !== subcategoryId),
    );
    setSessionSubcategoryIds((prev) =>
      prev.filter((id) => id !== subcategoryId),
    );
    if (subcategorySelected === subcategoryId) {
      setSubcategorySelected(null);
    }
    setVariantErrors((prev) => ({
      ...prev,
      customSubcategoryAction: undefined,
    }));
  };

  const addCustomTalle = () => {
    const normalizedTalle = customTalleName.trim().toUpperCase();

    if (!normalizedTalle) {
      setVariantErrors((prev) => ({
        ...prev,
        customTalleName: "Debes escribir un talle.",
      }));
      return;
    }

    if (
      availableTalles.some(
        (talle) => talle.toLowerCase() === normalizedTalle.toLowerCase(),
      )
    ) {
      setVariantErrors((prev) => ({
        ...prev,
        customTalleName: "Ese talle ya existe.",
      }));
      return;
    }

    setAvailableTalles((prev) => [...prev, normalizedTalle]);
    setTalleSelected(normalizedTalle);
    setCustomTalleName("");
    setShowCustomTalleForm(false);
    setVariantErrors((prev) => ({
      ...prev,
      customTalleName: undefined,
      talle: undefined,
    }));
  };

  const startEditVariant = (variantId: number) => {
    const variantToEdit = variants.find((variant) => variant.id === variantId);
    if (!variantToEdit) return;

    setEditingVariantId(variantId);
    setCurrentVariant({ color: variantToEdit.color });
    setTalleSelected(variantToEdit.talle);
    setCant(variantToEdit.cantidad);
    setVariantPrice(variantToEdit.precio);
    setImages([...variantToEdit.imageFiles]);
    setPreviews([...variantToEdit.images]);
    setVariantErrors({});
    setPublishError("");
    setPublishSuccess("");
  };

  const cancelEditVariant = () => {
    setEditingVariantId(null);
    setCurrentVariant({ color: "" });
    setTalleSelected("");
    setCant(1);
    setVariantPrice("");
    setImages([]);
    setPreviews([]);
    setVariantErrors({});
  };

  const addVariant = () => {
    if (!validateVariant()) return;
    const resolvedPrice = variantPrice || productInfo.precio;

    const variantData = {
      id: Date.now(),
      color: currentVariant.color,
      talle: talleSelected,
      cantidad: cant,
      precio: resolvedPrice,
      images: [...previews],
      imageFiles: [...images],
    };

    if (editingVariantId) {
      setVariants((prev) =>
        prev.map((variant) =>
          variant.id === editingVariantId
            ? { ...variant, ...variantData }
            : variant,
        ),
      );
    } else {
      setVariants((prev) => [...prev, variantData]);
    }

    // Resetea datos de la variante para poder crear otra
    setCurrentVariant({ color: "" });
    setTalleSelected("");
    setCant(1);
    setVariantPrice("");
    setImages([]);
    setPreviews([]);
    setEditingVariantId(null);
    setVariantErrors({});
    setPublishError("");
    setPublishSuccess("");
  };

  const handlePublishProduct = async () => {
    if (isPublishing) return;
    const isProductValid = validateProduct();
    if (!isProductValid) return;

    if (variants.length === 0) {
      setPublishError("Debes crear al menos una variante antes de publicar.");
      return;
    }

    const missingVariantImage = variants.some(
      (variant) => variant.imageFiles.length === 0,
    );
    if (missingVariantImage) {
      setPublishError(
        "No se puede publicar: todas las variantes deben tener foto.",
      );
      return;
    }

    setPublishError("");
    setPublishSuccess("");
    setIsPublishing(true);
    console.log("subcategory_id: ", subcategorySelected);
    try {
      const { data: createdProduct, error: productError } = await supabase
        .from("products")
        .insert([
          {
            name: productInfo.nombre.trim(),
            description: productInfo.descripcion.trim(),
            // price: Number(productInfo.precio),
            category_id: categorySelected,
            subcategory_id: subcategorySelected,
          },
        ])
        .select("id")
        .single();

      if (productError || !createdProduct) {
        throw new Error(
          productError?.message ?? "No se pudo crear el producto.",
        );
      }

      // const uploadedVariants = await Promise.all(
      //   variants.map(async (variant) => {
      //     if (variant.imageFiles.length === 0) {
      //       throw new Error(`La variante ${variant.color} - ${variant.talle} no tiene foto.`);
      //     }

      //     const groupedVariants = Object.values(
      //       variants.reduce((acc, variant) => {

      //         if (!acc[variant.color]) {
      //           acc[variant.color] = {
      //             color: variant.color,
      //             imageFiles: variant.imageFiles,
      //           };
      //         }

      //         return acc;

      //       }, {})
      //     );

      //     const uploadedImages = await (
      //       variant.imageFiles.map(async (file, index) => {
      //         const fileExt = file.name.split(".").pop() || "jpg";
      //         const fileName = `${createdProduct.id}-${variant.id}-${index}.${fileExt}`;
      //         const filePath = `variants/${fileName}`;

      //         const { error: uploadError } = await supabase.storage
      //           .from("products")
      //           .upload(filePath, file, { cacheControl: "3600", upsert: false });

      //         if (uploadError) {
      //           throw new Error(`Error al subir imagen de variante: ${uploadError.message}`);
      //         }

      //         const {
      //           data: { publicUrl },
      //         } = supabase.storage.from("products").getPublicUrl(filePath);

      //         return publicUrl;
      //       })
      //     );

      //     return {
      //       product_id: createdProduct.id,
      //       color: variant.color,
      //       image: uploadedImages[0] ?? null,
      //       images: uploadedImages,
      //     };
      //   })
      // );

      // console.log('uploadedVariants: ', uploadedVariants)
      const groupedVariants = Object.values(
        variants.reduce((acc, variant) => {
          if (!acc[variant.color]) {
            acc[variant.color] = {
              id: variant.id,
              color: variant.color,
              imageFiles: variant.imageFiles,
            };
          }

          return acc;
        }, {}),
      );
      const uploadedVariants = await Promise.all(
        groupedVariants.map( async (variant) => {
          const uploadedImages = await Promise.all(variant.imageFiles.map(
            async (file, index) => {
              const fileExt = file.name.split(".").pop() || "jpg";
              const fileName = `${createdProduct.id}-${variant.id}-${index}.${fileExt}`;
              const filePath = `variants/${fileName}`;

              const { error: uploadError } = await supabase.storage
                .from("products")
                .upload(filePath, file, {
                  cacheControl: "3600",
                  upsert: false,
                });

              if (uploadError) {
                throw new Error(
                  `Error al subir imagen de variante: ${uploadError.message}`,
                );
              }

              const {
                data: { publicUrl },
              } = supabase.storage.from("products").getPublicUrl(filePath);

              return publicUrl;
            },
            
          ));

          console.log('image:', uploadedImages)
        
          return {
            product_id: createdProduct.id,
            color: variant.color,
            image: uploadedImages[0] ?? null,
            images: uploadedImages,
          };
      
        }));

      console.log('uploeadVariants: ', uploadedVariants)
      const {
        data,
        error: variantsError,
      }: { data: Variant[] | null; error: any } = await supabase
        .from("product_variants")
        .insert(uploadedVariants)
        .select("id, color");

      if (variantsError) {
        throw new Error(variantsError.message);
        console.log("variantE: ", variantsError);
      }
      console.log("insertedV", data);
      const updateSizes = variants.map((variant) => {
        const matchingVariant = data?.find((v) => v.color === variant.color);
        if (matchingVariant) {
          return {
            variant_id: matchingVariant.id,
            size: variant.talle,
            stock: variant.cantidad,
            price: variant.precio
              ? Number(variant.precio)
              : Number(productInfo.precio),
          };
        }
      });

      const {
        data : sizesResponse,
        error: sizesError,
      }: { data: any | null; error: any } = await supabase
        .from("variant_sizes")
        .insert(updateSizes)
        .select("*");

      console.log("sizesResponse: ", sizesResponse);
      // const updateSizes = variants.forEach((variant) => {
      //   console.log('variant: ', variant)
      //   const matchingVariant = data?.find((v) => v.color === variant.color);
      //   console.log('matchingVariant: ', matchingVariant);

      //   return {
      //     variant_id: matchingVariant?.id,
      //     size: variant.talle,
      //     stock: variant.cantidad,
      //     price: variant.precio? Number(variant.precio) : Number(productInfo.precio),
      //   }
      // });

      // const updateSizes = insertedVariants?.map((variantI: Variant) => {
      //   // const matchingVariant = variants.find((v) => v.color === variant.color);
      //   return {
      //     variant_id: variantI.id,
      //     size: variants,
      //     stock: variant.cantidad,
      //     price: variant.precio? Number(variant.precio) : Number(productInfo.precio),
      //   }
      //   // return supabase
      //   //   .from("product_variants")
      //   //   .update({ size: variant.size })
      //   //   .eq("id", variant.id);
      // });
      // console.log('updateSizes: ', updateSizes)

      // const updateSizes = await Promise.all(

      setPublishSuccess("Producto publicado correctamente en Supabase.");
      setSessionSubcategoryIds([]);
      console.log("Producto publicado:", {
        productId: createdProduct.id,
        // variables: uploadedVariants,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Ocurrió un error al publicar el producto.";
      if (sessionSubcategoryIds.length > 0) {
        await supabase
          .from("subcategories")
          .delete()
          .in("id", sessionSubcategoryIds);
        setSubcategories((prev) =>
          prev.filter((subcat) => !sessionSubcategoryIds.includes(subcat.id)),
        );
        setSessionSubcategoryIds([]);
        setSubcategorySelected(null);
      }
      setPublishError(message);
    } finally {
      setIsPublishing(false);
    }
  };

  const removeVariant = (variantId: number) => {
    setVariants((prev) => prev.filter((variant) => variant.id !== variantId));
    if (editingVariantId === variantId) {
      cancelEditVariant();
    }
  };

  const totalUnits = variants.reduce(
    (acc, variant) => acc + variant.cantidad,
    0,
  );

  useEffect(() => {
    supabase
      .from("categories")
      .select("*")
      .then((res) => {
        setCategories(res.data ?? []);
        console.log("res:", res.data);
      });
    supabase
      .from("subcategories")
      .select("*")
      .then((res) => {
        setSubcategories(res.data ?? []);
      });
  }, []);

  return (
    <div className="max-w-xl mx-auto p-4">
      <div className="flex items-center mb-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1 text-sm font-semibold text-gray-700 hover:text-pink-500 transition-colors"
        >
          <ChevronLeft size={18} />
          Volver
        </button>
      </div>
      <div className="lg:col-span-7 bg-white rounded-[2rem] shadow-sm p-8 border border-slate-200">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-pink-500 rounded-xl flex items-center justify-center text-white">
            <Plus size={24} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">
            Añadir{" "}
            {categories.find((cat) => cat.id === categorySelected)?.name || ""}
          </h2>
        </div>
        <input
          type="text"
          placeholder="Nombre del producto"
          className={`border rounded-xl p-2 w-full text-black focus:ring-2 focus:ring-pink-400 outline-none transition-all ${
            productErrors.nombre
              ? "border-red-400 mb-1"
              : "border-gray-300 mb-4"
          }`}
          onChange={(e) => {
            setProductInfo({ ...productInfo, nombre: e.target.value });
            if (publishSuccess) setPublishSuccess("");
            if (productErrors.nombre) {
              setProductErrors((prev) => ({ ...prev, nombre: undefined }));
            }
          }}
        />
        {productErrors.nombre && (
          <p className="text-xs text-red-500 mb-3">{productErrors.nombre}</p>
        )}
        <input
          type="text"
          placeholder="Descripción"
          className={`border rounded-xl p-2 w-full h-24 text-black focus:ring-2 focus:ring-pink-400 outline-none transition-all ${
            productErrors.descripcion
              ? "border-red-400 mb-1"
              : "border-gray-300 mb-4"
          }`}
          onChange={(e) => {
            setProductInfo({ ...productInfo, descripcion: e.target.value });
            if (publishSuccess) setPublishSuccess("");
            if (productErrors.descripcion) {
              setProductErrors((prev) => ({ ...prev, descripcion: undefined }));
            }
          }}
        />
        {productErrors.descripcion && (
          <p className="text-xs text-red-500 mb-3">
            {productErrors.descripcion}
          </p>
        )}
        <input
          type="number"
          placeholder="Precio ($)"
          className={`border rounded-xl p-2 w-full text-black focus:ring-2 focus:ring-pink-400 outline-none transition-all ${
            productErrors.precio
              ? "border-red-400 mb-1"
              : "border-gray-300 mb-4"
          }`}
          onChange={(e) => {
            setProductInfo({ ...productInfo, precio: e.target.value });
            if (publishSuccess) setPublishSuccess("");
            if (productErrors.precio) {
              setProductErrors((prev) => ({ ...prev, precio: undefined }));
            }
            if (variantErrors.precioBase) {
              setVariantErrors((prev) => ({ ...prev, precioBase: undefined }));
            }
          }}
        />
        {productErrors.precio && (
          <p className="text-xs text-red-500 mb-3">{productErrors.precio}</p>
        )}
        {/* <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">
            Elige una categoria
          </p>
          <div className="flex">
            {categories.length > 0 &&
              categories.map((cat) => (
                <button
                  // className={`border p-2 text-left mr-2 mb-2 text-black ${categorySelected === cat.id ? "bg-pink-400 text-black" : "border-pink-400 rounded"}`}
                  className={`mt-4 ${categorySelected === cat.id ? "bg-pink-500" : "bg-pink-400"} hover:bg-pink-600 text-white font-bold py-2 px-2 rounded-xl shadow-lg shadow-pink-200 flex flex-row gap-2 transition-all transform active:scale-95`}
                  key={cat.id}
                  onClick={() => setCategorySelected(cat.id)}
                >
                  {cat.name}
                </button>
              ))}
          </div> */}
        {(categorySelected ?? 0) > 0 && (
          <div className="display-flex mb-4 ">
            <p className="text-xs text-gray-500 mb-2 uppercase font-bold tracking-wider">
              Elige una subcategoria
            </p>
            <div className="flex items-center flex-wrap gap-2">
              {subcategories.length > 0 &&
                subcategories
                  .filter((subcat) => subcat.category_id === categorySelected)
                  .map((subcat) => {
                    const isSessionSubcategory = sessionSubcategoryIds.includes(
                      subcat.id,
                    );
                    const canDeleteSubcategory = !(
                      variants.length > 0 && subcategorySelected === subcat.id
                    );

                    return (
                      <div
                        key={subcat.id}
                        className={`flex items-center border p-2 rounded ${
                          subcategorySelected === subcat.id
                            ? "bg-pink-500 text-white border-pink-500"
                            : "bg-white text-gray-400 border-gray-200 hover:border-pink-300"
                        } ${variants.length > 0 && subcategorySelected !== subcat.id ? "opacity-50" : ""}`}
                      >
                        <button
                          className="font-bold text-left"
                          onClick={() => {
                            if (
                              variants.length > 0 &&
                              subcategorySelected !== subcat.id
                            )
                              return;
                            setSubcategorySelected(subcat.id);
                            if (publishSuccess) setPublishSuccess("");
                            if (productErrors.subcategoria) {
                              setProductErrors((prev) => ({
                                ...prev,
                                subcategoria: undefined,
                              }));
                            }
                          }}
                          disabled={
                            variants.length > 0 &&
                            subcategorySelected !== subcat.id
                          }
                        >
                          {subcat.name}
                        </button>
                        {isSessionSubcategory && (
                          <button
                            type="button"
                            onClick={() => removeSessionSubcategory(subcat.id)}
                            disabled={!canDeleteSubcategory}
                            className={`ml-2 p-1 rounded-full ${
                              canDeleteSubcategory
                                ? "hover:bg-black/10"
                                : "opacity-50 cursor-not-allowed"
                            }`}
                            title={
                              canDeleteSubcategory
                                ? "Eliminar subcategoría"
                                : "No puedes eliminarla mientras tenga variantes asociadas"
                            }
                          >
                            <X size={12} />
                          </button>
                        )}
                      </div>
                    );
                  })}
              <button
                type="button"
                onClick={() => setShowCustomSubcategoryForm((prev) => !prev)}
                className="w-9 h-9 rounded-full border-2 border-dashed border-pink-400 text-pink-500 flex items-center justify-center hover:bg-pink-50 transition-colors"
                title="Agregar subcategoría"
              >
                <Plus size={16} />
              </button>
            </div>
            {showCustomSubcategoryForm && (
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="text"
                  value={customSubcategoryName}
                  onChange={(e) => {
                    setCustomSubcategoryName(e.target.value);
                    if (variantErrors.customSubcategoryName) {
                      setVariantErrors((prev) => ({
                        ...prev,
                        customSubcategoryName: undefined,
                      }));
                    }
                  }}
                  placeholder="Nueva subcategoría"
                  className={`flex-1 border rounded-lg px-3 py-2 text-sm text-black focus:ring-2 focus:ring-pink-400 outline-none transition-all ${
                    variantErrors.customSubcategoryName
                      ? "border-red-400"
                      : "border-gray-300"
                  }`}
                />
                <button
                  type="button"
                  onClick={addCustomSubcategory}
                  className="px-3 py-2 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-gray-700 transition-colors"
                >
                  Guardar
                </button>
              </div>
            )}
            {variantErrors.customSubcategoryName && (
              <p className="text-xs text-red-500 mt-2">
                {variantErrors.customSubcategoryName}
              </p>
            )}
            {variantErrors.customSubcategoryAction && (
              <p className="text-xs text-red-500 mt-2">
                {variantErrors.customSubcategoryAction}
              </p>
            )}
            {productErrors.subcategoria && (
              <p className="text-xs text-red-500 mt-1">
                {productErrors.subcategoria}
              </p>
            )}
          </div>
        )}
        {subcategorySelected && (
          <div className="bg-pink-50 p-4 rounded-lg mt-4">
            <p className="text-lg font-bold text-pink-500">Crear Variante</p>
            {variantErrors.precioBase && (
              <p className="text-xs text-red-500 mt-2">
                {variantErrors.precioBase}
              </p>
            )}

            {categorySelected && subcategorySelected && (
              <div>
                <p className="text-xs text-gray-500 mb-2 uppercase font-bold tracking-wider">
                  Elige un color
                </p>
                {/* Colores */}
                <div>
                  <p className="text-xs text-gray-500 mb-2 uppercase font-bold tracking-wider">
                    Color de esta variante
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {colors.map((c, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setCurrentVariant({
                            ...currentVariant,
                            color: c.name,
                          });
                          if (variantErrors.color) {
                            setVariantErrors((prev) => ({
                              ...prev,
                              color: undefined,
                            }));
                          }
                          if (variantErrors.duplicate) {
                            setVariantErrors((prev) => ({
                              ...prev,
                              duplicate: undefined,
                            }));
                          }
                        }}
                        className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                          currentVariant.color === c.name
                            ? "border-pink-500 scale-125"
                            : "border-transparent"
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => setShowCustomColorForm((prev) => !prev)}
                      className="w-8 h-8 rounded-full border-2 border-dashed border-pink-400 text-pink-500 flex items-center justify-center hover:bg-pink-100 transition-colors"
                      title="Agregar color"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  {showCustomColorForm && (
                    <div className="grid grid-cols-[1fr_auto_auto] gap-2 mt-3">
                      <input
                        type="text"
                        value={customColorName}
                        onChange={(e) => {
                          setCustomColorName(e.target.value);
                          if (variantErrors.customColorName) {
                            setVariantErrors((prev) => ({
                              ...prev,
                              customColorName: undefined,
                            }));
                          }
                        }}
                        placeholder="Nombre del nuevo color"
                        className={`border rounded-lg px-3 py-2 text-sm text-black focus:ring-2 focus:ring-pink-400 outline-none transition-all ${
                          variantErrors.customColorName
                            ? "border-red-400"
                            : "border-gray-300"
                        }`}
                      />
                      <input
                        type="color"
                        value={customColorHex}
                        onChange={(e) => setCustomColorHex(e.target.value)}
                        className="w-12 h-10 p-1 border border-gray-300 rounded-lg bg-white cursor-pointer"
                        title="Elegir tono"
                      />
                      <button
                        type="button"
                        onClick={addCustomColor}
                        className="px-3 py-2 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-gray-700 transition-colors"
                      >
                        Guardar color
                      </button>
                    </div>
                  )}
                  {variantErrors.color && (
                    <p className="text-xs text-red-500 mt-2">
                      {variantErrors.color}
                    </p>
                  )}
                  {variantErrors.customColorName && (
                    <p className="text-xs text-red-500 mt-2">
                      {variantErrors.customColorName}
                    </p>
                  )}
                </div>
                {/* {Object.keys(colores).map((color, i) => (
                <button
                  className={`p-2 text-left mr-2 mb-2 text-black`}
                  key={i}
                  onClick={() => setCurrentVariant({ ...currentVariant, color })}
                >
                  <div
                    className={`w-12 h-12 rounded-full shadow ${colores[color]} ${
                      color === currentVariant.color
                        ? "border-2 border-black text-white"
                        : color === "negro"
                          ? "border-2 border-gray-300"
                          : ""
                    }`}
                  />
                </button>
              ))} */}
              </div>
            )}
            <>
              {currentVariant.color && (
                <div className="flex gap-4 mt-4">
                  <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-2 uppercase font-bold tracking-wider">
                      Talle
                    </p>
                    <div className="flex gap-2 flex-wrap">
                      {currentVariant.color &&
                        availableTalles.map((talle) => (
                          <button
                            className={`flex-1 py-2 rounded-lg border font-bold transition-all ${talle === talleSelected ? "bg-pink-500 text-white border-pink-500" : "bg-white text-gray-400 border-gray-200 hover:border-pink-300"}`}
                            key={talle}
                            onClick={() => {
                              setTalleSelected(talle);
                              if (variantErrors.talle) {
                                setVariantErrors((prev) => ({
                                  ...prev,
                                  talle: undefined,
                                }));
                              }
                              if (variantErrors.duplicate) {
                                setVariantErrors((prev) => ({
                                  ...prev,
                                  duplicate: undefined,
                                }));
                              }
                            }}
                          >
                            {talle}
                          </button>
                        ))}
                      <button
                        type="button"
                        onClick={() => setShowCustomTalleForm((prev) => !prev)}
                        className="w-10 h-10 rounded-full border-2 border-dashed border-pink-400 text-pink-500 flex items-center justify-center hover:bg-pink-100 transition-colors"
                        title="Agregar talle"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    {showCustomTalleForm && (
                      <div className="flex items-center gap-2 mt-2">
                        <input
                          type="text"
                          value={customTalleName}
                          onChange={(e) => {
                            setCustomTalleName(e.target.value);
                            if (variantErrors.customTalleName) {
                              setVariantErrors((prev) => ({
                                ...prev,
                                customTalleName: undefined,
                              }));
                            }
                          }}
                          placeholder="Nuevo talle"
                          className={`flex-1 border rounded-lg px-3 py-2 text-sm text-black focus:ring-2 focus:ring-pink-400 outline-none transition-all ${
                            variantErrors.customTalleName
                              ? "border-red-400"
                              : "border-gray-300"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={addCustomTalle}
                          className="px-3 py-2 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-gray-700 transition-colors"
                        >
                          Guardar
                        </button>
                      </div>
                    )}
                    {variantErrors.talle && (
                      <p className="text-xs text-red-500 mt-2">
                        {variantErrors.talle}
                      </p>
                    )}
                    {variantErrors.customTalleName && (
                      <p className="text-xs text-red-500 mt-2">
                        {variantErrors.customTalleName}
                      </p>
                    )}
                  </div>
                  <div className="w-24">
                    <p className="text-xs text-gray-500 mb-2 uppercase font-bold tracking-wider">
                      Cant.
                    </p>
                    <input
                      type="number"
                      min="1"
                      value={cant}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        setCant(value);
                        if (publishSuccess) setPublishSuccess("");
                        if (variantErrors.cantidad) {
                          setVariantErrors((prev) => ({
                            ...prev,
                            cantidad: undefined,
                          }));
                        }
                      }}
                      className={` w-full border rounded-lg p-2 text-center text-black focus:ring-2 focus:ring-pink-400 outline-none transition-all ${
                        variantErrors.cantidad
                          ? "border-red-400"
                          : "border-gray-300"
                      }`}
                    />
                    {variantErrors.cantidad && (
                      <p className="text-xs text-red-500 mt-2">
                        {variantErrors.cantidad}
                      </p>
                    )}
                  </div>
                  <div className="w-32">
                    <p className="text-xs text-gray-500 mb-2 uppercase font-bold tracking-wider">
                      Precio
                    </p>
                    <input
                      type="number"
                      min="0"
                      value={variantPrice}
                      onChange={(e) => {
                        setVariantPrice(e.target.value);
                        if (publishSuccess) setPublishSuccess("");
                        if (variantErrors.precioVariante) {
                          setVariantErrors((prev) => ({
                            ...prev,
                            precioVariante: undefined,
                          }));
                        }
                      }}
                      placeholder={
                        productInfo.precio
                          ? `$ ${productInfo.precio}`
                          : "$ base"
                      }
                      className={`w-full border rounded-lg p-2 text-center text-black focus:ring-2 focus:ring-pink-400 outline-none transition-all ${
                        variantErrors.precioVariante
                          ? "border-red-400"
                          : "border-gray-300"
                      }`}
                    />
                    {variantErrors.precioVariante && (
                      <p className="text-xs text-red-500 mt-2">
                        {variantErrors.precioVariante}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>

            {/* {categorySelected !== 1 && colorSelected && (
            <div className="mt-4">
              <p className="text-black">Elegir Talle: </p>\
              {categorySelected == 2
                ? talles.indumentaria.map((talle) => (
                    <button
className={`flex-1 py-2 rounded-lg border font-bold transition-all ${
                        talle === talleSelected
                        ? 'bg-pink-500 text-white border-pink-500' 
                        : 'bg-white text-gray-400 border-gray-200 hover:border-pink-300'
                      }`}                      key={talle}
                      onClick={() => setTalleSelected(talle)}
                    >
                      {talle}
                    </button>
                  ))
                : talles.calzado.map((talle) => (
                    <button
                      className={`border p-2 pl-2 text-left text-black mr-3 mb-2 ${talle === talleSelected ? "bg-pink-400 text-black" : "border-pink-400 rounded"}`}
                      key={talle}
                      onClick={() => setTalleSelected(talle)}
                    >
                      {talle}
                    </button>
                  ))}
            </div>
          )} */}
            {/* <div className="flex text-sm mt-4 text-white justify-center w-30">
            {talleSelected && (
              <div className="mt-4">
                <p className="text-black">Cantidad: </p>
                <button
                  onClick={() => setCant(Math.max(1, cant - 1))}
                  className="bg-pink-400 text-white p-2 rounded"
                >
                  -
                </button>
                <span className="text-black mx-2">{cant}</span>
                <button
                  onClick={() => setCant(cant + 1)}
                  className="bg-pink-400 text-white p-2 rounded"
                >
                  +
                </button>
              </div>
            )}
          </div> */}

            {/* Imagen por Color */}
            <div className="mt-6">
              <p className="text-xs text-gray-500 mb-2 uppercase font-bold tracking-wider">
                Imagenes para esta variante
              </p>
              <div className="flex items-center gap-4">
                <label className="flex-1 flex items-center justify-center gap-2 p-3 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-pink-400 hover:bg-pink-50 transition-all text-gray-500">
                  <Upload size={18} />
                  <span className="text-sm font-medium">Subir Imagenes</span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                  />
                </label>
              </div>
              {previews.length > 0 && (
                <div className="grid grid-cols-4 gap-2 mt-3">
                  {previews.map((item, index) => (
                    <div
                      key={`${item}-${index}`}
                      className="relative w-full aspect-square rounded-lg overflow-hidden border border-gray-200"
                      draggable
                      onDragStart={() => setDragImageIndex(index)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragImageIndex === null) return;
                        reorderDraftImages(dragImageIndex, index);
                        setDragImageIndex(null);
                      }}
                      onDragEnd={() => setDragImageIndex(null)}
                    >
                      <img
                        src={item}
                        className="w-full h-full object-cover"
                        alt={`Preview ${index + 1}`}
                      />
                      {index === 0 ? (
                        <span className="absolute bottom-0 left-0 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded-tr">
                          Portada
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setDraftCoverImage(index)}
                          className="absolute bottom-0 left-0 bg-pink-500 text-white text-[10px] px-1.5 py-0.5 rounded-tr hover:bg-pink-600"
                          title="Definir portada"
                        >
                          Portada
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImageFromDraft(index)}
                        className="absolute top-0 right-0 bg-red-500 text-white rounded-bl-lg p-0.5"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {variantErrors.image && (
                <p className="text-xs text-red-500 mt-2">
                  {variantErrors.image}
                </p>
              )}
              {variantErrors.imageLimit && (
                <p className="text-xs text-red-500 mt-2">
                  {variantErrors.imageLimit}
                </p>
              )}
            </div>

            <button
              className="w-full mt-4 bg-pink-500 hover:bg-pink-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-pink-200 flex items-center justify-center gap-2 transition-all transform active:scale-95"
              onClick={addVariant}
            >
              {editingVariantId ? <Check size={20} /> : <Plus size={20} />}
              {editingVariantId ? "Guardar cambios" : "Añadir"}
            </button>
            {editingVariantId && (
              <button
                type="button"
                onClick={cancelEditVariant}
                className="w-full mt-2 border border-gray-300 text-gray-700 font-semibold py-2 rounded-xl hover:bg-gray-50 transition-colors"
              >
                Cancelar edicion
              </button>
            )}
            {variantErrors.duplicate && (
              <p className="text-xs text-red-500 mt-2">
                {variantErrors.duplicate}
              </p>
            )}
          </div>
        )}
      </div>
      <div className="bg-gray-800 p-4 rounded-lg mt-4 w-full">
        <div className="div flex justify-between gap-3 mb-4 ">
          <p className="text-lg font-bold">Variantes Creadas</p>
          <p className="text-sm text-pink-500 mt-1">
            {variants.length} variantes | {totalUnits} unidades
          </p>
        </div>
        <div className="">
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            {variants.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-50 space-y-2">
                <ShoppingBag size={48} />
                <p>No has agregado variantes aún</p>
              </div>
            ) : (
              variants.map((v) => (
                <div
                  key={v.id}
                  className="bg-gray-900/70 rounded-2xl p-3 flex items-center gap-4 border border-gray-700 hover:border-pink-500/40 transition-all group"
                >
                  <div className="w-14 h-14 rounded-xl relative flex-shrink-0 bg-gray-700 overflow-hidden border border-gray-600">
                    {v.images.length > 0 ? (
                      <img
                        src={v.images[0]}
                        className="w-full h-full object-cover"
                        alt="Variant"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-500">
                        SIN FOTO
                      </div>
                    )}
                    {v.images.length > 1 && (
                      <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[10px] px-1 rounded">
                        +{v.images.length - 1}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] uppercase tracking-wider text-gray-400">
                        Talle
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-pink-500/20 text-pink-300 text-sm font-bold">
                        {v.talle}
                      </span>

                      <span className="text-[10px] uppercase tracking-wider text-gray-400 ml-1">
                        Color
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-gray-800 border border-gray-600 text-white text-sm font-medium inline-flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full border border-gray-300"
                          style={{
                            backgroundColor:
                              colors.find((c) => c.name === v.color)?.hex ??
                              "#9CA3AF",
                          }}
                        />
                        {v.color}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Stock:{" "}
                      <span className="font-semibold text-gray-200">
                        {v.cantidad}
                      </span>{" "}
                      unidades
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Precio:{" "}
                      <span className="font-semibold text-emerald-300">
                        $ {v.precio}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEditVariant(v.id)}
                      className="p-2 rounded-lg text-gray-500 hover:text-blue-300 hover:bg-blue-500/10 transition-colors"
                      title="Editar variante"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => removeVariant(v.id)}
                      className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      title="Eliminar variante"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        <button
          className={`mt-6 w-full py-4 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-2 ${
            variants.length > 0 && productInfo.nombre && !isPublishing
              ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-xl shadow-pink-900/20"
              : "bg-gray-800 text-gray-600 cursor-not-allowed border border-gray-700"
          }`}
          disabled={
            variants.length === 0 || !productInfo.nombre || isPublishing
          }
          onClick={handlePublishProduct}
        >
          {isPublishing ? "Publicando..." : "Publicar Producto"}{" "}
          <ChevronRight size={20} />
        </button>
        {publishError && (
          <p className="text-xs text-red-400 mt-2">{publishError}</p>
        )}
        {publishSuccess && (
          <p className="text-xs text-emerald-400 mt-2">{publishSuccess}</p>
        )}
      </div>
      {/* Tips de UX */}
      <div className="bg-blue-50 rounded-2xl p-4 flex gap-3 items-start mt-3">
        <div className="bg-blue-500 text-white p-1 rounded-full">
          <Plus size={12} />
        </div>
        <p className="text-xs text-blue-700 leading-relaxed">
          <strong>Tip:</strong> Puedes agregar varios talles del mismo color. Si
          subes una imagen nueva para un color que ya existe, se actualizará
          para todas las variantes de ese color.
        </p>
      </div>
    </div>
  );
}

export default add;
