import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import heritageImage from '@/assets/6b05577e-7212-4930-9367-3d8e9540dbc0.png';
import muddugummaBannerPc from '@/assets/muddugumma_silks_banner_pc.png';
import muddugummaMobileBanner from '@/assets/muddugumma_silks_banner_mobile.jpg';

interface Slide {
  id: number;
  subtitle: string;
  title: React.ReactNode;
  description: string;
  image: string;
  mobileImage?: string;
  imageAlt: string;
  objectPosition: string;
  primaryBtn: {
    text: string;
    link: string;
    isPrimaryGold?: boolean;
  };
  secondaryBtn?: {
    text: string;
    link: string;
  };
  overlayClass: string;
  isHeritage?: boolean;
  btnContainerClass?: string;
  clickableLink?: string;
  noOverlay?: boolean;
}

const SLIDES: Slide[] = [
  {
    id: 1,
    subtitle: "HERITAGE CAMPAIGN 2026",
    title: "Threads of Heritage",
    description: "Handcrafted Kalamkari drapes inspired by timeless Indian artistry.",
    image: heritageImage,
    imageAlt: "Handcrafted Kalamkari Heritage Saree",
    objectPosition: "object-[65%_center] lg:object-center",
    primaryBtn: {
      text: "Explore Collection",
      link: "/products?category=saree",
      isPrimaryGold: true,
    },
    overlayClass: "bg-gradient-to-r from-[#140c08]/95 via-[#140c08]/60 to-transparent",
    isHeritage: true,
  },
  {
    id: 2,
    subtitle: "",
    title: "",
    description: "",
    image: muddugummaBannerPc,
    mobileImage: muddugummaMobileBanner,
    imageAlt: "Muddugumma Silks x Nyna Collection",
    objectPosition: "object-center",
    primaryBtn: {
      text: "",
      link: "",
    },
    overlayClass: "",
    clickableLink: "/products?seller=6a2fa7addb3f9242cfeb0c2c",
    noOverlay: true,
  },
  {
    id: 3,
    subtitle: "NEW COLLECTION 2026",
    title: (
      <>
        Timeless Elegance, <span className="text-primary font-bold">Handcrafted</span> with Love
      </>
    ),
    description: "Discover India's finest heritage jewellery and silk sarees from verified artisans. Every piece tells a story of tradition and craftsmanship.",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=2070",
    imageAlt: "Luxury Indian bridal jewellery collection",
    objectPosition: "object-center",
    primaryBtn: {
      text: "Shop Jewellery",
      link: "/products?category=jewellery",
    },
    overlayClass: "bg-gradient-to-r from-foreground/90 via-foreground/60 to-transparent",
  },
];

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = slide left (next), -1 = slide right (prev)
  const [isHovered, setIsHovered] = useState(false);

  const handleNext = useCallback(() => {
    setDirection(1);
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const handlePrev = useCallback(() => {
    setDirection(-1);
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  const setSlideDirectly = useCallback((index: number) => {
    setDirection(index > currentSlide ? 1 : -1);
    setCurrentSlide(index);
  }, [currentSlide]);

  // Auto-play effect to transition slides automatically every 5 seconds (sliding left)
  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      handleNext();
    }, 3000);
    return () => clearInterval(timer);
  }, [isHovered, handleNext]);

  // Transition variants for smooth horizontal slider
  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? '100%' : '-100%',
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        x: { type: 'spring' as const, stiffness: 220, damping: 28 },
        opacity: { duration: 0.4 },
      },
    },
    exit: (dir: number) => ({
      x: dir < 0 ? '100%' : '-100%',
      opacity: 0,
      transition: {
        x: { type: 'spring' as const, stiffness: 220, damping: 28 },
        opacity: { duration: 0.4 },
      },
    }),
  };

  // Content text entry variants for staggered luxury reveal
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
    },
  };

  const activeSlideData = SLIDES[currentSlide];

  return (
    <section
      className="relative w-full h-[410px] sm:h-[470px] lg:h-[550px] xl:h-[610px] overflow-hidden bg-[#140c08] select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Slider Content Wrapper */}
      <div className="absolute inset-0 w-full h-full">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={currentSlide}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="absolute inset-0 w-full h-full"
          >
            {/* Background Image / Clickable Container */}
            {activeSlideData.clickableLink ? (
              <Link to={activeSlideData.clickableLink} className="absolute inset-0 w-full h-full block cursor-pointer z-10">
                <picture className="w-full h-full">
                  {activeSlideData.mobileImage && (
                    <source media="(max-width: 640px)" srcSet={activeSlideData.mobileImage} />
                  )}
                  <img
                    src={activeSlideData.image}
                    alt={activeSlideData.imageAlt}
                    className={`w-full h-full object-cover ${activeSlideData.objectPosition} pointer-events-none`}
                  />
                </picture>
                {!activeSlideData.noOverlay && (
                  <div className="absolute inset-0 bg-[#140c08]/35 pointer-events-none z-10" />
                )}
                {activeSlideData.overlayClass && !activeSlideData.noOverlay && (
                  <div className={`absolute inset-0 ${activeSlideData.overlayClass} pointer-events-none z-10`} />
                )}
              </Link>
            ) : (
              <div className="absolute inset-0 w-full h-full">
                <picture className="w-full h-full">
                  {activeSlideData.mobileImage && (
                    <source media="(max-width: 640px)" srcSet={activeSlideData.mobileImage} />
                  )}
                  <img
                    src={activeSlideData.image}
                    alt={activeSlideData.imageAlt}
                    className={`w-full h-full object-cover ${activeSlideData.objectPosition} pointer-events-none`}
                  />
                </picture>
                {!activeSlideData.noOverlay && (
                  <div className="absolute inset-0 bg-[#140c08]/35 pointer-events-none z-10" />
                )}
                {activeSlideData.overlayClass && !activeSlideData.noOverlay && (
                  <div className={`absolute inset-0 ${activeSlideData.overlayClass} pointer-events-none z-10`} />
                )}
                {activeSlideData.isHeritage && (
                  <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(10,5,3,0.7)] pointer-events-none z-10" />
                )}
              </div>
            )}

            {/* Content Overlay */}
            <div className="relative w-full h-full z-20 flex items-center pointer-events-none">
              <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-20">
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="max-w-xl md:max-w-2xl text-left pl-0 pointer-events-auto"
                >
                   {/* Category / Subtitle */}
                  {activeSlideData.subtitle && (
                    <motion.p
                      variants={itemVariants}
                      className={`text-xs sm:text-base tracking-[0.3em] font-medium mb-3 sm:mb-4 uppercase ${
                        activeSlideData.isHeritage ? 'text-[#D6B36A]' : 'text-primary'
                      }`}
                    >
                      {activeSlideData.subtitle}
                    </motion.p>
                  )}

                  {/* Heading */}
                  {activeSlideData.title && (
                    <motion.h2
                      variants={itemVariants}
                      className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-heading font-normal text-[#F5EFE6] leading-[1.15] mb-4 sm:mb-5 select-text drop-shadow-[0_2px_8px_rgba(20,12,8,0.25)]"
                    >
                      {activeSlideData.title}
                    </motion.h2>
                  )}

                  {/* Subheading / Description */}
                  {activeSlideData.description && (
                    <motion.p
                      variants={itemVariants}
                      className="text-[#D7C7AF] text-xs sm:text-base leading-relaxed mb-6 sm:mb-8 max-w-xs sm:max-w-md select-text font-light"
                    >
                      {activeSlideData.description}
                    </motion.p>
                  )}

                  {activeSlideData.primaryBtn && activeSlideData.primaryBtn.text && (
                    <motion.div
                      variants={itemVariants}
                      className={`flex flex-wrap gap-2.5 sm:gap-4 ${activeSlideData.btnContainerClass || ""}`}
                    >
                      <Link
                        to={activeSlideData.primaryBtn.link}
                        className={`inline-flex items-center gap-1.5 px-5 py-3 sm:px-6 sm:py-3.5 text-xs sm:text-sm font-semibold rounded-full hover:shadow-lg transition-all duration-300 ${
                          activeSlideData.primaryBtn.isPrimaryGold
                            ? 'bg-[#C9A15D] text-[#140C08] hover:bg-[#b08b4d] hover:shadow-[#C9A15D]/30'
                            : 'luxury-gradient text-primary-foreground hover:shadow-primary/30'
                        }`}
                      >
                        {activeSlideData.primaryBtn.text} <ArrowRight size={14} />
                      </Link>
                      {activeSlideData.secondaryBtn && (
                        <Link
                          to={activeSlideData.secondaryBtn.link}
                          className="inline-flex items-center gap-1.5 px-5 py-3 sm:px-6 sm:py-3.5 bg-background/10 backdrop-blur-sm text-[#F5EFE6] text-xs sm:text-sm font-semibold rounded-full border border-[#F5EFE6]/20 hover:bg-[#F5EFE6]/20 transition-all duration-300"
                        >
                          {activeSlideData.secondaryBtn.text}
                        </Link>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Layer: Unified Subtle Organic Film Grain Overlay */}
      <div
        className="absolute inset-0 opacity-[0.012] pointer-events-none mix-blend-overlay z-30"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Navigation Controls: Side Chevron Arrows */}
      <button
        onClick={handlePrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-40 p-2.5 rounded-full bg-black/10 border border-[#F5EFE6]/10 text-[#F5EFE6] hover:bg-[#F5EFE6]/10 hover:border-[#F5EFE6]/30 transition-all duration-300 opacity-0 md:opacity-100 group-hover:opacity-100"
        aria-label="Previous slide"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        onClick={handleNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-40 p-2.5 rounded-full bg-black/10 border border-[#F5EFE6]/10 text-[#F5EFE6] hover:bg-[#F5EFE6]/10 hover:border-[#F5EFE6]/30 transition-all duration-300 opacity-0 md:opacity-100 group-hover:opacity-100"
        aria-label="Next slide"
      >
        <ChevronRight size={20} />
      </button>

      {/* Indicator Dots Pagination */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3">
        {SLIDES.map((_, index) => (
          <button
            key={index}
            onClick={() => setSlideDirectly(index)}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              index === currentSlide ? 'w-8 bg-[#C9A15D]' : 'w-2 bg-[#F5EFE6]/40 hover:bg-[#F5EFE6]/70'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
};

export default Hero;