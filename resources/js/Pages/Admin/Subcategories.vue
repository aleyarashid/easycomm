<script setup>
import { ref, computed, watch, onBeforeUnmount } from "vue";
import { useForm, router } from "@inertiajs/vue3";
import AdminLayout from "@/Layouts/AdminLayout.vue";

const props = defineProps({
    categories: { type: Array, default: () => [] },
    subcategories: { type: Array, default: () => [] },
    trashed: { type: Array, default: () => [] },
});

// Form (Add / Edit)
const form = useForm({
    category_id: "",
    subcategory_name: "",
    subcategory_image: null,
    remarks: "",
});
const editingSubcategory = ref(null);
const previewSubcategory = ref(null);
const fileInput = ref(null);
const previewUrl = ref(null);

// Search & Pagination state
const searchQuery = ref("");
const perPageOptions = [5, 10, 25, 50, "all"];
const perPage = ref(5);
const currentPage = ref(1);

const filteredSubcategories = computed(() => {
    const term = searchQuery.value.trim().toLowerCase();
    if (!term) return props.subcategories;
    return props.subcategories.filter((s) => {
        const name = (s.subcategory_name || "").toLowerCase();
        const catName = (s.category?.category_name || "").toLowerCase();
        const remarks = (s.remarks || "").toLowerCase();
        return name.includes(term) || catName.includes(term) || remarks.includes(term);
    });
});

const effectivePerPage = computed(() =>
    perPage.value === "all"
        ? Math.max(1, filteredSubcategories.value.length)
        : Number(perPage.value),
);

const totalPages = computed(() =>
    Math.max(1, Math.ceil(filteredSubcategories.value.length / effectivePerPage.value)),
);

const paginatedSubcategories = computed(() => {
    if (perPage.value === "all") return filteredSubcategories.value;
    const start = (currentPage.value - 1) * effectivePerPage.value;
    return filteredSubcategories.value.slice(start, start + effectivePerPage.value);
});

const showingFrom = computed(() => {
    if (!filteredSubcategories.value.length) return 0;
    return perPage.value === "all"
        ? 1
        : (currentPage.value - 1) * effectivePerPage.value + 1;
});

const showingTo = computed(() => {
    if (!filteredSubcategories.value.length) return 0;
    return perPage.value === "all"
        ? filteredSubcategories.value.length
        : Math.min(
              filteredSubcategories.value.length,
              currentPage.value * effectivePerPage.value,
          );
});

const pageNumbers = computed(() =>
    Array.from({ length: totalPages.value }, (_, i) => i + 1),
);

watch(searchQuery, () => {
    currentPage.value = 1;
});

watch([perPage, () => filteredSubcategories.value.length], () => {
    if (currentPage.value > totalPages.value) {
        currentPage.value = totalPages.value;
    }
});

const changePerPage = (value) => {
    perPage.value = value === "all" ? "all" : Number(value);
    currentPage.value = 1;
};

const goToPage = (page) => {
    currentPage.value = Math.min(totalPages.value, Math.max(1, page));
};

const getSerialNo = (index) => {
    if (perPage.value === "all") return index + 1;
    return (currentPage.value - 1) * effectivePerPage.value + index + 1;
};

// Image preview helpers
const isObjectUrl = ref(false);

const revokePreview = () => {
    if (previewUrl.value && isObjectUrl.value) {
        URL.revokeObjectURL(previewUrl.value);
    }
    previewUrl.value = null;
    isObjectUrl.value = false;
};

const onFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    revokePreview();
    form.subcategory_image = file;
    if (file) {
        previewUrl.value = URL.createObjectURL(file);
        isObjectUrl.value = true;
    } else if (editingSubcategory.value?.subcategory_image) {
        previewUrl.value = `/storage/${editingSubcategory.value.subcategory_image}`;
        isObjectUrl.value = false;
    }
};

const clearImage = () => {
    revokePreview();
    form.subcategory_image = null;
    if (fileInput.value) fileInput.value.value = "";
};

