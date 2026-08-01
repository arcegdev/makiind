import BlushIcon from "@/icons/blush";
import ClothesIcon from "@/icons/clothes";
import ShoesIcon from "@/icons/shoes";
import ToyIcon from "@/icons/toys";

export const getCategoriesIcon = (categoria) => {
    switch (categoria) {
      case 'belleza':
        return <BlushIcon className="w-24 h-24 fill-pink-600/90 hover:fill-pink-900" />;
      case 'indumentaria':
        return <ClothesIcon className="w-24 h-24 fill-pink-600/90 hover:fill-pink-900" />;
      case 'calzados':
        return <ShoesIcon className="w-24 h-24 fill-pink-600/90 hover:fill-pink-900" />;
      case 'juguetes':
        return <ToyIcon className="w-32 h-32 hover:fill-pink-900 stroke-pink-600/90" fill="none" strokeWidth={1} />;
      default:
        return null;
    }
  }

  export const getBackgroundCategoriesIcon = (categoria) => {
    switch (categoria) {
      case 'belleza':
        return <BlushIcon className="absolute inset-0 w-124 h-74 fill-pink-400 blur-md" />;
      case 'indumentaria':
        return <ClothesIcon className="absolute inset-0 w-124 h-74 fill-pink-400 hover:fill-gray-400 blur-md" />;
      case 'calzados':
        return <ShoesIcon className="absolute inset-0 w-124 h-74 fill-pink-400 hover:fill-gray-400 blur-md" />;
      case 'juguetes':
        return <ToyIcon className="absolute inset-0 w-74 h-52 stroke-pink-600/90 blur-md"  viewBox="0 0 24 24" />;
      default:
        return null;
    }
  }