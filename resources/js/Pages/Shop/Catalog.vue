<script setup>
import { reactive } from 'vue';
import { router } from '@inertiajs/vue3';
import StoreLayout from '@/Layouts/StoreLayout.vue';
import SeoHead from '@/Components/SeoHead.vue';
import WishlistButton from '@/Components/WishlistButton.vue';
import { stripHtml } from '@/utils/sanitizeHtml';
import { getProductImageUrl } from '@/utils/productImage';

const props = defineProps({
  products: Array,
  categories: Array,
  genderGroups: Array,
  colors: Array,
  sizes: Array,
  filters: Object,
  seo: { type: Object, default: () => ({}) },
});
const form = reactive({
  q: props.filters.q || '',
  category_id: props.filters.category_id || '',
  gender_group_id: props.filters.gender_group_id || '',
  min: props.filters.min || '',
  max: props.filters.max || '',
  color_id: props.filters.color_id || '',
  size_id: props.filters.size_id || '',
  sort: props.filters.sort || '',
});
const apply = () => router.get('/shop', form, { preserveState: true });
const reset = () => router.get('/shop');
</script>

<template>
  <SeoHead :seo="seo" fallback-title="Shop — EasyCommerce" />
  <StoreLayout>
    <div class="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-4 gap-6">
      <form @submit.prevent="apply" class="bg-white rounded-xl border border-slate-200 p-4 space-y-3 h-fit text-sm">
        <div class="font-semibold">Filters</div>
        <input v-model="form.q" type="text" placeholder="Search..." class="w-full border rounded px-3 py-1.5" />
        <select v-model="form.category_id" class="w-full border rounded px-3 py-1.5">
          <option value="">All Categories</option>
          <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.category_name }}</option>
        </select>
        <select v-model="form.gender_group_id" class="w-full border rounded px-3 py-1.5">
          <option value="">All Gender Groups</option>
          <option v-for="g in genderGroups" :key="g.id" :value="g.id">{{ g.group_name }}</option>
        </select>
        <div class="grid grid-cols-2 gap-2">
          <input v-model="form.min" type="number" placeholder="Min $" class="border rounded px-2 py-1.5" />
          <input v-model="form.max" type="number" placeholder="Max $" class="border rounded px-2 py-1.5" />
        </div>
        <select v-model="form.color_id" class="w-full border rounded px-3 py-1.5">
          <option value="">Any Color</option>
          <option v-for="c in colors" :key="c.id" :value="c.id">{{ c.color_name }}</option>
        </select>
        <select v-model="form.size_id" class="w-full border rounded px-3 py-1.5">
          <option value="">Any Size</option>
          <option v-for="s in sizes" :key="s.id" :value="s.id">
            {{ s.gender_group?.group_name ? `${s.gender_group.group_name} — ${s.size_name}` : s.size_name }}
          </option>
        </select>
        <select v-model="form.sort" class="w-full border rounded px-3 py-1.5">
          <option value="">Newest</option>
          <option value="1">Price: Low to High</option>
          <option value="2">Price: High to Low</option>
          <option value="3">Name: A to Z</option>
          <option value="4">Name: Z to A</option>
        </select>
        <button type="submit" class="w-full bg-blue-600 text-white py-2 rounded">Apply</button>
        <button type="button" @click="reset" class="w-full border py-1.5 rounded">Reset</button>
      </form>

      <div class="lg:col-span-3">
        <div class="text-sm text-slate-500 mb-3">{{ products.length }} products</div>
        <div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          <Link v-for="p in products" :key="p.id" :href="`/product/${p.slug}`" class="relative bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition flex flex-col">
            <div class="absolute top-2.5 right-2.5 z-10">
              <WishlistButton :product-id="p.id" />
            </div>
            <div class="aspect-[4/3] bg-slate-800 text-white flex items-center justify-center font-semibold">
              <img v-if="getProductImageUrl(p)" :src="getProductImageUrl(p)" :alt="p.product_name" class="w-full h-full object-cover" />
              <span v-else>{{ p.brand || p.product_name }}</span>
            </div>
            <div class="p-4 flex-1 flex flex-col">
              <div class="text-xs text-slate-500">
                {{ p.category?.category_name }}
                <span v-if="p.gender_group?.group_name"> &middot; {{ p.gender_group.group_name }}</span>
              </div>
              <div class="font-semibold">{{ p.product_name }}</div>
              <div class="text-sm text-slate-500 truncate mt-1">{{ stripHtml(p.short_desp) }}</div>
              <div class="mt-auto pt-3 flex items-center justify-between">
                <div class="font-bold">
                  ${{ p.after_discount }}
                  <span v-if="p.unit?.short_code" class="text-xs text-slate-500 font-normal"> / {{ p.unit.short_code }}</span>
                  <span v-if="p.discount > 0" class="text-xs text-slate-400 line-through font-normal ml-1">${{ p.price }}</span>
                </div>
                <span v-if="p.discount > 0" class="text-xs bg-red-600 text-white px-2 py-0.5 rounded">-{{ p.discount }}%</span>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  </StoreLayout>
</template>
