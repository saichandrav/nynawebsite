import { Link, useLocation } from 'react-router-dom';
import { Home, Store, ShoppingBag, User } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';

const MobileNav = () => {
  const location = useLocation();
  const { itemCount } = useCart();

  const links = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/products', label: 'Our Store', icon: Store },
    { to: '/cart', label: 'Cart', icon: ShoppingBag, badge: itemCount },
    { to: '/account', label: 'Account', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-card/95 backdrop-blur-md border-t border-border safe-area-bottom">
      <div className="flex items-center justify-around py-2 pb-[env(safe-area-inset-bottom,8px)]">
        {links.map((link) => {
          const isActive = location.pathname === link.to || (link.to === '/products' && location.pathname.startsWith('/product'));

          return (
            <Link
              key={link.to}
              to={link.to}
              className="focus:outline-none"
            >
              <div className="flex flex-col items-center gap-0.5 px-3 py-1 relative transition-colors">
                <div className="relative">
                  {link.icon && <link.icon size={20} className={isActive ? 'text-primary' : 'text-muted-foreground'} />}
                  {link.badge && link.badge > 0 ? (
                    <span className="absolute -top-1.5 -right-2.5 w-4 h-4 luxury-gradient text-primary-foreground text-[9px] font-bold rounded-full flex items-center justify-center">
                      {link.badge}
                    </span>
                  ) : null}
                </div>
                <span className={`text-[10px] font-medium transition-colors ${isActive ? 'text-primary font-semibold' : 'text-muted-foreground'}`}>
                  {link.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNav;