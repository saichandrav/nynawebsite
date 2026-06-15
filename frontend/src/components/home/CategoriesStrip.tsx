import { Link } from 'react-router-dom';

const CATEGORIES = [
  {
    label: 'Sarees',
    image: '/saree-category.jpg',
    to: '/products?category=saree',
  },
  {
    label: 'Bangles',
    image: '/bangles-category.png',
    to: '/products?search=bangle',
  },
  {
    label: 'Bracelet',
    image: '/bracelet-category.png',
    to: '/products?search=bracelet',
  },
  {
    label: 'Ring',
    image: '/ring-category.png',
    to: '/products?search=ring',
  },
  {
    label: 'Earrings',
    image: '/earrings-category.png',
    to: '/products?search=earring',
  },
];

const CategoriesStrip = () => {
  return (
    <div className="lg:hidden w-full bg-card border-b border-border/40 py-4 overflow-x-auto no-scrollbar scroll-smooth">
      <div className="flex items-center gap-6 px-4 min-w-max justify-start sm:justify-center mx-auto">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.label}
            to={cat.to}
            className="flex flex-col items-center group focus:outline-none"
          >
            <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full p-0.5 border border-primary/30 group-hover:border-primary transition-all duration-300 overflow-hidden bg-secondary">
              <img
                src={cat.image}
                alt={cat.label}
                className="w-full h-full rounded-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <span className="text-[10px] sm:text-xs font-medium tracking-wide text-foreground/80 group-hover:text-primary transition-colors mt-2">
              {cat.label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CategoriesStrip;
