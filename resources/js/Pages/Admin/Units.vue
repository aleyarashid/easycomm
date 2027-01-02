<script setup>
import { ref, computed, watch } from 'vue';
import { useForm, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';

const props = defineProps({
  units: { type: Array, default: () => [] },
  trashed: { type: Array, default: () => [] },
});

const perPageOptions = [5, 10, 25, 50, 'all'];

const form = useForm({ unit_name: '', short_code: '', remarks: '' });
const editing = ref(null);
const previewItem = ref(null);
const confirmTrashId = ref(null);
const confirmForceId = ref(null);

const search = ref('');
const perPage = ref(5);
const page = ref(1);

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return props.units;
  return props.units.filter(
    (u) =>
      (u.unit_name || '').toLowerCase().includes(term) ||
      (u.short_code || '').toLowerCase().includes(term) ||
      (u.remarks || '').toLowerCase().includes(term),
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
  form.reset();
  form.clearErrors();
};

const startEdit = (unit) => {
  editing.value = unit;
  form.unit_name = unit.unit_name || '';
  form.short_code = unit.short_code || '';
  form.remarks = unit.remarks || '';
  form.clearErrors();
};

const submit = () => {
  if (editing.value) {
    form.put(`/admin/units/${editing.value.id}`, {
      preserveScroll: true,
      onSuccess: () => resetForm(),
    });
    return;
  }
  form.post('/admin/units', {
    preserveScroll: true,
    onSuccess: () => resetForm(),
  });
};

const moveToTrash = (id) => {
  router.delete(`/admin/units/${id}`, {
    preserveScroll: true,
    onFinish: () => (confirmTrashId.value = null),
  });
};

const restore = (id) => {
  router.post(`/admin/units/${id}/restore`, {}, { preserveScroll: true });
};

const forceDelete = (id) => {
  router.delete(`/admin/units/${id}/force`, {
    preserveScroll: true,
    onFinish: () => (confirmForceId.value = null),
  });
};
</script>

<template>
  <Head title="Units of Measure" />
  <AdminLayout>
    <h1 class="text-2xl font-bold mb-6">Units of Measure</h1>

    <div class="grid lg:grid-cols-3 gap-6 mb-8">
      <form @submit.prevent="submit" class="bg-white rounded-xl border p-5 space-y-4 h-fit">
        <div class="flex items-center justify-between">
          <h2 class="font-semibold">{{ editing ? `Edit Unit: ${editing.unit_name}` : 'Add Unit of Measure' }}</h2>
          <button v-if="editing" type="button" @click="resetForm" class="text-xs text-slate-500 hover:underline">Cancel</button>
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Unit Name <span class="text-red-500">*</span></label>
          <input v-model="form.unit_name" type="text" placeholder="e.g. Piece, Pair, Set, Kilogram" class="w-full border rounded px-3 py-2 text-sm" />
          <div v-if="form.errors.unit_name" class="text-xs text-red-600 mt-1">{{ form.errors.unit_name }}</div>
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Short Code</label>
          <input v-model="form.short_code" type="text" placeholder="e.g. pcs, pr, set, kg" class="w-full border rounded px-3 py-2 text-sm" />
          <div v-if="form.errors.short_code" class="text-xs text-red-600 mt-1">{{ form.errors.short_code }}</div>
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Remarks</label>
          <textarea v-model="form.remarks" rows="3" placeholder="Optional usage note..." class="w-full border rounded px-3 py-2 text-sm"></textarea>
        </div>

        <button type="submit" :disabled="form.processing" class="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded text-sm font-medium disabled:opacity-60">
          {{ editing ? 'Update Unit' : 'Add Unit' }}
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
          <input v-model="search" type="search" placeholder="Live search units..." class="border rounded px-3 py-1.5 text-sm w-full sm:w-64" />
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <caption class="text-left font-semibold text-slate-700 pb-2">Unit Lists</caption>
            <thead class="bg-slate-50 text-left border-y">
              <tr>
                <th class="p-2.5 w-16">SL No</th>
                <th class="p-2.5">Unit Name</th>
                <th class="p-2.5">Short Code</th>
                <th class="p-2.5">Remarks</th>
                <th class="p-2.5 text-right w-40">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!paginated.length">
                <td colspan="5" class="p-6 text-center text-slate-500">No units found.</td>
              </tr>
              <tr v-for="(u, idx) in paginated" :key="u.id" class="border-b last:border-b-0 hover:bg-slate-50">
                <td class="p-2.5 text-slate-500">{{ rowNumber(idx) }}</td>
                <td class="p-2.5 font-medium">{{ u.unit_name }}</td>
                <td class="p-2.5 font-mono text-xs text-slate-600">{{ u.short_code || '—' }}</td>
                <td class="p-2.5 text-slate-600 max-w-xs truncate">{{ u.remarks || '—' }}</td>
                <td class="p-2.5">
                  <div class="flex items-center justify-end gap-1.5">
                    <button type="button" title="Preview" @click="previewItem = u" class="p-1.5 rounded border hover:bg-slate-100 text-slate-700">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    </button>
                    <button type="button" title="Edit" @click="startEdit(u)" class="p-1.5 rounded border hover:bg-blue-50 text-blue-600">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <template v-if="confirmTrashId === u.id">
                      <button type="button" @click="moveToTrash(u.id)" class="px-2 py-1 text-xs rounded bg-red-600 text-white">Confirm</button>
                      <button type="button" @click="confirmTrashId = null" class="px-2 py-1 text-xs rounded border">Cancel</button>
                    </template>
                    <button v-else type="button" title="Move to Trash" @click="confirmTrashId = u.id" class="p-1.5 rounded border hover:bg-red-50 text-red-600">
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
      <h2 class="font-semibold text-slate-800 mb-3">Trashed Units ({{ trashed.length }})</h2>
      <div v-if="!trashed.length" class="text-sm text-slate-500">Trash is empty.</div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 text-left border-y">
            <tr>
              <th class="p-2.5 w-16">SL No</th>
              <th class="p-2.5">Unit Name</th>
              <th class="p-2.5">Short Code</th>
              <th class="p-2.5">Remarks</th>
              <th class="p-2.5 text-right w-56">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(u, idx) in trashed" :key="u.id" class="border-b last:border-b-0">
              <td class="p-2.5 text-slate-500">{{ idx + 1 }}</td>
              <td class="p-2.5 font-medium">{{ u.unit_name }}</td>
              <td class="p-2.5 font-mono text-xs text-slate-600">{{ u.short_code || '—' }}</td>
              <td class="p-2.5 text-slate-600">{{ u.remarks || '—' }}</td>
              <td class="p-2.5">
                <div class="flex items-center justify-end gap-2">
                  <button type="button" @click="restore(u.id)" class="px-2.5 py-1 text-xs rounded bg-emerald-600 hover:bg-emerald-500 text-white">Restore</button>
                  <template v-if="confirmForceId === u.id">
                    <button type="button" @click="forceDelete(u.id)" class="px-2.5 py-1 text-xs rounded bg-red-600 text-white">Confirm</button>
                    <button type="button" @click="confirmForceId = null" class="px-2.5 py-1 text-xs rounded border">Cancel</button>
                  </template>
                  <button v-else type="button" @click="confirmForceId = u.id" class="px-2.5 py-1 text-xs rounded border border-red-300 text-red-600 hover:bg-red-50">Permanent Delete</button>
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
          <h3 class="text-lg font-bold">Unit Details</h3>
          <button type="button" @click="previewItem = null" class="text-slate-500 hover:text-slate-800">&times;</button>
        </div>
        <div class="text-sm space-y-2">
          <div><span class="text-slate-500">Name:</span> <strong>{{ previewItem.unit_name }}</strong></div>
          <div><span class="text-slate-500">Short Code:</span> <span class="font-mono">{{ previewItem.short_code || '—' }}</span></div>
          <div><span class="text-slate-500">Remarks:</span> {{ previewItem.remarks || '—' }}</div>
        </div>
        <div class="pt-2 text-right">
          <button type="button" @click="previewItem = null" class="px-4 py-1.5 rounded bg-slate-900 text-white text-sm">Close</button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
