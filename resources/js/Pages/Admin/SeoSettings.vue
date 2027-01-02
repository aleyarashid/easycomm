<script setup>
import { ref, computed, watch } from 'vue';
import { useForm } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';
import RichTextEditor from '@/Components/RichTextEditor.vue';

const props = defineProps({
  settings: { type: Array, default: () => [] },
});

const activeKey = ref(props.settings[0]?.page_key || 'home');
const currentSetting = computed(() => props.settings.find((s) => s.page_key === activeKey.value) || null);
const ogPreviewUrl = ref(null);

const form = useForm({
  meta_title: '',
  meta_keywords: '',
  meta_description: '',
  og_title: '',
  og_description: '',
  og_image: null,
  content_html: '',
});

const loadCurrent = () => {
  const s = currentSetting.value;
  if (!s) return;
  form.meta_title = s.meta_title || '';
  form.meta_keywords = s.meta_keywords || '';
  form.meta_description = s.meta_description || '';
  form.og_title = s.og_title || '';
  form.og_description = s.og_description || '';
  form.og_image = null;
  form.content_html = s.content_html || '';
  form.clearErrors();
  ogPreviewUrl.value = s.og_image ? `/storage/${s.og_image}` : null;
};

watch(activeKey, loadCurrent, { immediate: true });
watch(() => props.settings, loadCurrent, { deep: true });

const onOgFileChange = (e) => {
  const file = e.target.files?.[0] || null;
  form.og_image = file;
  if (file) {
    ogPreviewUrl.value = URL.createObjectURL(file);
  }
};

const submit = () => {
  if (!currentSetting.value) return;
  form
    .transform((data) => ({ ...data, _method: 'put' }))
    .post(`/admin/seo-settings/${currentSetting.value.page_key}`, {
      forceFormData: true,
      preserveScroll: true,
    });
};
</script>

<template>
  <Head title="SEO & Page Meta" />
  <AdminLayout>
    <h1 class="text-2xl font-bold mb-2">SEO, Social Meta & Page Content</h1>
    <p class="text-sm text-slate-600 mb-6">Manage dynamic meta titles, keywords, descriptions, Open Graph tags, social preview images, and About Us page content.</p>

    <div class="flex flex-wrap gap-2 mb-6">
      <button
        v-for="s in settings"
        :key="s.page_key"
        type="button"
        @click="activeKey = s.page_key"
        :class="['px-4 py-2 rounded-lg text-sm font-medium border transition', activeKey === s.page_key ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 hover:bg-slate-100']"
      >
        {{ s.page_label }}
      </button>
    </div>

    <div v-if="currentSetting" class="grid lg:grid-cols-3 gap-6">
      <form @submit.prevent="submit" class="lg:col-span-2 bg-white rounded-xl border p-6 space-y-4">
        <h2 class="font-semibold text-lg">{{ currentSetting.page_label }} Settings</h2>

        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Meta Title</label>
            <input v-model="form.meta_title" type="text" maxlength="160" placeholder="SEO title tag..." class="w-full border rounded px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Meta Keywords / Tags</label>
            <input v-model="form.meta_keywords" type="text" placeholder="keyword1, keyword2, keyword3" class="w-full border rounded px-3 py-2 text-sm" />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Meta Description</label>
          <textarea v-model="form.meta_description" rows="2" maxlength="1000" placeholder="Search engine summary..." class="w-full border rounded px-3 py-2 text-sm"></textarea>
        </div>

        <div class="border-t pt-4 grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Open Graph Title</label>
            <input v-model="form.og_title" type="text" maxlength="160" placeholder="Social share title..." class="w-full border rounded px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Open Graph Image</label>
            <input type="file" accept="image/*" @change="onOgFileChange" class="w-full border rounded px-2 py-1.5 text-sm" />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Open Graph Description</label>
          <textarea v-model="form.og_description" rows="2" maxlength="1000" placeholder="Social share preview description..." class="w-full border rounded px-3 py-2 text-sm"></textarea>
        </div>

        <div v-if="activeKey === 'about'" class="border-t pt-4">
          <label class="block text-sm font-medium mb-2">About Us Page Content</label>
          <RichTextEditor v-model="form.content_html" placeholder="Write the About Us story..." min-height="220px" />
        </div>

        <div class="pt-2">
          <button type="submit" :disabled="form.processing" class="px-5 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium disabled:opacity-60">
            Save {{ currentSetting.page_label }} Settings
          </button>
        </div>
      </form>

      <div class="bg-white rounded-xl border p-5 h-fit space-y-4">
        <h3 class="font-semibold text-sm text-slate-700">Social Share Card Preview</h3>
        <div class="border rounded-lg overflow-hidden bg-slate-50">
          <div class="aspect-[1200/630] bg-slate-200 flex items-center justify-center overflow-hidden">
            <img v-if="ogPreviewUrl" :src="ogPreviewUrl" alt="OG Preview" class="w-full h-full object-cover" />
            <span v-else class="text-xs text-slate-500">No OG image uploaded</span>
          </div>
          <div class="p-3 space-y-1">
            <div class="text-[11px] uppercase tracking-wider text-slate-500">easycommerce.local</div>
            <div class="font-semibold text-sm text-slate-900 line-clamp-1">{{ form.og_title || form.meta_title || 'Page Title' }}</div>
            <div class="text-xs text-slate-600 line-clamp-2">{{ form.og_description || form.meta_description || 'Page description will appear here when shared on social media.' }}</div>
          </div>
        </div>
        <div class="border-t pt-3 space-y-1">
          <div class="text-xs font-semibold text-slate-600 mb-1">Search Engine Snippet</div>
          <div class="text-blue-700 text-sm font-medium line-clamp-1">{{ form.meta_title || 'Page Title' }}</div>
          <div class="text-xs text-emerald-700">/{{ activeKey === 'home' ? '' : activeKey }}</div>
          <div class="text-xs text-slate-600 line-clamp-2">{{ form.meta_description || 'Meta description snippet...' }}</div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
