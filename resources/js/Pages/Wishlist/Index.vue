<script setup>
import { router } from '@inertiajs/vue3';
import StoreLayout from '@/Layouts/StoreLayout.vue';
import SeoHead from '@/Components/SeoHead.vue';
import { stripHtml } from '@/utils/sanitizeHtml';
import { getProductImageUrl } from '@/utils/productImage';

defineProps({
  wishlists: { type: Array, default: () => [] },
  seo: { type: Object, default: () => ({}) },
});

const remove = (productId) => {
  router.delete(`/wishlist/${productId}`, { preserveScroll: true });
};
</script>

<template>
  <SeoHead :seo="seo" fallback-title="My Wishlist — EasyCommerce" />
  <StoreLayout>
    <div class="max-w-7xl mx-auto px-4 py-10">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-2xl font-bold">My Wishlist ({{ wishlists.length }})</h1>
        <Link href="/shop" class="text-sm text-blue-600 hover:underline">Continue Shopping &rarr;</Link>
      </div>

      <div v-if="!wishlists.length" class="bg-white rounded-xl border p-12 text-center space-y-3">
        <p class="text-slate-600">You have not saved any products yet.</p>
        <Link href="/shop" class="inline-block px-5 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium">
          Explore Catalog
        </Link>
      </div>

      <div v-else class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div
          v-for="item in wishlists"
          :key="item.id"
          class="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition"
        >
          <Link :href="`/product/${item.product.slug}`" class="aspect-[4/3] bg-slate-800 text-white flex items-center justify-center font-semibold">
            <img v-if="getProductImageUrl(item.product)" :src="getProductImageUrl(item.product)" :alt="item.product.product_name" class="w-full h-full object-cover" />
            <span v-else>{{ item.product.brand || item.product.product_name }}</span>
          </Link>
          <div class="p-4 flex-1 flex flex-col">
            <div class="text-xs text-slate-500">{{ item.product.category?.category_name }}</div>
            <Link :href="`/product/${item.product.slug}`" class="font-semibold hover:text-blue-600 mt-0.5">
              {{ item.product.product_name }}
            </Link>
            <p class="text-xs text-slate-500 truncate mt-1">{{ stripHtml(item.product.short_desp) }}</p>
            <div class="mt-3 flex items-center justify-between">
              <div>
                <span class="font-bold">${{ item.product.after_discount }}</span>
                <span v-if="item.product.unit?.short_code" class="text-xs text-slate-500"> / {{ item.product.unit.short_code }}</span>
                <span v-if="item.product.discount > 0" class="text-xs text-slate-400 line-through ml-1">${{ item.product.price }}</span>
              </div>
              <span v-if="item.product.discount > 0" class="text-xs bg-red-600 text-white px-2 py-0.5 rounded">-{{ item.product.discount }}%</span>
            </div>
            <div class="mt-4 pt-3 border-t flex gap-2">
              <Link :href="`/product/${item.product.slug}`" class="flex-1 text-center px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium">
                View Product
              </Link>
              <button type="button" @click="remove(item.product.id)" class="px-3 py-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50 text-xs">
                Remove
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </StoreLayout>
</template>
