<script setup>
import { ref, computed, watch } from "vue";
import { useForm, router } from "@inertiajs/vue3";
import AdminLayout from "@/Layouts/AdminLayout.vue";

const props = defineProps({
    colors: { type: Array, default: () => [] },
    trashedColors: { type: Array, default: () => [] },
    sizes: { type: Array, default: () => [] },
    trashedSizes: { type: Array, default: () => [] },
    genderGroups: { type: Array, default: () => [] },
});

const perPageOptions = [5, 10, 25, 50, "all"];

// =======================
// COLORS
// =======================
const colorForm = useForm({ color_name: "", color_code: "#1e293b" });
const editingColor = ref(null);
const previewColor = ref(null);
const confirmDeleteColorId = ref(null);

const colorSearch = ref("");
const colorPerPage = ref(5);
const colorPage = ref(1);

const filteredColors = computed(() => {
    const term = colorSearch.value.trim().toLowerCase();
    if (!term) return props.colors;
    return props.colors.filter(
        (c) =>
            (c.color_name || "").toLowerCase().includes(term) ||
            (c.color_code || "").toLowerCase().includes(term),
    );
});

const effectiveColorPerPage = computed(() =>
    colorPerPage.value === "all"
        ? Math.max(1, filteredColors.value.length)
        : Number(colorPerPage.value),
);

const totalColorPages = computed(() =>
    Math.max(1, Math.ceil(filteredColors.value.length / effectiveColorPerPage.value)),
);

const paginatedColors = computed(() => {
    if (colorPerPage.value === "all") return filteredColors.value;
    const start = (colorPage.value - 1) * effectiveColorPerPage.value;
    return filteredColors.value.slice(start, start + effectiveColorPerPage.value);
});

const colorShowingFrom = computed(() => {
    if (!filteredColors.value.length) return 0;
    return colorPerPage.value === "all"
        ? 1
        : (colorPage.value - 1) * effectiveColorPerPage.value + 1;
});

const colorShowingTo = computed(() => {
    if (!filteredColors.value.length) return 0;
    return colorPerPage.value === "all"
        ? filteredColors.value.length
        : Math.min(filteredColors.value.length, colorPage.value * effectiveColorPerPage.value);
});

const colorPageNumbers = computed(() =>
    Array.from({ length: totalColorPages.value }, (_, i) => i + 1),
);

watch(colorSearch, () => {
    colorPage.value = 1;
});

watch([colorPerPage, () => filteredColors.value.length], () => {
    if (colorPage.value > totalColorPages.value) colorPage.value = totalColorPages.value;
});

const changeColorPerPage = (value) => {
    colorPerPage.value = value === "all" ? "all" : Number(value);
    colorPage.value = 1;
};

const goToColorPage = (page) => {
    colorPage.value = Math.min(totalColorPages.value, Math.max(1, page));
};

const getColorSerialNo = (index) =>
    colorPerPage.value === "all"
        ? index + 1
        : (colorPage.value - 1) * effectiveColorPerPage.value + index + 1;

const resetColorForm = () => {
    editingColor.value = null;
    colorForm.reset();
    colorForm.clearErrors();
};

const openEditColor = (color) => {
    previewColor.value = null;
    editingColor.value = color;
    colorForm.clearErrors();
    colorForm.color_name = color.color_name;
    colorForm.color_code = color.color_code;
};

const submitColor = () => {
    if (editingColor.value) {
        colorForm.put(`/admin/colors/${editingColor.value.id}`, {
            preserveScroll: true,
            onSuccess: resetColorForm,
        });
        return;
    }
    colorForm.post("/admin/colors", {
        preserveScroll: true,
        onSuccess: resetColorForm,
    });
};

const trashColor = (id) =>
    router.delete(`/admin/colors/${id}`, { preserveScroll: true });

const restoreColor = (id) => {
    confirmDeleteColorId.value = null;
    router.post(`/admin/colors/${id}/restore`, {}, { preserveScroll: true });
};

const forceDeleteColor = (id) => {
    confirmDeleteColorId.value = null;
    router.delete(`/admin/colors/${id}/force`, { preserveScroll: true });
};

// =======================
// SIZES
// =======================
const sizeForm = useForm({ gender_group_id: "", size_name: "", remarks: "" });
const editingSize = ref(null);
const previewSize = ref(null);
const confirmDeleteSizeId = ref(null);

const sizeSearch = ref("");
const sizeGroupFilter = ref("");
const sizePerPage = ref(5);
const sizePage = ref(1);

