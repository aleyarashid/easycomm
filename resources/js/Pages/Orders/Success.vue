<script setup>
import StoreLayout from '@/Layouts/StoreLayout.vue';
defineProps({ order: Object });
</script>

<template>
  <Head title="Order Confirmed" />
  <StoreLayout>
    <div class="max-w-lg mx-auto px-4 py-14">
      <div class="bg-white rounded-xl border shadow-sm p-8 text-center">
        <div class="text-4xl text-emerald-600 mb-2">&#10003;</div>
        <h1 class="text-2xl font-bold mb-2">Order Confirmed</h1>
        <p class="text-slate-600 mb-6">Your order <strong>{{ order.order_code }}</strong> has been placed.</p>
        <div class="bg-slate-50 rounded-lg p-4 text-sm space-y-1 text-left mb-6">
          <div class="flex justify-between"><span>Subtotal</span><span>${{ order.sub_total }}</span></div>
          <div class="flex justify-between"><span>Discount</span><span>-${{ order.discount }}</span></div>
          <div class="flex justify-between"><span>Shipping</span><span>${{ order.charge }}</span></div>
          <div class="flex justify-between font-bold border-t pt-2 mt-2"><span>Total</span><span>${{ order.total }}</span></div>
        </div>
        <div class="flex justify-center gap-3">
          <Link href="/orders" class="px-4 py-2 rounded bg-blue-600 text-white text-sm">My Orders</Link>
          <Link :href="`/orders/${order.id}/invoice`" class="px-4 py-2 rounded border text-sm">Invoice</Link>
        </div>
      </div>
    </div>
  </StoreLayout>
</template>
