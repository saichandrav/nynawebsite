import { useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown, ArrowLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '@/components/layout/Layout';
import ProductCard from '@/components/products/ProductCard';
import { useProducts, usePublicSellers } from '@/hooks/use-products';
import SEO from '@/components/SEO';
import { ProductGridSkeleton } from '@/components/ui/skeleton';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

const priceBrackets = [
  { id: 'under-1000', label: 'Under ₹1,000', min: 0, max: 999 },
  { id: '1000-4999', label: '₹1,000 – ₹4,999', min: 1000, max: 4999 },
  { id: '5000-9999', label: '₹5,000 – ₹9,999', min: 5000, max: 9999 },
  { id: 'over-10000', label: '₹10,000+', min: 10000, max: 999999 },
];

const colorOptions = [
  { name: 'Green', class: 'bg-emerald-600', matchKeywords: ['green', 'emerald', 'mint'] },
  { name: 'Pink', class: 'bg-pink-500', matchKeywords: ['pink', 'rose', 'peach'] },
  { name: 'Red', class: 'bg-red-600', matchKeywords: ['red', 'crimson', 'maroon', 'ruby', 'sinduri'] },
  { name: 'Gold', class: 'bg-amber-400', matchKeywords: ['gold', 'golden', 'yellow', 'mustard'] },
  { name: 'Blue', class: 'bg-blue-600', matchKeywords: ['blue', 'indigo', 'cyan', 'teal'] },
  { name: 'Black', class: 'bg-black', matchKeywords: ['black', 'charcoal', 'dark'] },
  { name: 'White', class: 'bg-white border border-gray-200', matchKeywords: ['white', 'ivory', 'cream', 'silver'] },
  { name: 'Purple', class: 'bg-purple-600', matchKeywords: ['purple', 'violet', 'magenta', 'plum'] },
];

const getProductColor = (product: { name: string; description: string }) => {
  const text = `${product.name} ${product.description}`.toLowerCase();
  for (const option of colorOptions) {
    if (option.matchKeywords.some(keyword => text.includes(keyword))) return option.name;
  }
  return null;
};

// Deterministic gradient per brand name
const BRAND_GRADIENTS = [
  { from: '#c0392b', to: '#e74c3c' },
  { from: '#8e44ad', to: '#9b59b6' },
  { from: '#d35400', to: '#e67e22' },
  { from: '#16a085', to: '#1abc9c' },
  { from: '#2980b9', to: '#3498db' },
  { from: '#b7950b', to: '#f39c12' },
  { from: '#922b21', to: '#e74c3c' },
  { from: '#1a5276', to: '#2980b9' },
];

const getBrandGradient = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return BRAND_GRADIENTS[Math.abs(hash) % BRAND_GRADIENTS.length];
};

const getInitials = (name: string) => {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words.slice(0, 2).map(w => w[0]).join('').toUpperCase();
};

