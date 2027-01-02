<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue';
import { useForm, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';
import RichTextEditor from '@/Components/RichTextEditor.vue';
import { sanitizeHtml, stripHtml } from '@/utils/sanitizeHtml';
import { getProductImageUrl, getProductGallery } from '@/utils/productImage';

const props = defineProps({
  products: { type: Array, default: () => [] },
  categories: { type: Array, default: () => [] },
  subcategories: { type: Array, default: () => [] },
  genderGroups: { type: Array, default: () => [] },
  units: { type: Array, default: () => [] },
  discounts: { type: Array, default: () => [] },
});

const perPageOptions = [5, 10, 25, 50, 'all'];

const form = useForm({
  category_id: '',
  subcategory_id: '',
  gender_group_id: '',
  unit_id: '',
  discount_id: '',
  brand: '',
  product_name: '',
  price: 0,
  discount: 0,
  slug: '',
  sku: '',
  short_desp: '',
  long_desp: '',
  additional_info: '',
  preview: null,
  remove_preview: false,
  thumbnails: [],
  remove_thumbnail_ids: [],
  meta_title: '',
  meta_keywords: '',
  meta_description: '',
  og_title: '',
  og_description: '',
  og_image: null,
});

const MAX_THUMBNAILS = 6;
const editing = ref(null);
const previewProduct = ref(null);
const modalActiveImage = ref(null);
const confirmDeleteId = ref(null);
const previewImageUrl = ref(null);
const previewIsObjectUrl = ref(false);
const removePreview = ref(false);
const ogImageUrl = ref(null);
const ogIsObjectUrl = ref(false);
const previewInput = ref(null);
const ogInput = ref(null);
const thumbnailInput = ref(null);
const existingThumbnails = ref([]);
const removedThumbnailIds = ref([]);
const newThumbnails = ref([]);
const thumbnailClientError = ref('');
let thumbUid = 1;
const slugTouched = ref(false);

const activeExistingThumbnails = computed(() =>
  existingThumbnails.value.filter((t) => !removedThumbnailIds.value.includes(t.id)),
);
const totalThumbnailCount = computed(() => activeExistingThumbnails.value.length + newThumbnails.value.length);
const remainingThumbnailSlots = computed(() => Math.max(0, MAX_THUMBNAILS - totalThumbnailCount.value));
const thumbnailServerError = computed(() => {
  if (form.errors.thumbnails) return form.errors.thumbnails;
  const key = Object.keys(form.errors).find((k) => k.startsWith('thumbnails.'));
  return key ? form.errors[key] : '';
});
const modalGallery = computed(() => getProductGallery(previewProduct.value));

const revokeUrl = (url) => {
  if (url && String(url).startsWith('blob:')) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  }
};

const clearNewThumbnails = () => {
  newThumbnails.value.forEach((t) => revokeUrl(t.url));
  newThumbnails.value = [];
};

const openPreviewModal = (p) => {
  previewProduct.value = p;
  modalActiveImage.value = getProductImageUrl(p);
};

onBeforeUnmount(() => {
  if (previewIsObjectUrl.value) revokeUrl(previewImageUrl.value);
  if (ogIsObjectUrl.value) revokeUrl(ogImageUrl.value);
  clearNewThumbnails();
});

const search = ref('');
const perPage = ref(10);
const page = ref(1);

const filteredSubcategories = computed(() => {
  if (!form.category_id) return props.subcategories;
  return props.subcategories.filter((s) => Number(s.category_id) === Number(form.category_id));
});

const selectedDiscountRule = computed(() => {
  if (!form.discount_id) return null;
  return props.discounts.find((d) => Number(d.id) === Number(form.discount_id)) || null;
});

const isRuleLive = (d) => {
  if (!d || !d.is_active || d.deleted_at) return false;
  const today = new Date().toISOString().slice(0, 10);
  if (d.start_date && today < String(d.start_date).slice(0, 10)) return false;
  if (d.end_date && today > String(d.end_date).slice(0, 10)) return false;
  return true;
};

