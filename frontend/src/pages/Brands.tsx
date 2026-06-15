import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Store } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import { usePublicSellers, useProducts } from '@/hooks/use-products';
import SEO from '@/components/SEO';

// Deterministic gradient per brand name
const BRAND_GRADIENTS = [
  { from: '#c0392b', to: '#e74c3c' },   // deep rose
  { from: '#8e44ad', to: '#9b59b6' },   // violet
  { from: '#d35400', to: '#e67e22' },   // amber
  { from: '#16a085', to: '#1abc9c' },   // teal
  { from: '#2980b9', to: '#3498db' },   // blue
  { from: '#b7950b', to: '#f39c12' },   // gold
  { from: '#922b21', to: '#e74c3c' },   // crimson
  { from: '#1a5276', to: '#2980b9' },   // navy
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
  return words
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
};

const cardVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.07, ease: 'easeOut' as const },
  }),
};

const Brands = () => {
  const { data: sellersData, isLoading } = usePublicSellers();
  const { data: products = [] } = useProducts();

  const sellers = useMemo(() => {
    const list = [...(sellersData?.sellers || [])];
    list.sort((a, b) => {
      const nameA = (a.storeName || a.name || '').toLowerCase();
      const nameB = (b.storeName || b.name || '').toLowerCase();
      if (nameA.includes('muddugumm') && !nameB.includes('muddugumm')) return -1;
      if (!nameA.includes('muddugumm') && nameB.includes('muddugumm')) return 1;
      return nameA.localeCompare(nameB);
    });
    return list;
  }, [sellersData]);

  const productCountBySeller = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach(p => {
      counts[p.seller.id] = (counts[p.seller.id] || 0) + 1;
    });
    return counts;
  }, [products]);

  return (
    <Layout>
      <SEO
        title="Our Brands"
        description="Discover all the curated brands on Nyna – handcrafted jewellery and silk sarees from India's finest artisan sellers."
        keywords="brands, sellers, handcrafted jewellery, silk sarees, Indian artisans, Muddugumma Silks"
        canonical="https://nyna.live/brands"
      />

      {/* Hero Banner */}
      <section className="relative py-16 sm:py-20 overflow-hidden bg-gradient-to-br from-[hsl(var(--primary)/0.08)] via-card to-[hsl(var(--primary)/0.04)]">
        {/* Decorative circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-primary/5 blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-widest uppercase mb-4">
              <Store size={12} />
              Curated Brands
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-foreground tracking-wide mb-4">
              Discover Our <span className="luxury-gradient-text">Brands</span>
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
              Explore collections from India's finest artisan sellers — from heirloom silk sarees to handcrafted jewellery.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Brands Grid */}
      <section className="container mx-auto px-4 py-12 sm:py-16">
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse flex flex-col items-center gap-4 p-6 rounded-2xl bg-secondary/40">
                <div className="w-24 h-24 rounded-full bg-muted" />
                <div className="h-4 w-24 bg-muted rounded" />
                <div className="h-3 w-16 bg-muted rounded" />
              </div>
            ))}
          </div>
        ) : sellers.length === 0 ? (
          <div className="text-center py-20">
            <Store size={48} className="mx-auto text-muted-foreground/40 mb-4" />
            <p className="text-lg font-heading text-foreground mb-2">No brands yet</p>
            <p className="text-sm text-muted-foreground">Check back soon for new sellers.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-5 sm:gap-6">
            {sellers.map((seller, i) => {
              const displayName = seller.storeName || seller.name;
              const initials = getInitials(displayName);
              const gradient = getBrandGradient(displayName);
              const count = productCountBySeller[seller.id] || 0;

              return (
                <motion.div
                  key={seller.id}
                  custom={i}
                  variants={cardVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                >
                  <Link
                    to={`/brands/${seller.id}`}
                    id={`brand-card-${seller.id}`}
                    className="group flex flex-col items-center gap-4 p-6 rounded-2xl border border-border/60 bg-card hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
                  >
                    {/* Brand Logo */}
                    <div
                      className="relative w-24 h-24 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg group-hover:scale-105 transition-transform duration-300 overflow-hidden"
                      style={!seller.profilePhoto ? {
                        background: `linear-gradient(135deg, ${gradient.from}, ${gradient.to})`,
                      } : undefined}
                    >
                      {seller.profilePhoto ? (
                        <img src={seller.profilePhoto} alt={displayName} className="w-full h-full object-cover" />
                      ) : (
                        initials
                      )}
                      {/* Shine overlay */}
                      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/20 to-transparent pointer-events-none" />
                    </div>

                    {/* Brand Name */}
                    <div className="text-center">
                      <p className="font-heading font-bold text-sm sm:text-base text-foreground group-hover:text-primary transition-colors leading-tight">
                        {displayName}
                      </p>
                      {count > 0 && (
                        <p className="text-[11px] text-muted-foreground mt-1 font-medium">
                          {count} {count === 1 ? 'product' : 'products'}
                        </p>
                      )}
                    </div>

                    {/* CTA Arrow */}
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      Explore <ArrowRight size={11} />
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>
    </Layout>
  );
};

export default Brands;
