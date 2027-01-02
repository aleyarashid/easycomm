<script setup>
import { computed } from 'vue';
import { usePage, router } from '@inertiajs/vue3';

const page = usePage();
const user = computed(() => page.props.auth?.user);
const cartCount = computed(() => page.props.cartCount ?? 0);
const wishlistCount = computed(() => page.props.wishlistCount ?? 0);
const categories = computed(() => page.props.navCategories ?? []);
const flash = computed(() => page.props.flash ?? {});

const logout = () => router.post('/logout');
</script>

<template>
  <div class="min-h-screen flex flex-col bg-slate-50 text-slate-900">
    <header class="bg-slate-900 text-white sticky top-0 z-40 shadow">
      <div class="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <div class="flex items-center gap-6">
          <Link href="/" class="font-bold text-lg tracking-tight">EasyCommerce</Link>
          <nav class="hidden md:flex items-center gap-4 text-sm text-slate-300">
            <Link href="/" class="hover:text-white">Home</Link>
            <Link href="/shop" class="hover:text-white">Shop</Link>
            <Link
              v-for="cat in categories.slice(0, 4)"
              :key="cat.id"
              :href="`/shop?category_id=${cat.id}`"
              class="hover:text-white"
            >
              {{ cat.category_name }}
            </Link>
            <Link href="/about" class="hover:text-white">About Us</Link>
            <Link href="/faq" class="hover:text-white">FAQ</Link>
          </nav>
        </div>

        <div class="flex items-center gap-3 text-sm">
          <Link href="/wishlist" class="px-3 py-1.5 rounded border border-slate-700 hover:bg-slate-800 inline-flex items-center gap-1">
            Wishlist
            <span v-if="wishlistCount > 0" class="bg-rose-600 text-white text-xs px-1.5 py-0.5 rounded-full">{{ wishlistCount }}</span>
          </Link>
          <Link href="/cart" class="px-3 py-1.5 rounded border border-slate-700 hover:bg-slate-800">
            Cart <span v-if="cartCount > 0" class="ml-1 bg-blue-600 text-white text-xs px-1.5 py-0.5 rounded-full">{{ cartCount }}</span>
          </Link>
          <template v-if="user">
            <Link href="/orders" class="hover:text-blue-300">{{ user.name }}</Link>
            <Link v-if="user.is_admin" href="/admin" class="px-2.5 py-1.5 rounded bg-slate-700 hover:bg-slate-600">Admin</Link>
            <button @click="logout" class="px-2.5 py-1.5 rounded border border-red-400/50 text-red-300 hover:bg-red-900/30">Sign Out</button>
          </template>
          <template v-else>
            <Link href="/login" class="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500">Sign In</Link>
          </template>
        </div>
      </div>
    </header>

    <div v-if="flash.success || flash.error || flash.info" class="max-w-7xl w-full mx-auto px-4 mt-4 space-y-2">
      <div v-if="flash.success" class="p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">{{ flash.success }}</div>
      <div v-if="flash.error" class="p-3 rounded bg-red-50 border border-red-200 text-red-800 text-sm">{{ flash.error }}</div>
      <div v-if="flash.info" class="p-3 rounded bg-blue-50 border border-blue-200 text-blue-800 text-sm">{{ flash.info }}</div>
    </div>

    <main class="flex-1"><slot /></main>

    <footer class="bg-slate-900 text-slate-400 text-sm py-6 mt-12">
      <div class="max-w-7xl mx-auto px-4 flex justify-between items-center">
        <span><strong class="text-white">EasyCommerce</strong> &copy; {{ new Date().getFullYear() }}</span>
        <div class="flex gap-4">
          <Link href="/shop" class="hover:text-white">Shop</Link>
          <Link href="/about" class="hover:text-white">About Us</Link>
          <Link href="/wishlist" class="hover:text-white">Wishlist</Link>
          <Link href="/faq" class="hover:text-white">FAQ</Link>
          <Link href="/admin" class="hover:text-white">Admin</Link>
        </div>
      </div>
    </footer>
  </div>
</template>
