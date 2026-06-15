import { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '@/components/layout/Layout';
import ProductCard from '@/components/products/ProductCard';
import { categories } from '../data/products';
import { useProducts, usePublicSellers } from '@/hooks/use-products';
import SEO from '@/components/SEO';
import { ProductGridSkeleton } from '@/components/ui/Skeleton';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

const priceBrackets = [
  { id: 'under-1000', label: 'Under ₹1,000', min: 0, max: 999 },
  { id: '1000-4999', label: '₹1,000 - ₹4,999', min: 1000, max: 4999 },
  { id: '5000-9999', label: '₹5,000 - ₹9,999', min: 5000, max: 9999 },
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
    if (option.matchKeywords.some(keyword => text.includes(keyword))) {
      return option.name;
    }
  }
  return null;
};

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [sort, setSort] = useState<SortOption>('price-asc');
  const [selectedPrices, setSelectedPrices] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);

  const searchQuery = searchParams.get('search') || '';
  const categoryFilter = searchParams.get('category') || '';
  const subCategoryFilter = searchParams.get('sub') || '';
  const sellerFilter = searchParams.get('seller') || '';

  const { data: products = [], isLoading } = useProducts();
  const { data: sellersData } = usePublicSellers();

  const togglePriceFilter = (id: string) => {
    setSelectedPrices(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleColorFilter = (name: string) => {
    setSelectedColors(prev =>
      prev.includes(name) ? prev.filter(x => x !== name) : [...prev, name]
    );
  };

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q) ||
          p.seller.name.toLowerCase().includes(q)
      );
    }

    if (categoryFilter) {
      result = result.filter(p => p.category === categoryFilter);
    }

    if (subCategoryFilter) {
      result = result.filter(p => p.subCategory.toLowerCase() === subCategoryFilter.toLowerCase());
    }

    if (sellerFilter) {
      result = result.filter(p => p.seller.id === sellerFilter);
    }

    // Price range filters
    if (selectedPrices.length > 0) {
      result = result.filter(p => {
        return selectedPrices.some(bracketId => {
          const bracket = priceBrackets.find(b => b.id === bracketId);
          if (!bracket) return false;
          return p.price >= bracket.min && p.price <= bracket.max;
        });
      });
    }

    // Color filters
    if (selectedColors.length > 0) {
      result = result.filter(p => {
        const pColor = getProductColor(p);
        return pColor && selectedColors.includes(pColor);
      });
    }

    switch (sort) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        result.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
    }

    return result;
  }, [products, searchQuery, categoryFilter, subCategoryFilter, sellerFilter, sort, selectedPrices, selectedColors]);

  const dynamicCategories = useMemo(() => {
    const baseCategories = [
      { id: "saree", name: "Sarees", slug: "saree" },
      { id: "jewellery", name: "Jewellery", slug: "jewellery" },
    ];

    return baseCategories.map(cat => {
      const subCats = new Set<string>();
      products.forEach(p => {
        if (p.category === cat.id && p.subCategory) {
          const trimmed = p.subCategory.trim();
          if (trimmed) {
            subCats.add(trimmed);
          }
        }
      });
      return {
        ...cat,
        subCategories: Array.from(subCats).sort((a, b) => a.localeCompare(b)),
      };
    });
  }, [products]);

  const activeCategory = dynamicCategories.find(c => c.id === categoryFilter);

  const clearFilter = (key: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete(key);
    setSearchParams(next);
  };

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    next.set(key, value);
    setSearchParams(next);
  };

  const updateSearchParams = (updater: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams);
    updater(next);
    setSearchParams(next);
  };

  const sellers = useMemo(() => {
    const list = [...(sellersData?.sellers || [])];
    list.sort((a, b) => {
      const nameA = (a.storeName || a.name || "").toLowerCase();
      const nameB = (b.storeName || b.name || "").toLowerCase();
      const isMuddugummA = nameA.includes("muddugumm");
      const isMuddugummB = nameB.includes("muddugumm");
      if (isMuddugummA && !isMuddugummB) return -1;
      if (!isMuddugummA && isMuddugummB) return 1;
      return nameA.localeCompare(nameB);
    });
    return list;
  }, [sellersData]);

  const categoryCounts = useMemo(() => {
    return {
      jewellery: products.filter(p => p.category === 'jewellery').length,
      saree: products.filter(p => p.category === 'saree').length,
    };
  }, [products]);

  const sellerCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach(p => {
      counts[p.seller.id] = (counts[p.seller.id] || 0) + 1;
    });
    return counts;
  }, [products]);

  const priceCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    priceBrackets.forEach(b => {
      counts[b.id] = products.filter(p => p.price >= b.min && p.price <= b.max).length;
    });
    return counts;
  }, [products]);

  const colorCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    colorOptions.forEach(c => {
      counts[c.name] = products.filter(p => getProductColor(p) === c.name).length;
    });
    return counts;
  }, [products]);

  const sellerInfo = sellerFilter ? sellers.find(s => s.id === sellerFilter) : null;

  return (
    <Layout>
      <SEO
        title="Browse Products"
        description="Explore our collection of handcrafted jewellery, silk sarees, and traditional Indian fashion at Nyna."
        keywords="buy jewellery online, silk sarees, bridal jewellery, temple jewellery, Indian fashion"
        canonical="https://nyna.live/products"
      />
      <div className="container mx-auto px-4 pt-1 pb-24 lg:pb-12">


        {/* Page Title */}
        <div className="mb-2">
          {sellerInfo ? (
            <div>
              <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground">{sellerInfo.storeName || sellerInfo.name}</h1>
              <p className="text-sm text-muted-foreground mt-1">Verified Seller · {filteredProducts.length} products</p>
            </div>
          ) : (
            <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground">
              {searchQuery
                ? `Results for "${searchQuery}"`
                : categoryFilter
                  ? categoryFilter === 'saree' ? 'Sarees Collection' : 'Jewellery Collection'
                  : 'All Collections'}
            </h1>
          )}
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 mb-2 overflow-x-auto scrollbar-hide">
          <button
            onClick={() =>
              updateSearchParams(next => {
                next.delete('category');
                next.delete('sub');
              })
            }
            className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              !categoryFilter ? 'luxury-gradient text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-border'
            }`}
          >
            All 
          </button>
          {dynamicCategories.map(cat => (
            <button
              key={cat.id}
              onClick={() =>
                updateSearchParams(next => {
                  next.set('category', cat.id);
                  next.delete('sub');
                })
              }
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                categoryFilter === cat.id ? 'luxury-gradient text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-border'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Sub-category chips */}
        {activeCategory && (
          <div className="flex items-center gap-2 mb-2 overflow-x-auto scrollbar-hide">
            {activeCategory.subCategories.map(sub => (
              <button
                key={sub}
                onClick={() => setFilter('sub', sub)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors ${
                  subCategoryFilter.toLowerCase() === sub.toLowerCase()
                    ? 'bg-primary/15 text-primary border border-primary/30'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
                
              >
                {sub}
              </button>
            ))}
          </div>
        )}

        {/* Active filters & Sort */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            {searchQuery && (
              <span className="trust-badge text-xs">
                "{searchQuery}" <button onClick={() => clearFilter('search')}><X size={12} /></button>
              </span>
            )}
            {sellerFilter && sellerInfo && (
              <span className="trust-badge text-xs">
                {sellerInfo.name} <button onClick={() => clearFilter('seller')}><X size={12} /></button>
              </span>
            )}
            <span className="text-xs text-muted-foreground">{filteredProducts.length} products</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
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

        <div className="flex gap-8">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block w-56 shrink-0 border-r border-border/40 pr-6">
            <div className="sticky top-28 space-y-6">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <h3 className="font-heading text-sm font-bold text-foreground tracking-wider uppercase">Filters</h3>
                {(categoryFilter || sellerFilter || selectedPrices.length > 0 || selectedColors.length > 0) && (
                  <button
                    onClick={() => {
                      clearFilter('category');
                      clearFilter('seller');
                      setSelectedPrices([]);
                      setSelectedColors([]);
                    }}
                    className="text-[10px] font-bold text-rose-500 hover:text-rose-600 uppercase tracking-wider transition-colors"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Categories Filter */}
              <div className="border-b border-border/60 pb-5">
                <h4 className="font-heading text-xs font-bold text-foreground uppercase tracking-wider mb-3">Categories</h4>
                <div className="space-y-2.5">
                  <label className="flex items-center gap-2.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={categoryFilter === 'saree'}
                      onChange={() => categoryFilter === 'saree' ? clearFilter('category') : setFilter('category', 'saree')}
                      className="rounded border-muted-foreground/30 text-rose-500 focus:ring-rose-500 h-4 w-4 accent-rose-500 cursor-pointer"
                    />
                    <span className={categoryFilter === 'saree' ? 'text-foreground font-semibold font-medium' : 'font-medium'}>Sarees</span>
                    <span className="text-[10px] text-muted-foreground/80 font-normal">({categoryCounts.saree})</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={categoryFilter === 'jewellery'}
                      onChange={() => categoryFilter === 'jewellery' ? clearFilter('category') : setFilter('category', 'jewellery')}
                      className="rounded border-muted-foreground/30 text-rose-500 focus:ring-rose-500 h-4 w-4 accent-rose-500 cursor-pointer"
                    />
                    <span className={categoryFilter === 'jewellery' ? 'text-foreground font-semibold font-medium' : 'font-medium'}>Jewellery</span>
                    <span className="text-[10px] text-muted-foreground/80 font-normal">({categoryCounts.jewellery})</span>
                  </label>
                </div>
              </div>

              {/* Brands/Sellers Filter */}
              <div className="border-b border-border/60 pb-5">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-heading text-xs font-bold text-foreground uppercase tracking-wider">Brand</h4>
                  <svg className="w-3.5 h-3.5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                  {sellers.map(s => {
                    const count = sellerCounts[s.id] || 0;
                    return (
                      <label key={s.id} className="flex items-center gap-2.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={sellerFilter === s.id}
                          onChange={() => sellerFilter === s.id ? clearFilter('seller') : setFilter('seller', s.id)}
                          className="rounded border-muted-foreground/30 text-rose-500 focus:ring-rose-500 h-4 w-4 accent-rose-500 cursor-pointer"
                        />
                        <span className={sellerFilter === s.id ? 'text-foreground font-semibold font-medium' : 'font-medium'}>{s.storeName || s.name}</span>
                        <span className="text-[10px] text-muted-foreground/80 font-normal">({count})</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Price Filter */}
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

              {/* Color Filter */}
              <div className="pb-2">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-heading text-xs font-bold text-foreground uppercase tracking-wider">Color</h4>
                  <svg className="w-3.5 h-3.5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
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
                <p className="text-sm text-muted-foreground mb-4">Try adjusting your filters or search</p>
                <Link to="/products" className="text-sm text-primary font-medium hover:underline">
                  Browse all products
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4 lg:gap-5">
                {filteredProducts.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            )}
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
                    {(categoryFilter || sellerFilter || selectedPrices.length > 0 || selectedColors.length > 0) && (
                      <button
                        onClick={() => {
                          clearFilter('category');
                          clearFilter('seller');
                          setSelectedPrices([]);
                          setSelectedColors([]);
                        }}
                        className="text-xs font-semibold text-rose-500 hover:text-rose-600 uppercase tracking-wider"
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                  <button onClick={() => setIsFilterOpen(false)}>
                    <X size={20} />
                  </button>
                </div>
                
                <div className="space-y-6 pb-8">
                  {/* Category section */}
                  <div>
                    <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-3">Categories</h4>
                    <div className="space-y-3">
                      <label className="flex items-center gap-2.5 text-sm text-muted-foreground cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={categoryFilter === 'saree'}
                          onChange={() => categoryFilter === 'saree' ? clearFilter('category') : setFilter('category', 'saree')}
                          className="rounded border-muted-foreground/30 text-rose-500 focus:ring-rose-500 h-4.5 w-4.5 accent-rose-500"
                        />
                        <span className={categoryFilter === 'saree' ? 'text-foreground font-semibold' : ''}>Sarees</span>
                        <span className="text-xs text-muted-foreground/80 font-normal">({categoryCounts.saree})</span>
                      </label>
                      <label className="flex items-center gap-2.5 text-sm text-muted-foreground cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={categoryFilter === 'jewellery'}
                          onChange={() => categoryFilter === 'jewellery' ? clearFilter('category') : setFilter('category', 'jewellery')}
                          className="rounded border-muted-foreground/30 text-rose-500 focus:ring-rose-500 h-4.5 w-4.5 accent-rose-500"
                        />
                        <span className={categoryFilter === 'jewellery' ? 'text-foreground font-semibold' : ''}>Jewellery</span>
                        <span className="text-xs text-muted-foreground/80 font-normal">({categoryCounts.jewellery})</span>
                      </label>
                    </div>
                  </div>

                  {/* Brand section */}
                  <div>
                    <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-3">Brands</h4>
                    <div className="space-y-3">
                      {sellers.map(s => {
                        const count = sellerCounts[s.id] || 0;
                        return (
                          <label key={s.id} className="flex items-center gap-2.5 text-sm text-muted-foreground cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={sellerFilter === s.id}
                              onChange={() => sellerFilter === s.id ? clearFilter('seller') : setFilter('seller', s.id)}
                              className="rounded border-muted-foreground/30 text-rose-500 focus:ring-rose-500 h-4.5 w-4.5 accent-rose-500"
                            />
                            <span className={sellerFilter === s.id ? 'text-foreground font-semibold' : ''}>{s.storeName || s.name}</span>
                            <span className="text-xs text-muted-foreground/80 font-normal">({count})</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Price section */}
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
                            <span className="text-xs text-muted-foreground/80 font-normal">({count})</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Color section */}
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
                            <span className="text-xs text-muted-foreground/80 font-normal">({count})</span>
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
      </div>
    </Layout>
  );
};

export default Products;
