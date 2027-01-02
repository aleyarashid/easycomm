<script setup>
import { ref, computed, watch } from 'vue';
import { useForm, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';

const props = defineProps({
  reviews: { type: Array, default: () => [] },
});

const perPageOptions = [5, 10, 25, 50, 'all'];

const search = ref('');
const statusFilter = ref('all');
const starFilter = ref('all');
const perPage = ref(10);
const page = ref(1);

const editing = ref(null);
const previewItem = ref(null);
const confirmDeleteId = ref(null);

const form = useForm({
  star: 5,
  review: '',
  is_approved: true,
  admin_reply: '',
});

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase();
  return props.reviews.filter((r) => {
    if (statusFilter.value === 'approved' && !r.is_approved) return false;
    if (statusFilter.value === 'hidden' && r.is_approved) return false;
    if (starFilter.value !== 'all' && Number(r.star) !== Number(starFilter.value)) return false;
    if (!term) return true;
    return (
      (r.product?.product_name || '').toLowerCase().includes(term) ||
      (r.user?.name || '').toLowerCase().includes(term) ||
      (r.review || '').toLowerCase().includes(term)
    );
  });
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

watch([search, statusFilter, starFilter], () => (page.value = 1));
watch([perPage, () => filtered.value.length], () => {
  if (page.value > totalPages.value) page.value = totalPages.value;
});

const openEdit = (r) => {
  editing.value = r;
  form.star = Number(r.star) || 5;
  form.review = r.review || '';
  form.is_approved = Boolean(r.is_approved);
  form.admin_reply = r.admin_reply || '';
  form.clearErrors();
};

const submitEdit = () => {
  if (!editing.value) return;
  form.put(`/admin/reviews/${editing.value.id}`, {
    preserveScroll: true,
    onSuccess: () => (editing.value = null),
  });
};

const toggleApproval = (id) => {
  router.patch(`/admin/reviews/${id}/toggle`, {}, { preserveScroll: true });
};

const removeReview = (id) => {
  router.delete(`/admin/reviews/${id}`, {
    preserveScroll: true,
    onFinish: () => (confirmDeleteId.value = null),
  });
};
</script>

<template>
  <Head title="Reviews Management" />
  <AdminLayout>
    <h1 class="text-2xl font-bold mb-6">Customer Reviews</h1>

    <div class="bg-white rounded-xl border p-5">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div class="flex flex-wrap items-center gap-2 text-sm">
          <select v-model="perPage" class="border rounded px-2 py-1.5">
            <option v-for="opt in perPageOptions" :key="opt" :value="opt">{{ opt === 'all' ? 'All' : `${opt} / page` }}</option>
          </select>
          <select v-model="statusFilter" class="border rounded px-2 py-1.5">
            <option value="all">All Status</option>
            <option value="approved">Approved</option>
            <option value="hidden">Hidden</option>
          </select>
          <select v-model="starFilter" class="border rounded px-2 py-1.5">
            <option value="all">All Ratings</option>
            <option v-for="n in [5, 4, 3, 2, 1]" :key="n" :value="n">{{ n }} Stars</option>
          </select>
        </div>
        <input v-model="search" type="search" placeholder="Search product, customer, or review..." class="border rounded px-3 py-1.5 text-sm w-full md:w-72" />
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <caption class="text-left font-semibold text-slate-700 pb-2">Review Moderation Queue</caption>
          <thead class="bg-slate-50 text-left border-y">
            <tr>
              <th class="p-2.5 w-14">SL</th>
              <th class="p-2.5">Product</th>
              <th class="p-2.5">Customer</th>
              <th class="p-2.5">Rating</th>
              <th class="p-2.5">Review</th>
              <th class="p-2.5">Status</th>
              <th class="p-2.5 text-right w-48">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!paginated.length">
              <td colspan="7" class="p-6 text-center text-slate-500">No reviews match your filters.</td>
            </tr>
            <tr v-for="(r, idx) in paginated" :key="r.id" class="border-b last:border-b-0 hover:bg-slate-50 align-top">
              <td class="p-2.5 text-slate-500">{{ rowNumber(idx) }}</td>
              <td class="p-2.5 font-medium">
                <Link v-if="r.product" :href="`/product/${r.product.slug}`" class="text-blue-600 hover:underline">{{ r.product.product_name }}</Link>
                <span v-else class="text-slate-400">Deleted product</span>
              </td>
              <td class="p-2.5">
                <div>{{ r.user?.name || 'Customer' }}</div>
                <div class="text-xs text-slate-500">{{ r.user?.email }}</div>
              </td>
              <td class="p-2.5 text-amber-500 whitespace-nowrap">{{ '★'.repeat(r.star || 5) }}</td>
              <td class="p-2.5 max-w-sm">
                <p class="text-slate-700 line-clamp-2">{{ r.review }}</p>
                <p v-if="r.admin_reply" class="text-xs text-blue-700 mt-1">Reply: {{ r.admin_reply }}</p>
              </td>
              <td class="p-2.5">
                <button
                  type="button"
                  @click="toggleApproval(r.id)"
                  :class="['text-xs px-2 py-0.5 rounded font-medium', r.is_approved ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700']"
                >
                  {{ r.is_approved ? 'Approved' : 'Hidden' }}
                </button>
              </td>
              <td class="p-2.5">
                <div class="flex items-center justify-end gap-1.5">
                  <button type="button" title="Preview" @click="previewItem = r" class="p-1.5 rounded border hover:bg-slate-100 text-slate-700">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  </button>
                  <button type="button" title="Edit / Reply" @click="openEdit(r)" class="p-1.5 rounded border hover:bg-blue-50 text-blue-600">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <template v-if="confirmDeleteId === r.id">
                    <button type="button" @click="removeReview(r.id)" class="px-2 py-1 text-xs rounded bg-red-600 text-white">Confirm</button>
                    <button type="button" @click="confirmDeleteId = null" class="px-2 py-1 text-xs rounded border">Cancel</button>
                  </template>
                  <button v-else type="button" title="Delete Review" @click="confirmDeleteId = r.id" class="p-1.5 rounded border hover:bg-red-50 text-red-600">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 text-sm text-slate-600">
        <div>Showing {{ paginated.length }} of {{ filtered.length }} reviews</div>
        <div v-if="perPage !== 'all' && totalPages > 1" class="flex items-center gap-1">
          <button type="button" :disabled="page <= 1" @click="page--" class="px-2.5 py-1 border rounded disabled:opacity-40">Prev</button>
          <button v-for="n in totalPages" :key="n" type="button" @click="page = n" :class="['px-2.5 py-1 border rounded', n === page ? 'bg-slate-900 text-white border-slate-900' : '']">{{ n }}</button>
          <button type="button" :disabled="page >= totalPages" @click="page++" class="px-2.5 py-1 border rounded disabled:opacity-40">Next</button>
        </div>
      </div>
    </div>

    <div v-if="editing" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" @click.self="editing = null">
      <form @submit.prevent="submitEdit" class="bg-white rounded-xl max-w-lg w-full p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold">Moderate & Reply</h3>
          <button type="button" @click="editing = null" class="text-slate-500 hover:text-slate-800">&times;</button>
        </div>
        <div class="text-xs text-slate-500">{{ editing.product?.product_name }} — by {{ editing.user?.name }}</div>

        <div>
          <label class="block text-sm font-medium mb-1">Rating</label>
          <select v-model.number="form.star" class="w-full border rounded px-3 py-2 text-sm">
            <option v-for="n in [5, 4, 3, 2, 1]" :key="n" :value="n">{{ n }} Star{{ n > 1 ? 's' : '' }}</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Customer Review</label>
          <textarea v-model="form.review" rows="3" class="w-full border rounded px-3 py-2 text-sm"></textarea>
          <div v-if="form.errors.review" class="text-xs text-red-600 mt-1">{{ form.errors.review }}</div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Admin Reply (public)</label>
          <textarea v-model="form.admin_reply" rows="3" placeholder="Thank the customer or address their feedback..." class="w-full border rounded px-3 py-2 text-sm"></textarea>
        </div>
        <label class="flex items-center gap-2 text-sm">
          <input v-model="form.is_approved" type="checkbox" class="rounded" />
          <span>Approved (visible on product page)</span>
        </label>

        <div class="flex justify-end gap-2 pt-2">
          <button type="button" @click="editing = null" class="px-4 py-1.5 rounded border text-sm">Cancel</button>
          <button type="submit" :disabled="form.processing" class="px-4 py-1.5 rounded bg-blue-600 text-white text-sm">Save Changes</button>
        </div>
      </form>
    </div>

    <div v-if="previewItem" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" @click.self="previewItem = null">
      <div class="bg-white rounded-xl max-w-md w-full p-6 space-y-3 text-sm">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold">Review Details</h3>
          <button type="button" @click="previewItem = null" class="text-slate-500 hover:text-slate-800">&times;</button>
        </div>
        <div><span class="text-slate-500">Product:</span> <strong>{{ previewItem.product?.product_name }}</strong></div>
        <div><span class="text-slate-500">Customer:</span> {{ previewItem.user?.name }} ({{ previewItem.user?.email }})</div>
        <div><span class="text-slate-500">Rating:</span> <span class="text-amber-500">{{ '★'.repeat(previewItem.star || 5) }}</span></div>
        <div class="p-3 bg-slate-50 rounded border">{{ previewItem.review }}</div>
        <div v-if="previewItem.admin_reply" class="p-3 bg-blue-50 rounded border border-blue-200 text-blue-900">
          <div class="text-xs font-semibold mb-1">Admin Reply</div>
          {{ previewItem.admin_reply }}
        </div>
        <div class="pt-2 text-right">
          <button type="button" @click="previewItem = null" class="px-4 py-1.5 rounded bg-slate-900 text-white">Close</button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
