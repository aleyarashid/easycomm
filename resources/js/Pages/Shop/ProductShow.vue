<script setup>
import { computed, ref } from 'vue';
import { useForm } from '@inertiajs/vue3';
import StoreLayout from '@/Layouts/StoreLayout.vue';

const props = defineProps({ product: Object, inventories: Array, reviews: Array, related: Array });

const colors = computed(() => {
  const map = new Map();
  props.inventories.forEach((i) => i.color && map.set(i.color.id, i.color));
  return Array.from(map.values());
});

const selectedColor = ref(colors.value[0]?.id ?? null);
const availableSizes = computed(() =>
  props.inventories.filter((i) => i.color_id === selectedColor.value).map((i) => ({ ...i.size, qty: i.quantity }))
);
const form = useForm({
  product_id: props.product.id,
  color_id: selectedColor.value,
  size_id: availableSizes.value[0]?.id ?? null,
  quantity: 1,
});

const selectColor = (cid) => {
  selectedColor.value = cid;
  form.color_id = cid;
  form.size_id = availableSizes.value[0]?.id ?? null;
};

const addToCart = () => form.post('/cart');
</script>

<template>
  <Head :title="product.product_name" />
  <StoreLayout>
    <div class="max-w-7xl mx-auto px-4 py-8">
      <div class="grid md:grid-cols-2 gap-8 mb-10">
        <div class="bg-slate-800 rounded-xl aspect-[4/3] flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
          <img v-if="product.preview" :src="`/storage/${product.preview}`" :alt="product.product_name" class="w-full h-full object-cover" />
          <span v-else>{{ product.brand || product.product_name }}</span>
        </div>

        <div>
          <div class="text-xs uppercase text-slate-500">
            {{ product.category?.category_name }}
            <span v-if="product.gender_group?.group_name"> &middot; {{ product.gender_group.group_name }}</span>
            <span v-if="product.brand"> &middot; {{ product.brand }}</span>
          </div>
          <h1 class="text-3xl font-bold mt-1">{{ product.product_name }}</h1>
          <div class="mt-3 flex items-center gap-3">
            <span class="text-2xl font-bold">${{ product.after_discount }}</span>
            <span v-if="product.discount > 0" class="text-slate-400 line-through">${{ product.price }}</span>
            <span v-if="product.discount > 0" class="text-xs bg-red-600 text-white px-2 py-0.5 rounded">-{{ product.discount }}%</span>
          </div>
          <p class="text-slate-600 mt-4">{{ product.short_desp }}</p>

          <form @submit.prevent="addToCart" class="mt-6 bg-white rounded-xl border p-4 space-y-4">
            <div>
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

            <div>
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

            <div class="flex gap-3">
              <input v-model.number="form.quantity" type="number" min="1" class="w-24 border rounded px-3 py-2" />
              <button type="submit" :disabled="form.processing" class="flex-1 bg-blue-600 hover:bg-blue-500 text-white rounded py-2 font-medium">
                Add to Cart
              </button>
            </div>
          </form>
        </div>
      </div>

      <div class="bg-white rounded-xl border p-6 mb-8">
        <h2 class="font-bold text-lg mb-2">Description</h2>
        <p class="text-slate-600">{{ product.long_desp || product.short_desp }}</p>
      </div>

      <div class="bg-white rounded-xl border p-6">
        <h2 class="font-bold text-lg mb-3">Reviews ({{ reviews.length }})</h2>
        <p v-if="!reviews.length" class="text-sm text-slate-500">No reviews yet.</p>
        <div v-for="r in reviews" :key="r.id" class="border-b py-3 last:border-b-0">
          <div class="flex justify-between text-sm">
            <strong>{{ r.user?.name || 'Customer' }}</strong>
            <span class="text-amber-500">{{ '★'.repeat(r.star || 5) }}</span>
          </div>
          <p class="text-sm text-slate-600 mt-1">{{ r.review }}</p>
        </div>
      </div>
    </div>
  </StoreLayout>
</template>
