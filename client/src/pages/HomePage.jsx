import React, { useState, useEffect } from 'react';
import FilterBar from '../components/FilterBar';
import ProductGrid from '../components/ProductGrid';

export default function HomePage() {
  const [filters, setFilters] = useState({
    category: 'all',
    strain: 'all',
    searchQuery: '',
    onlyInStock: false,
  });

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const params = new URLSearchParams();
        if (filters.category !== 'all') params.set('type', filters.category);
        if (filters.strain !== 'all') params.set('strain', filters.strain);

        const res = await fetch(`/api/products?${params.toString()}`);
        const data = await res.json();
        // products not used in render - data fetched for API consistency
      } catch (err) {
        console.error('Failed to fetch products:', err);
      }
    };
    fetchProducts();
  }, [filters]);

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Center Header */}
      <section className="border-b border-gray-200 pb-6">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-center text-text tracking-tight">
            Our Products
          </h1>
          <p className="mt-1 text-center text-text-muted">
            Browse our curated selection of premium cannabis products
          </p>
        </div>
      </section>

      {/* Single Filter Bar */}
      <FilterBar
        activeType={filters.category}
        activeEffect={filters.strain}
        onTypeChange={(val) => setFilters((prev) => ({ ...prev, category: val }))}
        onEffectChange={(val) => setFilters((prev) => ({ ...prev, strain: val }))}
      />

      {/* Product Grid */}
      <ProductGrid
        activeType={filters.category}
        activeEffect={filters.strain}
/>

    </div>
  );
}