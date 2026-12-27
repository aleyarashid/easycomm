<script setup>
import { computed } from 'vue';
import { useForm, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';
const props = defineProps({ products: Array, categories: Array, subcategories: Array, genderGroups: Array });

const form = useForm({
  product_name: '', category_id: '', subcategory_id: '', gender_group_id: '', price: 0, discount: 0,
  brand: '', short_desp: '', long_desp: '', preview: null,
});
const filteredSubs = computed(() => props.subcategories.filter((s) => s.category_id === Number(form.category_id)));
const submit = () => form.post('/admin/products', { onSuccess: () => form.reset() });
const remove = (id) => router.delete(`/admin/products/${id}`);
</script>

<template>
  <Head title="Products" />
  <AdminLayout>
    <h1 class="text-2xl font-bold mb-6">Products</h1>
    <form @submit.prevent="submit" class="bg-white rounded-xl border p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6 text-sm">
      <input v-model="form.product_name" required placeholder="Product name" class="border rounded px-3 py-2" />
      <input v-model="form.brand" placeholder="Brand" class="border rounded px-3 py-2" />
      <select v-model="form.category_id" required class="border rounded px-3 py-2">
        <option value="">Category</option>
        <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.category_name }}</option>
      </select>
      <select v-model="form.subcategory_id" class="border rounded px-3 py-2">
        <option value="">Subcategory</option>
        <option v-for="s in filteredSubs" :key="s.id" :value="s.id">{{ s.subcategory_name }}</option>
      </select>
      <select v-model="form.gender_group_id" class="border rounded px-3 py-2">
        <option value="">Gender Group (optional)</option>
        <option v-for="g in genderGroups" :key="g.id" :value="g.id">{{ g.group_name }}</option>
      </select>
      <input v-model.number="form.price" type="number" min="0" required placeholder="Price" class="border rounded px-3 py-2" />
      <input v-model.number="form.discount" type="number" min="0" max="100" placeholder="Discount %" class="border rounded px-3 py-2" />
      <input v-model="form.short_desp" required placeholder="Short description" class="border rounded px-3 py-2" />
      <input type="file" accept="image/*" @input="form.preview = $event.target.files[0]" class="sm:col-span-2 text-xs self-center" />
      <button type="submit" class="sm:col-span-2 bg-blue-600 text-white py-2 rounded font-medium">Add Product</button>
    </form>

    <div class="bg-white rounded-xl border overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-slate-50 border-b"><tr class="text-left"><th class="p-3">Product</th><th class="p-3">Category</th><th class="p-3">Gender Group</th><th class="p-3">Price</th><th class="p-3">Stock</th><th class="p-3"></th></tr></thead>
        <tbody>
          <tr v-for="p in products" :key="p.id" class="border-b last:border-b-0">
            <td class="p-3 font-medium">{{ p.product_name }}<div class="text-xs text-slate-500">{{ p.sku }}</div></td>
            <td class="p-3">{{ p.category?.category_name }}</td>
            <td class="p-3 text-slate-600">{{ p.gender_group?.group_name || '—' }}</td>
            <td class="p-3 font-semibold">${{ p.after_discount }}</td>
            <td class="p-3">{{ p.stock || 0 }}</td>
            <td class="p-3 text-right space-x-3">
              <Link :href="`/admin/products/${p.id}/inventory`" class="text-blue-600 hover:underline">Inventory</Link>
              <button @click="remove(p.id)" class="text-red-600 hover:underline">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </AdminLayout>
</template>