const resetForm = () => {
    editingSubcategory.value = null;
    form.reset();
    form.clearErrors();
    clearImage();
};

const openEdit = (subcategory) => {
    previewSubcategory.value = null;
    editingSubcategory.value = subcategory;
    form.clearErrors();
    form.category_id = subcategory.category_id;
    form.subcategory_name = subcategory.subcategory_name;
    form.remarks = subcategory.remarks || "";
    form.subcategory_image = null;
    if (fileInput.value) fileInput.value.value = "";
    revokePreview();
    if (subcategory.subcategory_image) {
        previewUrl.value = `/storage/${subcategory.subcategory_image}`;
        isObjectUrl.value = false;
    }
};

const openPreview = (subcategory) => {
    previewSubcategory.value = subcategory;
};

const closePreview = () => {
    previewSubcategory.value = null;
};

const submit = () => {
    if (editingSubcategory.value) {
        form.transform((data) => ({ ...data, _method: "put" })).post(
            `/admin/subcategories/${editingSubcategory.value.id}`,
            {
                forceFormData: true,
                onSuccess: resetForm,
            },
        );
        return;
    }

    form.transform((data) => data).post("/admin/subcategories", {
        forceFormData: true,
        onSuccess: resetForm,
    });
};

const confirmDeleteId = ref(null);
const trash = (id) =>
    router.delete(`/admin/subcategories/${id}`, { preserveScroll: true });
const restore = (id) => {
    confirmDeleteId.value = null;
    router.post(
        `/admin/subcategories/${id}/restore`,
        {},
        { preserveScroll: true },
    );
};
const forceDelete = (id) => {
    confirmDeleteId.value = null;
    router.delete(`/admin/subcategories/${id}/force`, { preserveScroll: true });
};

onBeforeUnmount(revokePreview);
</script>

