<script setup>
import { useForm, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';
defineProps({ categories: Array, subcategories: Array });
const form = useForm({ category_id: '', subcategory_name: '' });
const submit = () => form.post('/admin/subcategories', { onSuccess: () => form.reset() });
const remove = (id) => router.delete(`/admin/subcategories/${id}`);
</script>

<template>
  <Head title="Subcategories" />
  <AdminLayout>
    <h1 class="text-2xl font-bold mb-6">Subcategories</h1>
    <div class="grid lg:grid-cols-3 gap-6">
      <form @submit.prevent="submit" class="bg-white rounded-xl border p-4 space-y-3 h-fit text-sm">
        <select v-model="form.category_id" required class="w-full border rounded px-3 py-2">
          <option value="">Select category</option>
          <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.category_name }}</option>
        </select>
        <input v-model="form.subcategory_name" required placeholder="Subcategory name" class="w-full border rounded px-3 py-2" />
        <button type="submit" class="w-full bg-blue-600 text-white py-2 rounded">Add</button>
      </form>
      <div class="lg:col-span-2 bg-white rounded-xl border overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-b"><tr class="text-left"><th class="p-3">Category</th><th class="p-3">Subcategory</th><th class="p-3"></th></tr></thead>
          <tbody>
            <tr v-for="s in subcategories" :key="s.id" class="border-b last:border-b-0">
              <td class="p-3">{{ s.category?.category_name }}</td>
              <td class="p-3 font-medium">{{ s.subcategory_name }}</td>
              <td class="p-3 text-right"><button @click="remove(s.id)" class="text-red-600 hover:underline">Delete</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </AdminLayout>
</template>
