<script setup>
import { ref } from 'vue';
import { router } from '@inertiajs/vue3';
import StoreLayout from '@/Layouts/StoreLayout.vue';

const props = defineProps({ carts: Array, subTotal: Number, couponCode: String, discountAmount: Number, couponMessage: String });
const coupon = ref(props.couponCode || '');

const applyCoupon = () => router.get('/cart', { coupon_code: coupon.value }, { preserveState: false });
const updateQty = (cart, qty) => router.patch(`/cart/${cart.id}`, { quantity: Math.max(1, Number(qty) || 1) });
const remove = (cart) => router.delete(`/cart/${cart.id}`);
</script>

<template>
  <Head title="Cart" />
  <StoreLayout>
    <div class="max-w-7xl mx-auto px-4 py-8">
      <h1 class="text-2xl font-bold mb-6">Shopping Cart</h1>
      <div v-if="!carts.length" class="bg-white rounded-xl border p-10 text-center">
        <p class="text-slate-500 mb-4">Your cart is empty.</p>
        <Link href="/shop" class="px-4 py-2 rounded bg-blue-600 text-white text-sm">Shop Now</Link>
      </div>

      <div v-else class="grid lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 bg-white rounded-xl border overflow-hidden">
          <table class="w-full text-sm">
            <thead class="bg-slate-50 border-b">
              <tr class="text-left">
                <th class="p-3">Product</th>
                <th class="p-3">Variant</th>
                <th class="p-3">Qty</th>
                <th class="p-3">Total</th>
                <th class="p-3"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in carts" :key="item.id" class="border-b last:border-b-0">
                <td class="p-3 font-medium">{{ item.product.product_name }}</td>
                <td class="p-3 text-slate-500">{{ item.color?.color_name }} / {{ item.size?.gender_group?.group_name ? `${item.size.gender_group.group_name} ${item.size.size_name}` : item.size?.size_name }}</td>
                <td class="p-3">
                  <input :value="item.quantity" @change="(e) => updateQty(item, e.target.value)" type="number" min="1" class="w-16 border rounded px-2 py-1" />
                </td>
                <td class="p-3 font-semibold">${{ item.product.after_discount * item.quantity }}</td>
                <td class="p-3 text-right">
                  <button @click="remove(item)" class="text-red-600 hover:underline">Remove</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="space-y-4">
          <form @submit.prevent="applyCoupon" class="bg-white rounded-xl border p-4 space-y-2">
            <div class="font-semibold text-sm">Coupon Code</div>
            <div class="flex gap-2">
              <input v-model="coupon" type="text" placeholder="SAVE10 or FLAT20" class="flex-1 border rounded px-3 py-1.5 text-sm" />
              <button type="submit" class="px-3 py-1.5 rounded bg-slate-900 text-white text-sm">Apply</button>
            </div>
            <div v-if="couponMessage" class="text-xs text-red-600">{{ couponMessage }}</div>
            <div v-if="couponCode" class="text-xs text-emerald-700">Applied {{ couponCode }} (-${{ discountAmount }})</div>
          </form>

          <div class="bg-white rounded-xl border p-4 space-y-2 text-sm">
            <div class="flex justify-between"><span>Subtotal</span><span>${{ subTotal }}</span></div>
            <div class="flex justify-between"><span>Discount</span><span class="text-emerald-700">-${{ discountAmount }}</span></div>
            <div class="flex justify-between font-bold text-base border-t pt-2">
              <span>Total</span><span>${{ Math.max(0, subTotal - discountAmount) }}</span>
            </div>
            <Link href="/checkout" class="block text-center bg-blue-600 hover:bg-blue-500 text-white py-2 rounded font-medium mt-3">
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  </StoreLayout>
</template>
