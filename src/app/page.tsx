"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  ShoppingBag, 
  Lock, 
  Unlock, 
  Search, 
  Plus, 
  Trash2, 
  Eye, 
  X, 
  Shield, 
  PlusCircle, 
  CheckCircle2, 
  AlertTriangle, 
  MapPin, 
  // Instagram, 
  ArrowRight,
  Shirt,
  Sparkles,
  Footprints,
  Layers,
  CloudLightning,
  ChevronRight
} from 'lucide-react';
import supabase from '@/config/supabase';
import { themePalette } from '@/utils/theme';

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  detail: string;
  badge: string;
  image?: string;
};

type CartItem = Product & { quantity: number };

const INITIAL_PRODUCTS: Product[] = [];

export default function App() {
  const WHATSAPP_RECIPIENT = "5491123456789"; 

  // Core App States
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  // Administrative States
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [imageSourceMode, setImageSourceMode] = useState('file'); // 'file' | 'url'
  const [uploadedImageBase64, setUploadedImageBase64] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  // Create Product Form States
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('ropa');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdDetail, setNewProdDetail] = useState('');
  const [newProdBadge, setNewProdBadge] = useState('');
  const [newProdImageUrl, setNewProdImageUrl] = useState('');
  const [fileUploadName, setFileUploadName] = useState('Elegir una foto del dispositivo');

  // Login Form States
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  // Toast State (Custom system warning/success instead of browser alerts)
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });


  useEffect(() => {
    supabase.from('products').select('*').then(({ data }) => {
      setProducts((data as Product[]) || INITIAL_PRODUCTS);
      console.log('data', data);
    });
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  const toggleCart = () => setIsCartOpen(!isCartOpen);

  const handleAdminLoginToggle = () => {
    if (isAdminLoggedIn) {
      supabase.auth.signOut().then(() => {
      setIsAdminLoggedIn(false);
      showToast("Sesión administrativa cerrada con éxito", "success");
    });
    } else {
      setShowAdminLoginModal(true);
    }
  };

  const handleAdminLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (adminUsername.trim() !== '' && adminPassword.trim() !== '') {
      const { data, error} = await supabase.auth.signInWithPassword({ email: adminUsername, password: adminPassword }); // Placeholder for actual admin auth logic 
      if(error){
        setShowAdminLoginModal(false);
        showToast("Error en la autenticación de administrador", "error");
      } else {
        setIsAdminLoggedIn(true);
        setShowAdminLoginModal(false);
        setAdminUsername('');
        setAdminPassword('');
        showToast("¡Ingreso exitoso como Administrador!", "success");

      }
    } else {
      showToast("Credenciales de administrador inválidas", "error");
    }
  };

  const addToCart = (product: Product) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.id === product.id);
      if (existing) {
        return prevCart.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    showToast(`¡Agregado!: ${product.name}`);
  };

  const changeQuantity = (id: number, amount: number) => {
    setCart(prevCart => {
      return prevCart.flatMap(item => {
        if (item.id !== id) {
          return [item];
        }

        const nextQty = item.quantity + amount;
        return nextQty > 0 ? [{ ...item, quantity: nextQty }] : [];
      });
    });
  };

  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileUploadName(`Cargado: ${file.name.slice(0, 18)}...`);
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageFile(file);
        const result = event.target?.result;
        if (typeof result === 'string') {
          setUploadedImageBase64(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Preview card image calculation logic
  const computedPreviewImage = useMemo(() => {
    if (imageSourceMode === 'file') {
      return uploadedImageBase64 || "https://placehold.co/400x500/FCE1E5/2D2527?text=Sube+tu+Foto";
    }
    return newProdImageUrl.trim() || "https://placehold.co/400x500/FCE1E5/2D2527?text=Pega+tu+URL";
  }, [imageSourceMode, uploadedImageBase64, newProdImageUrl]);

  const handleCreateProductSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    let finalImageUrl: string | undefined;

    e.preventDefault();
    if (!newProdName || !newProdPrice || !newProdDetail) {
      showToast("Por favor completá los campos requeridos", "error");
      return;
    }

    const nextId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    if (imageFile) {
        // 1. Subir al Storage Bucket 'image' en la carpeta 'image'
        const fileExt = imageFile.name.split(".").pop();
        const fileName = `${Date.now()}.${fileExt}`;
        const fullPath = `${fileName}`;

        showToast("Subiendo imagen al storage de Supabase...");
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("images")
          .upload(fullPath, imageFile);
        if (uploadError) {
          throw new Error(`Error en Storage: ${uploadError.message}`);
        }

        // 2. Obtener la URL Pública
        const { data: publicUrlData } = supabase.storage
          .from("images")
          .getPublicUrl(fullPath);
                
          
        finalImageUrl = publicUrlData.publicUrl;
      }


      const brandNewProduct: Product = {
        id: nextId,
        name: newProdName,
        category: newProdCategory,
        price: parseFloat(newProdPrice),
        detail: newProdDetail,
        badge: newProdBadge,
        image: finalImageUrl
      };

      console.log("Nuevo producto a crear: ", brandNewProduct);
      setShowAddProductModal(false);
      if(supabase){
        showToast("Agregando producto al catálogo...");
        const { data, error } = await supabase.from('products').insert([brandNewProduct]);
        if (error) {
          console.log("Error al crear el producto en la base de datos: ", error);
          showToast("Error al crear el producto en la base de datos", "error");
        }
          setProducts(prev => [brandNewProduct, ...prev]);
          setShowAddProductModal(false);
          // Reset Form States
          setNewProdName('');
          setNewProdCategory('ropa');
          setNewProdPrice('');
          setNewProdDetail('');
          setNewProdBadge('');
          setNewProdImageUrl('');
          setUploadedImageBase64('');
          setFileUploadName('Elegir una foto del dispositivo');
          showToast("¡Producto creado y publicado con éxito!", "success");
      }
  };

  const handleDeleteProduct = (productId: number) => {
    const prod = products.find(p => p.id === productId);
    if (prod) {``
      setProducts(prev => prev.filter(p => p.id !== productId));
      setCart(prevCart => prevCart.filter(item => item.id !== productId));
      if(supabase){
        supabase.from('products').delete().eq('id', productId).then(({ error }) => {
          if (error) {
            console.log("Error al eliminar el producto de la base de datos: ", error);
            showToast("Error al eliminar el producto de la base de datos", "error");
          }
        });
      }

    }
  };

  // Filtered Products Calculation
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchCategory = activeCategory === 'todos' || product.category === activeCategory;
      const matchSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase().trim());
      return matchCategory && matchSearch;
    });
  }, [products, activeCategory, searchQuery]);

  // Cart total values calculation
  const { cartCount, cartTotal } = useMemo(() => {
    const count = cart.reduce((acc, item) => acc + item.quantity, 0);
    const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    return { cartCount: count, cartTotal: total };
  }, [cart]);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = "https://placehold.co/400x500/FCE1E5/2D2527?text=Makiind+Boutique";
  };

  const sendWhatsAppPedido = () => {
    if (cart.length === 0) {
      showToast("Primero sumá algunos productos a la bolsa.", "error");
      return;
    }

    let message = "Hola MAKIIND Showroom! 👋 Me gustaría realizar un pedido de los siguientes artículos:\n\n";
    cart.forEach((item, index) => {
      const sub = item.price * item.quantity;
      message += `${index + 1}. *${item.name}* (${item.category})\n`;
      message += `   - Detalle/Talle: ${item.detail}\n`;
      message += `   - Cantidad: ${item.quantity} x $${item.price.toLocaleString('es-AR')}\n`;
      message += `   - Subtotal: $${sub.toLocaleString('es-AR')}\n\n`;
    });

    message += `*TOTAL ESTIMADO:* $${cartTotal.toLocaleString('es-AR')}\n\n`;
    message += "Por favor, ¿tifenen stock disponible de estos productos para retirar por el Showroom de Monte Grande? ¡Muchas gracias!";

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${WHATSAPP_RECIPIENT}?text=${encoded}`, '_blank');
  };

  const theme = themePalette; // Using the themePalette from utils/theme.ts

  return (
    <div className="font-sans min-h-screen flex flex-col justify-between overflow-x-hidden" style={{ backgroundColor: theme.background, color: theme.primary }}>
      
      {/* Dynamic Toast Alerts */}
      <div className={`fixed bottom-6 right-6 z-50 transform transition-all duration-300 ${toast.show ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'}`}>
        <div className="text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border max-w-sm" style={{ backgroundColor: theme.primary, borderColor: `${theme.secondary}33` }}>
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" style={{ color: theme.success }} />
          ) : (
            <AlertTriangle className="w-5 h-5 flex-shrink-0" style={{ color: theme.danger }} />
          )}
          <p className="text-xs font-medium tracking-wide">{toast.message}</p>
        </div>
      </div>

      {/* Header Bar */}
      <header className="sticky top-0 z-40 backdrop-blur-md border-b px-4 py-3 md:py-4 transition-all duration-300" style={{ backgroundColor: `${theme.surface}d9`, borderColor: theme.accent }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Desktop Search */}

          {/* Logo */}
          <div className="text-center md:absolute md:left-1/2 md:-translate-x-1/2">
            <a href="#" className="inline-block group focus:outline-none">
              <h1 className="text-2xl md:text-3xl font-bold tracking-[0.25em] transition-colors uppercase" style={{ color: theme.primary }}>
                MAKIIND<span className="font-serif italic font-normal text-xl md:text-2xl lowercase" style={{ color: theme.secondary }}></span>
              </h1>
            </a>
          </div>
          
  <div className="hidden md:flex items-center relative w-1/4">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar en MAKIIND..." 
              className="w-full text-xs pl-4 pr-10 py-2 rounded-full border focus:outline-none transition-all"
              style={{ backgroundColor: `${theme.soft}99`, borderColor: theme.accent, color: theme.primary }}
            />
            <Search className="absolute right-4 w-4 h-4" style={{ color: `${theme.muted}66` }} />
          </div>
        
          {/* Right Header Controls */}
          <div className="flex items-center gap-2 md:gap-4">
            <button 
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)} 
              className="p-2 md:hidden focus:outline-none"
              style={{ color: theme.muted }}
            >
              <Search className="w-5 h-5" />
            </button>

            <button 
              onClick={handleAdminLoginToggle} 
              className={`p-2 transition-all duration-200 focus:outline-none ${isAdminLoggedIn ? 'text-emerald-600' : ''}`}
              style={{ color: isAdminLoggedIn ? '#10b981' : theme.primary }}
              title={isAdminLoggedIn ? "Cerrar sesión de administrador" : "Acceso de Administrador"}
            >
              {isAdminLoggedIn ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </button>

            <button 
              onClick={toggleCart} 
              className="relative p-2 transition-all duration-200 focus:outline-none group"
              style={{ color: theme.primary }}
            >
              <ShoppingBag className="w-5 h-5 transition-transform group-hover:scale-105" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 text-white text-[9px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-scale" style={{ backgroundColor: theme.secondary }}>
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Input */}
        {mobileSearchOpen && (
          <div className="md:hidden px-2 pt-3 pb-1 transition-all duration-300">
            <div className="relative">
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ropa, calzado, cosméticos..." 
                className="w-full text-xs pl-4 pr-10 py-2.5 rounded-full border focus:outline-none text-[#2D2527]"
                style={{ backgroundColor: theme.soft, borderColor: theme.accent, color: theme.primary }}
              />
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: `${theme.muted}66` }} />
            </div>
          </div>
        )}
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 pb-20 w-full flex-1">
        
        {/* Editorial Hero Banner */}
        {/* <section className="my-6 md:my-10 rounded-[2.5rem] bg-gradient-to-tr from-[#FFF0F2] via-white to-[#FCE1E5] p-8 md:p-16 flex flex-col md:flex-row items-center justify-between gap-10 overflow-hidden relative border border-[#FCE1E5]/50">
          <div className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay bg-[radial-gradient(#C99E96_1px,transparent_1px)] [background-size:16px_16px]"></div>
          
          <div className="space-y-6 max-w-lg z-10 order-2 md:order-1 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/80 backdrop-blur-md rounded-full border border-[#FCE1E5] shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C99E96] animate-pulse"></span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#73686A]">Colección Yogurt & White</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-serif text-[#2D2527] leading-[1.1] font-light">
              La sutileza del <span className="italic text-[#C99E96] font-semibold">rosa</span>, la fuerza de tu <span className="font-bold">estilo</span>.
            </h2>
            <p className="text-xs md:text-sm text-[#73686A] leading-relaxed max-w-md">
              Descubrí una selección curada de prendas esenciales, calzados con diseño de autor y cosmética de alta gama pensados para complementar tu personalidad diaria.
            </p>
            <div className="pt-2">
              <a href="#catalogo" className="inline-flex items-center gap-3 bg-[#2D2527] text-white hover:bg-[#C99E96] hover:text-white transition-all duration-300 font-medium text-xs px-8 py-4 rounded-full shadow-lg hover:shadow-[#C99E96]/20 transform hover:-translate-y-0.5 tracking-wider uppercase">
                Explorar Colección <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="w-full md:w-1/2 flex justify-center order-1 md:order-2 z-10">
            <div className="relative group">
              <div className="absolute -inset-3 rounded-[2rem] border border-[#C99E96]/40 transform rotate-2 group-hover:rotate-0 transition-transform duration-500"></div>
              <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-[2rem] overflow-hidden bg-white shadow-2xl border border-[#FCE1E5]">
                <img 
                  src="https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop" 
                  alt="Campaña MAKIIND" 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2D2527]/85 to-transparent p-4 text-white text-center">
                  <span className="text-[9px] tracking-wider font-bold uppercase">Makiind Est. 2026</span>
                  <span className="block text-[11px] font-serif italic text-[#FCE1E5] mt-0.5">Yogurt Aesthetic</span>
                </div>
              </div>
            </div>
          </div>
        </section> */}

        {/* Filters and Controls */}
        <section className="my-10" id="catalogo">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: theme.muted }}>Líneas de Diseño</h3>
              <div className="flex items-center gap-3">
                {isAdminLoggedIn && (
                  <button 
                    onClick={() => setShowAddProductModal(true)} 
                    className="text-[11px] font-bold px-4 py-2 rounded-full shadow-md transition-all duration-300 flex items-center gap-1.5 uppercase tracking-wider focus:outline-none hover:opacity-90"
                    style={{ backgroundColor: theme.secondary, color: theme.accent }}
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> Agregar Artículo
                  </button>
                )}
                <span className="text-[11px] font-medium" style={{ color: `${theme.muted}99` }}>
                  {filteredProducts.length === products.length ? "Visualizando todos los productos" : `${filteredProducts.length} artículo(s) encontrado(s)`}
                </span>
              </div>
            </div>
            
            <div className="flex gap-3 overflow-x-auto no-scrollbar py-2 -mx-4 px-4 md:mx-0 md:px-0">
              <button 
                onClick={() => setActiveCategory('todos')} 
                className={`px-5 py-2.5 rounded-full text-xs font-medium tracking-wider transition-all duration-300 whitespace-nowrap focus:outline-none border ${activeCategory === 'todos' ? '' : 'hover:opacity-90'}`}
                style={activeCategory === 'todos' ? { backgroundColor: theme.primary, color: theme.accent, borderColor: theme.primary, boxShadow: `0 8px 24px ${theme.secondary}20` } : { backgroundColor: theme.surface, borderColor: theme.secondary, color: theme.primary }}
              >
                <Layers className="inline-block w-3.5 h-3.5 mr-1.5 -mt-0.5" /> Todos
              </button>
              <button 
                onClick={() => setActiveCategory('ropa')} 
                className={`px-6 py-2.5 rounded-full text-xs font-medium tracking-wider transition-all duration-300 whitespace-nowrap focus:outline-none border ${activeCategory === 'ropa' ? '' : 'hover:opacity-90'}`}
                style={activeCategory === 'ropa' ? { backgroundColor: theme.primary, color: theme.accent, borderColor: theme.primary, boxShadow: `0 8px 24px ${theme.secondary}20` } : { backgroundColor: theme.surface, borderColor: theme.secondary, color: theme.primary }}
              >
                <Shirt className="inline-block w-3.5 h-3.5 mr-1.5 -mt-0.5" /> Ropa & Indumentaria
              </button>
              <button 
                onClick={() => setActiveCategory('calzado')} 
                className={`px-6 py-2.5 rounded-full text-xs font-medium tracking-wider transition-all duration-300 whitespace-nowrap focus:outline-none border ${activeCategory === 'calzado' ? '' : 'hover:opacity-90'}`}
                style={activeCategory === 'calzado' ? { backgroundColor: theme.primary, color: theme.accent, borderColor: theme.primary, boxShadow: `0 8px 24px ${theme.secondary}20` } : { backgroundColor: theme.surface, borderColor: theme.secondary, color: theme.primary }}
              >
                <Footprints className="inline-block w-3.5 h-3.5 mr-1.5 -mt-0.5" /> Calzados
              </button>
              <button 
                onClick={() => setActiveCategory('belleza')} 
                className={`px-6 py-2.5 rounded-full text-xs font-medium tracking-wider transition-all duration-300 whitespace-nowrap focus:outline-none border ${activeCategory === 'belleza' ? '' : 'hover:opacity-90'}`}
                style={activeCategory === 'belleza' ? { backgroundColor: theme.primary, color: theme.accent, borderColor: theme.primary, boxShadow: `0 8px 24px ${theme.secondary}20` } : { backgroundColor: theme.surface, borderColor: theme.secondary, color: theme.primary }}
              >
                <Sparkles className="inline-block w-3.5 h-3.5 mr-1.5 -mt-0.5" /> Cosmética & Belleza
              </button>
            </div>
          </div>
        </section>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
            {filteredProducts.map(product => (
              <div 
                key={product.id} 
                className="product-card group rounded-[1.5rem] p-4 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 relative border"
                style={{ backgroundColor: theme.surface, borderColor: theme.secondary, boxShadow: `0 12px 30px ${theme.secondary}10` }}
              >
                <div className="relative">
                  <div className="w-full aspect-[4/5] rounded-[1.25rem] mb-4 flex flex-col items-center justify-center overflow-hidden relative group-hover:scale-[1.02] transition-transform duration-500" style={{ backgroundColor: `${theme.soft}66`, color: `${theme.muted}66` }}>
                    {product.badge && (
                      <span className="absolute top-3 left-3 backdrop-blur-md text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm border z-10" style={{ backgroundColor: `${theme.surface}e6`, color: theme.secondary, borderColor: theme.secondary }}>
                        {product.badge}
                      </span>
                    )}

                    {isAdminLoggedIn && (
                      <button 
                        onClick={() => handleDeleteProduct(product.id)} 
                        className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-sm z-20 border focus:outline-none"
                        style={{ backgroundColor: `${theme.danger}14`, color: theme.danger, borderColor: `${theme.danger}33` }}
                        title="Eliminar del Catálogo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <img 
                      src={product.image} 
                      alt={product.name} 
                      className="w-full h-full object-cover" 
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.onerror = null;
                        target.src = "https://placehold.co/400x500/FCE1E5/2D2527?text=Makiind+Boutique";
                      }}
                    />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: theme.secondary }}>{product.category}</span>
                  <h4 className="text-xs md:text-sm font-semibold mt-1 transition-colors line-clamp-1" style={{ color: theme.primary }}>{product.name}</h4>
                  <p className="text-[11px] mt-1" style={{ color: `${theme.muted}b3` }}>{product.detail}</p>
                </div>
                
                <div className="mt-4 pt-3 border-t flex items-center justify-between" style={{ borderColor: theme.secondary }}>
                  <span className="text-sm md:text-base font-bold" style={{ color: theme.primary }}>${product.price.toLocaleString('es-AR')}</span>
                  <button 
                    onClick={() => addToCart(product)} 
                    className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm focus:outline-none hover:scale-105 active:scale-95"
                    style={{ backgroundColor: `${theme.soft}66`, color: theme.primary }}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </section>
        ) : (
          /* Empty Search or Filter Result */
          <div className="text-center py-20 max-w-md mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto" style={{ backgroundColor: `${theme.soft}66`, color: theme.secondary }}>
              <CloudLightning className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-lg" style={{ color: theme.primary }}>No encontramos lo que buscás</h4>
            <p className="text-xs" style={{ color: theme.muted }}>Probá cambiando el término de búsqueda o seleccionando otra línea de diseño.</p>
            <button 
              onClick={() => { setSearchQuery(''); setActiveCategory('todos'); }} 
              className="text-xs font-semibold underline tracking-wider uppercase focus:outline-none"
              style={{ color: theme.secondary }}
            >
              Ver todos los productos
            </button>
          </div>
        )}
      </main>

      {/* Slide-out Cart Drawer */}
      <div className={`fixed inset-0 z-50 transition-transform duration-300 pointer-events-none ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Backdrop filter */}
        <div 
          onClick={toggleCart} 
          className={`absolute inset-0 backdrop-blur-sm pointer-events-auto transition-opacity duration-300 ${isCartOpen ? 'opacity-100' : 'opacity-0'}`}
          style={{ backgroundColor: `${theme.muted}33` }}
        ></div>
        
        {/* Drawer Body */}
        <div className="absolute right-0 top-0 bottom-0 w-full max-w-md pointer-events-auto shadow-2xl flex flex-col justify-between border-l" style={{ backgroundColor: theme.surface, borderColor: theme.secondary }}>
          
          <div className="p-6 border-b flex items-center justify-between" style={{ borderColor: theme.secondary }}>
            <div>
              <h2 className="text-base font-serif font-bold flex items-center gap-2.5" style={{ color: theme.primary }}>
                <ShoppingBag className="w-5 h-5" style={{ color: theme.secondary }} /> Tu Carrito de Compras
              </h2>
              <p className="text-[10px] tracking-wider uppercase mt-1" style={{ color: `${theme.muted}b3` }}>Exclusividad MAKIIND</p>
            </div>
            <button 
              onClick={toggleCart} 
              className="w-8 h-8 rounded-full flex items-center justify-center transition-colors focus:outline-none"
              style={{ backgroundColor: `${theme.soft}66`, color: `${theme.primary}99` }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 flex-1 overflow-y-auto space-y-6 no-scrollbar">
            {cart.length > 0 ? (
              cart.map(item => (
                <div key={item.id} className="flex items-center gap-4 border-b pb-4 transition-all duration-300" style={{ borderColor: theme.secondary }}>
                  <div className="w-16 h-16 rounded-xl overflow-hidden flex items-center justify-center shrink-0 border" style={{ backgroundColor: `${theme.soft}66`, borderColor: theme.secondary }}>
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover" 
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.onerror = null;
                        target.src = "https://placehold.co/100x100/FCE1E5/2D2527?text=Foto";
                      }}
                    />
                  </div>
                  
                  <div className="flex-1 space-y-0.5">
                    <h4 className="text-xs font-semibold line-clamp-1" style={{ color: theme.primary }}>{item.name}</h4>
                    <p className="text-[10px] font-medium capitalize" style={{ color: `${theme.muted}b3` }}>{item.category} • {item.detail}</p>
                    <p className="text-xs font-bold mt-1" style={{ color: theme.primary }}>${(item.price * item.quantity).toLocaleString('es-AR')}</p>
                  </div>

                  <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full border" style={{ backgroundColor: `${theme.soft}66`, borderColor: `${theme.secondary}99` }}>
                    <button 
                      onClick={() => changeQuantity(item.id, -1)} 
                      className="text-xs font-bold focus:outline-none px-1"
                      style={{ color: `${theme.muted}b3` }}
                    >
                      -
                    </button>
                    <span className="text-xs font-semibold w-4 text-center select-none" style={{ color: theme.primary }}>{item.quantity}</span>
                    <button 
                      onClick={() => changeQuantity(item.id, 1)} 
                      className="text-xs font-bold focus:outline-none px-1"
                      style={{ color: `${theme.muted}b3` }}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <ShoppingBag className="text-4xl animate-pulse" style={{ color: theme.secondary }} />
                <p className="text-xs text-center" style={{ color: `${theme.muted}b3` }}>Tu bolsa de compras está vacía.</p>
              </div>
            )}
          </div>

          <div className="p-6 border-t space-y-4" style={{ borderColor: theme.secondary, backgroundColor: `${theme.soft}33` }}>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs" style={{ color: `${theme.muted}b3` }}>
                <span>Subtotal de Artículos:</span>
                <span className="font-medium">${cartTotal.toLocaleString('es-AR')}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold" style={{ color: theme.primary }}>Total Estimado (ARS):</span>
                <span className="font-bold text-lg" style={{ color: theme.primary }}>${cartTotal.toLocaleString('es-AR')}</span>
              </div>
              <p className="text-[10px] text-center italic mt-1" style={{ color: `${theme.muted}80` }}>El stock se reservará al contactar al vendedor.</p>
            </div>
            
            <button 
              onClick={sendWhatsAppPedido} 
              className="w-full text-white text-xs font-bold py-4 rounded-full shadow-lg flex items-center justify-center gap-3 transition-all duration-300 focus:outline-none tracking-widest uppercase"
              style={{ backgroundColor: theme.primary, boxShadow: `0 8px 24px ${theme.secondary}33` }}
            >
              Confirmar vía WhatsApp Directo
            </button>
          </div>
        </div>
      </div>

      {/* Admin Login Modal */}
      {showAdminLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm transition-all duration-300" style={{ backgroundColor: `${theme.muted}33` }}>
          <div className="rounded-[2rem] border max-w-sm w-full p-6 shadow-2xl relative" style={{ backgroundColor: theme.surface, borderColor: theme.secondary }}>
            <button 
              onClick={() => { setShowAdminLoginModal(false); setAdminUsername(''); setAdminPassword(''); }} 
              className="absolute top-4 right-4 transition-colors focus:outline-none"
              style={{ color: `${theme.muted}99` }}
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="text-center space-y-2 mb-6">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto text-xl" style={{ backgroundColor: `${theme.soft}66`, color: theme.secondary }}>
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold" style={{ color: theme.primary }}>Ingreso Administrativo</h3>
              <p className="text-[11px]" style={{ color: `${theme.muted}b3` }}>Accedé para gestionar el catálogo en tiempo real</p>
            </div>

            <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold mb-1.5" style={{ color: `${theme.muted}b3` }}>Usuario</label>
                <input 
                  type="text" 
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  required 
                  className="w-full text-xs px-4 py-3 rounded-full border focus:outline-none" 
                  style={{ backgroundColor: `${theme.soft}66`, borderColor: theme.secondary, color: theme.primary }}
                  placeholder="Ej: admin"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold mb-1.5" style={{ color: `${theme.muted}b3` }}>Contraseña</label>
                <input 
                  type="password" 
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  required 
                  className="w-full text-xs px-4 py-3 rounded-full border focus:outline-none" 
                  style={{ backgroundColor: `${theme.soft}66`, borderColor: theme.secondary, color: theme.primary }}
                  placeholder="••••••••"
                />
              </div>
              <div className="pt-2">
                <button 
                  type="submit" 
                  className="w-full text-white text-xs font-bold py-3.5 rounded-full shadow-lg transition-all uppercase tracking-widest focus:outline-none"
                  style={{ backgroundColor: theme.primary, boxShadow: `0 8px 24px ${theme.secondary}33` }}
                >
                  Ingresar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Product Modal with Live Preview */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm transition-all duration-300 overflow-y-auto" style={{ backgroundColor: `${theme.muted}33` }}>
          <div className="rounded-[2.5rem] border max-w-4xl w-full p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto no-scrollbar" style={{ backgroundColor: theme.surface, borderColor: theme.secondary }}>
            
            <button 
              onClick={() => setShowAddProductModal(false)} 
              className="absolute top-6 right-6 transition-colors z-10 focus:outline-none"
              style={{ color: `${theme.muted}99` }}
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="text-center lg:text-left space-y-1 mb-6">
              <h3 className="font-serif text-xl font-bold" style={{ color: theme.primary }}>Crear Nuevo Artículo</h3>
              <p className="text-xs" style={{ color: `${theme.muted}b3` }}>Sumá un producto con foto real al catálogo activo de la Boutique.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Form */}
              <form onSubmit={handleCreateProductSubmit} className="lg:col-span-7 space-y-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-semibold mb-1.5" style={{ color: `${theme.muted}b3` }}>Nombre del Producto</label>
                  <input 
                    type="text" 
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    required 
                    className="w-full text-xs px-4 py-3 rounded-full border focus:outline-none" 
                    style={{ backgroundColor: `${theme.soft}66`, borderColor: theme.secondary, color: theme.primary }}
                    placeholder="Ej: Vestido Lino Beige"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-semibold mb-1.5" style={{ color: `${theme.muted}b3` }}>Categoría</label>
                    <select 
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value)}
                      required 
                      className="w-full text-xs px-4 py-3 rounded-full border focus:outline-none h-[42px]"
                      style={{ backgroundColor: `${theme.soft}66`, borderColor: theme.secondary, color: theme.primary }}
                    >
                      <option value="ropa">Ropa</option>
                      <option value="calzado">Calzados</option>
                      <option value="belleza">Belleza</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-semibold mb-1.5" style={{ color: `${theme.muted}b3` }}>Precio ($ ARS)</label>
                    <input 
                      type="number" 
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(e.target.value)}
                      required 
                      className="w-full text-xs px-4 py-3 rounded-full border focus:outline-none" 
                      style={{ backgroundColor: `${theme.soft}66`, borderColor: theme.secondary, color: theme.primary }}
                      placeholder="Ej: 45000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-semibold mb-1.5" style={{ color: `${theme.muted}b3` }}>Detalle o Talle</label>
                  <input 
                    type="text" 
                    value={newProdDetail}
                    onChange={(e) => setNewProdDetail(e.target.value)}
                    required 
                    className="w-full text-xs px-4 py-3 rounded-full border focus:outline-none" 
                    style={{ backgroundColor: `${theme.soft}66`, borderColor: theme.secondary, color: theme.primary }}
                    placeholder="Ej: Algodón Orgánico • Talles S al XL"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-semibold mb-1.5" style={{ color: `${theme.muted}b3` }}>Etiqueta Especial (Badge)</label>
                    <input 
                      type="text" 
                      value={newProdBadge}
                      onChange={(e) => setNewProdBadge(e.target.value)}
                      className="w-full text-xs px-4 py-3 rounded-full border focus:outline-none" 
                      style={{ backgroundColor: `${theme.soft}66`, borderColor: theme.secondary, color: theme.primary }}
                      placeholder="Ej: Tendencia (Opcional)"
                    />
                  </div>
                  {/* <div>
                    <label className="block text-[10px] uppercase tracking-wider font-semibold mb-1.5" style={{ color: `${theme.muted}b3` }}>Origen de la Imagen</label>
                    <div className="flex p-1 rounded-full border" style={{ backgroundColor: `${theme.soft}66`, borderColor: theme.secondary }}>
                      <button 
                        type="button" 
                        onClick={() => setImageSourceMode('file')}
                        className={`flex-1 text-[9px] font-bold py-1.5 rounded-full transition-all uppercase tracking-wider focus:outline-none ${imageSourceMode === 'file' ? '' : 'hover:opacity-90'}`}
                        style={imageSourceMode === 'file' ? { backgroundColor: theme.primary, color: theme.accent } : { color: theme.primary }}
                      >
                        Subir Archivo
                      </button>
                    </div>
                  </div> */}
                </div>

                {imageSourceMode === 'file' ? (
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-semibold mb-1.5" style={{ color: `${theme.muted}b3` }}>Seleccionar Foto Local</label>
                    <div className="relative w-full">
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleLocalImageUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <div className="w-full rounded-2xl py-3 px-4 text-center transition-all border border-dashed" style={{ backgroundColor: `${theme.soft}33`, borderColor: theme.secondary }}>
                        <span className="text-[11px] font-semibold flex items-center justify-center gap-2" style={{ color: `${theme.muted}b3` }}>
                          <Plus className="w-4 h-4" /> {fileUploadName}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-semibold mb-1.5" style={{ color: `${theme.muted}b3` }}>Enlace / URL de la Imagen</label>
                    <input 
                      type="url" 
                      value={newProdImageUrl}
                      onChange={(e) => setNewProdImageUrl(e.target.value)}
                      className="w-full text-xs px-4 py-3 rounded-full border focus:outline-none" 
                      style={{ backgroundColor: `${theme.soft}66`, borderColor: theme.secondary, color: theme.primary }}
                      placeholder="https://ejemplo.com/foto.jpg"
                    />
                  </div>
                )}

                <div className="pt-4 border-t" style={{ borderColor: theme.secondary }}>
                  <button 
                    type="submit" 
                    className="w-full text-white text-xs font-bold py-4 rounded-full shadow-lg transition-all uppercase tracking-widest focus:outline-none"
                    style={{ backgroundColor: theme.primary, boxShadow: `0 8px 24px ${theme.secondary}33` }}
                  >
                    Crear Artículo y Publicar
                  </button>
                </div>
              </form>

              {/* Right Column: Live Card Preview */}
              <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l pt-6 lg:pt-0 lg:pl-8 flex flex-col items-center" style={{ borderColor: theme.secondary }}>
                <span className="text-[10px] uppercase tracking-wider font-bold mb-4 block" style={{ color: `${theme.muted}b3` }}>Vista Previa del Diseño</span>
                <div className="w-full max-w-[250px]" style={{ backgroundColor: theme.surface }}>
                  
                  {/* Live Card structure */}
                  <div className="product-card rounded-[1.5rem] p-4 flex flex-col justify-between shadow-lg relative opacity-90 select-none border" style={{ backgroundColor: theme.surface, borderColor: theme.secondary }}>
                    <div className="relative">
                      <div className="w-full aspect-[4/5] rounded-[1.25rem] mb-4 flex flex-col items-center justify-center overflow-hidden relative" style={{ backgroundColor: `${theme.soft}66` }}>
                        {newProdBadge && (
                          <span className="absolute top-3 left-3 backdrop-blur-md text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm border z-10" style={{ backgroundColor: `${theme.surface}e6`, color: theme.secondary, borderColor: theme.secondary }}>
                            {newProdBadge}
                          </span>
                        )}
                        <img 
                          src={computedPreviewImage} 
                          alt="Live Preview" 
                          className="w-full h-full object-cover" 
                          onError={(e) => {
                            const target = e.currentTarget;
                            target.onerror = null;
                            target.src = "https://placehold.co/400x500/FCE1E5/2D2527?text=Error+de+Carga";
                          }}
                        />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: theme.secondary }}>
                        {newProdCategory}
                      </span>
                      <h4 className="text-xs font-semibold mt-1 line-clamp-1" style={{ color: theme.primary }}>
                        {newProdName || "Nombre del Producto"}
                      </h4>
                      <p className="text-[10px] mt-1" style={{ color: `${theme.muted}b3` }}>
                        {newProdDetail || "Detalles del artículo"}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t flex items-center justify-between" style={{ borderColor: theme.secondary }}>
                      <span className="text-xs md:text-sm font-bold" style={{ color: theme.primary }}>
                        ${(parseFloat(newProdPrice) || 0).toLocaleString('es-AR')}
                      </span>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs" style={{ backgroundColor: `${theme.soft}66`, color: theme.primary }}>
                        <Eye className="w-3.5 h-3.5" style={{ color: `${theme.muted}b3` }} />
                      </div>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Editorial Footer */}
      <footer className="border-t py-16 text-center text-xs" style={{ backgroundColor: theme.background, borderColor: theme.secondary, color: theme.muted }}>
        <div className="max-w-7xl mx-auto px-4 space-y-8">
          <div className="space-y-3">
            <p className="font-serif italic text-2xl tracking-widest font-bold" style={{ color: theme.primary }}>
              MAKIIND<span style={{ color: theme.secondary }}></span>
            </p>
            <p className="text-[10px] tracking-widest uppercase" style={{ color: `${theme.muted}CC` }}>
              Estilo Atemporal & Estética Minimalista
            </p>
          </div>

          <div className="rounded-2xl max-w-md mx-auto p-5 space-y-2 border" style={{ backgroundColor: `${theme.soft}66`, borderColor: theme.secondary }}>
            <p className="text-xs font-semibold flex items-center justify-center gap-2" style={{ color: theme.primary }}>
              <MapPin className="w-4 h-4" style={{ color: theme.secondary }} /> Showroom Monte Grande
            </p>
            <p className="text-[11px] leading-relaxed" style={{ color: `${theme.muted}CC` }}>
              Leandro N. Alem 1580, Monte Grande, Buenos Aires.<br />
              Lunes a Sábados de 10:00 a 20:00 hs.
            </p>
          </div>

          {/* <div className="flex justify-center gap-6 text-lg">
            <a href="#" className="w-10 h-10 rounded-full border border-[#FCE1E5] hover:border-[#C99E96] hover:text-[#C99E96] flex items-center justify-center transition-all duration-200">
              <Instagram className="w-4 h-4" />
            </a>
          </div> */}

          <div className="border-t pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] max-w-5xl mx-auto" style={{ borderColor: theme.secondary, color: `${theme.muted}80` }}>
            <p>&copy; 2026 MAKIIND. Todos los derechos reservados. Diseño y Desarrollo Editorial.</p>
            <div className="flex gap-4">
              <a href="#" className="transition-colors" style={{ color: `${theme.muted}80` }}>Políticas de Devolución</a>
              <span style={{ color: theme.secondary }}>•</span>
              <a href="#" className="transition-colors" style={{ color: `${theme.muted}80` }}>Términos de Compra</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}