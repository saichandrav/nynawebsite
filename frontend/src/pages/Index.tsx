import Layout from '@/components/layout/Layout';
import Hero from '@/components/home/Hero';
import Categories from '@/components/home/Categories';
import CategoriesStrip from '@/components/home/CategoriesStrip';
import FeaturedCollections from '@/components/home/FeaturedCollections';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import TrustBadges from '@/components/home/TrustBadges';
import SEO from '@/components/SEO';

const Index = () => {
  return (
    <Layout>
      <SEO
        title="Luxury Jewellery & Premium Silk Sarees in Guntur"
        description="Shop handcrafted luxury jewellery and premium silk sarees at Nyna in Guntur. Perfect for bridal, temple jewellery, weddings and festive collections."
        keywords="Nyna, jewellery in Guntur, silk sarees Guntur, bridal jewellery, temple jewellery, Indian jewellery online, best saree shop in Guntur"
        canonical="https://nyna.live/"
      />
      <CategoriesStrip />
      <Hero />
      <Categories />
      <FeaturedCollections />
      <FeaturedProducts />
      <TrustBadges />
    </Layout>
  );
};

export default Index;
