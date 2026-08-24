import { createFileRoute } from "@tanstack/react-router";
import { ProductForm } from "@/components/admin/product-form";

export const Route = createFileRoute("/admin/products/new")({
  component: NewProduct,
});

function NewProduct() {
  return (
    <div className="p-6 lg:p-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold">Add Product</h1>
        <p className="text-gray-600">Create a new mattress listing</p>
      </div>
      <ProductForm mode="create" />
    </div>
  );
}
