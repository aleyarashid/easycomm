<script setup>
import { computed, ref, watch } from 'vue';
import { useForm } from '@inertiajs/vue3';
import StoreLayout from '@/Layouts/StoreLayout.vue';
import SeoHead from '@/Components/SeoHead.vue';
import WishlistButton from '@/Components/WishlistButton.vue';
import { sanitizeHtml } from '@/utils/sanitizeHtml';
import { getProductGallery, getProductImageUrl } from '@/utils/productImage';

const props = defineProps({
  product: Object,
  inventories: Array,
  reviews: Array,
  related: Array,
  seo: { type: Object, default: () => ({}) },
});

const gallery = computed(() => getProductGallery(props.product));
const activeImageUrl = ref(gallery.value[0]?.url || null);

watch(
  () => [props.product?.id, props.product?.preview, props.product?.thumbnails],
  () => {
    activeImageUrl.value = gallery.value[0]?.url || null;
  },
  { deep: true },
);

const colors = computed(() => {
  const map = new Map();
  props.inventories.forEach((i) => i.color && map.set(i.color.id, i.color));
  return Array.from(map.values());
});

const selectedColor = ref(colors.value[0]?.id ?? null);
const availableSizes = computed(() =>
  props.inventories.filter((i) => i.color_id === selectedColor.value).map((i) => ({ ...i.size, qty: i.quantity })),
);
const form = useForm({
  product_id: props.product.id,
  color_id: selectedColor.value,
  size_id: availableSizes.value[0]?.id ?? null,
  quantity: 1,
});

const avgRating = computed(() => {
  if (!props.reviews?.length) return null;
  const total = props.reviews.reduce((sum, r) => sum + (Number(r.star) || 5), 0);
  return (total / props.reviews.length).toFixed(1);
});

const selectColor = (cid) => {
  selectedColor.value = cid;
  form.color_id = cid;
  form.size_id = availableSizes.value[0]?.id ?? null;
};

const addToCart = () => form.post('/cart');
</script>

