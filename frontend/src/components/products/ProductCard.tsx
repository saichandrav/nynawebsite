import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Star, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Product, CheckoutItem } from '@/lib/types';
import { useCart } from '@/contexts/CartContext';
import ResponsiveImage from '@/components/ui/ResponsiveImage';

interface ProductCardProps {
  product: Product;
  index?: number;
}

const ProductCard = ({ product, index = 0 }: ProductCardProps) => {
  const { addToCart, isInCart } = useCart();
  const navigate = useNavigate();
  const inCart = isInCart(product.id);

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, e);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const checkoutItem: CheckoutItem = { product, quantity: 1 };
    navigate('/checkout/delivery', { state: { checkoutItem } });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link
        to={`/product/${product.id}`}
        className="group block bg-card rounded-lg overflow-hidden border border-border/50 hover-lift transition-all duration-300 active:scale-95"
        aria-label={`View ${product.name}`}
      >
        {/* Image Container - Production optimized */}
        <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
          <ResponsiveImage
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            containerClassName="w-full h-full"
            showBlurEffect={true}
            priority={index < 8} // Prioritize first 8 products
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          {product.isFeatured && (
            <span className="absolute top-2.5 left-2.5 px-2 py-1 bg-rose-600 text-white text-[10px] font-extrabold uppercase tracking-wider rounded-sm shadow-md z-10">
              NEW
            </span>
          )}
          
          {/* Rating Badge Overlay - Enhanced for mobile */}
          {product.rating > 0 && (
            <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 px-2 py-1.5 bg-white/95 backdrop-blur-sm text-foreground text-[11px] font-bold rounded-md border border-black/5 shadow-md z-10">
              <span className="font-semibold">{product.rating}</span>
              <Star size={11} className="fill-emerald-600 text-emerald-600" />
              <span className="text-black/20 font-normal mx-0.5">|</span>
              <span className="text-[10px] text-muted-foreground font-medium">
                {product.reviewCount >= 1000 
                  ? `${(product.reviewCount / 1000).toFixed(1)}k` 
                  : product.reviewCount}
              </span>
            </div>
          )}

          {/* Action Buttons - Larger touch targets for mobile */}
          <div className="absolute bottom-2.5 right-2.5 flex flex-col gap-2">
            {inCart ? (
              <button
                onClick={handleBuyNow}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 text-white text-xs sm:text-sm font-semibold rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg hover:scale-105 active:scale-95 z-10 min-w-[90px]"
                aria-label="Buy Now"
                title="Buy this item now"
              >
                <Zap size={14} />
                <span className="hidden sm:inline">Buy</span>
              </button>
            ) : (
              <button
                onClick={handleAddToCart}
                className="w-11 h-11 sm:w-12 sm:h-12 luxury-gradient text-primary-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg hover:scale-110 active:scale-95 z-10 flex-shrink-0"
                aria-label="Add to cart"
                title="Add to shopping cart"
              >
                <ShoppingBag size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Info Section - Better typography & spacing */}
        <div className="p-2.5 sm:p-3.5 bg-card space-y-1.5">
          {/* Seller Name */}
          <p className="text-[11px] sm:text-xs font-bold text-foreground tracking-wide line-clamp-1 uppercase opacity-80">
            {product.seller.name}
          </p>
          
          {/* Product Name */}
          <h3 className="text-xs sm:text-sm text-foreground font-medium line-clamp-2 min-h-[2.5rem]">
            {product.name}
          </h3>
          
          {/* Price & Discount */}
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-sm sm:text-base font-bold text-foreground">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.originalPrice && discount > 0 && (
              <>
                <span className="text-[10px] sm:text-xs text-muted-foreground line-through font-normal">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] sm:text-xs font-semibold text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded">
                  {discount}% OFF
                </span>
              </>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;