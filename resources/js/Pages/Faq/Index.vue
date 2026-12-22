<script setup>
import StoreLayout from '@/Layouts/StoreLayout.vue';
defineProps({ faqs: Array });
</script>

<template>
  <Head title="FAQ" />
  <StoreLayout>
    <div class="max-w-3xl mx-auto px-4 py-10">
      <h1 class="text-2xl font-bold mb-6">Frequently Asked Questions</h1>
      <div class="space-y-3">
        <details v-for="faq in faqs" :key="faq.id" class="bg-white rounded-xl border p-4">
          <summary class="font-semibold cursor-pointer">{{ faq.question }}</summary>
          <p class="text-sm text-slate-600 mt-2">{{ faq.answer }}</p>
        </details>
      </div>
    </div>
  </StoreLayout>
</template>
