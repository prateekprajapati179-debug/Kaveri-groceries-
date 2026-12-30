import {
  Bean,
  Coffee,
  Cookie,
  CupSoda,
  Droplets,
  Flame,
  Gift,
  HeartHandshake,
  Home,
  Milk,
  Package,
  Sandwich,
  Scale,
  Soup,
  Sparkles,
  SprayCan,
  Utensils,
  Wheat,
} from 'lucide-react';

interface CategoryIconProps {
  name: string;
  className?: string;
}

export function CategoryIcon({ name, className = 'h-5 w-5' }: CategoryIconProps) {
  switch (name) {
    case 'Wheat':
      return <Wheat className={className} />;
    case 'Package':
      return <Package className={className} />;
    case 'Bean':
      return <Bean className={className} />;
    case 'Droplets':
      return <Droplets className={className} />;
    case 'Flame':
      return <Flame className={className} />;
    case 'Scale':
      return <Scale className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Cookie':
      return <Cookie className={className} />;
    case 'Soup':
      return <Soup className={className} />;
    case 'Gift':
      return <Gift className={className} />;
    case 'Coffee':
      return <Coffee className={className} />;
    case 'Sandwich':
      return <Sandwich className={className} />;
    case 'Milk':
      return <Milk className={className} />;
    case 'CupSoda':
      return <CupSoda className={className} />;
    case 'HeartHandshake':
      return <HeartHandshake className={className} />;
    case 'SprayCan':
      return <SprayCan className={className} />;
    case 'Home':
      return <Home className={className} />;
    case 'Utensils':
      return <Utensils className={className} />;
    default:
      return <Package className={className} />;
  }
}