<template>
  <SeoHead :seo="seo" :fallback-title="product.product_name" />
  <StoreLayout>
    <div class="max-w-7xl mx-auto px-4 py-8">
      <div class="grid md:grid-cols-2 gap-8 mb-10">
        <div class="space-y-3">
          <div class="bg-slate-800 rounded-xl aspect-[4/3] flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
            <img v-if="activeImageUrl" :src="activeImageUrl" :alt="product.product_name" class="w-full h-full object-cover" />
            <span v-else>{{ product.brand || product.product_name }}</span>
          </div>
          <div v-if="gallery.length > 1" class="grid grid-cols-6 sm:grid-cols-7 gap-2">
            <button
              v-for="img in gallery"
              :key="img.path"
              type="button"
              :aria-label="img.label"
              @click="activeImageUrl = img.url"
              :class="[
                'aspect-square rounded-lg overflow-hidden border-2 bg-slate-100 transition',
                activeImageUrl === img.url ? 'border-blue-600 ring-2 ring-blue-200' : 'border-slate-200 hover:border-slate-400',
              ]"
            >
              <img :src="img.url" :alt="img.label" class="w-full h-full object-cover" />
            </button>
          </div>
        </div>

        <div>
          <div class="text-xs uppercase text-slate-500">
            {{ product.category?.category_name }}
            <span v-if="product.subcategory?.subcategory_name"> &middot; {{ product.subcategory.subcategory_name }}</span>
            <span v-if="product.gender_group?.group_name"> &middot; {{ product.gender_group.group_name }}</span>
            <span v-if="product.brand"> &middot; {{ product.brand }}</span>
          </div>
          <h1 class="text-3xl font-bold mt-1">{{ product.product_name }}</h1>

          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-2">
            <span class="font-mono">SKU: {{ product.sku }}</span>
            <span v-if="product.unit">Unit: {{ product.unit.unit_name }}<span v-if="product.unit.short_code"> ({{ product.unit.short_code }})</span></span>
            <span v-if="avgRating" class="text-amber-600 font-medium">
              &#9733; {{ avgRating }} ({{ reviews.length }} review{{ reviews.length === 1 ? '' : 's' }})
            </span>
          </div>

          <div class="mt-4 flex flex-wrap items-center gap-3">
            <span class="text-2xl font-bold">${{ product.after_discount }}</span>
            <span v-if="product.unit?.short_code" class="text-sm text-slate-500">/ {{ product.unit.short_code }}</span>
            <span v-if="product.discount > 0" class="text-slate-400 line-through">${{ product.price }}</span>
            <span v-if="product.discount > 0" class="text-xs bg-red-600 text-white px-2 py-0.5 rounded">-{{ product.discount }}%</span>
            <span v-if="product.discount_rule?.name && product.discount > 0" class="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-medium">
              {{ product.discount_rule.name }}
            </span>
          </div>

          <div
            class="rich-content text-slate-600 mt-4"
            v-html="sanitizeHtml(product.short_desp)"
          ></div>

          <form @submit.prevent="addToCart" class="mt-6 bg-white rounded-xl border p-4 space-y-4">
            <div v-if="colors.length">
              <div class="text-xs font-semibold mb-2">Color</div>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="c in colors"
                  :key="c.id"
                  type="button"
                  @click="selectColor(c.id)"
                  :class="['px-3 py-1.5 rounded border text-sm flex items-center gap-2', selectedColor === c.id ? 'border-slate-900 bg-slate-100' : 'border-slate-200']"
                >
                  <span class="w-3.5 h-3.5 rounded-full border" :style="{ backgroundColor: c.color_code }"></span>
                  {{ c.color_name }}
                </button>
              </div>
            </div>

            <div v-if="availableSizes.length">
              <div class="text-xs font-semibold mb-2">Size</div>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="s in availableSizes"
                  :key="s.id"
                  type="button"
                  @click="form.size_id = s.id"
                  :class="['px-3 py-1.5 rounded border text-sm', form.size_id === s.id ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200']"
                >
                  {{ s.gender_group?.group_name ? `${s.gender_group.group_name} · ${s.size_name}` : s.size_name }} ({{ s.qty }})
                </button>
              </div>
            </div>

            <div class="flex gap-3 items-center">
              <input v-model.number="form.quantity" type="number" min="1" class="w-24 border rounded px-3 py-2" />
              <button type="submit" :disabled="form.processing" class="flex-1 bg-blue-600 hover:bg-blue-500 text-white rounded py-2 font-medium">
                Add to Cart
              </button>
              <WishlistButton :product-id="product.id" label />
            </div>
          </form>
        </div>
      </div>

      <div class="grid md:grid-cols-2 gap-6 mb-8">
        <div class="bg-white rounded-xl border p-6">
          <h2 class="font-bold text-lg mb-3">Description</h2>
          <div
            class="rich-content text-slate-600"
            v-html="sanitizeHtml(product.long_desp || product.short_desp)"
          ></div>
        </div>

        <div class="bg-white rounded-xl border p-6">
          <h2 class="font-bold text-lg mb-3">Additional Information</h2>
          <div
            v-if="product.additional_info"
            class="rich-content text-slate-600"
            v-html="sanitizeHtml(product.additional_info)"
          ></div>
          <p v-else class="text-sm text-slate-500">No additional specifications provided.</p>
        </div>
      </div>

      <div class="bg-white rounded-xl border p-6 mb-8">
        <h2 class="font-bold text-lg mb-3">
          Reviews ({{ reviews.length }})
          <span v-if="avgRating" class="text-sm font-normal text-amber-600 ml-2">&#9733; {{ avgRating }} average</span>
        </h2>
        <p v-if="!reviews.length" class="text-sm text-slate-500">No reviews yet.</p>
        <div v-for="r in reviews" :key="r.id" class="border-b py-3 last:border-b-0">
          <div class="flex justify-between text-sm">
            <strong>{{ r.user?.name || 'Customer' }}</strong>
            <span class="text-amber-500">{{ '★'.repeat(r.star || 5) }}</span>
          </div>
          <p class="text-sm text-slate-600 mt-1">{{ r.review }}</p>
          <div v-if="r.admin_reply" class="mt-2 ml-4 p-2.5 bg-blue-50 border border-blue-100 rounded text-xs text-blue-900">
            <strong>Store Reply:</strong> {{ r.admin_reply }}
          </div>
        </div>
      </div>

      <div v-if="related?.length">
        <h2 class="font-bold text-lg mb-4">Related Products</h2>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <Link
            v-for="rp in related"
            :key="rp.id"
            :href="`/product/${rp.slug}`"
            class="relative bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition"
          >
            <div class="absolute top-2 right-2 z-10">
              <WishlistButton :product-id="rp.id" />
            </div>
            <div class="aspect-[4/3] bg-slate-800 text-white flex items-center justify-center font-semibold">
              <img v-if="getProductImageUrl(rp)" :src="getProductImageUrl(rp)" :alt="rp.product_name" class="w-full h-full object-cover" />
              <span v-else>{{ rp.brand || rp.product_name }}</span>
            </div>
            <div class="p-3">
              <div class="font-semibold text-sm truncate">{{ rp.product_name }}</div>
              <div class="text-sm font-bold mt-1">${{ rp.after_discount }}</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  </StoreLayout>
</template>
