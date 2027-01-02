<script setup>
import StoreLayout from '@/Layouts/StoreLayout.vue';
import SeoHead from '@/Components/SeoHead.vue';
import { sanitizeHtml } from '@/utils/sanitizeHtml';

defineProps({
  page: { type: Object, default: null },
  seo: { type: Object, default: () => ({}) },
});
</script>

<template>
  <SeoHead :seo="seo" fallback-title="About Us — EasyCommerce" />
  <StoreLayout>
    <section class="bg-gradient-to-br from-slate-900 to-blue-950 text-white py-14">
      <div class="max-w-4xl mx-auto px-4">
        <div class="text-xs uppercase tracking-widest text-blue-300 mb-2">About Us</div>
        <h1 class="text-4xl font-bold mb-3">{{ seo?.og_title || page?.og_title || 'About EasyCommerce' }}</h1>
        <p class="text-slate-300 text-lg max-w-2xl">{{ seo?.description || page?.meta_description }}</p>
      </div>
    </section>

    <section class="max-w-4xl mx-auto px-4 py-12">
      <div class="bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
        <div
          v-if="page?.content_html"
          class="rich-content text-slate-700"
          v-html="sanitizeHtml(page.content_html)"
        ></div>
        <p v-else class="text-slate-600">
          EasyCommerce brings together thoughtfully selected everyday essentials with transparent pricing, real-time stock, and responsive customer support.
        </p>

        <div class="mt-8 pt-6 border-t flex flex-wrap gap-3">
          <Link href="/shop" class="px-5 py-2.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium">Browse Products</Link>
          <Link href="/faq" class="px-5 py-2.5 rounded border text-sm hover:bg-slate-50">Read FAQ</Link>
        </div>
      </div>
    </section>
  </StoreLayout>
</template>