const livePriceSummary = computed(() => {
  const price = Math.max(0, Math.round(Number(form.price) || 0));
  const rule = selectedDiscountRule.value;
  if (rule) {
    if (!isRuleLive(rule)) return { finalPrice: price, percent: 0, note: `${rule.name} (inactive/outside dates)` };
    if (Number(rule.type) === 1) {
      const pct = Math.min(100, Math.max(0, Number(rule.value) || 0));
      return { finalPrice: Math.max(0, Math.round(price - (price * pct) / 100)), percent: Math.round(pct), note: `${rule.name} (${pct}% off)` };
    }
    const off = Math.min(price, Math.max(0, Number(rule.value) || 0));
    const pct = price > 0 ? Math.round((off / price) * 100) : 0;
    return { finalPrice: Math.max(0, Math.round(price - off)), percent: pct, note: `${rule.name} ($${rule.value} off)` };
  }
  const pct = Math.min(100, Math.max(0, Math.round(Number(form.discount) || 0)));
  return {
    finalPrice: Math.max(0, Math.round(price - (price * pct) / 100)),
    percent: pct,
    note: pct > 0 ? `Manual ${pct}% off` : 'No discount',
  };
});

const toSlug = (val) =>
  String(val || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

watch(
  () => form.product_name,
  (val) => {
    if (!editing.value && !slugTouched.value) {
      form.slug = toSlug(val);
    }
  },
);

watch(
  () => form.category_id,
  (val) => {
    if (form.subcategory_id && val) {
      const exists = props.subcategories.some(
        (s) => Number(s.id) === Number(form.subcategory_id) && Number(s.category_id) === Number(val),
      );
      if (!exists) form.subcategory_id = '';
    }
  },
);

const onPreviewFileChange = (e) => {
  const file = e.target.files?.[0] || null;
  if (previewIsObjectUrl.value) revokeUrl(previewImageUrl.value);
  form.preview = file;
  if (file) {
    removePreview.value = false;
    previewImageUrl.value = URL.createObjectURL(file);
    previewIsObjectUrl.value = true;
  } else {
    previewImageUrl.value = editing.value?.preview && !removePreview.value ? `/storage/${editing.value.preview}` : null;
    previewIsObjectUrl.value = false;
  }
};

const clearMainPreview = () => {
  if (previewIsObjectUrl.value) revokeUrl(previewImageUrl.value);
  form.preview = null;
  previewImageUrl.value = null;
  previewIsObjectUrl.value = false;
  if (previewInput.value) previewInput.value.value = '';
  if (editing.value?.preview) {
    removePreview.value = true;
  }
};

const undoClearMainPreview = () => {
  removePreview.value = false;
  if (editing.value?.preview) {
    previewImageUrl.value = `/storage/${editing.value.preview}`;
    previewIsObjectUrl.value = false;
  }
};

const onOgFileChange = (e) => {
  const file = e.target.files?.[0] || null;
  if (ogIsObjectUrl.value) revokeUrl(ogImageUrl.value);
  form.og_image = file;
  if (file) {
    ogImageUrl.value = URL.createObjectURL(file);
    ogIsObjectUrl.value = true;
  } else {
    ogImageUrl.value = editing.value?.og_image ? `/storage/${editing.value.og_image}` : null;
    ogIsObjectUrl.value = false;
  }
};

const triggerThumbnailPicker = () => {
  if (remainingThumbnailSlots.value <= 0) return;
  thumbnailInput.value?.click();
};

const onThumbnailFilesChange = (e) => {
  const files = Array.from(e.target.files || []);
  thumbnailClientError.value = '';
  if (!files.length) return;

  const allowedTypes = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']);
  const validFiles = files.filter((f) => allowedTypes.has(f.type));
  if (validFiles.length < files.length) {
    thumbnailClientError.value = 'Only JPG, PNG, GIF, or WebP images are allowed.';
  }

  const slots = remainingThumbnailSlots.value;
  if (slots <= 0) {
    thumbnailClientError.value = `Maximum of ${MAX_THUMBNAILS} thumbnail images reached.`;
    if (thumbnailInput.value) thumbnailInput.value.value = '';
    return;
  }

  if (validFiles.length > slots) {
    thumbnailClientError.value = `Each product can have at most ${MAX_THUMBNAILS} thumbnail images. Added the first ${slots}.`;
  }

  validFiles.slice(0, slots).forEach((file) => {
    newThumbnails.value.push({
      key: `new-${thumbUid++}`,
      file,
      url: URL.createObjectURL(file),
      name: file.name,
    });
  });

  if (thumbnailInput.value) thumbnailInput.value.value = '';
};

const removeNewThumbnail = (key) => {
  const idx = newThumbnails.value.findIndex((t) => t.key === key);
  if (idx === -1) return;
  revokeUrl(newThumbnails.value[idx].url);
  newThumbnails.value.splice(idx, 1);
  thumbnailClientError.value = '';
};

const toggleRemoveExistingThumbnail = (id) => {
  thumbnailClientError.value = '';
  if (removedThumbnailIds.value.includes(id)) {
    if (remainingThumbnailSlots.value <= 0) {
      thumbnailClientError.value = `Remove another thumbnail first to keep at most ${MAX_THUMBNAILS}.`;
      return;
    }
    removedThumbnailIds.value = removedThumbnailIds.value.filter((x) => x !== id);
  } else {
    removedThumbnailIds.value.push(id);
  }
};

const filteredProducts = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return props.products;
  return props.products.filter(
    (p) =>
      (p.product_name || '').toLowerCase().includes(term) ||
      (p.brand || '').toLowerCase().includes(term) ||
      (p.sku || '').toLowerCase().includes(term) ||
      (p.slug || '').toLowerCase().includes(term) ||
      (p.category?.category_name || '').toLowerCase().includes(term),
  );
});

