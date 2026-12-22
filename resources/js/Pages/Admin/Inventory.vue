<script setup>
import { useForm } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';
const props = defineProps({ product: Object, inventories: Array, colors: Array, sizes: Array });
const form = useForm({ color_id: props.colors[0]?.id || '', size_id: props.sizes[0]?.id || '', quantity: 10 });
const submit = () => form.post(`/admin/products/${props.product.id}/inventory`);
</script>

<template>
  <Head :title="`Inventory — ${product.product_name}`" />
  <AdminLayout>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">Inventory: {{ product.product_name }}</h1>
      <Link href="/admin/products" class="text-sm text-blue-600">&larr; Back</Link>
    </div>
    <div class="grid lg:grid-cols-3 gap-6">
      <form @submit.prevent="submit" class="bg-white rounded-xl border p-4 space-y-3 h-fit text-sm">
        <select v-model="form.color_id" required class="w-full border rounded px-3 py-2">
          <option v-for="c in colors" :key="c.id" :value="c.id">{{ c.color_name }}</option>
        </select>
        <select v-model="form.size_id" required class="w-full border rounded px-3 py-2">
          <option v-for="s in sizes" :key="s.id" :value="s.id">{{ s.size_name }}</option>
        </select>
        <input v-model.number="form.quantity" type="number" min="1" required class="w-full border rounded px-3 py-2" />
        <button type="submit" class="w-full bg-blue-600 text-white py-2 rounded">Add Stock</button>
      </form>
      <div class="lg:col-span-2 bg-white rounded-xl border overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-b"><tr class="text-left"><th class="p-3">Color</th><th class="p-3">Size</th><th class="p-3">Qty</th></tr></thead>
          <tbody>
            <tr v-for="inv in inventories" :key="inv.id" class="border-b last:border-b-0">
              <td class="p-3">{{ inv.color?.color_name }}</td>
              <td class="p-3">{{ inv.size?.size_name }}</td>
              <td class="p-3 font-bold">{{ inv.quantity }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </AdminLayout>
</template>
