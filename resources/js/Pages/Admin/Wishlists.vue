<script setup>
import { ref, computed, watch } from 'vue';
import { router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';

const props = defineProps({
  wishlists: { type: Array, default: () => [] },
  popular: { type: Array, default: () => [] },
});

const perPageOptions = [5, 10, 25, 50, 'all'];
const search = ref('');
const perPage = ref(10);
const page = ref(1);

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return props.wishlists;
  return props.wishlists.filter(
    (w) =>
      (w.user?.name || '').toLowerCase().includes(term) ||
      (w.user?.email || '').toLowerCase().includes(term) ||
      (w.product?.product_name || '').toLowerCase().includes(term),
  );
});

const effectivePerPage = computed(() =>
  perPage.value === 'all' ? Math.max(1, filtered.value.length) : Number(perPage.value),
);
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / effectivePerPage.value)));
const paginated = computed(() => {
  if (perPage.value === 'all') return filtered.value;
  const start = (page.value - 1) * effectivePerPage.value;
  return filtered.value.slice(start, start + effectivePerPage.value);
});
const rowNumber = (idx) => (perPage.value === 'all' ? idx + 1 : (page.value - 1) * effectivePerPage.value + idx + 1);

watch(search, () => (page.value = 1));

const removeEntry = (id) => {
  router.delete(`/admin/wishlists/${id}`, { preserveScroll: true });
};
</script>

<template>
  <Head title="Wishlists" />
  <AdminLayout>
    <h1 class="text-2xl font-bold mb-6">Customer Wishlists</h1>

    <div class="bg-white rounded-xl border p-5 mb-6">
      <h2 class="font-semibold mb-3">Most Wishlisted Products</h2>
      <div v-if="!popular.length" class="text-sm text-slate-500">No wishlist saves yet.</div>
      <div v-else class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div v-for="item in popular" :key="item.product_id" class="border rounded-lg p-3 flex items-center justify-between gap-2 text-sm">
          <div class="min-w-0">
            <Link v-if="item.product" :href="`/product/${item.product.slug}`" class="font-medium text-blue-600 hover:underline block truncate">
              {{ item.product.product_name }}
            </Link>
            <div class="text-xs text-slate-500">${{ item.product?.after_discount ?? 0 }}</div>
          </div>
          <span class="bg-rose-100 text-rose-700 text-xs font-semibold px-2 py-0.5 rounded shrink-0">{{ item.saves }} saved</span>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl border p-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-2 text-sm">
          <span class="text-slate-600">Show</span>
          <select v-model="perPage" class="border rounded px-2 py-1 text-sm">
            <option v-for="opt in perPageOptions" :key="opt" :value="opt">{{ opt === 'all' ? 'All' : opt }}</option>
          </select>
        </div>
        <input v-model="search" type="search" placeholder="Search customer or product..." class="border rounded px-3 py-1.5 text-sm w-full sm:w-64" />
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <caption class="text-left font-semibold text-slate-700 pb-2">Saved Wishlist Entries</caption>
          <thead class="bg-slate-50 text-left border-y">
            <tr>
              <th class="p-2.5 w-14">SL</th>
              <th class="p-2.5">Customer</th>
              <th class="p-2.5">Product</th>
              <th class="p-2.5">Price</th>
              <th class="p-2.5 text-right w-28">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!paginated.length">
              <td colspan="5" class="p-6 text-center text-slate-500">No wishlist entries found.</td>
            </tr>
            <tr v-for="(w, idx) in paginated" :key="w.id" class="border-b last:border-b-0 hover:bg-slate-50">
              <td class="p-2.5 text-slate-500">{{ rowNumber(idx) }}</td>
              <td class="p-2.5">
                <div class="font-medium">{{ w.user?.name || 'Customer' }}</div>
                <div class="text-xs text-slate-500">{{ w.user?.email }}</div>
              </td>
              <td class="p-2.5">
                <Link v-if="w.product" :href="`/product/${w.product.slug}`" class="text-blue-600 hover:underline">{{ w.product.product_name }}</Link>
                <span v-else class="text-slate-400">Deleted product</span>
              </td>
              <td class="p-2.5 font-medium">
                ${{ w.product?.after_discount ?? 0 }}
                <span v-if="w.product?.discount > 0" class="text-xs text-slate-400 line-through ml-1">${{ w.product.price }}</span>
              </td>
              <td class="p-2.5 text-right">
                <button type="button" @click="removeEntry(w.id)" class="px-2.5 py-1 text-xs rounded border border-red-300 text-red-600 hover:bg-red-50">Remove</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="perPage !== 'all' && totalPages > 1" class="flex justify-end gap-1 mt-4 text-sm">
        <button type="button" :disabled="page <= 1" @click="page--" class="px-2.5 py-1 border rounded disabled:opacity-40">Prev</button>
        <button v-for="n in totalPages" :key="n" type="button" @click="page = n" :class="['px-2.5 py-1 border rounded', n === page ? 'bg-slate-900 text-white border-slate-900' : '']">{{ n }}</button>
        <button type="button" :disabled="page >= totalPages" @click="page++" class="px-2.5 py-1 border rounded disabled:opacity-40">Next</button>
      </div>
    </div>
  </AdminLayout>
</template>