<template>
    <Head title="Subcategories" />
    <AdminLayout>
        <h1 class="text-2xl font-bold mb-6">Subcategories</h1>
        <div class="grid lg:grid-cols-3 gap-6">
            <form
                @submit.prevent="submit"
                class="bg-white rounded-xl border border-slate-200 p-4 space-y-4 h-fit text-sm"
            >
                <div class="flex items-center justify-between">
                    <div class="font-semibold text-base">
                        {{
                            editingSubcategory
                                ? "Edit Subcategory"
                                : "Add Subcategory"
                        }}
                    </div>
                    <button
                        v-if="editingSubcategory"
                        type="button"
                        @click="resetForm"
                        class="text-xs text-slate-500 hover:text-slate-800 hover:underline"
                    >
                        Cancel
                    </button>
                </div>

                <div>
                    <label
                        for="category_id"
                        class="block text-xs font-medium text-slate-600 mb-1"
                        >Category</label
                    >
                    <select
                        id="category_id"
                        v-model="form.category_id"
                        required
                        class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">Select category</option>
                        <option
                            v-for="c in categories"
                            :key="c.id"
                            :value="c.id"
                        >
                            {{ c.category_name }}
                        </option>
                    </select>
                    <p
                        v-if="form.errors.category_id"
                        class="text-xs text-red-600 mt-1"
                    >
                        {{ form.errors.category_id }}
                    </p>
                </div>

                <div>
                    <label
                        for="subcategory_name"
                        class="block text-xs font-medium text-slate-600 mb-1"
                        >Subcategory Name</label
                    >
                    <input
                        id="subcategory_name"
                        v-model="form.subcategory_name"
                        required
                        placeholder="Subcategory name"
                        class="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p
                        v-if="form.errors.subcategory_name"
                        class="text-xs text-red-600 mt-1"
                    >
                        {{ form.errors.subcategory_name }}
                    </p>
                </div>

                <div>
                    <label
                        for="remarks"
                        class="block text-xs font-medium text-slate-600 mb-1"
                        >Remarks</label
                    >
                    <textarea
                        id="remarks"
                        v-model="form.remarks"
                        rows="3"
                        maxlength="500"
                        placeholder="Optional notes or remarks..."
                        class="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p
                        v-if="form.errors.remarks"
                        class="text-xs text-red-600 mt-1"
                    >
                        {{ form.errors.remarks }}
                    </p>
                </div>

                <div>
                    <label
                        class="block text-xs font-medium text-slate-600 mb-1"
                    >
                        Subcategory Image
                        {{ editingSubcategory ? "(optional to replace)" : "" }}
                    </label>
                    <label
                        for="subcategory_image"
                        class="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition overflow-hidden"
                    >
                        <img
                            v-if="previewUrl"
                            :src="previewUrl"
                            alt="Subcategory preview"
                            class="w-full h-full object-cover"
                        />
                        <div v-else class="text-center px-4 text-slate-500">
                            <div class="font-medium text-slate-700">
                                Click to choose an image
                            </div>
                            <div class="text-xs mt-1">
                                PNG, JPG, GIF, WebP (max 4MB)
                            </div>
                        </div>
                        <input
                            id="subcategory_image"
                            ref="fileInput"
                            type="file"
                            accept="image/*"
                            class="hidden"
                            @change="onFileChange"
                        />
                    </label>
                    <div
                        v-if="form.subcategory_image"
                        class="flex items-center justify-between mt-1.5 text-xs text-slate-600"
                    >
                        <span class="truncate pr-2">{{
                            form.subcategory_image.name
                        }}</span>
                        <button
                            type="button"
                            @click="clearImage"
                            class="text-red-600 hover:underline shrink-0"
                        >
                            Remove
                        </button>
                    </div>
                    <p
                        v-if="form.errors.subcategory_image"
                        class="text-xs text-red-600 mt-1"
                    >
                        {{ form.errors.subcategory_image }}
                    </p>
                </div>

                <button
                    type="submit"
                    :disabled="form.processing"
                    class="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-2 rounded-lg font-medium"
                >
                    {{
                        form.processing
                            ? "Saving..."
                            : editingSubcategory
                              ? "Update Subcategory"
                              : "Save Subcategory"
                    }}
                </button>
            </form>

            <div class="lg:col-span-2 space-y-6">
                <div
                    class="bg-white rounded-xl border border-slate-200 overflow-hidden"
                >
                    <div
                        class="p-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3"
                    >
                        <span class="font-semibold text-sm"
                            >Active Subcategories ({{
                                filteredSubcategories.length
                            }})</span
                        >
                        <div class="flex flex-wrap items-center gap-3 text-xs">
                            <input
                                v-model="searchQuery"
                                type="search"
                                placeholder="Search subcategory, category, remarks..."
                                aria-label="Search subcategories"
                                class="border border-slate-300 rounded-md px-2.5 py-1.5 w-60 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <div
                                class="flex items-center gap-2 text-slate-600"
                            >
                                <label for="sub_per_page">Show</label>
                                <select
                                    id="sub_per_page"
                                    :value="perPage"
                                    @change="changePerPage($event.target.value)"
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
                            <thead
                                class="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase"
                            >
                                <tr>
                                    <th class="p-3 text-left w-16">SL No</th>
                                    <th class="p-3 text-left w-24">Image</th>
                                    <th class="p-3 text-left">Category</th>
                                    <th class="p-3 text-left">Name</th>
                                    <th class="p-3 text-left">Remarks</th>
                                    <th class="p-3 text-right w-36">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-if="!paginatedSubcategories.length">
                                    <td
                                        colspan="6"
                                        class="p-6 text-center text-slate-500"
                                    >
                                        {{
                                            searchQuery.trim()
                                                ? "No matching subcategories found."
                                                : "No subcategories yet."
                                        }}
                                    </td>
                                </tr>
                                <tr
                                    v-for="(s, index) in paginatedSubcategories"
                                    :key="s.id"
                                    class="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70"
                                >
                                    <td class="p-3 text-slate-500 font-medium">
                                        {{ getSerialNo(index) }}
                                    </td>
                                    <td class="p-3">
                                        <img
                                            v-if="s.subcategory_image"
                                            :src="`/storage/${s.subcategory_image}`"
                                            :alt="s.subcategory_name"
                                            class="w-14 h-10 object-cover rounded border border-slate-200"
                                        />
                                        <div
                                            v-else
                                            class="w-14 h-10 rounded flex items-center justify-center text-xs font-semibold text-white"
                                            :style="{
                                                backgroundColor:
                                                    s.category?.accent ||
                                                    '#1e3a5f',
                                            }"
                                        >
                                            {{
                                                s.subcategory_name
                                                    .slice(0, 2)
                                                    .toUpperCase()
                                            }}
                                        </div>
                                    </td>
                                    <td class="p-3 text-slate-600">
                                        {{ s.category?.category_name || "—" }}
                                    </td>
                                    <td class="p-3 font-medium">
                                        {{ s.subcategory_name }}
                                    </td>
                                    <td
                                        class="p-3 text-slate-500 max-w-48 truncate"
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
                                                @click="openPreview(s)"
                                                title="Preview"
                                                aria-label="Preview subcategory"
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
                                                @click="openEdit(s)"
                                                title="Edit"
                                                aria-label="Edit subcategory"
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
                                                @click="trash(s.id)"
                                                title="Move to Trash"
                                                aria-label="Trash subcategory"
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

                    <!-- Pagination Footer -->
                    <div
                        v-if="filteredSubcategories.length"
                        class="px-3 py-2.5 border-t border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600"
                    >
                        <div>
                            Showing <strong>{{ showingFrom }}</strong
                            >–<strong>{{ showingTo }}</strong> of
                            <strong>{{ filteredSubcategories.length }}</strong>
                        </div>

                        <div
                            v-if="perPage !== 'all' && totalPages > 1"
                            class="flex items-center gap-1"
                        >
                            <button
                                type="button"
                                @click="goToPage(currentPage - 1)"
                                :disabled="currentPage === 1"
                                class="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Prev
                            </button>
                            <button
                                v-for="page in pageNumbers"
                                :key="page"
                                type="button"
                                @click="goToPage(page)"
                                :class="[
                                    'px-2.5 py-1 rounded border',
                                    page === currentPage
                                        ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100',
                                ]"
                            >
                                {{ page }}
                            </button>
                            <button
                                type="button"
                                @click="goToPage(currentPage + 1)"
                                :disabled="currentPage === totalPages"
                                class="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>

                <div
                    class="bg-white rounded-xl border border-slate-200 overflow-hidden"
                >
                    <div
                        class="p-3 border-b border-slate-200 font-semibold text-sm flex items-center justify-between"
                    >
                        <span>Trash ({{ trashed.length }})</span>
                        <span
                            v-if="trashed.length"
                            class="text-xs font-normal text-slate-500"
                        >
                            Restore or permanently delete trashed items
                        </span>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-sm">
                            <thead
                                class="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase"
                            >
                                <tr>
                                    <th class="p-3 text-left w-16">SL No</th>
                                    <th class="p-3 text-left w-24">Image</th>
                                    <th class="p-3 text-left">Category</th>
                                    <th class="p-3 text-left">Name</th>
                                    <th class="p-3 text-left">Remarks</th>
                                    <th class="p-3 text-right w-56">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-if="!trashed.length">
                                    <td
                                        colspan="6"
                                        class="p-6 text-center text-slate-500"
                                    >
                                        Trash is empty.
                                    </td>
                                </tr>
                                <tr
                                    v-for="(s, index) in trashed"
                                    :key="s.id"
                                    class="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70"
                                >
                                    <td class="p-3 text-slate-500">
                                        {{ index + 1 }}
                                    </td>
                                    <td class="p-3">
                                        <img
                                            v-if="s.subcategory_image"
                                            :src="`/storage/${s.subcategory_image}`"
                                            :alt="s.subcategory_name"
                                            class="w-14 h-10 object-cover rounded border border-slate-200 opacity-70"
                                        />
                                        <div
                                            v-else
                                            class="w-14 h-10 rounded flex items-center justify-center text-xs font-semibold text-white opacity-70"
                                            :style="{
                                                backgroundColor:
                                                    s.category?.accent ||
                                                    '#64748b',
                                            }"
                                        >
                                            {{
                                                s.subcategory_name
                                                    .slice(0, 2)
                                                    .toUpperCase()
                                            }}
                                        </div>
                                    </td>
                                    <td class="p-3 text-slate-500">
                                        {{ s.category?.category_name || "—" }}
                                    </td>
                                    <td class="p-3">{{ s.subcategory_name }}</td>
                                    <td
                                        class="p-3 text-slate-500 max-w-40 truncate"
                                    >
                                        {{ s.remarks || "—" }}
                                    </td>
                                    <td class="p-3">
                                        <div
                                            v-if="confirmDeleteId === s.id"
                                            class="flex items-center justify-end gap-1.5 text-xs"
                                        >
                                            <span class="text-slate-600"
                                                >Delete forever?</span
                                            >
                                            <button
                                                type="button"
                                                @click="forceDelete(s.id)"
                                                class="px-2 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white font-medium"
                                            >
                                                Confirm
                                            </button>
                                            <button
                                                type="button"
                                                @click="confirmDeleteId = null"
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
                                                @click="restore(s.id)"
                                                title="Restore"
                                                aria-label="Restore subcategory"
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
                                                @click="confirmDeleteId = s.id"
                                                title="Permanent Delete"
                                                aria-label="Permanently delete subcategory"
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
        </div>

        <!-- Preview Modal -->
        <div
            v-if="previewSubcategory"
            class="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
            @click.self="closePreview"
        >
            <div
                class="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden"
            >
                <div
                    class="px-4 py-3 border-b border-slate-200 flex items-center justify-between"
                >
                    <h2 class="font-semibold text-base">Subcategory Preview</h2>
                    <button
                        type="button"
                        @click="closePreview"
                        aria-label="Close preview"
                        class="text-slate-400 hover:text-slate-700 text-xl leading-none"
                    >
                        &times;
                    </button>
                </div>
                <div class="p-4 space-y-4">
                    <div
                        class="aspect-video rounded-lg overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center"
                    >
                        <img
                            v-if="previewSubcategory.subcategory_image"
                            :src="`/storage/${previewSubcategory.subcategory_image}`"
                            :alt="previewSubcategory.subcategory_name"
                            class="w-full h-full object-cover"
                        />
                        <div
                            v-else
                            class="w-full h-full flex items-center justify-center text-3xl font-bold text-white"
                            :style="{
                                backgroundColor:
                                    previewSubcategory.category?.accent ||
                                    '#1e3a5f',
                            }"
                        >
                            {{
                                previewSubcategory.subcategory_name
                                    .slice(0, 2)
                                    .toUpperCase()
                            }}
                        </div>
                    </div>
                    <div class="text-sm space-y-1.5">
                        <div>
                            <span class="text-slate-500">ID:</span>
                            <strong> #{{ previewSubcategory.id }}</strong>
                        </div>
                        <div>
                            <span class="text-slate-500">Category:</span>
                            <strong>
                                {{
                                    previewSubcategory.category?.category_name ||
                                    "—"
                                }}</strong
                            >
                        </div>
                        <div>
                            <span class="text-slate-500">Name:</span>
                            <strong>
                                {{ previewSubcategory.subcategory_name }}</strong
                            >
                        </div>
                        <div>
                            <span class="text-slate-500">Remarks:</span>
                            <p class="text-slate-700 mt-0.5 whitespace-pre-wrap">
                                {{ previewSubcategory.remarks || "—" }}
                            </p>
                        </div>
                    </div>
                </div>
                <div
                    class="px-4 py-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2 text-sm"
                >
                    <button
                        type="button"
                        @click="openEdit(previewSubcategory)"
                        class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
                    >
                        Edit Subcategory
                    </button>
                    <button
                        type="button"
                        @click="closePreview"
                        class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    </AdminLayout>
</template>