const filteredSizes = computed(() => {
    const term = sizeSearch.value.trim().toLowerCase();
    const groupFilter = sizeGroupFilter.value ? Number(sizeGroupFilter.value) : null;
    return props.sizes.filter((s) => {
        if (groupFilter && Number(s.gender_group_id) !== groupFilter) {
            return false;
        }
        if (!term) return true;
        return (
            (s.gender_group?.group_name || "").toLowerCase().includes(term) ||
            (s.size_name || "").toLowerCase().includes(term) ||
            (s.remarks || "").toLowerCase().includes(term)
        );
    });
});

const effectiveSizePerPage = computed(() =>
    sizePerPage.value === "all"
        ? Math.max(1, filteredSizes.value.length)
        : Number(sizePerPage.value),
);

const totalSizePages = computed(() =>
    Math.max(1, Math.ceil(filteredSizes.value.length / effectiveSizePerPage.value)),
);

const paginatedSizes = computed(() => {
    if (sizePerPage.value === "all") return filteredSizes.value;
    const start = (sizePage.value - 1) * effectiveSizePerPage.value;
    return filteredSizes.value.slice(start, start + effectiveSizePerPage.value);
});

const sizeShowingFrom = computed(() => {
    if (!filteredSizes.value.length) return 0;
    return sizePerPage.value === "all"
        ? 1
        : (sizePage.value - 1) * effectiveSizePerPage.value + 1;
});

const sizeShowingTo = computed(() => {
    if (!filteredSizes.value.length) return 0;
    return sizePerPage.value === "all"
        ? filteredSizes.value.length
        : Math.min(filteredSizes.value.length, sizePage.value * effectiveSizePerPage.value);
});

const sizePageNumbers = computed(() =>
    Array.from({ length: totalSizePages.value }, (_, i) => i + 1),
);

watch([sizeSearch, sizeGroupFilter], () => {
    sizePage.value = 1;
});

watch([sizePerPage, () => filteredSizes.value.length], () => {
    if (sizePage.value > totalSizePages.value) sizePage.value = totalSizePages.value;
});

const changeSizePerPage = (value) => {
    sizePerPage.value = value === "all" ? "all" : Number(value);
    sizePage.value = 1;
};

const goToSizePage = (page) => {
    sizePage.value = Math.min(totalSizePages.value, Math.max(1, page));
};

const getSizeSerialNo = (index) =>
    sizePerPage.value === "all"
        ? index + 1
        : (sizePage.value - 1) * effectiveSizePerPage.value + index + 1;

const resetSizeForm = () => {
    editingSize.value = null;
    sizeForm.reset();
    sizeForm.clearErrors();
};

const openEditSize = (size) => {
    previewSize.value = null;
    editingSize.value = size;
    sizeForm.clearErrors();
    sizeForm.gender_group_id = size.gender_group_id || "";
    sizeForm.size_name = size.size_name;
    sizeForm.remarks = size.remarks || "";
};

const submitSize = () => {
    if (editingSize.value) {
        sizeForm.put(`/admin/sizes/${editingSize.value.id}`, {
            preserveScroll: true,
            onSuccess: resetSizeForm,
        });
        return;
    }
    sizeForm.post("/admin/sizes", {
        preserveScroll: true,
        onSuccess: resetSizeForm,
    });
};

const trashSize = (id) =>
    router.delete(`/admin/sizes/${id}`, { preserveScroll: true });

const restoreSize = (id) => {
    confirmDeleteSizeId.value = null;
    router.post(`/admin/sizes/${id}/restore`, {}, { preserveScroll: true });
};

const forceDeleteSize = (id) => {
    confirmDeleteSizeId.value = null;
    router.delete(`/admin/sizes/${id}/force`, { preserveScroll: true });
};
</script>

