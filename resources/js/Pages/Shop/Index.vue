<script setup>
import StoreLayout from '@/Layouts/StoreLayout.vue';
defineProps({ categories: Array, products: Array, topSelling: Array });
</script>

<template>
  <Head title="Home" />
  <StoreLayout>
    <section class="bg-gradient-to-br from-slate-900 to-blue-950 text-white py-16">
      <div class="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
        <div class="max-w-xl">
          <h1 class="text-4xl font-bold mb-4">Everyday essentials, curated to last.</h1>
          <p class="text-slate-300 mb-6">Browse apparel, footwear, electronics, and accessories with real-time variant stock and coupon codes.</p>
          <div class="flex gap-3">
            <Link href="/shop" class="px-5 py-2.5 rounded bg-blue-600 hover:bg-blue-500 font-medium">Shop Catalog</Link>
            <Link href="/admin" class="px-5 py-2.5 rounded border border-slate-500 hover:bg-white/10">Admin Panel</Link>
          </div>
        </div>
        <div class="bg-white/10 border border-white/20 rounded-xl p-5 w-full max-w-xs text-sm space-y-2">
          <div class="uppercase text-xs text-slate-300 tracking-wider">Promo Codes</div>
          <div class="flex justify-between"><strong>SAVE10</strong><span>10% off</span></div>
          <div class="flex justify-between"><strong>FLAT20</strong><span>$20 off</span></div>
        </div>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-4 py-10">
      <h2 class="text-xl font-bold mb-4">Categories</h2>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          v-for="cat in categories"
          :key="cat.id"
          :href="`/shop?category_id=${cat.id}`"
          class="bg-white rounded-xl shadow-sm p-5 border border-slate-200 hover:shadow-md transition"
        >
          <div class="font-semibold">{{ cat.category_name }}</div>
          <div class="text-xs text-slate-500 mt-1">Explore &rarr;</div>
        </Link>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-4 pb-10">
      <h2 class="text-xl font-bold mb-4">Featured Products</h2>
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Link
          v-for="p in products"
          :key="p.id"
          :href="`/product/${p.slug}`"
          class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition flex flex-col"
        >
          <div class="aspect-[4/3] bg-slate-800 text-white flex items-center justify-center font-semibold text-lg">
            <img v-if="p.preview" :src="`/storage/${p.preview}`" :alt="p.product_name" class="w-full h-full object-cover" />
            <span v-else>{{ p.brand || p.product_name }}</span>
          </div>
          <div class="p-4 flex-1 flex flex-col">
            <div class="text-xs text-slate-500">{{ p.category?.category_name }}</div>
            <div class="font-semibold mt-0.5 mb-2">{{ p.product_name }}</div>
            <div class="mt-auto flex items-center justify-between">
              <div>
                <span class="font-bold">${{ p.after_discount }}</span>
                <span v-if="p.discount > 0" class="text-xs text-slate-400 line-through ml-1">${{ p.price }}</span>
              </div>
              <span v-if="p.discount > 0" class="text-xs bg-red-600 text-white px-2 py-0.5 rounded">-{{ p.discount }}%</span>
            </div>
          </div>
        </Link>
      </div>
    </section>
  </StoreLayout>
</template>
