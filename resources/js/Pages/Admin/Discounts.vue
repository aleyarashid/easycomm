<script setup>
import { ref, computed, watch } from 'vue';
import { useForm, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';

const props = defineProps({
  discounts: { type: Array, default: () => [] },
  trashed: { type: Array, default: () => [] },
  today: { type: String, default: '' },
});

const perPageOptions = [5, 10, 25, 50, 'all'];

const form = useForm({
  name: '',
  type: 1,
  value: 10,
  start_date: '',
  end_date: '',
  is_active: true,
  remarks: '',
});

const editing = ref(null);
const previewItem = ref(null);
const confirmTrashId = ref(null);
const confirmForceId = ref(null);

const search = ref('');
const perPage = ref(5);
const page = ref(1);

const ruleStatus = (d) => {
  if (!d.is_active) return { label: 'Paused', cls: 'bg-slate-200 text-slate-700' };
  const today = props.today || new Date().toISOString().slice(0, 10);
  if (d.start_date && today < d.start_date) return { label: 'Scheduled', cls: 'bg-blue-100 text-blue-700' };
  if (d.end_date && today > d.end_date) return { label: 'Expired', cls: 'bg-amber-100 text-amber-800' };
  return { label: 'Active', cls: 'bg-emerald-100 text-emerald-800' };
};

const formatValue = (d) => (Number(d.type) === 1 ? `${d.value}%` : `$${d.value}`);

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return props.discounts;
  return props.discounts.filter(
    (d) =>
      (d.name || '').toLowerCase().includes(term) ||
      (d.remarks || '').toLowerCase().includes(term) ||
      formatValue(d).toLowerCase().includes(term),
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
const showingFrom = computed(() =>
  !filtered.value.length ? 0 : perPage.value === 'all' ? 1 : (page.value - 1) * effectivePerPage.value + 1,
);
const showingTo = computed(() =>
  !filtered.value.length
    ? 0
    : perPage.value === 'all'
      ? filtered.value.length
      : Math.min(filtered.value.length, page.value * effectivePerPage.value),
);
const rowNumber = (idx) => (perPage.value === 'all' ? idx + 1 : (page.value - 1) * effectivePerPage.value + idx + 1);

watch(search, () => (page.value = 1));
watch([perPage, () => filtered.value.length], () => {
  if (page.value > totalPages.value) page.value = totalPages.value;
});

const resetForm = () => {
  editing.value = null;
  form.name = '';
  form.type = 1;
  form.value = 10;
  form.start_date = '';
  form.end_date = '';
  form.is_active = true;
  form.remarks = '';
  form.clearErrors();
};

const startEdit = (d) => {
  editing.value = d;
  form.name = d.name || '';
  form.type = Number(d.type) || 1;
  form.value = Number(d.value) || 0;
  form.start_date = d.start_date ? String(d.start_date).slice(0, 10) : '';
  form.end_date = d.end_date ? String(d.end_date).slice(0, 10) : '';
  form.is_active = Boolean(d.is_active);
  form.remarks = d.remarks || '';
  form.clearErrors();
};

const submit = () => {
  if (editing.value) {
    form.put(`/admin/discounts/${editing.value.id}`, {
      preserveScroll: true,
      onSuccess: () => resetForm(),
    });
    return;
  }
  form.post('/admin/discounts', {
    preserveScroll: true,
    onSuccess: () => resetForm(),
  });
};

const moveToTrash = (id) => {
  router.delete(`/admin/discounts/${id}`, {
    preserveScroll: true,
    onFinish: () => (confirmTrashId.value = null),
  });
};

const restore = (id) => {
  router.post(`/admin/discounts/${id}/restore`, {}, { preserveScroll: true });
};

const forceDelete = (id) => {
  router.delete(`/admin/discounts/${id}/force`, {
    preserveScroll: true,
    onFinish: () => (confirmForceId.value = null),
  });
};
</script>

<template>
  <Head title="Product Discounts" />
  <AdminLayout>
    <h1 class="text-2xl font-bold mb-6">Dynamic Product Discounts</h1>

    <div class="grid lg:grid-cols-3 gap-6 mb-8">
      <form @submit.prevent="submit" class="bg-white rounded-xl border p-5 space-y-4 h-fit">
        <div class="flex items-center justify-between">
          <h2 class="font-semibold">{{ editing ? `Edit Rule: ${editing.name}` : 'Add Discount Rule' }}</h2>
          <button v-if="editing" type="button" @click="resetForm" class="text-xs text-slate-500 hover:underline">Cancel</button>
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Rule Name <span class="text-red-500">*</span></label>
          <input v-model="form.name" type="text" placeholder="e.g. Summer Sale 15%" class="w-full border rounded px-3 py-2 text-sm" />
          <div v-if="form.errors.name" class="text-xs text-red-600 mt-1">{{ form.errors.name }}</div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-sm font-medium mb-1">Type</label>
            <select v-model.number="form.type" class="w-full border rounded px-3 py-2 text-sm">
              <option :value="1">Percentage (%)</option>
              <option :value="2">Flat Amount ($)</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Value <span class="text-red-500">*</span></label>
            <input v-model.number="form.value" type="number" min="1" :max="form.type === 1 ? 100 : undefined" class="w-full border rounded px-3 py-2 text-sm" />
            <div v-if="form.errors.value" class="text-xs text-red-600 mt-1">{{ form.errors.value }}</div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-sm font-medium mb-1">Start Date</label>
            <input v-model="form.start_date" type="date" class="w-full border rounded px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">End Date</label>
            <input v-model="form.end_date" type="date" class="w-full border rounded px-3 py-2 text-sm" />
            <div v-if="form.errors.end_date" class="text-xs text-red-600 mt-1">{{ form.errors.end_date }}</div>
          </div>
        </div>

        <label class="flex items-center gap-2 text-sm">
          <input v-model="form.is_active" type="checkbox" class="rounded" />
          <span>Rule is active (updating syncs linked product prices automatically)</span>
        </label>

        <div>
          <label class="block text-sm font-medium mb-1">Remarks</label>
          <textarea v-model="form.remarks" rows="2" placeholder="Optional campaign notes..." class="w-full border rounded px-3 py-2 text-sm"></textarea>
        </div>

        <button type="submit" :disabled="form.processing" class="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded text-sm font-medium disabled:opacity-60">
          {{ editing ? 'Update Discount Rule' : 'Create Discount Rule' }}
        </button>
      </form>

      <div class="lg:col-span-2 bg-white rounded-xl border p-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div class="flex items-center gap-2 text-sm">
            <span class="text-slate-600">Show</span>
            <select v-model="perPage" class="border rounded px-2 py-1 text-sm">
              <option v-for="opt in perPageOptions" :key="opt" :value="opt">{{ opt === 'all' ? 'All' : opt }}</option>
            </select>
            <span class="text-slate-600">entries</span>
          </div>
          <input v-model="search" type="search" placeholder="Live search discounts..." class="border rounded px-3 py-1.5 text-sm w-full sm:w-64" />
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <caption class="text-left font-semibold text-slate-700 pb-2">Discount Rules</caption>
            <thead class="bg-slate-50 text-left border-y">
              <tr>
                <th class="p-2.5 w-14">SL</th>
                <th class="p-2.5">Rule Name</th>
                <th class="p-2.5">Value</th>
                <th class="p-2.5">Window</th>
                <th class="p-2.5">Status</th>
                <th class="p-2.5 text-right w-36">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!paginated.length">
                <td colspan="6" class="p-6 text-center text-slate-500">No discount rules found.</td>
              </tr>
              <tr v-for="(d, idx) in paginated" :key="d.id" class="border-b last:border-b-0 hover:bg-slate-50">
                <td class="p-2.5 text-slate-500">{{ rowNumber(idx) }}</td>
                <td class="p-2.5 font-medium">{{ d.name }}</td>
                <td class="p-2.5 font-semibold text-red-600">{{ formatValue(d) }} off</td>
                <td class="p-2.5 text-xs text-slate-600">
                  {{ d.start_date ? String(d.start_date).slice(0, 10) : 'Any' }} &rarr; {{ d.end_date ? String(d.end_date).slice(0, 10) : 'No end' }}
                </td>
                <td class="p-2.5">
                  <span :class="['text-xs px-2 py-0.5 rounded font-medium', ruleStatus(d).cls]">{{ ruleStatus(d).label }}</span>
                </td>
                <td class="p-2.5">
                  <div class="flex items-center justify-end gap-1.5">
                    <button type="button" title="Preview" @click="previewItem = d" class="p-1.5 rounded border hover:bg-slate-100 text-slate-700">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    </button>
                    <button type="button" title="Edit" @click="startEdit(d)" class="p-1.5 rounded border hover:bg-blue-50 text-blue-600">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <template v-if="confirmTrashId === d.id">
                      <button type="button" @click="moveToTrash(d.id)" class="px-2 py-1 text-xs rounded bg-red-600 text-white">Confirm</button>
                      <button type="button" @click="confirmTrashId = null" class="px-2 py-1 text-xs rounded border">Cancel</button>
                    </template>
                    <button v-else type="button" title="Move to Trash" @click="confirmTrashId = d.id" class="p-1.5 rounded border hover:bg-red-50 text-red-600">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 text-sm text-slate-600">
          <div>Showing {{ showingFrom }} to {{ showingTo }} of {{ filtered.length }} entries</div>
          <div v-if="perPage !== 'all' && totalPages > 1" class="flex items-center gap-1">
            <button type="button" :disabled="page <= 1" @click="page--" class="px-2.5 py-1 border rounded disabled:opacity-40">Prev</button>
            <button v-for="n in totalPages" :key="n" type="button" @click="page = n" :class="['px-2.5 py-1 border rounded', n === page ? 'bg-slate-900 text-white border-slate-900' : '']">{{ n }}</button>
            <button type="button" :disabled="page >= totalPages" @click="page++" class="px-2.5 py-1 border rounded disabled:opacity-40">Next</button>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl border p-5">
      <h2 class="font-semibold text-slate-800 mb-3">Trashed Discounts ({{ trashed.length }})</h2>
      <div v-if="!trashed.length" class="text-sm text-slate-500">Trash is empty.</div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 text-left border-y">
            <tr>
              <th class="p-2.5 w-14">SL</th>
              <th class="p-2.5">Rule Name</th>
              <th class="p-2.5">Value</th>
              <th class="p-2.5">Remarks</th>
              <th class="p-2.5 text-right w-56">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(d, idx) in trashed" :key="d.id" class="border-b last:border-b-0">
              <td class="p-2.5 text-slate-500">{{ idx + 1 }}</td>
              <td class="p-2.5 font-medium">{{ d.name }}</td>
              <td class="p-2.5">{{ formatValue(d) }} off</td>
              <td class="p-2.5 text-slate-600">{{ d.remarks || '—' }}</td>
              <td class="p-2.5">
                <div class="flex items-center justify-end gap-2">
                  <button type="button" @click="restore(d.id)" class="px-2.5 py-1 text-xs rounded bg-emerald-600 hover:bg-emerald-500 text-white">Restore</button>
                  <template v-if="confirmForceId === d.id">
                    <button type="button" @click="forceDelete(d.id)" class="px-2.5 py-1 text-xs rounded bg-red-600 text-white">Confirm</button>
                    <button type="button" @click="confirmForceId = null" class="px-2.5 py-1 text-xs rounded border">Cancel</button>
                  </template>
                  <button v-else type="button" @click="confirmForceId = d.id" class="px-2.5 py-1 text-xs rounded border border-red-300 text-red-600 hover:bg-red-50">Permanent Delete</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="previewItem" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" @click.self="previewItem = null">
      <div class="bg-white rounded-xl max-w-md w-full p-6 space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold">Discount Details</h3>
          <button type="button" @click="previewItem = null" class="text-slate-500 hover:text-slate-800">&times;</button>
        </div>
        <div class="text-sm space-y-2">
          <div><span class="text-slate-500">Name:</span> <strong>{{ previewItem.name }}</strong></div>
          <div><span class="text-slate-500">Discount:</span> {{ formatValue(previewItem) }} off</div>
          <div><span class="text-slate-500">Window:</span> {{ previewItem.start_date ? String(previewItem.start_date).slice(0, 10) : 'Any' }} &rarr; {{ previewItem.end_date ? String(previewItem.end_date).slice(0, 10) : 'No end' }}</div>
          <div><span class="text-slate-500">Status:</span> {{ ruleStatus(previewItem).label }}</div>
          <div><span class="text-slate-500">Remarks:</span> {{ previewItem.remarks || '—' }}</div>
        </div>
        <div class="pt-2 text-right">
          <button type="button" @click="previewItem = null" class="px-4 py-1.5 rounded bg-slate-900 text-white text-sm">Close</button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