<template>
    <Head title="Colors & Sizes" />
    <AdminLayout>
        <h1 class="text-2xl font-bold mb-6">Colors &amp; Sizes</h1>

        <div class="space-y-10">
            <!-- ==================== COLORS SECTION ==================== -->
            <section class="grid lg:grid-cols-3 gap-6">
                <form
                    @submit.prevent="submitColor"
                    class="bg-white rounded-xl border border-slate-200 p-4 space-y-4 h-fit text-sm"
                >
                    <div class="flex items-center justify-between">
                        <h2 class="font-semibold text-base">
                            {{ editingColor ? "Edit Color" : "Add Color" }}
                        </h2>
                        <button
                            v-if="editingColor"
                            type="button"
                            @click="resetColorForm"
                            class="text-xs text-slate-500 hover:text-slate-800 hover:underline"
                        >
                            Cancel
                        </button>
                    </div>

                    <div>
                        <label
                            for="color_name"
                            class="block text-xs font-medium text-slate-600 mb-1"
                            >Color Name</label
                        >
                        <input
                            id="color_name"
                            v-model="colorForm.color_name"
                            required
                            placeholder="e.g. Navy Blue"
                            class="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p
                            v-if="colorForm.errors.color_name"
                            class="text-xs text-red-600 mt-1"
                        >
                            {{ colorForm.errors.color_name }}
                        </p>
                    </div>

                    <div>
                        <label
                            for="color_code"
                            class="block text-xs font-medium text-slate-600 mb-1"
                            >Color Code</label
                        >
                        <div class="flex items-center gap-2">
                            <input
                                v-model="colorForm.color_code"
                                type="color"
                                aria-label="Pick color"
                                class="w-12 h-10 border border-slate-300 rounded-lg cursor-pointer p-0.5 bg-white"
                            />
                            <input
                                id="color_code"
                                v-model="colorForm.color_code"
                                required
                                placeholder="#1e293b"
                                class="flex-1 border border-slate-300 rounded-lg px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <p
                            v-if="colorForm.errors.color_code"
                            class="text-xs text-red-600 mt-1"
                        >
                            {{ colorForm.errors.color_code }}
                        </p>
                    </div>

                    <button
                        type="submit"
                        :disabled="colorForm.processing"
                        class="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-2 rounded-lg font-medium"
                    >
                        {{
                            colorForm.processing
                                ? "Saving..."
                                : editingColor
                                  ? "Update Color"
                                  : "Save Color"
                        }}
                    </button>
                </form>

                <div class="lg:col-span-2 space-y-6">
                    <!-- Color Lists Table -->
                    <div
                        class="bg-white rounded-xl border border-slate-200 overflow-hidden"
                    >
                        <div
                            class="p-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3"
                        >
                            <span class="font-semibold text-sm"
                                >Color Lists ({{ filteredColors.length }})</span
                            >
                            <div class="flex flex-wrap items-center gap-3 text-xs">
                                <input
                                    v-model="colorSearch"
                                    type="search"
                                    placeholder="Search color name or code..."
                                    aria-label="Search colors"
                                    class="border border-slate-300 rounded-md px-2.5 py-1.5 w-52 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <div class="flex items-center gap-2 text-slate-600">
                                    <label for="color_per_page">Show</label>
                                    <select
                                        id="color_per_page"
                                        :value="colorPerPage"
                                        @change="changeColorPerPage($event.target.value)"
                                        class="border border-slate-300 rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option
                                            v-for="opt in perPageOptions"
                                            :key="opt"
                                            :value="opt"
                                        >
                                            {{ opt === "all" ? "All" : opt }}
                                        </option>
                                    </select>
                                    <span>entries</span>
                                </div>
                            </div>
                        </div>

                        <div class="overflow-x-auto">
                            <table class="w-full text-sm">
                                <caption class="sr-only">Color Lists</caption>
                                <thead
                                    class="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase"
                                >
                                    <tr>
                                        <th class="p-3 text-left w-16">SL No</th>
                                        <th class="p-3 text-left">Color Name</th>
                                        <th class="p-3 text-left">Color Code</th>
                                        <th class="p-3 text-right w-36">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-if="!paginatedColors.length">
                                        <td
                                            colspan="4"
                                            class="p-6 text-center text-slate-500"
                                        >
                                            {{
                                                colorSearch.trim()
                                                    ? "No matching colors found."
                                                    : "No colors yet."
                                            }}
                                        </td>
                                    </tr>
                                    <tr
                                        v-for="(c, index) in paginatedColors"
                                        :key="c.id"
                                        class="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70"
                                    >
                                        <td class="p-3 text-slate-500 font-medium">
                                            {{ getColorSerialNo(index) }}
                                        </td>
                                        <td class="p-3 font-medium">
                                            {{ c.color_name }}
                                        </td>
                                        <td class="p-3">
                                            <span
                                                class="inline-flex items-center gap-2 font-mono text-xs text-slate-700"
                                            >
                                                <span
                                                    class="w-5 h-5 rounded-full border border-slate-300 shrink-0"
                                                    :style="{
                                                        backgroundColor:
                                                            c.color_code,
                                                    }"
                                                ></span>
                                                {{ c.color_code }}
                                            </span>
                                        </td>
                                        <td class="p-3">
                                            <div
                                                class="flex items-center justify-end gap-1.5"
                                            >
                                                <button
                                                    type="button"
                                                    @click="previewColor = c"
                                                    title="Preview"
                                                    aria-label="Preview color"
                                                    class="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        class="w-4 h-4"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        stroke-width="2"
                                                    >
                                                        <path
                                                            stroke-linecap="round"
                                                            stroke-linejoin="round"
                                                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                                        />
                                                        <circle
                                                            cx="12"
                                                            cy="12"
                                                            r="3"
                                                        />
                                                    </svg>
                                                </button>
                                                <button
                                                    type="button"
                                                    @click="openEditColor(c)"
                                                    title="Edit"
                                                    aria-label="Edit color"
                                                    class="p-1.5 rounded-md border border-blue-200 text-blue-600 hover:bg-blue-50 hover:text-blue-800"
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        class="w-4 h-4"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        stroke-width="2"
                                                    >
                                                        <path
                                                            stroke-linecap="round"
                                                            stroke-linejoin="round"
                                                            d="M16.862 3.487a2.25 2.25 0 113.182 3.182L7.5 19.213 3 20.5l1.287-4.5L16.862 3.487z"
                                                        />
                                                    </svg>
                                                </button>
                                                <button
                                                    type="button"
                                                    @click="trashColor(c.id)"
                                                    title="Delete"
                                                    aria-label="Trash color"
                                                    class="p-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50 hover:text-red-800"
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        class="w-4 h-4"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        stroke-width="2"
                                                    >
                                                        <path
                                                            stroke-linecap="round"
                                                            stroke-linejoin="round"
                                                            d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14zM10 11v6M14 11v6"
                                                        />
                                                    </svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div
                            v-if="filteredColors.length"
                            class="px-3 py-2.5 border-t border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600"
                        >
                            <div>
                                Showing <strong>{{ colorShowingFrom }}</strong
                                >–<strong>{{ colorShowingTo }}</strong> of
                                <strong>{{ filteredColors.length }}</strong>
                            </div>
                            <div
                                v-if="colorPerPage !== 'all' && totalColorPages > 1"
                                class="flex items-center gap-1"
                            >
                                <button
                                    type="button"
                                    @click="goToColorPage(colorPage - 1)"
                                    :disabled="colorPage === 1"
                                    class="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Prev
                                </button>
                                <button
                                    v-for="page in colorPageNumbers"
                                    :key="page"
                                    type="button"
                                    @click="goToColorPage(page)"
                                    :class="[
                                        'px-2.5 py-1 rounded border',
                                        page === colorPage
                                            ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                                            : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100',
                                    ]"
                                >
                                    {{ page }}
                                </button>
                                <button
                                    type="button"
                                    @click="goToColorPage(colorPage + 1)"
                                    :disabled="colorPage === totalColorPages"
                                    class="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Color Trash -->
                    <div
                        class="bg-white rounded-xl border border-slate-200 overflow-hidden"
                    >
                        <div
                            class="p-3 border-b border-slate-200 font-semibold text-sm flex items-center justify-between"
                        >
                            <span>Trashed Colors ({{ trashedColors.length }})</span>
                            <span
                                v-if="trashedColors.length"
                                class="text-xs font-normal text-slate-500"
                                >Restore or permanently delete</span
                            >
                        </div>
                        <div class="overflow-x-auto">
                            <table class="w-full text-sm">
                                <thead
                                    class="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase"
                                >
                                    <tr>
                                        <th class="p-3 text-left w-16">SL No</th>
                                        <th class="p-3 text-left">Color Name</th>
                                        <th class="p-3 text-left">Color Code</th>
                                        <th class="p-3 text-right w-56">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-if="!trashedColors.length">
                                        <td
                                            colspan="4"
                                            class="p-5 text-center text-slate-500"
                                        >
                                            Color trash is empty.
                                        </td>
                                    </tr>
                                    <tr
                                        v-for="(c, index) in trashedColors"
                                        :key="c.id"
                                        class="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70"
                                    >
                                        <td class="p-3 text-slate-500">
                                            {{ index + 1 }}
                                        </td>
                                        <td class="p-3 text-slate-700">
                                            {{ c.color_name }}
                                        </td>
                                        <td class="p-3">
                                            <span
                                                class="inline-flex items-center gap-2 font-mono text-xs text-slate-500"
                                            >
                                                <span
                                                    class="w-4 h-4 rounded-full border border-slate-300 opacity-70"
                                                    :style="{
                                                        backgroundColor:
                                                            c.color_code,
                                                    }"
                                                ></span>
                                                {{ c.color_code }}
                                            </span>
                                        </td>
                                        <td class="p-3">
                                            <div
                                                v-if="confirmDeleteColorId === c.id"
                                                class="flex items-center justify-end gap-1.5 text-xs"
                                            >
                                                <span class="text-slate-600"
                                                    >Delete forever?</span
                                                >
                                                <button
                                                    type="button"
                                                    @click="forceDeleteColor(c.id)"
                                                    class="px-2 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white font-medium"
                                                >
                                                    Confirm
                                                </button>
                                                <button
                                                    type="button"
                                                    @click="confirmDeleteColorId = null"
                                                    class="px-2 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                            <div
                                                v-else
                                                class="flex items-center justify-end gap-1.5 text-xs"
                                            >
                                                <button
                                                    type="button"
                                                    @click="restoreColor(c.id)"
                                                    class="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-emerald-200 text-emerald-700 hover:bg-emerald-50 font-medium"
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        class="w-3.5 h-3.5"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        stroke-width="2"
                                                    >
                                                        <path
                                                            stroke-linecap="round"
                                                            stroke-linejoin="round"
                                                            d="M4 4v5h5M20 12a8 8 0 11-2.34-5.66L20 9"
                                                        />
                                                    </svg>
                                                    Restore
                                                </button>
                                                <button
                                                    type="button"
                                                    @click="confirmDeleteColorId = c.id"
                                                    class="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50 font-medium"
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        class="w-3.5 h-3.5"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        stroke-width="2"
                                                    >
                                                        <path
                                                            stroke-linecap="round"
                                                            stroke-linejoin="round"
                                                            d="M6 18L18 6M6 6l12 12"
                                                        />
                                                    </svg>
                                                    Permanent Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>

            <!-- ==================== SIZES SECTION ==================== -->
            <section class="grid lg:grid-cols-3 gap-6">
                <form
                    @submit.prevent="submitSize"
                    class="bg-white rounded-xl border border-slate-200 p-4 space-y-4 h-fit text-sm"
                >
                    <div class="flex items-center justify-between">
                        <h2 class="font-semibold text-base">
                            {{ editingSize ? "Edit Size" : "Add Size" }}
                        </h2>
                        <button
                            v-if="editingSize"
                            type="button"
                            @click="resetSizeForm"
                            class="text-xs text-slate-500 hover:text-slate-800 hover:underline"
                        >
                            Cancel
                        </button>
                    </div>

                    <div>
                        <div class="flex items-center justify-between mb-1">
                            <label
                                for="gender_group_id"
                                class="block text-xs font-medium text-slate-600"
                                >Gender Group</label
                            >
                            <Link
                                href="/admin/gender-groups"
                                class="text-xs text-blue-600 hover:underline"
                                >Manage Groups</Link
                            >
                        </div>
                        <select
                            id="gender_group_id"
                            v-model="sizeForm.gender_group_id"
                            required
                            class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Select gender group</option>
                            <option
                                v-for="grp in genderGroups"
                                :key="grp.id"
                                :value="grp.id"
                            >
                                {{ grp.group_name }}
                            </option>
                        </select>
                        <p
                            v-if="!genderGroups.length"
                            class="text-xs text-amber-700 mt-1"
                        >
                            No active gender groups. Add one under Gender Groups first.
                        </p>
                        <p
                            v-if="sizeForm.errors.gender_group_id"
                            class="text-xs text-red-600 mt-1"
                        >
                            {{ sizeForm.errors.gender_group_id }}
                        </p>
                    </div>

                    <div>
                        <label
                            for="size_name"
                            class="block text-xs font-medium text-slate-600 mb-1"
                            >Size Name</label
                        >
                        <input
                            id="size_name"
                            v-model="sizeForm.size_name"
                            required
                            placeholder="e.g. M, XL, 42"
                            class="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p
                            v-if="sizeForm.errors.size_name"
                            class="text-xs text-red-600 mt-1"
                        >
                            {{ sizeForm.errors.size_name }}
                        </p>
                    </div>

                    <div>
                        <label
                            for="size_remarks"
                            class="block text-xs font-medium text-slate-600 mb-1"
                            >Remarks</label
                        >
                        <textarea
                            id="size_remarks"
                            v-model="sizeForm.remarks"
                            rows="3"
                            maxlength="500"
                            placeholder="Optional notes or fit remarks..."
                            class="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p
                            v-if="sizeForm.errors.remarks"
                            class="text-xs text-red-600 mt-1"
                        >
                            {{ sizeForm.errors.remarks }}
                        </p>
                    </div>

                    <button
                        type="submit"
                        :disabled="sizeForm.processing"
                        class="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-2 rounded-lg font-medium"
                    >
                        {{
                            sizeForm.processing
                                ? "Saving..."
                                : editingSize
                                  ? "Update Size"
                                  : "Save Size"
                        }}
                    </button>
                </form>

                <div class="lg:col-span-2 space-y-6">
                    <!-- Size Lists Table -->
                    <div
                        class="bg-white rounded-xl border border-slate-200 overflow-hidden"
                    >
                        <div
                            class="p-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3"
                        >
                            <span class="font-semibold text-sm"
                                >Size Lists ({{ filteredSizes.length }})</span
                            >
                            <div class="flex flex-wrap items-center gap-3 text-xs">
                                <select
                                    v-model="sizeGroupFilter"
                                    aria-label="Filter sizes by group"
                                    class="border border-slate-300 rounded-md px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">All Groups</option>
                                    <option
                                        v-for="grp in genderGroups"
                                        :key="grp.id"
                                        :value="grp.id"
                                    >
                                        {{ grp.group_name }}
                                    </option>
                                </select>
                                <input
                                    v-model="sizeSearch"
                                    type="search"
                                    placeholder="Search group, size, or remarks..."
                                    aria-label="Search sizes"
                                    class="border border-slate-300 rounded-md px-2.5 py-1.5 w-52 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <div class="flex items-center gap-2 text-slate-600">
                                    <label for="size_per_page">Show</label>
                                    <select
                                        id="size_per_page"
                                        :value="sizePerPage"
                                        @change="changeSizePerPage($event.target.value)"
                                        class="border border-slate-300 rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option
                                            v-for="opt in perPageOptions"
                                            :key="opt"
                                            :value="opt"
                                        >
                                            {{ opt === "all" ? "All" : opt }}
                                        </option>
                                    </select>
                                    <span>entries</span>
                                </div>
                            </div>
                        </div>

                        <div class="overflow-x-auto">
                            <table class="w-full text-sm">
                                <caption class="sr-only">Size Lists</caption>
                                <thead
                                    class="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase"
                                >
                                    <tr>
                                        <th class="p-3 text-left w-16">SL No</th>
                                        <th class="p-3 text-left">Group</th>
                                        <th class="p-3 text-left">Size</th>
                                        <th class="p-3 text-left">Remarks</th>
                                        <th class="p-3 text-right w-36">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-if="!paginatedSizes.length">
                                        <td
                                            colspan="5"
                                            class="p-6 text-center text-slate-500"
                                        >
                                            {{
                                                sizeSearch.trim() || sizeGroupFilter
                                                    ? "No matching sizes found."
                                                    : "No sizes yet."
                                            }}
                                        </td>
                                    </tr>
                                    <tr
                                        v-for="(s, index) in paginatedSizes"
                                        :key="s.id"
                                        class="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70"
                                    >
                                        <td class="p-3 text-slate-500 font-medium">
                                            {{ getSizeSerialNo(index) }}
                                        </td>
                                        <td class="p-3 text-slate-700 font-medium">
                                            {{ s.gender_group?.group_name || "—" }}
                                        </td>
                                        <td class="p-3 font-medium">
                                            {{ s.size_name }}
                                        </td>
                                        <td
                                            class="p-3 text-slate-500 max-w-56 truncate"
                                            :title="s.remarks || ''"
                                        >
                                            {{ s.remarks || "—" }}
                                        </td>
                                        <td class="p-3">
                                            <div
                                                class="flex items-center justify-end gap-1.5"
                                            >
                                                <button
                                                    type="button"
                                                    @click="previewSize = s"
                                                    title="Preview"
                                                    aria-label="Preview size"
                                                    class="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        class="w-4 h-4"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        stroke-width="2"
                                                    >
                                                        <path
                                                            stroke-linecap="round"
                                                            stroke-linejoin="round"
                                                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                                        />
                                                        <circle
                                                            cx="12"
                                                            cy="12"
                                                            r="3"
                                                        />
                                                    </svg>
                                                </button>
                                                <button
                                                    type="button"
                                                    @click="openEditSize(s)"
                                                    title="Edit"
                                                    aria-label="Edit size"
                                                    class="p-1.5 rounded-md border border-blue-200 text-blue-600 hover:bg-blue-50 hover:text-blue-800"
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        class="w-4 h-4"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        stroke-width="2"
                                                    >
                                                        <path
                                                            stroke-linecap="round"
                                                            stroke-linejoin="round"
                                                            d="M16.862 3.487a2.25 2.25 0 113.182 3.182L7.5 19.213 3 20.5l1.287-4.5L16.862 3.487z"
                                                        />
                                                    </svg>
                                                </button>
                                                <button
                                                    type="button"
                                                    @click="trashSize(s.id)"
                                                    title="Delete"
                                                    aria-label="Trash size"
                                                    class="p-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50 hover:text-red-800"
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        class="w-4 h-4"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        stroke-width="2"
                                                    >
                                                        <path
                                                            stroke-linecap="round"
                                                            stroke-linejoin="round"
                                                            d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14zM10 11v6M14 11v6"
                                                        />
                                                    </svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div
                            v-if="filteredSizes.length"
                            class="px-3 py-2.5 border-t border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600"
                        >
                            <div>
                                Showing <strong>{{ sizeShowingFrom }}</strong
                                >–<strong>{{ sizeShowingTo }}</strong> of
                                <strong>{{ filteredSizes.length }}</strong>
                            </div>
                            <div
                                v-if="sizePerPage !== 'all' && totalSizePages > 1"
                                class="flex items-center gap-1"
                            >
                                <button
                                    type="button"
                                    @click="goToSizePage(sizePage - 1)"
                                    :disabled="sizePage === 1"
                                    class="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Prev
                                </button>
                                <button
                                    v-for="page in sizePageNumbers"
                                    :key="page"
                                    type="button"
                                    @click="goToSizePage(page)"
                                    :class="[
                                        'px-2.5 py-1 rounded border',
                                        page === sizePage
                                            ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                                            : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100',
                                    ]"
                                >
                                    {{ page }}
                                </button>
                                <button
                                    type="button"
                                    @click="goToSizePage(sizePage + 1)"
                                    :disabled="sizePage === totalSizePages"
                                    class="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Size Trash -->
                    <div
                        class="bg-white rounded-xl border border-slate-200 overflow-hidden"
                    >
                        <div
                            class="p-3 border-b border-slate-200 font-semibold text-sm flex items-center justify-between"
                        >
                            <span>Trashed Sizes ({{ trashedSizes.length }})</span>
                            <span
                                v-if="trashedSizes.length"
                                class="text-xs font-normal text-slate-500"
                                >Restore or permanently delete</span
                            >
                        </div>
                        <div class="overflow-x-auto">
                            <table class="w-full text-sm">
                                <thead
                                    class="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase"
                                >
                                    <tr>
                                        <th class="p-3 text-left w-16">SL No</th>
                                        <th class="p-3 text-left">Group</th>
                                        <th class="p-3 text-left">Size</th>
                                        <th class="p-3 text-left">Remarks</th>
                                        <th class="p-3 text-right w-56">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-if="!trashedSizes.length">
                                        <td
                                            colspan="5"
                                            class="p-5 text-center text-slate-500"
                                        >
                                            Size trash is empty.
                                        </td>
                                    </tr>
                                    <tr
                                        v-for="(s, index) in trashedSizes"
                                        :key="s.id"
                                        class="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70"
                                    >
                                        <td class="p-3 text-slate-500">
                                            {{ index + 1 }}
                                        </td>
                                        <td class="p-3 text-slate-600">
                                            {{ s.gender_group?.group_name || "—" }}
                                        </td>
                                        <td class="p-3 text-slate-700">
                                            {{ s.size_name }}
                                        </td>
                                        <td
                                            class="p-3 text-slate-500 max-w-48 truncate"
                                        >
                                            {{ s.remarks || "—" }}
                                        </td>
                                        <td class="p-3">
                                            <div
                                                v-if="confirmDeleteSizeId === s.id"
                                                class="flex items-center justify-end gap-1.5 text-xs"
                                            >
                                                <span class="text-slate-600"
                                                    >Delete forever?</span
                                                >
                                                <button
                                                    type="button"
                                                    @click="forceDeleteSize(s.id)"
                                                    class="px-2 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white font-medium"
                                                >
                                                    Confirm
                                                </button>
                                                <button
                                                    type="button"
                                                    @click="confirmDeleteSizeId = null"
                                                    class="px-2 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                            <div
                                                v-else
                                                class="flex items-center justify-end gap-1.5 text-xs"
                                            >
                                                <button
                                                    type="button"
                                                    @click="restoreSize(s.id)"
                                                    class="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-emerald-200 text-emerald-700 hover:bg-emerald-50 font-medium"
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        class="w-3.5 h-3.5"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        stroke-width="2"
                                                    >
                                                        <path
                                                            stroke-linecap="round"
                                                            stroke-linejoin="round"
                                                            d="M4 4v5h5M20 12a8 8 0 11-2.34-5.66L20 9"
                                                        />
                                                    </svg>
                                                    Restore
                                                </button>
                                                <button
                                                    type="button"
                                                    @click="confirmDeleteSizeId = s.id"
                                                    class="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50 font-medium"
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        class="w-3.5 h-3.5"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        stroke-width="2"
                                                    >
                                                        <path
                                                            stroke-linecap="round"
                                                            stroke-linejoin="round"
                                                            d="M6 18L18 6M6 6l12 12"
                                                        />
                                                    </svg>
                                                    Permanent Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>
        </div>

        <!-- Color Preview Modal -->
        <div
            v-if="previewColor"
            class="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
            @click.self="previewColor = null"
        >
            <div class="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden">
                <div class="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                    <h2 class="font-semibold text-base">Color Preview</h2>
                    <button
                        type="button"
                        @click="previewColor = null"
                        aria-label="Close preview"
                        class="text-slate-400 hover:text-slate-700 text-xl leading-none"
                    >
                        &times;
                    </button>
                </div>
                <div class="p-4 space-y-4">
                    <div
                        class="h-28 rounded-lg border border-slate-200"
                        :style="{ backgroundColor: previewColor.color_code }"
                    ></div>
                    <div class="text-sm space-y-1.5">
                        <div>
                            <span class="text-slate-500">ID:</span>
                            <strong> #{{ previewColor.id }}</strong>
                        </div>
                        <div>
                            <span class="text-slate-500">Color Name:</span>
                            <strong> {{ previewColor.color_name }}</strong>
                        </div>
                        <div>
                            <span class="text-slate-500">Color Code:</span>
                            <strong class="font-mono"> {{ previewColor.color_code }}</strong>
                        </div>
                    </div>
                </div>
                <div class="px-4 py-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2 text-sm">
                    <button
                        type="button"
                        @click="openEditColor(previewColor)"
                        class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
                    >
                        Edit Color
                    </button>
                    <button
                        type="button"
                        @click="previewColor = null"
                        class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>

        <!-- Size Preview Modal -->
        <div
            v-if="previewSize"
            class="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
            @click.self="previewSize = null"
        >
            <div class="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden">
                <div class="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                    <h2 class="font-semibold text-base">Size Preview</h2>
                    <button
                        type="button"
                        @click="previewSize = null"
                        aria-label="Close preview"
                        class="text-slate-400 hover:text-slate-700 text-xl leading-none"
                    >
                        &times;
                    </button>
                </div>
                <div class="p-4 space-y-4">
                    <div
                        class="h-24 rounded-lg border border-slate-200 bg-slate-100 flex flex-col items-center justify-center"
                    >
                        <span class="text-xs uppercase tracking-wide text-slate-500 font-medium">
                            {{ previewSize.gender_group?.group_name || "—" }}
                        </span>
                        <span class="text-2xl font-bold text-slate-800">
                            {{ previewSize.size_name }}
                        </span>
                    </div>
                    <div class="text-sm space-y-1.5">
                        <div>
                            <span class="text-slate-500">ID:</span>
                            <strong> #{{ previewSize.id }}</strong>
                        </div>
                        <div>
                            <span class="text-slate-500">Group:</span>
                            <strong> {{ previewSize.gender_group?.group_name || "—" }}</strong>
                        </div>
                        <div>
                            <span class="text-slate-500">Size:</span>
                            <strong> {{ previewSize.size_name }}</strong>
                        </div>
                        <div>
                            <span class="text-slate-500">Remarks:</span>
                            <p class="text-slate-700 mt-0.5 whitespace-pre-wrap">
                                {{ previewSize.remarks || "—" }}
                            </p>
                        </div>
                    </div>
                </div>
                <div class="px-4 py-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2 text-sm">
                    <button
                        type="button"
                        @click="openEditSize(previewSize)"
                        class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
                    >
                        Edit Size
                    </button>
                    <button
                        type="button"
                        @click="previewSize = null"
                        class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    </AdminLayout>
</template>
