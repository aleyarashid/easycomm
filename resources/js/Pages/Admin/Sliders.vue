<script setup>
import { ref, computed, watch } from 'vue';
import { useForm, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';

const props = defineProps({
  sliders: { type: Array, default: () => [] },
  trashed: { type: Array, default: () => [] },
});

const perPageOptions = [5, 10, 25, 50, 'all'];

const form = useForm({
  badge_text: '',
  title: '',
  subtitle: '',
  image: null,
  button_text: '',
  button_link: '',
  secondary_button_text: '',
  secondary_button_link: '',
  sort_order: 0,
  is_active: true,
  remarks: '',
});

const editing = ref(null);
const previewItem = ref(null);
const imagePreviewUrl = ref(null);
const fileInput = ref(null);
const confirmTrashId = ref(null);
const confirmForceId = ref(null);

const search = ref('');
const perPage = ref(5);
const page = ref(1);

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return props.sliders;
  return props.sliders.filter(
    (s) =>
      (s.title || '').toLowerCase().includes(term) ||
      (s.badge_text || '').toLowerCase().includes(term) ||
      (s.subtitle || '').toLowerCase().includes(term) ||
      (s.button_text || '').toLowerCase().includes(term) ||
      (s.button_link || '').toLowerCase().includes(term),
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

const onFileChange = (e) => {
  const file = e.target.files?.[0] || null;
  form.image = file;
  if (file) {
    imagePreviewUrl.value = URL.createObjectURL(file);
  }
};

const resetForm = () => {
  editing.value = null;
  form.badge_text = '';
  form.title = '';
  form.subtitle = '';
  form.image = null;
  form.button_text = '';
  form.button_link = '';
  form.secondary_button_text = '';
  form.secondary_button_link = '';
  form.sort_order = props.sliders.length + 1;
  form.is_active = true;
  form.remarks = '';
  form.clearErrors();
  imagePreviewUrl.value = null;
  if (fileInput.value) fileInput.value.value = '';
};

const startEdit = (s) => {
  editing.value = s;
  form.badge_text = s.badge_text || '';
  form.title = s.title || '';
  form.subtitle = s.subtitle || '';
  form.image = null;
  form.button_text = s.button_text || '';
  form.button_link = s.button_link || '';
  form.secondary_button_text = s.secondary_button_text || '';
  form.secondary_button_link = s.secondary_button_link || '';
  form.sort_order = Number(s.sort_order) || 0;
  form.is_active = Boolean(s.is_active);
  form.remarks = s.remarks || '';
  form.clearErrors();
  imagePreviewUrl.value = s.image ? `/storage/${s.image}` : null;
  if (fileInput.value) fileInput.value.value = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const submit = () => {
  if (editing.value) {
    form
      .transform((data) => ({ ...data, _method: 'put' }))
      .post(`/admin/sliders/${editing.value.id}`, {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => resetForm(),
      });
    return;
  }
  form.post('/admin/sliders', {
    forceFormData: true,
    preserveScroll: true,
    onSuccess: () => resetForm(),
  });
};

const moveToTrash = (id) => {
  router.delete(`/admin/sliders/${id}`, {
    preserveScroll: true,
    onFinish: () => (confirmTrashId.value = null),
  });
};

const restore = (id) => {
  router.post(`/admin/sliders/${id}/restore`, {}, { preserveScroll: true });
};

const forceDelete = (id) => {
  router.delete(`/admin/sliders/${id}/force`, {
    preserveScroll: true,
    onFinish: () => (confirmForceId.value = null),
  });
};
</script>

<template>
  <Head title="Homepage Sliders" />
  <AdminLayout>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold">Homepage Sliders & Banners</h1>
        <p class="text-sm text-slate-600 mt-0.5">Manage slider images, banner headlines, descriptions, CTA button labels, links, and display order.</p>
      </div>
      <Link href="/" class="px-3 py-1.5 rounded border bg-white text-sm hover:bg-slate-50">View Store</Link>
    </div>

    <form @submit.prevent="submit" class="bg-white rounded-xl border p-6 space-y-5 mb-8">
      <div class="flex items-center justify-between border-b pb-3">
        <h2 class="font-semibold text-lg">{{ editing ? `Edit Slide: ${editing.title}` : 'Add Homepage Slider' }}</h2>
        <button v-if="editing" type="button" @click="resetForm" class="text-xs text-slate-500 hover:underline">Cancel Editing</button>
      </div>

      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
        <div class="md:col-span-2">
          <label class="block font-medium mb-1">Banner Title <span class="text-red-500">*</span></label>
          <input v-model="form.title" type="text" maxlength="160" placeholder="e.g. Everyday essentials, curated to last." class="w-full border rounded px-3 py-2" />
          <div v-if="form.errors.title" class="text-xs text-red-600 mt-1">{{ form.errors.title }}</div>
        </div>

        <div>
          <label class="block font-medium mb-1">Badge / Eyebrow Text</label>
          <input v-model="form.badge_text" type="text" maxlength="80" placeholder="e.g. New Collection" class="w-full border rounded px-3 py-2" />
        </div>

        <div class="md:col-span-2 lg:col-span-3">
          <label class="block font-medium mb-1">Banner Content / Subtitle</label>
          <textarea v-model="form.subtitle" rows="2" maxlength="1000" placeholder="Short supporting copy shown beneath the headline..." class="w-full border rounded px-3 py-2"></textarea>
        </div>

        <div>
          <label class="block font-medium mb-1">Primary Button Text</label>
          <input v-model="form.button_text" type="text" maxlength="60" placeholder="e.g. Shop Catalog" class="w-full border rounded px-3 py-2" />
        </div>

        <div class="md:col-span-1 lg:col-span-2">
          <label class="block font-medium mb-1">Primary Button Link</label>
          <input v-model="form.button_link" type="text" maxlength="255" placeholder="/shop or https://example.com" class="w-full border rounded px-3 py-2 font-mono text-xs" />
          <div v-if="form.errors.button_link" class="text-xs text-red-600 mt-1">{{ form.errors.button_link }}</div>
        </div>

        <div>
          <label class="block font-medium mb-1">Secondary Button Text</label>
          <input v-model="form.secondary_button_text" type="text" maxlength="60" placeholder="e.g. About Us" class="w-full border rounded px-3 py-2" />
        </div>

        <div class="md:col-span-1 lg:col-span-2">
          <label class="block font-medium mb-1">Secondary Button Link</label>
          <input v-model="form.secondary_button_link" type="text" maxlength="255" placeholder="/about or https://example.com" class="w-full border rounded px-3 py-2 font-mono text-xs" />
          <div v-if="form.errors.secondary_button_link" class="text-xs text-red-600 mt-1">{{ form.errors.secondary_button_link }}</div>
        </div>

        <div>
          <label class="block font-medium mb-1">Slider Image</label>
          <input ref="fileInput" type="file" accept="image/*" @change="onFileChange" class="w-full border rounded px-2 py-1.5" />
          <p class="text-xs text-slate-500 mt-1">Recommended: wide banner (e.g. 1600&times;600px).</p>
          <div v-if="form.errors.image" class="text-xs text-red-600 mt-1">{{ form.errors.image }}</div>
        </div>

        <div>
          <label class="block font-medium mb-1">Sort Order</label>
          <input v-model.number="form.sort_order" type="number" min="0" max="9999" class="w-full border rounded px-3 py-2" />
        </div>

        <div>
          <label class="block font-medium mb-1">Remarks</label>
          <input v-model="form.remarks" type="text" maxlength="500" placeholder="Internal note..." class="w-full border rounded px-3 py-2" />
        </div>
      </div>

      <!-- Live Banner Preview -->
      <div class="relative rounded-xl overflow-hidden bg-gradient-to-br from-slate-900 to-blue-950 text-white min-h-[180px] flex items-center">
        <img v-if="imagePreviewUrl" :src="imagePreviewUrl" alt="Slider preview" class="absolute inset-0 w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/65 to-slate-900/35"></div>
        <div class="relative z-10 p-6 max-w-xl space-y-2">
          <div v-if="form.badge_text" class="inline-block text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded bg-white/15 border border-white/25">
            {{ form.badge_text }}
          </div>
          <div class="text-2xl font-bold leading-tight">{{ form.title || 'Banner headline preview' }}</div>
          <p class="text-sm text-slate-200 line-clamp-2">{{ form.subtitle || 'Banner description will appear here on your homepage slider.' }}</p>
          <div class="flex flex-wrap gap-2 pt-1 text-xs">
            <span v-if="form.button_text" class="px-3.5 py-1.5 rounded bg-blue-600 font-medium">{{ form.button_text }}</span>
            <span v-if="form.secondary_button_text" class="px-3.5 py-1.5 rounded border border-white/40">{{ form.secondary_button_text }}</span>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3">
        <label class="flex items-center gap-2 text-sm">
          <input v-model="form.is_active" type="checkbox" class="rounded" />
          <span>Active (visible on homepage slider)</span>
        </label>
        <div class="flex gap-2">
          <button v-if="editing" type="button" @click="resetForm" class="px-4 py-2 rounded border text-sm hover:bg-slate-50">Cancel</button>
          <button type="submit" :disabled="form.processing" class="px-5 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium disabled:opacity-60">
            {{ editing ? 'Update Slide' : 'Add Slide' }}
          </button>
        </div>
      </div>
    </form>

    <!-- Active Slider List -->
    <div class="bg-white rounded-xl border p-5 mb-8">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-2 text-sm">
          <span class="text-slate-600">Show</span>
          <select v-model="perPage" class="border rounded px-2 py-1 text-sm">
            <option v-for="opt in perPageOptions" :key="opt" :value="opt">{{ opt === 'all' ? 'All' : opt }}</option>
          </select>
          <span class="text-slate-600">entries</span>
        </div>
        <input v-model="search" type="search" placeholder="Live search sliders..." class="border rounded px-3 py-1.5 text-sm w-full sm:w-64" />
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <caption class="text-left font-semibold text-slate-700 pb-2">Home Slider Lists</caption>
          <thead class="bg-slate-50 text-left border-y">
            <tr>
              <th class="p-2.5 w-14">SL</th>
              <th class="p-2.5 w-28">Image</th>
              <th class="p-2.5">Banner Content</th>
              <th class="p-2.5">Buttons & Links</th>
              <th class="p-2.5 w-16">Order</th>
              <th class="p-2.5 w-24">Status</th>
              <th class="p-2.5 text-right w-36">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!paginated.length">
              <td colspan="7" class="p-6 text-center text-slate-500">No homepage sliders found.</td>
            </tr>
            <tr v-for="(s, idx) in paginated" :key="s.id" class="border-b last:border-b-0 hover:bg-slate-50 align-top">
              <td class="p-2.5 text-slate-500">{{ rowNumber(idx) }}</td>
              <td class="p-2.5">
                <div class="w-24 h-14 rounded bg-gradient-to-br from-slate-800 to-blue-950 overflow-hidden flex items-center justify-center text-[10px] text-slate-300">
                  <img v-if="s.image" :src="`/storage/${s.image}`" :alt="s.title" class="w-full h-full object-cover" />
                  <span v-else>Gradient</span>
                </div>
              </td>
              <td class="p-2.5 max-w-xs">
                <div v-if="s.badge_text" class="text-[11px] uppercase tracking-wider text-blue-700 font-semibold">{{ s.badge_text }}</div>
                <div class="font-semibold text-slate-900">{{ s.title }}</div>
                <div class="text-xs text-slate-500 line-clamp-2 mt-0.5">{{ s.subtitle || '—' }}</div>
              </td>
              <td class="p-2.5 text-xs space-y-1">
                <div v-if="s.button_text">
                  <span class="font-medium text-slate-800">{{ s.button_text }}</span>
                  <span class="font-mono text-slate-500 ml-1">{{ s.button_link || '—' }}</span>
                </div>
                <div v-if="s.secondary_button_text">
                  <span class="font-medium text-slate-700">{{ s.secondary_button_text }}</span>
                  <span class="font-mono text-slate-500 ml-1">{{ s.secondary_button_link || '—' }}</span>
                </div>
                <span v-if="!s.button_text && !s.secondary_button_text" class="text-slate-400">No buttons</span>
              </td>
              <td class="p-2.5 text-slate-600 font-mono">{{ s.sort_order }}</td>
              <td class="p-2.5">
                <span :class="['text-xs px-2 py-0.5 rounded font-medium', s.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700']">
                  {{ s.is_active ? 'Active' : 'Hidden' }}
                </span>
              </td>
              <td class="p-2.5">
                <div class="flex items-center justify-end gap-1.5">
                  <button type="button" title="Preview" @click="previewItem = s" class="p-1.5 rounded border hover:bg-slate-100 text-slate-700">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  </button>
                  <button type="button" title="Edit" @click="startEdit(s)" class="p-1.5 rounded border hover:bg-blue-50 text-blue-600">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <template v-if="confirmTrashId === s.id">
                    <button type="button" @click="moveToTrash(s.id)" class="px-2 py-1 text-xs rounded bg-red-600 text-white">Confirm</button>
                    <button type="button" @click="confirmTrashId = null" class="px-2 py-1 text-xs rounded border">Cancel</button>
                  </template>
                  <button v-else type="button" title="Move to Trash" @click="confirmTrashId = s.id" class="p-1.5 rounded border hover:bg-red-50 text-red-600">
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

    <!-- Trashed Sliders -->
    <div class="bg-white rounded-xl border p-5">
      <h2 class="font-semibold text-slate-800 mb-3">Trashed Sliders ({{ trashed.length }})</h2>
      <div v-if="!trashed.length" class="text-sm text-slate-500">Trash is empty.</div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 text-left border-y">
            <tr>
              <th class="p-2.5 w-14">SL</th>
              <th class="p-2.5">Banner Title</th>
              <th class="p-2.5">Primary Button</th>
              <th class="p-2.5">Remarks</th>
              <th class="p-2.5 text-right w-56">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(s, idx) in trashed" :key="s.id" class="border-b last:border-b-0">
              <td class="p-2.5 text-slate-500">{{ idx + 1 }}</td>
              <td class="p-2.5 font-medium">{{ s.title }}</td>
              <td class="p-2.5 text-xs">{{ s.button_text ? `${s.button_text} (${s.button_link || '—'})` : '—' }}</td>
              <td class="p-2.5 text-slate-600">{{ s.remarks || '—' }}</td>
              <td class="p-2.5">
                <div class="flex items-center justify-end gap-2">
                  <button type="button" @click="restore(s.id)" class="px-2.5 py-1 text-xs rounded bg-emerald-600 hover:bg-emerald-500 text-white">Restore</button>
                  <template v-if="confirmForceId === s.id">
                    <button type="button" @click="forceDelete(s.id)" class="px-2.5 py-1 text-xs rounded bg-red-600 text-white">Confirm</button>
                    <button type="button" @click="confirmForceId = null" class="px-2.5 py-1 text-xs rounded border">Cancel</button>
                  </template>
                  <button v-else type="button" @click="confirmForceId = s.id" class="px-2.5 py-1 text-xs rounded border border-red-300 text-red-600 hover:bg-red-50">Permanent Delete</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Preview Modal -->
    <div v-if="previewItem" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" @click.self="previewItem = null">
      <div class="bg-white rounded-xl max-w-2xl w-full overflow-hidden">
        <div class="relative bg-gradient-to-br from-slate-900 to-blue-950 text-white min-h-[240px] flex items-center">
          <img v-if="previewItem.image" :src="`/storage/${previewItem.image}`" :alt="previewItem.title" class="absolute inset-0 w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/65 to-slate-900/30"></div>
          <div class="relative z-10 p-8 max-w-xl space-y-3">
            <div v-if="previewItem.badge_text" class="inline-block text-xs uppercase tracking-wider px-2.5 py-0.5 rounded bg-white/15 border border-white/25">
              {{ previewItem.badge_text }}
            </div>
            <h3 class="text-3xl font-bold leading-tight">{{ previewItem.title }}</h3>
            <p class="text-sm text-slate-200">{{ previewItem.subtitle }}</p>
            <div class="flex flex-wrap gap-2 pt-1 text-sm">
              <span v-if="previewItem.button_text" class="px-4 py-2 rounded bg-blue-600 font-medium">{{ previewItem.button_text }}</span>
              <span v-if="previewItem.secondary_button_text" class="px-4 py-2 rounded border border-white/40">{{ previewItem.secondary_button_text }}</span>
            </div>
          </div>
        </div>
        <div class="p-5 text-sm space-y-1.5">
          <div><span class="text-slate-500">Primary Link:</span> <span class="font-mono">{{ previewItem.button_link || '—' }}</span></div>
          <div><span class="text-slate-500">Secondary Link:</span> <span class="font-mono">{{ previewItem.secondary_button_link || '—' }}</span></div>
          <div><span class="text-slate-500">Sort Order:</span> {{ previewItem.sort_order }} &middot; <span class="text-slate-500">Status:</span> {{ previewItem.is_active ? 'Active' : 'Hidden' }}</div>
          <div><span class="text-slate-500">Remarks:</span> {{ previewItem.remarks || '—' }}</div>
          <div class="pt-3 text-right">
            <button type="button" @click="previewItem = null" class="px-4 py-1.5 rounded bg-slate-900 text-white">Close</button>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
