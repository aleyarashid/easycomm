<script setup>
import { useForm, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';
defineProps({ faqs: Array });
const form = useForm({ question: '', answer: '' });
const submit = () => form.post('/admin/faqs', { onSuccess: () => form.reset() });
</script>

<template>
  <Head title="FAQs" />
  <AdminLayout>
    <h1 class="text-2xl font-bold mb-6">FAQs</h1>
    <div class="grid lg:grid-cols-3 gap-6 text-sm">
      <form @submit.prevent="submit" class="bg-white rounded-xl border p-4 space-y-3 h-fit">
        <input v-model="form.question" required placeholder="Question" class="w-full border rounded px-3 py-2" />
        <textarea v-model="form.answer" rows="3" required placeholder="Answer" class="w-full border rounded px-3 py-2" />
        <button type="submit" class="w-full bg-blue-600 text-white py-2 rounded">Add FAQ</button>
      </form>
      <div class="lg:col-span-2 bg-white rounded-xl border divide-y">
        <div v-for="f in faqs" :key="f.id" class="p-4 flex justify-between gap-4">
          <div><div class="font-semibold">{{ f.question }}</div><div class="text-slate-600 mt-1">{{ f.answer }}</div></div>
          <button @click="router.delete(`/admin/faqs/${f.id}`)" class="text-red-600 shrink-0">Delete</button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
