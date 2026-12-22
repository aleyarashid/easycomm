<script setup>
import { useForm, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';
defineProps({ colors: Array, sizes: Array });

const colorForm = useForm({ color_name: '', color_code: '#1e293b' });
const sizeForm = useForm({ size_name: '' });
const addColor = () => colorForm.post('/admin/colors', { onSuccess: () => colorForm.reset() });
const addSize = () => sizeForm.post('/admin/sizes', { onSuccess: () => sizeForm.reset() });
</script>

<template>
  <Head title="Colors & Sizes" />
  <AdminLayout>
    <h1 class="text-2xl font-bold mb-6">Colors &amp; Sizes</h1>
    <div class="grid lg:grid-cols-2 gap-6 text-sm">
      <div class="space-y-4">
        <form @submit.prevent="addColor" class="bg-white rounded-xl border p-4 flex gap-2">
          <input v-model="colorForm.color_name" required placeholder="Color name" class="flex-1 border rounded px-3 py-1.5" />
          <input v-model="colorForm.color_code" type="color" class="w-12 border rounded" />
          <button type="submit" class="px-4 py-1.5 rounded bg-blue-600 text-white">Add</button>
        </form>
        <div class="bg-white rounded-xl border divide-y">
          <div v-for="c in colors" :key="c.id" class="p-3 flex justify-between items-center">
            <span class="flex items-center gap-2"><span class="w-4 h-4 rounded-full border" :style="{ backgroundColor: c.color_code }"></span>{{ c.color_name }}</span>
            <button @click="router.delete(`/admin/colors/${c.id}`)" class="text-red-600">&times;</button>
          </div>
        </div>
      </div>
      <div class="space-y-4">
        <form @submit.prevent="addSize" class="bg-white rounded-xl border p-4 flex gap-2">
          <input v-model="sizeForm.size_name" required placeholder="Size (e.g. XL, 42)" class="flex-1 border rounded px-3 py-1.5" />
          <button type="submit" class="px-4 py-1.5 rounded bg-blue-600 text-white">Add</button>
        </form>
        <div class="bg-white rounded-xl border divide-y">
          <div v-for="s in sizes" :key="s.id" class="p-3 flex justify-between items-center">
            <span class="font-medium">{{ s.size_name }}</span>
            <button @click="router.delete(`/admin/sizes/${s.id}`)" class="text-red-600">&times;</button>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
