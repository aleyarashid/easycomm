<script setup>
import { reactive } from 'vue';
import { router } from '@inertiajs/vue3';
import StoreLayout from '@/Layouts/StoreLayout.vue';

defineProps({ orders: Array });
const drafts = reactive({});
const labels = { 1: 'Placed', 2: 'Processing', 3: 'Packaged', 4: 'Ready', 5: 'Delivered', 6: 'Cancelled' };
const getDraft = (id) => {
  if (!drafts[id]) drafts[id] = { star: 5, review: '' };
  return drafts[id];
};
const submitReview = (itemId) => {
  router.post(`/reviews/${itemId}`, getDraft(itemId));
};
</script>

<template>
  <Head title="My Orders" />
  <StoreLayout>
    <div class="max-w-5xl mx-auto px-4 py-8">
      <h1 class="text-2xl font-bold mb-6">My Orders</h1>
      <div v-if="!orders.length" class="bg-white rounded-xl border p-8 text-center text-slate-500">No orders yet.</div>
      <div v-for="order in orders" :key="order.id" class="bg-white rounded-xl border mb-4 overflow-hidden">
        <div class="px-5 py-3 bg-slate-50 border-b flex justify-between items-center text-sm">
          <div>
            <strong>{{ order.order_code }}</strong>
            <span class="ml-2 px-2 py-0.5 rounded bg-slate-200 text-xs">{{ labels[order.order_status] || 'Placed' }}</span>
          </div>
          <div class="flex items-center gap-3">
            <strong>${{ order.total }}</strong>
            <Link :href="`/orders/${order.id}/invoice`" class="text-blue-600 hover:underline">Invoice</Link>
          </div>
        </div>
        <div class="divide-y">
          <div v-for="item in order.items" :key="item.id" class="p-4 flex flex-col md:flex-row justify-between gap-3 text-sm">
            <div>
              <div class="font-medium">{{ item.product?.product_name }} &times; {{ item.quantity }}</div>
              <div class="text-slate-500">${{ item.price }} &middot; {{ item.color?.color_name }} / {{ item.size?.gender_group?.group_name ? `${item.size.gender_group.group_name} ${item.size.size_name}` : item.size?.size_name }}</div>
            </div>
            <div v-if="item.review" class="text-emerald-700 text-xs">Reviewed ({{ '★'.repeat(item.star || 5) }})</div>
            <form v-else @submit.prevent="submitReview(item.id)" class="flex gap-2">
              <select v-model.number="getDraft(item.id).star" class="border rounded px-2 py-1">
                <option v-for="n in [5,4,3,2,1]" :key="n" :value="n">{{ n }} ★</option>
              </select>
              <input v-model="getDraft(item.id).review" required placeholder="Write a review..." class="border rounded px-2 py-1" />
              <button type="submit" class="px-3 py-1 rounded bg-slate-900 text-white">Submit</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </StoreLayout>
</template>
