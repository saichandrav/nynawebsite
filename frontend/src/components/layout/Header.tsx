import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, ShoppingBag, User, Menu, X, Heart, Copy, Ticket } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/sonner';
import LogoutModal from '@/components/ui/LogoutModal';


const TOP_BAR_MESSAGES = [
  "FREE SHIPPING ON ORDERS ABOVE ₹1,000",
  "NEW ARRIVALS: EXPLORE THE HERITAGE COLLECTION",
  "USE CODE 'WELCOME10' FOR 10% OFF YOUR FIRST ORDER",
];

const Header = () => {
  const [msgIndex, setMsgIndex] = useState(0);
  const [typewriterText, setTypewriterText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fullText = TOP_BAR_MESSAGES[msgIndex];
    let typingSpeed = isDeleting ? 30 : 60;
    
    if (!isDeleting && typewriterText === fullText) {
      typingSpeed = 3000;
      const timeout = setTimeout(() => setIsDeleting(true), typingSpeed);
      return () => clearTimeout(timeout);
    } else if (isDeleting && typewriterText === "") {
      setIsDeleting(false);
      setMsgIndex((prev) => (prev + 1) % TOP_BAR_MESSAGES.length);
      return;
    }
    
    const timeout = setTimeout(() => {
      setTypewriterText(prev => 
        isDeleting 
          ? fullText.substring(0, prev.length - 1) 
          : fullText.substring(0, prev.length + 1)
      );
    }, typingSpeed);

    return () => clearTimeout(timeout);
  }, [typewriterText, isDeleting, msgIndex]);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isOffersOpen, setIsOffersOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const { user, logout } = useAuth();
  const { itemCount, cartIconRef, isCartBouncing } = useCart();

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(`Coupon code "${code}" copied!`);
  };

  const offers = [
    {
      code: 'WELCOME10',
      description: 'Get 10% off on your first order. Valid on all products.',
      minOrder: 'No minimum order value',
    },
    {
      code: 'NYNA5',
      description: 'Get 5% off on all luxury jewellery and sarees.',
      minOrder: 'Minimum purchase of ₹2,000 required',
    },
    {
      code: 'FREESHIP',
      description: 'Free standard shipping on all orders.',
      minOrder: 'Automatic checkout discount above ₹1,000',
    },
  ];
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const categoryFilter = searchParams.get('category');
  const isAllCollectionsActive = location.pathname === '/products' && !categoryFilter;
  const isJewelleryActive = location.pathname === '/products' && categoryFilter === 'jewellery';
  const isSareeActive = location.pathname === '/products' && categoryFilter === 'saree';
  const isBrandsActive = location.pathname === '/brands' || location.pathname.startsWith('/brands/');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setIsMobileMenuOpen(false);
      setSearchQuery('');
    }
  };

  const handleMenuClose = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border/50">
      {/* Top bar */}
      <div className="bg-primary text-primary-foreground text-center py-0.5 sm:py-1 text-[9px] sm:text-[10px] tracking-widest font-semibold font-body leading-tight min-h-[20px] sm:min-h-[24px] flex items-center justify-center">
        <span>
          {typewriterText}
          <span className="animate-pulse border-r border-primary-foreground ml-0.5" />
        </span>
      </div>

      <div className="container mx-auto px-3 sm:px-4">
        {/* Desktop Header Layout */}
        <div className="hidden lg:flex items-center justify-between h-16 w-full">
          {/* Left section: Logo & Search Bar */}
          <div className="flex items-center gap-6 lg:gap-10">
            {/* Logo */}
            <Link to="/" className="flex-shrink-0" aria-label="Nyna - Home">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-heading font-bold tracking-wider luxury-gradient-text">
                Nyna
              </h1>
            </Link>

            {/* Desktop search - moved to the left */}
            <form onSubmit={handleSearch} className="flex items-center relative">
              <input
                type="text"
                placeholder="Search jewellery, sarees..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-64 pl-10 pr-4 py-2 rounded-full bg-secondary text-foreground text-sm placeholder:text-muted-foreground border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              />
              <Search size={16} className="absolute left-3.5 text-muted-foreground" />
            </form>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1 sm:gap-3">
            {user ? (
              <>
                {/* Desktop actions menu */}
                <div className="flex items-center gap-2">
                  <Link
                    to="/orders"
                    className="inline-flex items-center px-3 py-2 rounded-full border border-border text-xs font-bold tracking-widest text-foreground/70 hover:text-primary transition-colors"
                  >
                    ORDERS
                  </Link>
                  {user.role === 'seller' && (
                    <Link
                      to="/seller"
                      className="inline-flex items-center px-3 py-2 rounded-full border border-primary/30 text-xs font-bold tracking-widest text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      SELLER
                    </Link>
                  )}
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="inline-flex items-center px-3 py-2 rounded-full border border-primary/30 text-xs font-bold tracking-widest text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      ADMIN
                    </Link>
                  )}
                  {user.role === 'marketer' && (
                    <Link
                      to="/marketer"
                      className="inline-flex items-center px-3 py-2 rounded-full border border-primary/30 text-xs font-bold tracking-widest text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      MARKETER
                    </Link>
                  )}
                  {user.role === 'support' && (
                    <Link
                      to="/support"
                      className="inline-flex items-center px-3 py-2 rounded-full border border-primary/30 text-xs font-bold tracking-widest text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      SUPPORT
                    </Link>
                  )}

                </div>
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center px-3 py-2 rounded-full border border-primary/40 text-xs font-bold tracking-widest text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                LOGIN
              </Link>
            )}

            {/* Cart - Larger touch target */}
            <Link
              to="/cart"
              className="relative p-2.5 text-foreground hover:bg-secondary rounded-lg transition-colors"
              aria-label={`Shopping cart with ${itemCount} items`}
            >
              <div ref={cartIconRef} className={isCartBouncing ? 'animate-cart-bounce' : ''}>
                <ShoppingBag size={20} />
              </div>
              {itemCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-5 h-5 luxury-gradient text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center"
                >
                  {itemCount}
                </motion.span>
              )}
            </Link>
            {/* Account dropdown - beside cart */}
            {user && (
              <div className="relative group p-2.5">
                <button
                  className="text-foreground hover:text-primary transition-colors flex items-center"
                  aria-label="Account Menu"
                >
                  <User size={20} />
                </button>
                <div className="absolute right-0 top-full w-40 bg-card border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 overflow-hidden">
                  <div className="flex flex-col py-1">
                    <Link
                      to="/account"
                      className="px-4 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
                    >
                      View Profile
                    </Link>
                    <button
                      onClick={() => setIsLogoutOpen(true)}
                      className="px-4 py-2 text-sm text-left text-red-500 hover:bg-red-500/10 transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Header Layout */}
        <div className="flex lg:hidden flex-col py-2.5 w-full gap-2.5">
          {/* Top Row: Toggle, centered logo, actions */}
          <div className="flex items-center justify-between h-12 relative w-full">
            {/* Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 -ml-2 text-foreground hover:bg-secondary rounded-lg transition-colors relative z-10"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Centered Logo */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-0">
              <Link to="/" aria-label="Nyna - Home">
                <h1 className="text-xl sm:text-2xl font-heading font-bold tracking-wider luxury-gradient-text">
                  Nyna
                </h1>
              </Link>
            </div>

            {/* Right Icons: Search Icon only */}
            <div className="flex items-center gap-1 relative z-10">
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="p-2 text-foreground hover:bg-secondary rounded-lg transition-colors"
                aria-label="Toggle search"
              >
                <Search size={22} />
              </button>
            </div>
          </div>

          {/* Bottom Row: Collapsible Search Bar */}
          <AnimatePresence>
            {isSearchOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="w-full px-1 overflow-hidden"
              >
                <form onSubmit={handleSearch} className="w-full relative py-1">
                  <input
                    type="text"
                    placeholder="Search for styles, brands & ..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-full bg-secondary text-foreground text-sm placeholder:text-muted-foreground border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                  />
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* New Categories Bottom Nav Bar */}
      <div className="border-t border-border/50 py-2.5 bg-card/95 backdrop-blur-md">
        <div className="container mx-auto px-4 flex items-center justify-center gap-8 md:gap-12 overflow-x-auto no-scrollbar scroll-smooth">
          <Link
            to="/products"
            className={`text-[10px] sm:text-xs font-semibold tracking-widest transition-colors duration-200 uppercase relative pb-1 whitespace-nowrap ${
              isAllCollectionsActive
                ? 'text-gold'
                : 'text-foreground/75 hover:text-gold'
            }`}
          >
            ALL COLLECTIONS
            {isAllCollectionsActive && (
              <motion.div
                layoutId="activeCategoryBorder"
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-gold rounded-full"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
          </Link>
          <Link
            to="/products?category=saree"
            className={`text-[10px] sm:text-xs font-semibold tracking-widest transition-colors duration-200 uppercase relative pb-1 whitespace-nowrap ${
              isSareeActive
                ? 'text-gold'
                : 'text-foreground/75 hover:text-gold'
            }`}
          >
            SAREES
            {isSareeActive && (
              <motion.div
                layoutId="activeCategoryBorder"
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-gold rounded-full"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
          </Link>
          <Link
            to="/products?category=jewellery"
            className={`text-[10px] sm:text-xs font-semibold tracking-widest transition-colors duration-200 uppercase relative pb-1 whitespace-nowrap ${
              isJewelleryActive
                ? 'text-gold'
                : 'text-foreground/75 hover:text-gold'
            }`}
          >
            JEWELLERY
            {isJewelleryActive && (
              <motion.div
                layoutId="activeCategoryBorder"
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-gold rounded-full"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
          </Link>
          <Link
            to="/brands"
            id="nav-brands-link"
            className={`text-[10px] sm:text-xs font-semibold tracking-widest transition-colors duration-200 uppercase relative pb-1 whitespace-nowrap ${
              isBrandsActive
                ? 'text-gold'
                : 'text-foreground/75 hover:text-gold'
            }`}
          >
            BRANDS
            {isBrandsActive && (
              <motion.div
                layoutId="activeCategoryBorder"
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-gold rounded-full"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
          </Link>
        </div>
      </div>

      {/* Mobile menu drawer */}
      {createPortal(
        <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleMenuClose}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
            />

            {/* Side Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] h-full bg-card shadow-2xl border-r border-border/40 flex flex-col lg:hidden"
            >
              {/* Drawer Header */}
              <div className="p-5 border-b border-border/40 bg-secondary/20 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold overflow-hidden">
                    {user?.profilePhoto ? (
                      <img src={user.profilePhoto} alt={user.name} className="w-full h-full object-cover" />
                    ) : user ? (
                      user.name[0].toUpperCase()
                    ) : (
                      <User size={20} />
                    )}
                  </div>
                  <div>
                    {user ? (
                      <>
                        <p className="text-sm font-semibold text-foreground">Hello, {user.name}</p>
                        <p className="text-[11px] text-muted-foreground capitalize">{user.role}</p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-semibold text-foreground">Welcome to Nyna</p>
                        <Link to="/login" onClick={handleMenuClose} className="text-xs text-primary font-medium hover:underline">
                          Login / Register
                        </Link>
                      </>
                    )}
                  </div>
                </div>
                <button
                  onClick={handleMenuClose}
                  className="p-1.5 hover:bg-secondary rounded-full text-muted-foreground transition-colors"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Drawer Navigation Links */}
              <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-1.5">
                <p className="text-[10px] font-bold tracking-widest text-muted-foreground px-3 mb-2 uppercase">Shop Categories</p>
                <Link
                  to="/products"
                  onClick={handleMenuClose}
                  className="flex items-center justify-between py-3 px-3 text-sm font-medium tracking-wide text-foreground/80 hover:bg-secondary rounded-lg transition-colors"
                >
                  ALL COLLECTIONS
                  <span className="text-muted-foreground/60 text-xs">→</span>
                </Link>
                <Link
                  to="/products?category=saree"
                  onClick={handleMenuClose}
                  className="flex items-center justify-between py-3 px-3 text-sm font-medium tracking-wide text-foreground/80 hover:bg-secondary rounded-lg transition-colors"
                >
                  SAREES
                  <span className="text-muted-foreground/60 text-xs">→</span>
                </Link>
                <Link
                  to="/products?category=jewellery"
                  onClick={handleMenuClose}
                  className="flex items-center justify-between py-3 px-3 text-sm font-medium tracking-wide text-foreground/80 hover:bg-secondary rounded-lg transition-colors"
                >
                  JEWELLERY
                  <span className="text-muted-foreground/60 text-xs">→</span>
                </Link>
                <Link
                  to="/brands"
                  id="mobile-nav-brands-link"
                  onClick={handleMenuClose}
                  className={`flex items-center justify-between py-3 px-3 text-sm font-medium tracking-wide rounded-lg transition-colors ${
                    isBrandsActive
                      ? 'text-primary bg-primary/5'
                      : 'text-foreground/80 hover:bg-secondary'
                  }`}
                >
                  BRANDS
                  <span className="text-muted-foreground/60 text-xs">→</span>
                </Link>
                <button
                  onClick={() => {
                    handleMenuClose();
                    setIsOffersOpen(true);
                  }}
                  className="flex items-center justify-between py-3 px-3 text-sm font-semibold tracking-wide text-primary hover:bg-primary/5 rounded-lg transition-colors w-full text-left"
                >
                  EXCLUSIVE OFFERS
                  <span className="text-primary/60 text-xs">★</span>
                </button>

                <div className="border-t border-border/40 my-4" />

                <p className="text-[10px] font-bold tracking-widest text-muted-foreground px-3 mb-2 uppercase">Settings & Account</p>
                {user ? (
                  <>
                    <Link
                      to="/account"
                      onClick={handleMenuClose}
                      className="py-3 px-3 text-sm font-medium tracking-wide text-foreground/80 hover:bg-secondary rounded-lg transition-colors"
                    >
                      MY ACCOUNT
                    </Link>
                    <Link
                      to="/orders"
                      onClick={handleMenuClose}
                      className="py-3 px-3 text-sm font-medium tracking-wide text-foreground/80 hover:bg-secondary rounded-lg transition-colors"
                    >
                      ORDERS
                    </Link>
                    {user.role === 'seller' && (
                      <Link
                        to="/seller"
                        onClick={handleMenuClose}
                        className="py-3 px-3 text-sm font-medium tracking-wide text-primary hover:bg-primary/5 rounded-lg transition-colors"
                      >
                        SELLER STUDIO
                      </Link>
                    )}
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={handleMenuClose}
                        className="py-3 px-3 text-sm font-medium tracking-wide text-primary hover:bg-primary/5 rounded-lg transition-colors"
                      >
                        ADMIN DASHBOARD
                      </Link>
                    )}
                    {user.role === 'marketer' && (
                      <Link
                        to="/marketer"
                        onClick={handleMenuClose}
                        className="py-3 px-3 text-sm font-medium tracking-wide text-primary hover:bg-primary/5 rounded-lg transition-colors"
                      >
                        MARKETER DASHBOARD
                      </Link>
                    )}
                    {user.role === 'support' && (
                      <Link
                        to="/support"
                        onClick={handleMenuClose}
                        className="py-3 px-3 text-sm font-medium tracking-wide text-primary hover:bg-primary/5 rounded-lg transition-colors"
                      >
                        SUPPORT DASHBOARD
                      </Link>
                    )}
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={handleMenuClose}
                    className="py-3 px-3 text-sm font-medium tracking-wide text-primary hover:bg-primary/5 rounded-lg transition-colors font-semibold"
                  >
                    LOGIN / REGISTER
                  </Link>
                )}
              </div>


            </motion.div>
          </>
        )}
      </AnimatePresence>,
      document.body
    )}

      {/* Offers Bottom Drawer */}
      {createPortal(
        <AnimatePresence>
          {isOffersOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOffersOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
            />
            {/* Drawer */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-2xl border-t border-border shadow-2xl p-6 pb-8 max-h-[80vh] overflow-y-auto lg:hidden"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-heading font-bold tracking-wide text-foreground">
                    Exclusive Coupons & Offers
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Apply these codes at checkout to save
                  </p>
                </div>
                <button
                  onClick={() => setIsOffersOpen(false)}
                  className="p-1.5 hover:bg-secondary rounded-full text-muted-foreground transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex flex-col gap-4">
                {offers.map((offer) => (
                  <div
                    key={offer.code}
                    className="border border-border/80 rounded-xl p-4 bg-secondary/30 relative overflow-hidden group hover:border-primary/30 transition-all"
                  >
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <span className="inline-block px-2.5 py-1 text-xs font-bold tracking-wider rounded-md bg-primary/10 text-primary uppercase border border-primary/20">
                          {offer.code}
                        </span>
                        <p className="text-xs text-muted-foreground mt-1.5">
                          {offer.minOrder}
                        </p>
                      </div>
                      <button
                        onClick={() => handleCopy(offer.code)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-foreground/80 hover:text-primary hover:bg-primary/5 border border-border rounded-lg transition-colors"
                      >
                        <Copy size={12} />
                        Copy
                      </button>
                    </div>
                    <p className="text-sm font-medium text-foreground/90 mt-1 leading-relaxed">
                      {offer.description}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>,
      document.body
    )}
      <LogoutModal
        isOpen={isLogoutOpen}
        onCancel={() => setIsLogoutOpen(false)}
        onConfirm={() => {
          setIsLogoutOpen(false);
          logout();
        }}
      />
    </header>
  );
};

export default Header;