const effectivePerPage = computed(() =>
  perPage.value === 'all' ? Math.max(1, filteredProducts.value.length) : Number(perPage.value),
);
const totalPages = computed(() => Math.max(1, Math.ceil(filteredProducts.value.length / effectivePerPage.value)));
const paginated = computed(() => {
  if (perPage.value === 'all') return filteredProducts.value;
  const start = (page.value - 1) * effectivePerPage.value;
  return filteredProducts.value.slice(start, start + effectivePerPage.value);
});
const rowNumber = (idx) => (perPage.value === 'all' ? idx + 1 : (page.value - 1) * effectivePerPage.value + idx + 1);

watch(search, () => (page.value = 1));
watch([perPage, () => filteredProducts.value.length], () => {
  if (page.value > totalPages.value) page.value = totalPages.value;
});

const resetForm = () => {
  editing.value = null;
  slugTouched.value = false;
  if (previewIsObjectUrl.value) revokeUrl(previewImageUrl.value);
  if (ogIsObjectUrl.value) revokeUrl(ogImageUrl.value);
  clearNewThumbnails();
  existingThumbnails.value = [];
  removedThumbnailIds.value = [];
  removePreview.value = false;
  thumbnailClientError.value = '';
  form.reset();
  form.clearErrors();
  previewImageUrl.value = null;
  previewIsObjectUrl.value = false;
  ogImageUrl.value = null;
  ogIsObjectUrl.value = false;
  if (previewInput.value) previewInput.value.value = '';
  if (ogInput.value) ogInput.value.value = '';
  if (thumbnailInput.value) thumbnailInput.value.value = '';
};

