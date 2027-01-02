<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import StoreLayout from '@/Layouts/StoreLayout.vue';
import SeoHead from '@/Components/SeoHead.vue';
import WishlistButton from '@/Components/WishlistButton.vue';
import { getProductImageUrl } from '@/utils/productImage';

const props = defineProps({
  categories: Array,
  products: Array,
  topSelling: Array,
  sliders: { type: Array, default: () => [] },
  seo: { type: Object, default: () => ({}) },
});

const activeIndex = ref(0);
const isPaused = ref(false);
let timer = null;

const activeSlides = computed(() => (props.sliders?.length ? props.sliders : []));
const currentSlide = computed(() => {
  if (!activeSlides.value.length) return null;
  return activeSlides.value[activeIndex.value % activeSlides.value.length];
});

const isSafeLink = (url) => {
  if (!url) return false;
  const trimmed = String(url).trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const isExternalLink = (url) => /^https?:\/\//i.test(String(url || '').trim());

const nextSlide = () => {
  if (activeSlides.value.length <= 1) return;
  activeIndex.value = (activeIndex.value + 1) % activeSlides.value.length;
};

const prevSlide = () => {
  if (activeSlides.value.length <= 1) return;
  activeIndex.value = (activeIndex.value - 1 + activeSlides.value.length) % activeSlides.value.length;
};

const goToSlide = (idx) => {
  activeIndex.value = idx;
};

const startAutoplay = () => {
  stopAutoplay();
  if (activeSlides.value.length <= 1) return;
  timer = window.setInterval(() => {
    if (!isPaused.value) nextSlide();
  }, 6000);
};

const stopAutoplay = () => {
  if (timer) {
    window.clearInterval(timer);
    timer = null;
  }
};

watch(() => activeSlides.value.length, () => {
  if (activeIndex.value >= activeSlides.value.length) activeIndex.value = 0;
  startAutoplay();
});

onMounted(startAutoplay);
onBeforeUnmount(stopAutoplay);
</script>

<template>
  <SeoHead :seo="seo" fallback-title="Home — EasyCommerce" />
  <StoreLayout>
    <!-- Dynamic Hero Slider -->
    <section
      v-if="currentSlide"
      class="relative bg-gradient-to-br from-slate-900 to-blue-950 text-white overflow-hidden"
      @mouseenter="isPaused = true"
      @mouseleave="isPaused = false"
    >
      <div
        v-for="(slide, idx) in activeSlides"
        :key="slide.id"
        :class="[
          'transition-opacity duration-700',
          idx === activeIndex ? 'opacity-100 relative z-10' : 'opacity-0 pointer-events-none absolute inset-0 z-0',
        ]"
      >
        <img
          v-if="slide.image"
          :src="`/storage/${slide.image}`"
          :alt="slide.title"
          class="absolute inset-0 w-full h-full object-cover"
        />
        <div
          :class="[
            'absolute inset-0',
            slide.image
              ? 'bg-gradient-to-r from-slate-950/85 via-slate-900/65 to-slate-900/35'
              : 'bg-gradient-to-br from-slate-900/40 to-blue-950/40',
          ]"
        ></div>

        <div class="relative z-10 max-w-7xl mx-auto px-4 py-16 md:py-20 flex flex-col md:flex-row justify-between items-center gap-8 min-h-[340px]">
          <div class="max-w-xl">
            <div
              v-if="slide.badge_text"
              class="inline-block text-xs uppercase tracking-wider px-3 py-1 rounded bg-white/15 border border-white/25 text-blue-100 mb-4"
            >
              {{ slide.badge_text }}
            </div>
            <component :is="idx === activeIndex ? 'h1' : 'h2'" class="text-4xl font-bold mb-4 leading-tight">
              {{ slide.title }}
            </component>
            <p v-if="slide.subtitle" class="text-slate-200 mb-6 text-base leading-relaxed">
              {{ slide.subtitle }}
            </p>
            <div class="flex flex-wrap gap-3">
              <template v-if="slide.button_text && isSafeLink(slide.button_link)">
                <a
                  v-if="isExternalLink(slide.button_link)"
                  :href="slide.button_link"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="px-5 py-2.5 rounded bg-blue-600 hover:bg-blue-500 font-medium transition"
                >
                  {{ slide.button_text }}
                </a>
                <Link
                  v-else
                  :href="slide.button_link"
                  class="px-5 py-2.5 rounded bg-blue-600 hover:bg-blue-500 font-medium transition"
                >
                  {{ slide.button_text }}
                </Link>
              </template>
              <template v-if="slide.secondary_button_text && isSafeLink(slide.secondary_button_link)">
                <a
                  v-if="isExternalLink(slide.secondary_button_link)"
                  :href="slide.secondary_button_link"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="px-5 py-2.5 rounded border border-white/40 hover:bg-white/10 transition"
                >
                  {{ slide.secondary_button_text }}
                </a>
                <Link
                  v-else
                  :href="slide.secondary_button_link"
                  class="px-5 py-2.5 rounded border border-white/40 hover:bg-white/10 transition"
                >
                  {{ slide.secondary_button_text }}
                </Link>
              </template>
            </div>
          </div>

          <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-5 w-full max-w-xs text-sm space-y-2">
            <div class="uppercase text-xs text-slate-200 tracking-wider">Promo Codes</div>
            <div class="flex justify-between"><strong>SAVE10</strong><span>10% off</span></div>
            <div class="flex justify-between"><strong>FLAT20</strong><span>$20 off</span></div>
          </div>
        </div>
      </div>

      <!-- Slider Controls -->
      <template v-if="activeSlides.length > 1">
        <button
          type="button"
          @click="prevSlide"
          aria-label="Previous slide"
          class="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-slate-950/50 hover:bg-slate-950/80 border border-white/20 flex items-center justify-center text-white transition"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <button
          type="button"
          @click="nextSlide"
          aria-label="Next slide"
          class="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-slate-950/50 hover:bg-slate-950/80 border border-white/20 flex items-center justify-center text-white transition"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" /></svg>
        </button>
        <div class="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          <button
            v-for="(slide, idx) in activeSlides"
            :key="`dot-${slide.id}`"
            type="button"
            :aria-label="`Go to slide ${idx + 1}`"
            @click="goToSlide(idx)"
            :class="[
              'h-2 rounded-full transition-all',
              idx === activeIndex ? 'w-7 bg-white' : 'w-2 bg-white/45 hover:bg-white/75',
            ]"
          ></button>
        </div>
      </template>
    </section>

    <!-- Fallback if no active sliders -->
    <section v-else class="bg-gradient-to-br from-slate-900 to-blue-950 text-white py-16">
      <div class="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
        <div class="max-w-xl">
          <h1 class="text-4xl font-bold mb-4">Everyday essentials, curated to last.</h1>
          <p class="text-slate-300 mb-6">Browse apparel, footwear, electronics, and accessories with real-time variant stock, dynamic discounts, and coupon codes.</p>
          <div class="flex gap-3">
            <Link href="/shop" class="px-5 py-2.5 rounded bg-blue-600 hover:bg-blue-500 font-medium">Shop Catalog</Link>
            <Link href="/about" class="px-5 py-2.5 rounded border border-slate-500 hover:bg-white/10">About Us</Link>
          </div>
        </div>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-4 py-10">
      <h2 class="text-xl font-bold mb-4">Categories</h2>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          v-for="cat in categories"
          :key="cat.id"
          :href="`/shop?category_id=${cat.id}`"
          class="bg-white rounded-xl shadow-sm p-5 border border-slate-200 hover:shadow-md transition"
        >
          <div class="font-semibold">{{ cat.category_name }}</div>
          <div class="text-xs text-slate-500 mt-1">Explore &rarr;</div>
        </Link>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-4 pb-10">
      <h2 class="text-xl font-bold mb-4">Featured Products</h2>
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Link
          v-for="p in products"
          :key="p.id"
          :href="`/product/${p.slug}`"
          class="relative bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition flex flex-col"
        >
          <div class="absolute top-2.5 right-2.5 z-10">
            <WishlistButton :product-id="p.id" />
          </div>
          <div class="aspect-[4/3] bg-slate-800 text-white flex items-center justify-center font-semibold text-lg">
            <img v-if="getProductImageUrl(p)" :src="getProductImageUrl(p)" :alt="p.product_name" class="w-full h-full object-cover" />
            <span v-else>{{ p.brand || p.product_name }}</span>
          </div>
          <div class="p-4 flex-1 flex flex-col">
            <div class="text-xs text-slate-500">{{ p.category?.category_name }}</div>
            <div class="font-semibold mt-0.5 mb-2">{{ p.product_name }}</div>
            <div class="mt-auto flex items-center justify-between">
              <div>
                <span class="font-bold">${{ p.after_discount }}</span>
                <span v-if="p.unit?.short_code" class="text-xs text-slate-500"> / {{ p.unit.short_code }}</span>
                <span v-if="p.discount > 0" class="text-xs text-slate-400 line-through ml-1">${{ p.price }}</span>
              </div>
              <span v-if="p.discount > 0" class="text-xs bg-red-600 text-white px-2 py-0.5 rounded">-{{ p.discount }}%</span>
            </div>
          </div>
        </Link>
      </div>
    </section>
  </StoreLayout>
</template>