const BrandDetail = () => {
  const { sellerId } = useParams<{ sellerId: string }>();
  const navigate = useNavigate();

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [sort, setSort] = useState<SortOption>('price-asc');
  const [selectedPrices, setSelectedPrices] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('');

  const { data: products = [], isLoading } = useProducts();
  const { data: sellersData } = usePublicSellers();

  const seller = useMemo(
    () => sellersData?.sellers.find(s => s.id === sellerId),
    [sellersData, sellerId]
  );

  const displayName = seller ? seller.storeName || seller.name : '';
  const gradient = displayName ? getBrandGradient(displayName) : { from: '#c0392b', to: '#e74c3c' };
  const initials = displayName ? getInitials(displayName) : '?';

  // Products for this brand
  const brandProducts = useMemo(
    () => products.filter(p => p.seller.id === sellerId),
    [products, sellerId]
  );

  // Unique categories for this brand
  const brandCategories = useMemo(() => {
    const cats = new Set<string>();
    brandProducts.forEach(p => { if (p.category) cats.add(p.category); });
    return Array.from(cats);
  }, [brandProducts]);

  const togglePriceFilter = (id: string) =>
    setSelectedPrices(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const toggleColorFilter = (name: string) =>
    setSelectedColors(prev => prev.includes(name) ? prev.filter(x => x !== name) : [...prev, name]);

  const filteredProducts = useMemo(() => {
    let result = [...brandProducts];

    if (categoryFilter) result = result.filter(p => p.category === categoryFilter);

    if (selectedPrices.length > 0) {
      result = result.filter(p =>
        selectedPrices.some(bracketId => {
          const bracket = priceBrackets.find(b => b.id === bracketId);
          return bracket ? p.price >= bracket.min && p.price <= bracket.max : false;
        })
      );
    }

    if (selectedColors.length > 0) {
      result = result.filter(p => {
        const pColor = getProductColor(p);
        return pColor && selectedColors.includes(pColor);
      });
    }

    switch (sort) {
      case 'price-asc': result.sort((a, b) => a.price - b.price); break;
      case 'price-desc': result.sort((a, b) => b.price - a.price); break;
      case 'rating': result.sort((a, b) => b.rating - a.rating); break;
      default: result.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
    }

    return result;
  }, [brandProducts, categoryFilter, selectedPrices, selectedColors, sort]);

  const priceCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    priceBrackets.forEach(b => {
      counts[b.id] = brandProducts.filter(p => p.price >= b.min && p.price <= b.max).length;
    });
    return counts;
  }, [brandProducts]);

  const colorCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    colorOptions.forEach(c => {
      counts[c.name] = brandProducts.filter(p => getProductColor(p) === c.name).length;
    });
    return counts;
  }, [brandProducts]);

  const clearAll = () => {
    setCategoryFilter('');
    setSelectedPrices([]);
    setSelectedColors([]);
  };

  const hasActiveFilters = !!(categoryFilter || selectedPrices.length || selectedColors.length);

  return (
    <Layout>
      <SEO
        title={displayName ? `${displayName} – Brand` : 'Brand'}
        description={displayName ? `Shop ${displayName}'s curated collection of handcrafted products on Nyna.` : 'Brand page'}
        canonical={`https://nyna.live/brands/${sellerId}`}
      />

      <div className="container mx-auto px-4 pb-24 lg:pb-12">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 pt-4 pb-2 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          <ChevronRight size={12} />
          <Link to="/brands" className="hover:text-primary transition-colors">Brands</Link>
          <ChevronRight size={12} />
          <span className="text-foreground font-medium">{displayName || 'Brand'}</span>
        </nav>

        {/* Brand Header */}
        <div className="relative overflow-hidden rounded-2xl mb-6 mt-2 border border-border/40 bg-gradient-to-br from-secondary/60 to-secondary/20 p-6 sm:p-8">
          <div className="absolute -top-12 -right-12 w-56 h-56 rounded-full opacity-10 pointer-events-none"
            style={{ background: `radial-gradient(circle, ${gradient.to}, transparent)` }}
          />
          <div className="flex items-center gap-5">
            {/* Back button */}
            <button
              onClick={() => navigate('/brands')}
              className="absolute top-4 right-4 p-2 hover:bg-secondary rounded-full text-muted-foreground transition-colors"
              aria-label="Back to brands"
            >
              <ArrowLeft size={18} />
            </button>

            {/* Brand Logo / Avatar */}
            <div
              className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xl sm:text-2xl font-bold shadow-lg overflow-hidden"
              style={!seller?.profilePhoto ? { background: `linear-gradient(135deg, ${gradient.from}, ${gradient.to})` } : undefined}
            >
              {seller?.profilePhoto ? (
                <img src={seller.profilePhoto} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                initials
              )}
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/20 to-transparent pointer-events-none" />
            </div>

            {/* Brand Info */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-heading font-bold text-foreground">
                  {displayName || 'Brand'}
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-semibold tracking-wider uppercase border border-emerald-500/20">
                  ✓ Verified
                </span>
              </div>
              <p className="text-sm text-muted-foreground font-medium">
                {brandProducts.length} {brandProducts.length === 1 ? 'product' : 'products'} available
              </p>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        {brandCategories.length > 1 && (
          <div className="flex items-center gap-2 mb-3 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setCategoryFilter('')}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${!categoryFilter ? 'luxury-gradient text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-border'}`}
            >
              All
            </button>
            {brandCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat === categoryFilter ? '' : cat)}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap capitalize transition-colors ${categoryFilter === cat ? 'luxury-gradient text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-border'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Toolbar */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                onClick={clearAll}
                className="flex items-center gap-1 text-xs font-semibold text-rose-500 hover:text-rose-600 transition-colors"
              >
                <X size={12} /> Clear filters
              </button>
            )}
            <span className="text-xs text-muted-foreground">{filteredProducts.length} products</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFilterOpen(true)}
              className="lg:hidden flex items-center gap-1.5 px-3 py-2 bg-secondary rounded-lg text-xs font-medium"
            >
              <SlidersHorizontal size={14} /> Filters
            </button>
            <div className="relative">
              <select
                value={sort}
                onChange={e => setSort(e.target.value as SortOption)}
                className="appearance-none pl-3 pr-8 py-2 bg-secondary rounded-lg text-xs font-medium text-foreground border-none focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
              >
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="featured">Featured</option>
                <option value="rating">Top Rated</option>
              </select>
              <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex gap-8">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block w-56 shrink-0 border-r border-border/40 pr-6">
            <div className="sticky top-28 space-y-6">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <h3 className="font-heading text-sm font-bold text-foreground tracking-wider uppercase">Filters</h3>
                {hasActiveFilters && (
                  <button onClick={clearAll} className="text-[10px] font-bold text-rose-500 hover:text-rose-600 uppercase tracking-wider transition-colors">
                    Clear All
                  </button>
                )}
              </div>

              {/* Category */}
              {brandCategories.length > 0 && (
                <div className="border-b border-border/60 pb-5">
                  <h4 className="font-heading text-xs font-bold text-foreground uppercase tracking-wider mb-3">Category</h4>
                  <div className="space-y-2.5">
                    {brandCategories.map(cat => (
                      <label key={cat} className="flex items-center gap-2.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer select-none capitalize">
                        <input
                          type="checkbox"
                          checked={categoryFilter === cat}
                          onChange={() => setCategoryFilter(categoryFilter === cat ? '' : cat)}
                          className="rounded border-muted-foreground/30 text-rose-500 focus:ring-rose-500 h-4 w-4 accent-rose-500 cursor-pointer"
                        />
                        <span className={categoryFilter === cat ? 'text-foreground font-semibold' : 'font-medium'}>{cat}</span>
                        <span className="text-[10px] text-muted-foreground/80 font-normal">
                          ({brandProducts.filter(p => p.category === cat).length})
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Price */}
              <div className="border-b border-border/60 pb-5">
                <h4 className="font-heading text-xs font-bold text-foreground uppercase tracking-wider mb-3">Price</h4>
                <div className="space-y-2.5">
                  {priceBrackets.map(b => {
                    const count = priceCounts[b.id] || 0;
                    const isChecked = selectedPrices.includes(b.id);
                    return (
                      <label key={b.id} className="flex items-center gap-2.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => togglePriceFilter(b.id)}
                          className="rounded border-muted-foreground/30 text-rose-500 focus:ring-rose-500 h-4 w-4 accent-rose-500 cursor-pointer"
                        />
                        <span className={isChecked ? 'text-foreground font-semibold font-medium' : 'font-medium'}>{b.label}</span>
                        <span className="text-[10px] text-muted-foreground/80 font-normal">({count})</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Color */}
              <div className="pb-2">
                <h4 className="font-heading text-xs font-bold text-foreground uppercase tracking-wider mb-3">Color</h4>
                <div className="space-y-2.5">
                  {colorOptions.map(c => {
                    const count = colorCounts[c.name] || 0;
                    const isChecked = selectedColors.includes(c.name);
                    if (count === 0) return null;
                    return (
                      <label key={c.name} className="flex items-center gap-2.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleColorFilter(c.name)}
                          className="rounded border-muted-foreground/30 text-rose-500 focus:ring-rose-500 h-4 w-4 accent-rose-500 cursor-pointer"
                        />
                        <span className={`w-3.5 h-3.5 rounded-full inline-block shrink-0 ${c.class}`} />
                        <span className={isChecked ? 'text-foreground font-semibold font-medium' : 'font-medium'}>{c.name}</span>
                        <span className="text-[10px] text-muted-foreground/80 font-normal">({count})</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            {isLoading ? (
              <ProductGridSkeleton count={8} />
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-lg font-heading text-foreground mb-2">No products found</p>
                <p className="text-sm text-muted-foreground mb-4">Try adjusting your filters</p>
                {hasActiveFilters && (
                  <button onClick={clearAll} className="text-sm text-primary font-medium hover:underline">
                    Clear all filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-2 sm:gap-3 md:gap-4 lg:gap-5">
                {filteredProducts.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Sheet */}
      <AnimatePresence>
        {isFilterOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/40 z-50 lg:hidden"
              onClick={() => setIsFilterOpen(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-2xl p-6 max-h-[80vh] overflow-y-auto lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-border/60 pb-4 mb-5">
                <div className="flex items-baseline gap-3">
                  <h3 className="font-heading text-lg font-bold">Filters</h3>
                  {hasActiveFilters && (
                    <button onClick={() => { clearAll(); setIsFilterOpen(false); }} className="text-xs font-semibold text-rose-500 hover:text-rose-600 uppercase tracking-wider">
                      Clear All
                    </button>
                  )}
                </div>
                <button onClick={() => setIsFilterOpen(false)}>
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6 pb-8">
                {/* Category */}
                {brandCategories.length > 0 && (
                  <div>
                    <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-3">Category</h4>
                    <div className="space-y-3">
                      {brandCategories.map(cat => (
                        <label key={cat} className="flex items-center gap-2.5 text-sm text-muted-foreground cursor-pointer select-none capitalize">
                          <input
                            type="checkbox"
                            checked={categoryFilter === cat}
                            onChange={() => setCategoryFilter(categoryFilter === cat ? '' : cat)}
                            className="rounded border-muted-foreground/30 text-rose-500 focus:ring-rose-500 h-4.5 w-4.5 accent-rose-500"
                          />
                          <span className={categoryFilter === cat ? 'text-foreground font-semibold' : ''}>{cat}</span>
                          <span className="text-xs text-muted-foreground/80">({brandProducts.filter(p => p.category === cat).length})</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Price */}
                <div>
                  <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-3">Price</h4>
                  <div className="space-y-3">
                    {priceBrackets.map(b => {
                      const count = priceCounts[b.id] || 0;
                      const isChecked = selectedPrices.includes(b.id);
                      return (
                        <label key={b.id} className="flex items-center gap-2.5 text-sm text-muted-foreground cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => togglePriceFilter(b.id)}
                            className="rounded border-muted-foreground/30 text-rose-500 focus:ring-rose-500 h-4.5 w-4.5 accent-rose-500"
                          />
                          <span className={isChecked ? 'text-foreground font-semibold' : ''}>{b.label}</span>
                          <span className="text-xs text-muted-foreground/80">({count})</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Color */}
                <div>
                  <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-3">Color</h4>
                  <div className="space-y-3">
                    {colorOptions.map(c => {
                      const count = colorCounts[c.name] || 0;
                      const isChecked = selectedColors.includes(c.name);
                      if (count === 0) return null;
                      return (
                        <label key={c.name} className="flex items-center gap-2.5 text-sm text-muted-foreground cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleColorFilter(c.name)}
                            className="rounded border-muted-foreground/30 text-rose-500 focus:ring-rose-500 h-4.5 w-4.5 accent-rose-500"
                          />
                          <span className={`w-4 h-4 rounded-full inline-block shrink-0 ${c.class}`} />
                          <span className={isChecked ? 'text-foreground font-semibold' : ''}>{c.name}</span>
                          <span className="text-xs text-muted-foreground/80">({count})</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Layout>
  );
};

export default BrandDetail;