const startEdit = (p) => {
  if (previewIsObjectUrl.value) revokeUrl(previewImageUrl.value);
  if (ogIsObjectUrl.value) revokeUrl(ogImageUrl.value);
  clearNewThumbnails();
  editing.value = p;
  slugTouched.value = true;
  removePreview.value = false;
  existingThumbnails.value = Array.isArray(p.thumbnails) ? [...p.thumbnails] : [];
  removedThumbnailIds.value = [];
  thumbnailClientError.value = '';
  form.category_id = p.category_id || '';
  form.subcategory_id = p.subcategory_id || '';
  form.gender_group_id = p.gender_group_id || '';
  form.unit_id = p.unit_id || '';
  form.discount_id = p.discount_id || '';
  form.brand = p.brand || '';
  form.product_name = p.product_name || '';
  form.price = Number(p.price) || 0;
  form.discount = Number(p.discount) || 0;
  form.slug = p.slug || '';
  form.sku = p.sku || '';
  form.short_desp = p.short_desp || '';
  form.long_desp = p.long_desp || '';
  form.additional_info = p.additional_info || '';
  form.preview = null;
  form.remove_preview = false;
  form.thumbnails = [];
  form.remove_thumbnail_ids = [];
  form.meta_title = p.meta_title || '';
  form.meta_keywords = p.meta_keywords || '';
  form.meta_description = p.meta_description || '';
  form.og_title = p.og_title || '';
  form.og_description = p.og_description || '';
  form.og_image = null;
  form.clearErrors();
  previewImageUrl.value = p.preview ? `/storage/${p.preview}` : null;
  previewIsObjectUrl.value = false;
  ogImageUrl.value = p.og_image ? `/storage/${p.og_image}` : null;
  ogIsObjectUrl.value = false;
  if (previewInput.value) previewInput.value.value = '';
  if (ogInput.value) ogInput.value.value = '';
  if (thumbnailInput.value) thumbnailInput.value.value = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const submit = () => {
  const thumbFiles = newThumbnails.value.map((t) => t.file);
  if (editing.value) {
    form
      .transform((data) => ({
        ...data,
        thumbnails: thumbFiles,
        remove_thumbnail_ids: removedThumbnailIds.value,
        remove_preview: removePreview.value ? 1 : 0,
        _method: 'put',
      }))
      .post(`/admin/products/${editing.value.id}`, {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => resetForm(),
      });
    return;
  }
  form
    .transform((data) => ({
      ...data,
      thumbnails: thumbFiles,
      remove_thumbnail_ids: [],
      remove_preview: 0,
    }))
    .post('/admin/products', {
      forceFormData: true,
      preserveScroll: true,
      onSuccess: () => resetForm(),
    });
};

const deleteProduct = (id) => {
  router.delete(`/admin/products/${id}`, {
    preserveScroll: true,
    onFinish: () => (confirmDeleteId.value = null),
  });
};
</script>

<template>
  <Head title="Manage Products" />
  <AdminLayout>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold">Products</h1>
      <button v-if="editing" type="button" @click="resetForm" class="px-3 py-1.5 rounded border text-sm hover:bg-slate-100">
        Cancel Editing
      </button>
    </div>

    <form @submit.prevent="submit" class="bg-white rounded-xl border p-6 space-y-6 mb-8">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
        <h2 class="font-semibold text-lg">{{ editing ? `Edit Product: ${editing.product_name}` : 'Add New Product' }}</h2>
        <div class="text-sm bg-slate-50 border rounded-lg px-3 py-1.5">
          Final Price: <strong class="text-emerald-700">${{ livePriceSummary.finalPrice }}</strong>
          <span class="text-xs text-slate-500 ml-1">({{ livePriceSummary.note }})</span>
        </div>
      </div>

      <div class="grid md:grid-cols-3 lg:grid-cols-4 gap-4 text-sm">
        <div>
          <label class="block font-medium mb-1">Category <span class="text-red-500">*</span></label>
          <select v-model="form.category_id" class="w-full border rounded px-3 py-2">
            <option value="">Select Category</option>
            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.category_name }}</option>
          </select>
          <div v-if="form.errors.category_id" class="text-xs text-red-600 mt-1">{{ form.errors.category_id }}</div>
        </div>

        <div>
          <label class="block font-medium mb-1">Sub Category</label>
          <select v-model="form.subcategory_id" class="w-full border rounded px-3 py-2">
            <option value="">None</option>
            <option v-for="s in filteredSubcategories" :key="s.id" :value="s.id">{{ s.subcategory_name }}</option>
          </select>
        </div>

        <div>
          <label class="block font-medium mb-1">Gender Group</label>
          <select v-model="form.gender_group_id" class="w-full border rounded px-3 py-2">
            <option value="">None / General</option>
            <option v-for="g in genderGroups" :key="g.id" :value="g.id">{{ g.group_name }}</option>
          </select>
          <div v-if="form.errors.gender_group_id" class="text-xs text-red-600 mt-1">{{ form.errors.gender_group_id }}</div>
        </div>

        <div>
          <label class="block font-medium mb-1">Unit of Measure</label>
          <select v-model="form.unit_id" class="w-full border rounded px-3 py-2">
            <option value="">Select Unit</option>
            <option v-for="u in units" :key="u.id" :value="u.id">
              {{ u.unit_name }}{{ u.short_code ? ` (${u.short_code})` : '' }}
            </option>
          </select>
          <div v-if="form.errors.unit_id" class="text-xs text-red-600 mt-1">{{ form.errors.unit_id }}</div>
        </div>

        <div class="md:col-span-2">
          <label class="block font-medium mb-1">Product Name <span class="text-red-500">*</span></label>
          <input v-model="form.product_name" type="text" placeholder="e.g. Heavyweight Cotton Crew Tee" class="w-full border rounded px-3 py-2" />
          <div v-if="form.errors.product_name" class="text-xs text-red-600 mt-1">{{ form.errors.product_name }}</div>
        </div>

        <div>
          <label class="block font-medium mb-1">Brand</label>
          <input v-model="form.brand" type="text" placeholder="e.g. Northline" class="w-full border rounded px-3 py-2" />
        </div>

        <div>
          <label class="block font-medium mb-1">Price ($) <span class="text-red-500">*</span></label>
          <input v-model.number="form.price" type="number" min="0" class="w-full border rounded px-3 py-2" />
          <div v-if="form.errors.price" class="text-xs text-red-600 mt-1">{{ form.errors.price }}</div>
        </div>

        <div>
          <label class="block font-medium mb-1">Dynamic Discount Rule</label>
          <select v-model="form.discount_id" class="w-full border rounded px-3 py-2">
            <option value="">None (use manual %)</option>
            <option v-for="d in discounts" :key="d.id" :value="d.id">
              {{ d.name }} — {{ Number(d.type) === 1 ? `${d.value}%` : `$${d.value}` }} off
            </option>
          </select>
        </div>

        <div v-if="!form.discount_id">
          <label class="block font-medium mb-1">Manual Discount (%)</label>
          <input v-model.number="form.discount" type="number" min="0" max="100" class="w-full border rounded px-3 py-2" />
        </div>

        <div>
          <label class="block font-medium mb-1">Slug <span v-if="editing" class="text-red-500">*</span></label>
          <input v-model="form.slug" @input="slugTouched = true" type="text" placeholder="auto-generated-from-name" class="w-full border rounded px-3 py-2 font-mono text-xs" />
          <div v-if="form.errors.slug" class="text-xs text-red-600 mt-1">{{ form.errors.slug }}</div>
        </div>

        <div>
          <label class="block font-medium mb-1">SKU <span v-if="editing" class="text-red-500">*</span></label>
          <input v-model="form.sku" type="text" placeholder="auto-generated (e.g. APP-123456)" class="w-full border rounded px-3 py-2 font-mono text-xs uppercase" />
          <div v-if="form.errors.sku" class="text-xs text-red-600 mt-1">{{ form.errors.sku }}</div>
        </div>
      </div>

      <div class="grid md:grid-cols-2 gap-4 text-sm items-start">
        <div>
          <label class="block font-medium mb-1">Preview Image (Main)</label>
          <input ref="previewInput" type="file" accept="image/jpeg,image/png,image/gif,image/webp" @change="onPreviewFileChange" class="w-full border rounded px-2 py-1.5" />
          <div v-if="previewImageUrl" class="mt-2 flex items-start gap-2">
            <img :src="previewImageUrl" alt="Product Preview" class="h-28 w-40 object-cover rounded border" />
            <button type="button" @click="clearMainPreview" class="px-2 py-1 text-xs rounded border border-red-200 text-red-600 hover:bg-red-50">
              Remove
            </button>
          </div>
          <div v-else-if="removePreview" class="mt-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5 flex items-center justify-between gap-2">
            <span>Main preview will be removed on save (first thumbnail will be shown).</span>
            <button type="button" @click="undoClearMainPreview" class="underline font-medium shrink-0">Undo</button>
          </div>
          <p v-else class="mt-1 text-xs text-slate-500">Optional — if left blank, the first thumbnail image is displayed across the store.</p>
          <div v-if="form.errors.preview" class="text-xs text-red-600 mt-1">{{ form.errors.preview }}</div>
        </div>
        <div>
          <label class="block font-medium mb-1">Social / OG Image</label>
          <input ref="ogInput" type="file" accept="image/jpeg,image/png,image/gif,image/webp" @change="onOgFileChange" class="w-full border rounded px-2 py-1.5" />
          <div v-if="ogImageUrl" class="mt-2">
            <img :src="ogImageUrl" alt="OG Preview" class="h-28 w-48 object-cover rounded border" />
          </div>
          <div v-if="form.errors.og_image" class="text-xs text-red-600 mt-1">{{ form.errors.og_image }}</div>
        </div>
      </div>

      <div class="border rounded-xl p-4 bg-slate-50/70 space-y-3 text-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <label class="block font-semibold text-slate-800">Product Thumbnail Images (Up to 6)</label>
            <p class="text-xs text-slate-500">JPG, PNG, GIF, or WebP (max 4 MB each). Used for the product gallery and as the fallback if no main preview image is uploaded.</p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="text-xs font-medium px-2.5 py-1 rounded bg-white border text-slate-700">
              {{ totalThumbnailCount }} / {{ MAX_THUMBNAILS }} selected
            </span>
            <button
              type="button"
              :disabled="remainingThumbnailSlots <= 0"
              @click="triggerThumbnailPicker"
              class="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium disabled:opacity-40"
            >
              Add Thumbnails
            </button>
          </div>
        </div>

        <input
          ref="thumbnailInput"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/gif,image/webp"
          class="hidden"
          @change="onThumbnailFilesChange"
        />

        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          <div
            v-for="(thumb, idx) in existingThumbnails"
            :key="`existing-${thumb.id}`"
            class="relative aspect-square rounded-lg border bg-white overflow-hidden group"
          >
            <img
              :src="`/storage/${thumb.thumbnail}`"
              :alt="`Thumbnail ${idx + 1}`"
              :class="['w-full h-full object-cover transition', removedThumbnailIds.includes(thumb.id) ? 'opacity-30 grayscale' : '']"
            />
            <span class="absolute bottom-1 left-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-900/75 text-white">
              {{ removedThumbnailIds.includes(thumb.id) ? 'Removed' : `#${idx + 1}` }}
            </span>
            <button
              type="button"
              :title="removedThumbnailIds.includes(thumb.id) ? 'Undo remove' : 'Remove thumbnail'"
              @click="toggleRemoveExistingThumbnail(thumb.id)"
              :class="[
                'absolute top-1 right-1 px-1.5 py-0.5 rounded text-[11px] font-semibold shadow-sm',
                removedThumbnailIds.includes(thumb.id)
                  ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                  : 'bg-red-600 text-white hover:bg-red-500',
              ]"
            >
              {{ removedThumbnailIds.includes(thumb.id) ? 'Undo' : '×' }}
            </button>
          </div>

          <div
            v-for="(item, idx) in newThumbnails"
            :key="item.key"
            class="relative aspect-square rounded-lg border border-blue-300 bg-white overflow-hidden"
          >
            <img :src="item.url" :alt="item.name || `New thumbnail ${idx + 1}`" class="w-full h-full object-cover" />
            <span class="absolute bottom-1 left-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-blue-600/85 text-white">
              New
            </span>
            <button
              type="button"
              title="Remove selected image"
              @click="removeNewThumbnail(item.key)"
              class="absolute top-1 right-1 w-5 h-5 rounded bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center justify-center shadow-sm"
            >
              &times;
            </button>
          </div>

          <button
            v-for="slot in remainingThumbnailSlots"
            :key="`empty-${slot}`"
            type="button"
            @click="triggerThumbnailPicker"
            class="aspect-square rounded-lg border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/40 bg-white flex flex-col items-center justify-center text-slate-400 hover:text-blue-600 transition"
          >
            <svg class="w-5 h-5 mb-1" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            <span class="text-[11px] font-medium">Slot {{ totalThumbnailCount + slot }}</span>
          </button>
        </div>

        <div v-if="thumbnailClientError" class="text-xs text-red-600">{{ thumbnailClientError }}</div>
        <div v-if="thumbnailServerError" class="text-xs text-red-600">{{ thumbnailServerError }}</div>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium mb-1">Short Description <span class="text-red-500">*</span></label>
          <RichTextEditor id="product_short_desp" v-model="form.short_desp" placeholder="Brief summary shown on catalog cards and near the price..." min-height="140px" />
          <div v-if="form.errors.short_desp" class="text-xs text-red-600 mt-1">{{ form.errors.short_desp }}</div>
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Long Description</label>
          <RichTextEditor id="product_long_desp" v-model="form.long_desp" placeholder="Full product story, highlights, tables, images, and specifications..." min-height="220px" />
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Additional Info</label>
          <RichTextEditor id="product_additional_info" v-model="form.additional_info" placeholder="Care instructions, size chart table, dimensions, warranty, or box contents..." min-height="160px" />
        </div>
      </div>

      <div class="border-t pt-5">
        <h3 class="font-semibold text-sm text-slate-800 mb-3">SEO & Social Media Meta Tags</h3>
        <div class="grid md:grid-cols-2 gap-4 text-sm">
          <div>
            <label class="block font-medium mb-1">Meta Title</label>
            <input v-model="form.meta_title" type="text" maxlength="160" placeholder="Leave blank to use product name" class="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label class="block font-medium mb-1">Meta Keywords / Tags</label>
            <input v-model="form.meta_keywords" type="text" placeholder="cotton tee, menswear, organic" class="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label class="block font-medium mb-1">Meta Description</label>
            <textarea v-model="form.meta_description" rows="2" maxlength="1000" placeholder="Search snippet description..." class="w-full border rounded px-3 py-2"></textarea>
          </div>
          <div class="space-y-3">
            <div>
              <label class="block font-medium mb-1">Open Graph Title</label>
              <input v-model="form.og_title" type="text" maxlength="160" placeholder="Social share title..." class="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label class="block font-medium mb-1">Open Graph Description</label>
              <textarea v-model="form.og_description" rows="2" maxlength="1000" placeholder="Social share description..." class="w-full border rounded px-3 py-2"></textarea>
            </div>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-3 pt-2">
        <button type="submit" :disabled="form.processing" class="px-6 py-2.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium disabled:opacity-60">
          {{ editing ? 'Update Product' : 'Create Product' }}
        </button>
        <button v-if="editing" type="button" @click="resetForm" class="px-4 py-2.5 rounded border text-sm hover:bg-slate-50">
          Cancel
        </button>
      </div>
    </form>

    <div class="bg-white rounded-xl border p-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-2 text-sm">
          <span class="text-slate-600">Show</span>
          <select v-model="perPage" class="border rounded px-2 py-1 text-sm">
            <option v-for="opt in perPageOptions" :key="opt" :value="opt">{{ opt === 'all' ? 'All' : opt }}</option>
          </select>
          <span class="text-slate-600">entries</span>
        </div>
        <input v-model="search" type="search" placeholder="Search name, brand, SKU, category..." class="border rounded px-3 py-1.5 text-sm w-full sm:w-72" />
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <caption class="text-left font-semibold text-slate-700 pb-2">Product Catalog ({{ filteredProducts.length }})</caption>
          <thead class="bg-slate-50 text-left border-y">
            <tr>
              <th class="p-2.5 w-12">SL</th>
              <th class="p-2.5">Product</th>
              <th class="p-2.5">Category / Group</th>
              <th class="p-2.5">Unit</th>
              <th class="p-2.5">Price & Discount</th>
              <th class="p-2.5">Stock</th>
              <th class="p-2.5 text-right w-52">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!paginated.length">
              <td colspan="7" class="p-6 text-center text-slate-500">No products found.</td>
            </tr>
            <tr v-for="(p, idx) in paginated" :key="p.id" class="border-b last:border-b-0 hover:bg-slate-50">
              <td class="p-2.5 text-slate-500">{{ rowNumber(idx) }}</td>
              <td class="p-2.5">
                <div class="flex items-center gap-3">
                  <div class="w-12 h-10 rounded bg-slate-200 overflow-hidden shrink-0 flex items-center justify-center text-[10px] text-slate-500">
                    <img v-if="getProductImageUrl(p)" :src="getProductImageUrl(p)" :alt="p.product_name" class="w-full h-full object-cover" />
                    <span v-else>N/A</span>
                  </div>
                  <div class="min-w-0">
                    <div class="font-medium truncate">{{ p.product_name }}</div>
                    <div class="text-xs text-slate-500 font-mono">
                      {{ p.sku }}
                      <span v-if="p.brand">&middot; {{ p.brand }}</span>
                      <span v-if="p.thumbnails?.length" class="font-sans text-slate-400"> &middot; {{ p.thumbnails.length }}/{{ MAX_THUMBNAILS }} thumbs</span>
                    </div>
                  </div>
                </div>
              </td>
              <td class="p-2.5 text-xs">
                <div class="font-medium">{{ p.category?.category_name || '—' }}</div>
                <div class="text-slate-500">
                  {{ p.subcategory?.subcategory_name || '—' }}
                  <span v-if="p.gender_group?.group_name"> &middot; {{ p.gender_group.group_name }}</span>
                </div>
              </td>
              <td class="p-2.5 text-xs">{{ p.unit?.short_code || p.unit?.unit_name || '—' }}</td>
              <td class="p-2.5">
                <div class="font-semibold">${{ p.after_discount }}</div>
                <div v-if="p.discount > 0" class="text-xs text-red-600">
                  <span class="line-through text-slate-400 mr-1">${{ p.price }}</span>
                  -{{ p.discount }}%
                  <span v-if="p.discount_rule" class="text-slate-500">({{ p.discount_rule.name }})</span>
                </div>
              </td>
              <td class="p-2.5">{{ p.stock ?? 0 }}</td>
              <td class="p-2.5">
                <div class="flex items-center justify-end gap-1.5">
                  <Link :href="`/admin/products/${p.id}/inventory`" class="px-2 py-1 text-xs rounded border hover:bg-slate-100">Stock</Link>
                  <button type="button" title="Preview" @click="openPreviewModal(p)" class="p-1.5 rounded border hover:bg-slate-100 text-slate-700">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  </button>
                  <button type="button" title="Edit" @click="startEdit(p)" class="p-1.5 rounded border hover:bg-blue-50 text-blue-600">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <template v-if="confirmDeleteId === p.id">
                    <button type="button" @click="deleteProduct(p.id)" class="px-2 py-1 text-xs rounded bg-red-600 text-white">Confirm</button>
                    <button type="button" @click="confirmDeleteId = null" class="px-2 py-1 text-xs rounded border">Cancel</button>
                  </template>
                  <button v-else type="button" title="Delete" @click="confirmDeleteId = p.id" class="p-1.5 rounded border hover:bg-red-50 text-red-600">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 text-sm text-slate-600">
        <div>Showing {{ paginated.length }} of {{ filteredProducts.length }} products</div>
        <div v-if="perPage !== 'all' && totalPages > 1" class="flex items-center gap-1">
          <button type="button" :disabled="page <= 1" @click="page--" class="px-2.5 py-1 border rounded disabled:opacity-40">Prev</button>
          <button v-for="n in totalPages" :key="n" type="button" @click="page = n" :class="['px-2.5 py-1 border rounded', n === page ? 'bg-slate-900 text-white border-slate-900' : '']">{{ n }}</button>
          <button type="button" :disabled="page >= totalPages" @click="page++" class="px-2.5 py-1 border rounded disabled:opacity-40">Next</button>
        </div>
      </div>
    </div>

    <div v-if="previewProduct" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" @click.self="previewProduct = null">
      <div class="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 text-sm">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h3 class="text-xl font-bold">{{ previewProduct.product_name }}</h3>
            <div class="text-xs text-slate-500 font-mono mt-0.5">SKU: {{ previewProduct.sku }} &middot; Slug: {{ previewProduct.slug }}</div>
          </div>
          <button type="button" @click="previewProduct = null" class="text-slate-500 hover:text-slate-800 text-xl">&times;</button>
        </div>

        <div class="grid sm:grid-cols-2 gap-4">
          <div class="space-y-2">
            <div class="aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden flex items-center justify-center">
              <img v-if="modalActiveImage" :src="modalActiveImage" :alt="previewProduct.product_name" class="w-full h-full object-cover" />
              <span v-else class="text-slate-400">No image uploaded</span>
            </div>
            <div v-if="modalGallery.length > 1" class="grid grid-cols-6 gap-1.5">
              <button
                v-for="img in modalGallery"
                :key="img.path"
                type="button"
                @click="modalActiveImage = img.url"
                :class="[
                  'aspect-square rounded overflow-hidden border-2 transition',
                  modalActiveImage === img.url ? 'border-blue-600' : 'border-transparent hover:border-slate-300',
                ]"
              >
                <img :src="img.url" :alt="img.label" class="w-full h-full object-cover" />
              </button>
            </div>
          </div>
          <div class="space-y-1.5">
            <div><span class="text-slate-500">Category:</span> {{ previewProduct.category?.category_name || '—' }}</div>
            <div><span class="text-slate-500">Subcategory:</span> {{ previewProduct.subcategory?.subcategory_name || '—' }}</div>
            <div><span class="text-slate-500">Gender Group:</span> {{ previewProduct.gender_group?.group_name || '—' }}</div>
            <div><span class="text-slate-500">Brand:</span> {{ previewProduct.brand || '—' }}</div>
            <div><span class="text-slate-500">Unit:</span> {{ previewProduct.unit?.unit_name || '—' }}</div>
            <div>
              <span class="text-slate-500">Price:</span>
              <strong class="ml-1">${{ previewProduct.after_discount }}</strong>
              <span v-if="previewProduct.discount > 0" class="text-xs text-red-600 ml-1">(was ${{ previewProduct.price }}, -{{ previewProduct.discount }}%)</span>
            </div>
            <div><span class="text-slate-500">Discount Rule:</span> {{ previewProduct.discount_rule?.name || 'Manual / None' }}</div>
          </div>
        </div>

        <div>
          <h4 class="font-semibold mb-1">Short Description</h4>
          <div class="rich-content text-sm bg-slate-50 p-3 rounded border" v-html="sanitizeHtml(previewProduct.short_desp)"></div>
        </div>
        <div v-if="previewProduct.long_desp">
          <h4 class="font-semibold mb-1">Long Description</h4>
          <div class="rich-content text-sm bg-slate-50 p-3 rounded border" v-html="sanitizeHtml(previewProduct.long_desp)"></div>
        </div>
        <div v-if="previewProduct.additional_info">
          <h4 class="font-semibold mb-1">Additional Info</h4>
          <div class="rich-content text-sm bg-slate-50 p-3 rounded border" v-html="sanitizeHtml(previewProduct.additional_info)"></div>
        </div>
        <div class="border-t pt-3 space-y-1 text-xs text-slate-600">
          <div><strong>Meta Title:</strong> {{ previewProduct.meta_title || previewProduct.product_name }}</div>
          <div><strong>Meta Keywords:</strong> {{ previewProduct.meta_keywords || '—' }}</div>
          <div><strong>Meta Description:</strong> {{ previewProduct.meta_description || stripHtml(previewProduct.short_desp) }}</div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <Link :href="`/product/${previewProduct.slug}`" class="px-4 py-1.5 rounded border text-sm">Open Store Page</Link>
          <button type="button" @click="previewProduct = null" class="px-4 py-1.5 rounded bg-slate-900 text-white text-sm">Close</button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
