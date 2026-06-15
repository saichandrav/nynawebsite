const imageMap: Record<string, string> = {
  "product-necklace": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600",
  "product-earrings": "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=600",
  "product-bangles": "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=600",
  "product-saree": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=600",
};

export const resolveProductImages = (images: string[]) =>
  images.map(image => {
    if (image.startsWith("asset:")) {
      const key = image.replace("asset:", "");
      return imageMap[key] || image;
    }
    return image;
  });

export const productImageOptions = Object.keys(imageMap).map(key => ({
  key,
  label: key.replace("product-", "").replace(/\b\w/g, letter => letter.toUpperCase()),
}));
