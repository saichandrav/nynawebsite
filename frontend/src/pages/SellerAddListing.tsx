import { useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ChevronLeft, Loader2 } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { api } from "@/lib/api";
import { useProduct } from "@/hooks/use-products";
import type { Product } from "@/lib/types";
import { toast } from "@/components/ui/sonner";
import MultiImageUpload from "@/components/products/MultiImageUpload";
import SEO from "@/components/SEO";

const emptyForm = {
  name: "",
  category: "jewellery",
  subCategory: "",
  price: "",
  originalPrice: "",
  description: "",
  stock: "",
  uploadedImages: [] as string[],
};

const SellerAddListing = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit") || "";

  const [form, setForm] = useState({ ...emptyForm });

  // Query product data if we are editing
  const { data: productToEdit, isLoading: isLoadingProduct } = useProduct(editId);

  // Populate form with existing product details when editing
  useEffect(() => {
    if (editId && productToEdit) {
      setForm({
        name: productToEdit.name,
        category: productToEdit.category,
        subCategory: productToEdit.subCategory,
        price: String(productToEdit.price),
        originalPrice: productToEdit.originalPrice ? String(productToEdit.originalPrice) : "",
        description: productToEdit.description,
        stock: String(productToEdit.stock),
        uploadedImages: productToEdit.images.slice(0, 5),
      });
    } else if (!editId) {
      // Clear form if not editing
      setForm({ ...emptyForm });
    }
  }, [editId, productToEdit]);

  const createMutation = useMutation({
    mutationFn: (payload: Partial<Product>) => api.createProduct(payload),
    onSuccess: () => {
      toast("Listing created", { description: "Your product is now live." });
      queryClient.invalidateQueries({ queryKey: ["seller-products"] });
      navigate("/seller");
    },
    onError: error => {
      toast("Create failed", { description: error instanceof Error ? error.message : "Try again" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Product> }) => api.updateProduct(id, payload),
    onSuccess: () => {
      toast("Listing updated", { description: "Your changes are saved." });
      queryClient.invalidateQueries({ queryKey: ["seller-products"] });
      navigate("/seller");
    },
    onError: error => {
      toast("Update failed", { description: error instanceof Error ? error.message : "Try again" });
    },
  });

  const payload = useMemo(() => {
    const images = form.uploadedImages.map(url => url.trim()).filter(Boolean).slice(0, 5);

    return {
      name: form.name.trim(),
      category: form.category as Product["category"],
      subCategory: form.subCategory.trim(),
      price: Number(form.price || 0),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
      description: form.description.trim(),
      stock: Number(form.stock || 0),
      images,
    };
  }, [form]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!payload.name || !payload.subCategory || !payload.description) {
      toast("Missing details", { description: "Fill all required fields." });
      return;
    }

    if (editId) {
      updateMutation.mutate({ id: editId, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <Layout>
      <SEO
        title={editId ? "Edit Product Listing" : "Create Product Listing"}
        description="Seller product listing studio. Create or update your handcrafted collections."
      />
      <div className="container mx-auto px-4 py-8 max-w-2xl pb-24">
        {/* Back navigation */}
        <button
          type="button"
          onClick={() => navigate("/seller")}
          className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground mb-6 uppercase tracking-wider transition-colors"
        >
          <ChevronLeft size={16} />
          Back to Dashboard
        </button>

        {isLoadingProduct ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 size={24} className="animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading product details...</p>
          </div>
        ) : (
          <div className="bg-card rounded-2xl border border-border/60 p-6 sm:p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="text-xl sm:text-2xl font-heading font-bold text-foreground">
                {editId ? "Edit listing" : "New listing"}
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                {editId ? "Modify details of your existing product." : "Fill details below to showcase your craft on the live storefront."}
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Product name</label>
                <input
                  value={form.name}
                  onChange={event => setForm(prev => ({ ...prev, name: event.target.value }))}
                  className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm"
                  placeholder="Royal Heritage Necklace"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Category</label>
                  <select
                    value={form.category}
                    onChange={event => setForm(prev => ({ ...prev, category: event.target.value }))}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm"
                  >
                    <option value="jewellery">Jewellery</option>
                    <option value="saree">Saree</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Sub category</label>
                  <input
                    value={form.subCategory}
                    onChange={event => setForm(prev => ({ ...prev, subCategory: event.target.value }))}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm"
                    placeholder="Bridal"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Price (INR)</label>
                  <input
                    value={form.price}
                    onChange={event => setForm(prev => ({ ...prev, price: event.target.value }))}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm"
                    placeholder="4999"
                    type="number"
                    min="0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Original (INR)</label>
                  <input
                    value={form.originalPrice}
                    onChange={event => setForm(prev => ({ ...prev, originalPrice: event.target.value }))}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm"
                    placeholder="5999"
                    type="number"
                    min="0"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Description</label>
                <textarea
                  value={form.description}
                  onChange={event => setForm(prev => ({ ...prev, description: event.target.value }))}
                  className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm min-h-[140px]"
                  placeholder="Describe the craftsmanship, materials, weight, and occasion."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Stock Quantity</label>
                  <input
                    value={form.stock}
                    onChange={event => setForm(prev => ({ ...prev, stock: event.target.value }))}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm"
                    type="number"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Product photos</label>
                  <MultiImageUpload
                    value={form.uploadedImages}
                    onChange={images => setForm(prev => ({ ...prev, uploadedImages: images.slice(0, 5) }))}
                    maxImages={5}
                  />
                  <p className="text-[11px] text-muted-foreground">Drag and drop photos or click to browse · Maximum 5 images</p>
                </div>
              </div>

              <div className="flex gap-4 pt-3">
                <button
                  type="button"
                  onClick={() => navigate("/seller")}
                  className="flex-1 rounded-full border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary/40 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-full luxury-gradient px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.01]"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {createMutation.isPending || updateMutation.isPending ? (
                    <span className="flex items-center justify-center gap-1.5">
                      <Loader2 size={14} className="animate-spin" />
                      Saving...
                    </span>
                  ) : editId ? (
                    "Update listing"
                  ) : (
                    "Publish listing"
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default SellerAddListing;
