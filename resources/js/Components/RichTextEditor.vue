<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { sanitizeHtml, stripHtml } from '@/utils/sanitizeHtml';

const props = defineProps({
    modelValue: { type: String, default: '' },
    placeholder: { type: String, default: 'Write content here...' },
    minHeight: { type: String, default: '150px' },
    id: { type: String, default: '' },
});

const emit = defineEmits(['update:modelValue']);

const rootRef = ref(null);
const editorRef = ref(null);
const imageFileInput = ref(null);

const sourceMode = ref(false);
const fullscreen = ref(false);
const activePanel = ref(null); // 'color' | 'link' | 'image' | 'table' | 'help' | null
const localValue = ref(props.modelValue || '');
const currentHeight = ref(parseInt(props.minHeight, 10) || 150);
const isInsideTable = ref(false);
const activeBlockTag = ref('P');
const activeFontName = ref('');
const activeFontSize = ref('14px');
const activeLineHeight = ref('');
const activeStates = ref({
    bold: false,
    italic: false,
    underline: false,
    strikeThrough: false,
    superscript: false,
    subscript: false,
    insertUnorderedList: false,
    insertOrderedList: false,
    justifyLeft: false,
    justifyCenter: false,
    justifyRight: false,
    justifyFull: false,
});

// Link popover
const linkText = ref('');
const linkUrl = ref('https://');
const linkError = ref('');

// Image popover
const imageTab = ref('url'); // 'url' | 'upload'
const imageUrl = ref('');
const imageAlt = ref('');
const imageWidth = ref('100%');
const imageError = ref('');

// Color popover
const foreColorCustom = ref('#1e293b');
const backColorCustom = ref('#fef08a');

// Table picker
const tableHoverRows = ref(0);
const tableHoverCols = ref(0);

// Saved selection range across toolbar popovers/selects
let savedRange = null;

const COLOR_SWATCHES = [
    '#000000', '#334155', '#64748b', '#94a3b8', '#cbd5e1', '#e2e8f0', '#f1f5f9', '#ffffff',
    '#dc2626', '#ea580c', '#d97706', '#ca8a04', '#16a34a', '#0891b2', '#2563eb', '#7c3aed',
    '#ef4444', '#f97316', '#f59e0b', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6',
    '#fecaca', '#fed7aa', '#fde68a', '#fef08a', '#bbf7d0', '#a5f3fc', '#bfdbfe', '#ddd6fe',
];

const FONT_FAMILIES = [
    { label: 'Default Font', value: '' },
    { label: 'Arial', value: 'Arial, sans-serif' },
    { label: 'Georgia', value: 'Georgia, serif' },
    { label: 'Times New Roman', value: "'Times New Roman', serif" },
    { label: 'Verdana', value: 'Verdana, sans-serif' },
    { label: 'Tahoma', value: 'Tahoma, sans-serif' },
    { label: 'Trebuchet MS', value: "'Trebuchet MS', sans-serif" },
    { label: 'Courier New', value: "'Courier New', monospace" },
];

const FONT_SIZES = ['10px', '12px', '13px', '14px', '16px', '18px', '20px', '24px', '28px', '32px', '36px'];
const LINE_HEIGHTS = ['1.0', '1.2', '1.4', '1.5', '1.8', '2.0', '2.5', '3.0'];

const plainTextStats = computed(() => {
    const text = stripHtml(localValue.value);
    const chars = text.length;
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    return { chars, words };
});

const editorStyle = computed(() => ({
    minHeight: fullscreen.value ? 'calc(100vh - 140px)' : `${currentHeight.value}px`,
    maxHeight: fullscreen.value ? 'calc(100vh - 140px)' : '620px',
}));

const syncEditorDom = (html) => {
    if (!editorRef.value) return;
    const clean = sanitizeHtml(html);
    if (editorRef.value.innerHTML !== clean) {
        editorRef.value.innerHTML = clean;
    }
};

const emitClean = (raw) => {
    const clean = sanitizeHtml(raw);
    localValue.value = clean;
    emit('update:modelValue', clean);
    return clean;
};

const saveSelection = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !editorRef.value) return;
    const range = sel.getRangeAt(0);
    if (editorRef.value.contains(range.commonAncestorContainer)) {
        savedRange = range.cloneRange();
    }
};

const restoreSelection = () => {
    if (!editorRef.value) return false;
    editorRef.value.focus();
    const sel = window.getSelection();
    if (!sel) return false;
    if (savedRange && editorRef.value.contains(savedRange.commonAncestorContainer)) {
        sel.removeAllRanges();
        sel.addRange(savedRange);
        return true;
    }
    return false;
};

const closestInEditor = (selector) => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !editorRef.value) return null;
    let node = sel.anchorNode;
    if (node && node.nodeType === Node.TEXT_NODE) node = node.parentElement;
    while (node && node !== editorRef.value) {
        if (node.matches && node.matches(selector)) return node;
        node = node.parentElement;
    }
    return null;
};

const updateToolbarState = () => {
    if (sourceMode.value || !editorRef.value) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !editorRef.value.contains(sel.anchorNode)) {
        return;
    }
    saveSelection();
    const q = (cmd) => {
        try {
            return Boolean(document.queryCommandState(cmd));
        } catch {
            return false;
        }
    };
    activeStates.value = {
        bold: q('bold'),
        italic: q('italic'),
        underline: q('underline'),
        strikeThrough: q('strikeThrough'),
        superscript: q('superscript'),
        subscript: q('subscript'),
        insertUnorderedList: q('insertUnorderedList'),
        insertOrderedList: q('insertOrderedList'),
        justifyLeft: q('justifyLeft'),
        justifyCenter: q('justifyCenter'),
        justifyRight: q('justifyRight'),
        justifyFull: q('justifyFull'),
    };
    const block = closestInEditor('h1,h2,h3,h4,h5,h6,p,blockquote,pre,div');
    activeBlockTag.value = block ? block.tagName.toUpperCase() : 'P';
    isInsideTable.value = Boolean(closestInEditor('table'));
};

const onInput = () => {
    if (!editorRef.value) return;
    const raw = editorRef.value.innerHTML;
    localValue.value = raw;
    emit('update:modelValue', sanitizeHtml(raw));
    updateToolbarState();
};

const onBlur = () => {
    if (!sourceMode.value && editorRef.value) {
        emitClean(editorRef.value.innerHTML);
    }
};

const onPaste = (e) => {
    if (sourceMode.value || !editorRef.value) return;
    const html = e.clipboardData?.getData('text/html');
    const text = e.clipboardData?.getData('text/plain');
    if (html) {
        e.preventDefault();
        const safe = sanitizeHtml(html);
        document.execCommand('insertHTML', false, safe);
        onInput();
    } else if (text !== undefined) {
        e.preventDefault();
        document.execCommand('insertText', false, text);
        onInput();
    }
};

const onKeydown = (e) => {
    if (e.key === 'Escape') {
        if (activePanel.value) {
            activePanel.value = null;
            return;
        }
        if (fullscreen.value) {
            toggleFullscreen();
            return;
        }
    }
    if (e.key === 'Tab' && !sourceMode.value) {
        e.preventDefault();
        exec(e.shiftKey ? 'outdent' : 'indent');
    }
};

const onSourceInput = (e) => {
    localValue.value = e.target.value;
    emit('update:modelValue', sanitizeHtml(e.target.value));
};

const exec = (command, value = null) => {
    if (sourceMode.value || !editorRef.value) return;
    restoreSelection();
    try {
        document.execCommand('styleWithCSS', false, true);
    } catch {
        // ignore if unsupported
    }
    document.execCommand(command, false, value);
    onInput();
};

const applyBlockStyle = (e) => {
    const tag = e.target.value || 'P';
    activeBlockTag.value = tag;
    exec('formatBlock', `<${tag}>`);
};

const applyFontFamily = (e) => {
    const family = e.target.value;
    activeFontName.value = family;
    if (sourceMode.value || !editorRef.value) return;
    restoreSelection();
    if (!family) {
        wrapSelectionWithStyle('fontFamily', '');
        return;
    }
    wrapSelectionWithStyle('fontFamily', family);
};

const applyFontSize = (e) => {
    const size = e.target.value;
    activeFontSize.value = size;
    if (!size) return;
    wrapSelectionWithStyle('fontSize', size);
};

const wrapSelectionWithStyle = (cssProp, value) => {
    if (sourceMode.value || !editorRef.value) return;
    restoreSelection();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (range.collapsed) {
        const span = document.createElement('span');
        if (value) span.style[cssProp] = value;
        span.appendChild(document.createTextNode('\u200B'));
        range.insertNode(span);
        const newRange = document.createRange();
        newRange.setStart(span.firstChild, 1);
        newRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(newRange);
    } else {
        const span = document.createElement('span');
        if (value) span.style[cssProp] = value;
        const fragment = range.extractContents();
        span.appendChild(fragment);
        range.insertNode(span);
        const newRange = document.createRange();
        newRange.selectNodeContents(span);
        sel.removeAllRanges();
        sel.addRange(newRange);
    }
    onInput();
};

const applyLineHeight = (e) => {
    const lh = e.target.value;
    activeLineHeight.value = lh;
    if (sourceMode.value || !editorRef.value) return;
    restoreSelection();
    let block = closestInEditor('p,div,h1,h2,h3,h4,h5,h6,li,blockquote');
    if (!block) {
        document.execCommand('formatBlock', false, '<P>');
        block = closestInEditor('p,div');
    }
    if (block) {
        block.style.lineHeight = lh || '';
        onInput();
    }
};

const applyColor = (type, color) => {
    if (type === 'fore') {
        foreColorCustom.value = color;
        if (color) {
            wrapSelectionWithStyle('color', color);
        } else {
            exec('removeFormat');
        }
    } else {
        backColorCustom.value = color;
        wrapSelectionWithStyle('backgroundColor', color || '');
    }
    activePanel.value = null;
};

const togglePanel = (panel) => {
    if (sourceMode.value) return;
    if (activePanel.value === panel) {
        activePanel.value = null;
        return;
    }
    saveSelection();
    if (panel === 'link') {
        linkError.value = '';
        const existingLink = closestInEditor('a');
        const selText = window.getSelection()?.toString() || '';
        linkText.value = selText || (existingLink?.textContent || '');
        linkUrl.value = existingLink?.getAttribute('href') || 'https://';
    } else if (panel === 'image') {
        imageError.value = '';
        imageUrl.value = '';
        imageAlt.value = '';
        imageWidth.value = '100%';
    } else if (panel === 'table') {
        tableHoverRows.value = 0;
        tableHoverCols.value = 0;
    }
    activePanel.value = panel;
};

const applyLink = () => {
    linkError.value = '';
    const url = String(linkUrl.value || '').trim();
    if (!url || !(/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url))) {
        linkError.value = 'Enter a valid http(s), mailto, tel, or relative URL.';
        return;
    }
    restoreSelection();
    const sel = window.getSelection();
    const text = String(linkText.value || '').trim();
    const existing = closestInEditor('a');
    if (existing) {
        existing.setAttribute('href', url);
        existing.setAttribute('target', '_blank');
        existing.setAttribute('rel', 'noopener noreferrer');
        if (text) existing.textContent = text;
    } else if (sel && !sel.isCollapsed && (!text || text === sel.toString())) {
        exec('createLink', url);
        const created = closestInEditor('a');
        if (created) {
            created.setAttribute('target', '_blank');
            created.setAttribute('rel', 'noopener noreferrer');
        }
    } else {
        const a = document.createElement('a');
        a.setAttribute('href', url);
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
        a.textContent = text || url;
        if (sel && sel.rangeCount > 0) {
            const range = sel.getRangeAt(0);
            range.deleteContents();
            range.insertNode(a);
            range.setStartAfter(a);
            range.collapse(true);
            sel.removeAllRanges();
            sel.addRange(range);
        } else {
            editorRef.value?.appendChild(a);
        }
    }
    activePanel.value = null;
    onInput();
};

const removeLink = () => {
    restoreSelection();
    exec('unlink');
    activePanel.value = null;
};

const insertImageNode = (src, alt, width) => {
    restoreSelection();
    const img = document.createElement('img');
    img.setAttribute('src', src);
    img.setAttribute('alt', String(alt || '').trim());
    if (width && /^\d{1,4}%?$/.test(String(width).trim())) {
        img.style.maxWidth = '100%';
        img.style.width = String(width).trim().endsWith('%') ? String(width).trim() : `${String(width).trim()}px`;
    }
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.value?.contains(sel.anchorNode)) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        range.insertNode(img);
        range.setStartAfter(img);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
    } else {
        editorRef.value?.appendChild(img);
    }
    activePanel.value = null;
    onInput();
};

const applyImageUrl = () => {
    imageError.value = '';
    const raw = String(imageUrl.value || '').trim();
    if (!raw || !(/^(https?:\/\/|\/(?!\/))/i.test(raw))) {
        imageError.value = 'Enter a valid http(s) image URL or relative /storage/... path.';
        return;
    }
    insertImageNode(raw, imageAlt.value, imageWidth.value);
};

const onImageFileSelected = (e) => {
    imageError.value = '';
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']);
    if (!allowed.has(file.type)) {
        imageError.value = 'Only JPG, PNG, GIF, or WebP images are allowed.';
        if (imageFileInput.value) imageFileInput.value.value = '';
        return;
    }
    if (file.size > 500 * 1024) {
        imageError.value = 'Please choose an image smaller than 500 KB (or paste an image URL).';
        if (imageFileInput.value) imageFileInput.value.value = '';
        return;
    }
    const reader = new FileReader();
    reader.onload = () => {
        const dataUrl = String(reader.result || '');
        if (!/^data:image\/(?:png|jpeg|jpg|gif|webp);base64,/i.test(dataUrl)) {
            imageError.value = 'Could not read image safely.';
            return;
        }
        insertImageNode(dataUrl, imageAlt.value || file.name.replace(/\.[^.]+$/, ''), imageWidth.value);
    };
    reader.readAsDataURL(file);
    if (imageFileInput.value) imageFileInput.value.value = '';
};

const insertTable = (rows, cols) => {
    if (rows < 1 || cols < 1) return;
    restoreSelection();
    const table = document.createElement('table');
    const tbody = document.createElement('tbody');
    for (let r = 0; r < rows; r++) {
        const tr = document.createElement('tr');
        for (let c = 0; c < cols; c++) {
            const cell = document.createElement(r === 0 ? 'th' : 'td');
            cell.innerHTML = r === 0 ? `Header ${c + 1}` : '&nbsp;';
            tr.appendChild(cell);
        }
        tbody.appendChild(tr);
    }
    table.appendChild(tbody);

    const pAfter = document.createElement('p');
    pAfter.innerHTML = '<br>';

    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.value?.contains(sel.anchorNode)) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        range.insertNode(pAfter);
        range.insertNode(table);
        const firstCell = table.querySelector('th,td');
        if (firstCell) {
            const cr = document.createRange();
            cr.selectNodeContents(firstCell);
            sel.removeAllRanges();
            sel.addRange(cr);
        }
    } else if (editorRef.value) {
        editorRef.value.appendChild(table);
        editorRef.value.appendChild(pAfter);
    }
    activePanel.value = null;
    isInsideTable.value = true;
    onInput();
};

const tableAction = (action) => {
    restoreSelection();
    const cell = closestInEditor('td,th');
    const row = closestInEditor('tr');
    const table = closestInEditor('table');
    if (!table || !row || !cell) return;

    const colIdx = cell.cellIndex;
    const rowIdx = row.rowIndex;

    if (action === 'rowAbove' || action === 'rowBelow') {
        const newRow = table.insertRow(action === 'rowAbove' ? rowIdx : rowIdx + 1);
        for (let i = 0; i < row.cells.length; i++) {
            const td = newRow.insertCell(i);
            td.innerHTML = '&nbsp;';
        }
    } else if (action === 'colLeft' || action === 'colRight') {
        const targetIdx = action === 'colLeft' ? colIdx : colIdx + 1;
        for (const r of Array.from(table.rows)) {
            const isHeader = r.cells[0]?.tagName === 'TH';
            const nc = document.createElement(isHeader ? 'th' : 'td');
            nc.innerHTML = isHeader ? 'Header' : '&nbsp;';
            if (targetIdx >= r.cells.length) r.appendChild(nc);
            else r.insertBefore(nc, r.cells[targetIdx]);
        }
    } else if (action === 'delRow') {
        if (table.rows.length <= 1) {
            table.remove();
            isInsideTable.value = false;
        } else {
            row.remove();
        }
    } else if (action === 'delCol') {
        if (row.cells.length <= 1) {
            table.remove();
            isInsideTable.value = false;
        } else {
            for (const r of Array.from(table.rows)) {
                if (r.cells[colIdx]) r.deleteCell(colIdx);
            }
        }
    } else if (action === 'delTable') {
        table.remove();
        isInsideTable.value = false;
    }
    onInput();
};

const clearFormatting = () => {
    if (sourceMode.value || !editorRef.value) return;
    restoreSelection();
    document.execCommand('removeFormat', false, null);
    // Unwrap inline styles cleanly inside the active selection's element if collapsed
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) {
        const span = closestInEditor('span[style]');
        if (span) span.removeAttribute('style');
    }
    onInput();
};

const toggleSource = () => {
    activePanel.value = null;
    if (!sourceMode.value) {
        localValue.value = sanitizeHtml(editorRef.value ? editorRef.value.innerHTML : props.modelValue || '');
        sourceMode.value = true;
    } else {
        sourceMode.value = false;
        nextTick(() => syncEditorDom(localValue.value));
    }
};

const toggleFullscreen = () => {
    fullscreen.value = !fullscreen.value;
    document.body.style.overflow = fullscreen.value ? 'hidden' : '';
};

const startResize = (e) => {
    if (fullscreen.value) return;
    e.preventDefault();
    const startY = e.clientY;
    const startH = currentHeight.value;
    const onMove = (ev) => {
        currentHeight.value = Math.max(100, Math.min(800, startH + (ev.clientY - startY)));
    };
    const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
};

const onDocClick = (e) => {
    if (!activePanel.value || !rootRef.value) return;
    if (!rootRef.value.contains(e.target)) {
        activePanel.value = null;
    }
};

watch(
    () => props.modelValue,
    (next) => {
        const val = next || '';
        if (val === localValue.value) return;
        localValue.value = val;
        if (!sourceMode.value) {
            syncEditorDom(val);
        }
    },
);

onMounted(() => {
    syncEditorDom(props.modelValue || '');
    document.addEventListener('mousedown', onDocClick);
});

onBeforeUnmount(() => {
    document.removeEventListener('mousedown', onDocClick);
    if (fullscreen.value) document.body.style.overflow = '';
});
</script>

<template>
    <div
        ref="rootRef"
        :class="[
            'border border-slate-300 rounded-lg bg-white flex flex-col focus-within:ring-2 focus-within:ring-blue-500/40 focus-within:border-blue-500',
            fullscreen ? 'fixed inset-0 z-[100] rounded-none border-0 shadow-2xl' : 'relative',
        ]"
    >
        <!-- Summernote-style Toolbar -->
        <div class="flex flex-wrap items-center gap-1 px-2 py-1.5 bg-slate-50 border-b border-slate-200 text-xs select-none rounded-t-lg">
            <!-- Undo / Redo -->
            <div class="flex items-center border border-slate-200 rounded bg-white overflow-hidden">
                <button
                    type="button"
                    @mousedown.prevent="exec('undo')"
                    :disabled="sourceMode"
                    title="Undo (Ctrl+Z)"
                    class="px-2 py-1 hover:bg-slate-100 disabled:opacity-40"
                >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" /></svg>
                </button>
                <button
                    type="button"
                    @mousedown.prevent="exec('redo')"
                    :disabled="sourceMode"
                    title="Redo (Ctrl+Y)"
                    class="px-2 py-1 hover:bg-slate-100 border-l border-slate-200 disabled:opacity-40"
                >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 15l6-6m0 0l-6-6m6 6H9a6 6 0 000 12h3" /></svg>
                </button>
            </div>

            <!-- Block Style Dropdown -->
            <select
                :value="activeBlockTag"
                @mousedown="saveSelection"
                @change="applyBlockStyle"
                :disabled="sourceMode"
                title="Paragraph Style"
                class="border border-slate-200 rounded bg-white px-2 py-1 text-xs disabled:opacity-40 focus:outline-none"
            >
                <option value="P">Normal</option>
                <option value="H1">Heading 1</option>
                <option value="H2">Heading 2</option>
                <option value="H3">Heading 3</option>
                <option value="H4">Heading 4</option>
                <option value="H5">Heading 5</option>
                <option value="H6">Heading 6</option>
                <option value="BLOCKQUOTE">Quote</option>
                <option value="PRE">Code Block</option>
            </select>

            <!-- Font Formatting -->
            <div class="flex items-center border border-slate-200 rounded bg-white overflow-hidden">
                <button
                    type="button"
                    @mousedown.prevent="exec('bold')"
                    :disabled="sourceMode"
                    title="Bold (Ctrl+B)"
                    :class="['px-2 py-1 font-bold hover:bg-slate-100 disabled:opacity-40', activeStates.bold ? 'bg-blue-100 text-blue-700' : '']"
                >B</button>
                <button
                    type="button"
                    @mousedown.prevent="exec('italic')"
                    :disabled="sourceMode"
                    title="Italic (Ctrl+I)"
                    :class="['px-2 py-1 italic border-l border-slate-200 hover:bg-slate-100 disabled:opacity-40', activeStates.italic ? 'bg-blue-100 text-blue-700' : '']"
                >I</button>
                <button
                    type="button"
                    @mousedown.prevent="exec('underline')"
                    :disabled="sourceMode"
                    title="Underline (Ctrl+U)"
                    :class="['px-2 py-1 underline border-l border-slate-200 hover:bg-slate-100 disabled:opacity-40', activeStates.underline ? 'bg-blue-100 text-blue-700' : '']"
                >U</button>
                <button
                    type="button"
                    @mousedown.prevent="exec('strikeThrough')"
                    :disabled="sourceMode"
                    title="Strikethrough"
                    :class="['px-2 py-1 line-through border-l border-slate-200 hover:bg-slate-100 disabled:opacity-40', activeStates.strikeThrough ? 'bg-blue-100 text-blue-700' : '']"
                >S</button>
                <button
                    type="button"
                    @mousedown.prevent="exec('superscript')"
                    :disabled="sourceMode"
                    title="Superscript"
                    :class="['px-1.5 py-1 border-l border-slate-200 hover:bg-slate-100 disabled:opacity-40', activeStates.superscript ? 'bg-blue-100 text-blue-700' : '']"
                >x<sup>2</sup></button>
                <button
                    type="button"
                    @mousedown.prevent="exec('subscript')"
                    :disabled="sourceMode"
                    title="Subscript"
                    :class="['px-1.5 py-1 border-l border-slate-200 hover:bg-slate-100 disabled:opacity-40', activeStates.subscript ? 'bg-blue-100 text-blue-700' : '']"
                >x<sub>2</sub></button>
                <button
                    type="button"
                    @mousedown.prevent="clearFormatting"
                    :disabled="sourceMode"
                    title="Clear Formatting"
                    class="px-2 py-1 border-l border-slate-200 hover:bg-slate-100 text-slate-600 disabled:opacity-40"
                >Tx</button>
            </div>

            <!-- Font Family -->
            <select
                :value="activeFontName"
                @mousedown="saveSelection"
                @change="applyFontFamily"
                :disabled="sourceMode"
                title="Font Family"
                class="border border-slate-200 rounded bg-white px-2 py-1 text-xs disabled:opacity-40 focus:outline-none max-w-[130px]"
            >
                <option v-for="f in FONT_FAMILIES" :key="f.label" :value="f.value">{{ f.label }}</option>
            </select>

            <!-- Font Size -->
            <select
                :value="activeFontSize"
                @mousedown="saveSelection"
                @change="applyFontSize"
                :disabled="sourceMode"
                title="Font Size"
                class="border border-slate-200 rounded bg-white px-1.5 py-1 text-xs disabled:opacity-40 focus:outline-none"
            >
                <option v-for="sz in FONT_SIZES" :key="sz" :value="sz">{{ sz }}</option>
            </select>

            <!-- Color Picker Trigger -->
            <button
                type="button"
                @mousedown.prevent="togglePanel('color')"
                :disabled="sourceMode"
                title="Text & Highlight Color"
                :class="[
                    'px-2 py-1 border border-slate-200 rounded bg-white hover:bg-slate-100 flex items-center gap-1 disabled:opacity-40',
                    activePanel === 'color' ? 'ring-2 ring-blue-300' : '',
                ]"
            >
                <span class="font-bold border-b-2 border-red-500 leading-none px-0.5">A</span>
                <span class="w-2.5 h-2.5 rounded-sm border border-slate-300 bg-amber-200 inline-block"></span>
            </button>

            <!-- Lists -->
            <div class="flex items-center border border-slate-200 rounded bg-white overflow-hidden">
                <button
                    type="button"
                    @mousedown.prevent="exec('insertUnorderedList')"
                    :disabled="sourceMode"
                    title="Bullet List"
                    :class="['px-2 py-1 hover:bg-slate-100 disabled:opacity-40', activeStates.insertUnorderedList ? 'bg-blue-100 text-blue-700' : '']"
                >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>
                </button>
                <button
                    type="button"
                    @mousedown.prevent="exec('insertOrderedList')"
                    :disabled="sourceMode"
                    title="Numbered List"
                    :class="['px-2 py-1 border-l border-slate-200 hover:bg-slate-100 disabled:opacity-40', activeStates.insertOrderedList ? 'bg-blue-100 text-blue-700' : '']"
                >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M4 16h2l-2 2h2" /></svg>
                </button>
            </div>

            <!-- Alignment & Indent -->
            <div class="flex items-center border border-slate-200 rounded bg-white overflow-hidden">
                <button
                    type="button"
                    @mousedown.prevent="exec('justifyLeft')"
                    :disabled="sourceMode"
                    title="Align Left"
                    :class="['px-1.5 py-1 hover:bg-slate-100 disabled:opacity-40', activeStates.justifyLeft ? 'bg-blue-100 text-blue-700' : '']"
                >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18M3 10h12M3 14h18M3 18h12" /></svg>
                </button>
                <button
                    type="button"
                    @mousedown.prevent="exec('justifyCenter')"
                    :disabled="sourceMode"
                    title="Align Center"
                    :class="['px-1.5 py-1 border-l border-slate-200 hover:bg-slate-100 disabled:opacity-40', activeStates.justifyCenter ? 'bg-blue-100 text-blue-700' : '']"
                >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18M6 10h12M3 14h18M6 18h12" /></svg>
                </button>
                <button
                    type="button"
                    @mousedown.prevent="exec('justifyRight')"
                    :disabled="sourceMode"
                    title="Align Right"
                    :class="['px-1.5 py-1 border-l border-slate-200 hover:bg-slate-100 disabled:opacity-40', activeStates.justifyRight ? 'bg-blue-100 text-blue-700' : '']"
                >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18M9 10h12M3 14h18M9 18h12" /></svg>
                </button>
                <button
                    type="button"
                    @mousedown.prevent="exec('justifyFull')"
                    :disabled="sourceMode"
                    title="Justify"
                    :class="['px-1.5 py-1 border-l border-slate-200 hover:bg-slate-100 disabled:opacity-40', activeStates.justifyFull ? 'bg-blue-100 text-blue-700' : '']"
                >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18M3 10h18M3 14h18M3 18h18" /></svg>
                </button>
                <button
                    type="button"
                    @mousedown.prevent="exec('outdent')"
                    :disabled="sourceMode"
                    title="Outdent (Shift+Tab)"
                    class="px-1.5 py-1 border-l border-slate-200 hover:bg-slate-100 disabled:opacity-40"
                >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18M9 10h12M9 14h12M3 18h18M6 10l-3 2 3 2" /></svg>
                </button>
                <button
                    type="button"
                    @mousedown.prevent="exec('indent')"
                    :disabled="sourceMode"
                    title="Indent (Tab)"
                    class="px-1.5 py-1 border-l border-slate-200 hover:bg-slate-100 disabled:opacity-40"
                >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18M9 10h12M9 14h12M3 18h18M3 10l3 2-3 2" /></svg>
                </button>
            </div>

            <!-- Line Height -->
            <select
                :value="activeLineHeight"
                @mousedown="saveSelection"
                @change="applyLineHeight"
                :disabled="sourceMode"
                title="Line Height"
                class="border border-slate-200 rounded bg-white px-1.5 py-1 text-xs disabled:opacity-40 focus:outline-none"
            >
                <option value="">Line</option>
                <option v-for="lh in LINE_HEIGHTS" :key="lh" :value="lh">{{ lh }}</option>
            </select>

            <!-- Insert Controls -->
            <div class="flex items-center border border-slate-200 rounded bg-white overflow-hidden">
                <button
                    type="button"
                    @mousedown.prevent="togglePanel('link')"
                    :disabled="sourceMode"
                    title="Insert / Edit Link"
                    :class="['px-2 py-1 hover:bg-slate-100 disabled:opacity-40', activePanel === 'link' ? 'bg-blue-100 text-blue-700' : '']"
                >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                </button>
                <button
                    type="button"
                    @mousedown.prevent="togglePanel('image')"
                    :disabled="sourceMode"
                    title="Insert Image"
                    :class="['px-2 py-1 border-l border-slate-200 hover:bg-slate-100 disabled:opacity-40', activePanel === 'image' ? 'bg-blue-100 text-blue-700' : '']"
                >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </button>
                <button
                    type="button"
                    @mousedown.prevent="togglePanel('table')"
                    :disabled="sourceMode"
                    title="Insert Table"
                    :class="['px-2 py-1 border-l border-slate-200 hover:bg-slate-100 disabled:opacity-40', activePanel === 'table' ? 'bg-blue-100 text-blue-700' : '']"
                >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10h18M3 14h18M10 3v18M14 3v18M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z" /></svg>
                </button>
                <button
                    type="button"
                    @mousedown.prevent="exec('insertHorizontalRule')"
                    :disabled="sourceMode"
                    title="Horizontal Rule"
                    class="px-2 py-1 border-l border-slate-200 hover:bg-slate-100 disabled:opacity-40 font-semibold"
                >&mdash;</button>
            </div>

            <!-- View Controls -->
            <div class="ml-auto flex items-center border border-slate-200 rounded bg-white overflow-hidden">
                <button
                    type="button"
                    @click="toggleFullscreen"
                    :title="fullscreen ? 'Exit Fullscreen (Esc)' : 'Fullscreen'"
                    :class="['px-2 py-1 hover:bg-slate-100', fullscreen ? 'bg-blue-100 text-blue-700' : '']"
                >
                    <svg v-if="!fullscreen" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
                    <svg v-else class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 9L4 4m5 5H5m4 0V5m6 4l5-5m-5 5h4m-4 0V5M9 15l-5 5m5-5H5m4 0v4m6-4l5 5m-5-5h4m-4 0v4" /></svg>
                </button>
                <button
                    type="button"
                    @click="toggleSource"
                    title="Code View (HTML)"
                    :class="[
                        'px-2 py-1 border-l border-slate-200 font-mono font-semibold',
                        sourceMode ? 'bg-slate-800 text-white' : 'hover:bg-slate-100 text-slate-700',
                    ]"
                >&lt;/&gt;</button>
                <button
                    type="button"
                    @mousedown.prevent="togglePanel('help')"
                    title="Shortcuts & Help"
                    :class="['px-2 py-1 border-l border-slate-200 hover:bg-slate-100 font-bold', activePanel === 'help' ? 'bg-blue-100 text-blue-700' : '']"
                >?</button>
            </div>
        </div>

        <!-- Contextual Table Toolbar -->
        <div
            v-if="isInsideTable && !sourceMode"
            class="flex flex-wrap items-center gap-1 px-2 py-1 bg-indigo-50 border-b border-indigo-200 text-[11px]"
        >
            <span class="font-semibold text-indigo-800 mr-1">Table:</span>
            <button type="button" @mousedown.prevent="tableAction('rowAbove')" class="px-2 py-0.5 rounded bg-white border border-indigo-200 hover:bg-indigo-100">+ Row Above</button>
            <button type="button" @mousedown.prevent="tableAction('rowBelow')" class="px-2 py-0.5 rounded bg-white border border-indigo-200 hover:bg-indigo-100">+ Row Below</button>
            <button type="button" @mousedown.prevent="tableAction('colLeft')" class="px-2 py-0.5 rounded bg-white border border-indigo-200 hover:bg-indigo-100">+ Col Left</button>
            <button type="button" @mousedown.prevent="tableAction('colRight')" class="px-2 py-0.5 rounded bg-white border border-indigo-200 hover:bg-indigo-100">+ Col Right</button>
            <button type="button" @mousedown.prevent="tableAction('delRow')" class="px-2 py-0.5 rounded bg-white border border-red-200 text-red-600 hover:bg-red-50">&minus; Row</button>
            <button type="button" @mousedown.prevent="tableAction('delCol')" class="px-2 py-0.5 rounded bg-white border border-red-200 text-red-600 hover:bg-red-50">&minus; Col</button>
            <button type="button" @mousedown.prevent="tableAction('delTable')" class="px-2 py-0.5 rounded bg-red-600 text-white hover:bg-red-500">Delete Table</button>
        </div>

        <!-- Color Picker Panel -->
        <div
            v-if="activePanel === 'color' && !sourceMode"
            class="px-3 py-2.5 bg-white border-b border-slate-200 grid sm:grid-cols-2 gap-4 text-xs shadow-inner"
        >
            <div>
                <div class="flex items-center justify-between mb-1.5">
                    <span class="font-semibold text-slate-700">Text Color</span>
                    <div class="flex items-center gap-1.5">
                        <input v-model="foreColorCustom" type="color" class="w-6 h-5 border rounded cursor-pointer" />
                        <button type="button" @click="applyColor('fore', foreColorCustom)" class="px-2 py-0.5 rounded bg-slate-900 text-white">Apply</button>
                        <button type="button" @click="applyColor('fore', '')" class="px-2 py-0.5 rounded border hover:bg-slate-50">Reset</button>
                    </div>
                </div>
                <div class="grid grid-cols-8 gap-1">
                    <button
                        v-for="c in COLOR_SWATCHES"
                        :key="`fg-${c}`"
                        type="button"
                        :style="{ backgroundColor: c }"
                        :title="c"
                        @click="applyColor('fore', c)"
                        class="w-full h-5 rounded border border-slate-300 hover:scale-110 transition"
                    ></button>
                </div>
            </div>
            <div>
                <div class="flex items-center justify-between mb-1.5">
                    <span class="font-semibold text-slate-700">Highlight / Background</span>
                    <div class="flex items-center gap-1.5">
                        <input v-model="backColorCustom" type="color" class="w-6 h-5 border rounded cursor-pointer" />
                        <button type="button" @click="applyColor('back', backColorCustom)" class="px-2 py-0.5 rounded bg-slate-900 text-white">Apply</button>
                        <button type="button" @click="applyColor('back', '')" class="px-2 py-0.5 rounded border hover:bg-slate-50">Clear</button>
                    </div>
                </div>
                <div class="grid grid-cols-8 gap-1">
                    <button
                        v-for="c in COLOR_SWATCHES"
                        :key="`bg-${c}`"
                        type="button"
                        :style="{ backgroundColor: c }"
                        :title="c"
                        @click="applyColor('back', c)"
                        class="w-full h-5 rounded border border-slate-300 hover:scale-110 transition"
                    ></button>
                </div>
            </div>
        </div>

        <!-- Link Panel -->
        <div
            v-if="activePanel === 'link' && !sourceMode"
            class="px-3 py-2.5 bg-blue-50 border-b border-blue-200 space-y-2 text-xs"
        >
            <div class="grid sm:grid-cols-2 gap-2">
                <div>
                    <label class="block font-medium text-slate-700 mb-0.5">Display Text</label>
                    <input v-model="linkText" type="text" placeholder="Optional link label" class="w-full border border-slate-300 rounded px-2 py-1 bg-white" />
                </div>
                <div>
                    <label class="block font-medium text-slate-700 mb-0.5">Link URL</label>
                    <input v-model="linkUrl" type="text" placeholder="https://example.com" class="w-full border border-slate-300 rounded px-2 py-1 bg-white" @keydown.enter.prevent="applyLink" />
                </div>
            </div>
            <div v-if="linkError" class="text-red-600">{{ linkError }}</div>
            <div class="flex items-center gap-2">
                <button type="button" @click="applyLink" class="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium">Insert Link</button>
                <button type="button" @click="removeLink" class="px-2.5 py-1 rounded border border-red-200 bg-white text-red-600 hover:bg-red-50">Unlink</button>
                <button type="button" @click="activePanel = null" class="px-2.5 py-1 rounded border border-slate-300 bg-white">Cancel</button>
            </div>
        </div>

        <!-- Image Panel -->
        <div
            v-if="activePanel === 'image' && !sourceMode"
            class="px-3 py-2.5 bg-emerald-50 border-b border-emerald-200 space-y-2 text-xs"
        >
            <div class="flex items-center gap-2">
                <button
                    type="button"
                    @click="imageTab = 'url'"
                    :class="['px-2.5 py-1 rounded font-medium', imageTab === 'url' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-300']"
                >Image URL</button>
                <button
                    type="button"
                    @click="imageTab = 'upload'"
                    :class="['px-2.5 py-1 rounded font-medium', imageTab === 'upload' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-300']"
                >Upload File</button>
                <button type="button" @click="activePanel = null" class="ml-auto text-slate-500 hover:text-slate-800">&times; Close</button>
            </div>
            <div class="grid sm:grid-cols-3 gap-2">
                <div class="sm:col-span-2" v-if="imageTab === 'url'">
                    <label class="block font-medium text-slate-700 mb-0.5">Image URL</label>
                    <input v-model="imageUrl" type="text" placeholder="https://example.com/photo.jpg or /storage/..." class="w-full border border-slate-300 rounded px-2 py-1 bg-white" @keydown.enter.prevent="applyImageUrl" />
                </div>
                <div class="sm:col-span-2" v-else>
                    <label class="block font-medium text-slate-700 mb-0.5">Choose Image (JPG/PNG/GIF/WebP, max 500 KB)</label>
                    <input ref="imageFileInput" type="file" accept="image/jpeg,image/png,image/gif,image/webp" @change="onImageFileSelected" class="w-full border border-slate-300 rounded px-2 py-0.5 bg-white" />
                </div>
                <div>
                    <label class="block font-medium text-slate-700 mb-0.5">Width (e.g. 100%, 320px)</label>
                    <input v-model="imageWidth" type="text" placeholder="100%" class="w-full border border-slate-300 rounded px-2 py-1 bg-white" />
                </div>
            </div>
            <div>
                <label class="block font-medium text-slate-700 mb-0.5">Alt Text (for SEO & Accessibility)</label>
                <input v-model="imageAlt" type="text" placeholder="Describe the image..." class="w-full border border-slate-300 rounded px-2 py-1 bg-white" />
            </div>
            <div v-if="imageError" class="text-red-600">{{ imageError }}</div>
            <div v-if="imageTab === 'url'" class="flex items-center gap-2">
                <button type="button" @click="applyImageUrl" class="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium">Insert Image</button>
            </div>
        </div>

        <!-- Table Grid Picker Panel -->
        <div
            v-if="activePanel === 'table' && !sourceMode"
            class="px-3 py-2.5 bg-white border-b border-slate-200 text-xs flex flex-wrap items-center gap-4"
        >
            <div>
                <div class="font-semibold text-slate-700 mb-1.5">
                    Insert Table: <span class="text-blue-600">{{ tableHoverRows && tableHoverCols ? `${tableHoverRows} × ${tableHoverCols}` : 'Select size' }}</span>
                </div>
                <div class="inline-grid grid-cols-8 gap-1 p-1.5 bg-slate-50 border rounded" @mouseleave="tableHoverRows = 0; tableHoverCols = 0">
                    <template v-for="r in 8" :key="`tr-${r}`">
                        <button
                            v-for="c in 8"
                            :key="`td-${r}-${c}`"
                            type="button"
                            @mouseenter="tableHoverRows = r; tableHoverCols = c"
                            @click="insertTable(r, c)"
                            :class="[
                                'w-4 h-4 border rounded-[2px] transition',
                                r <= tableHoverRows && c <= tableHoverCols
                                    ? 'bg-blue-500 border-blue-600'
                                    : 'bg-white border-slate-300 hover:border-blue-400',
                            ]"
                        ></button>
                    </template>
                </div>
            </div>
            <button type="button" @click="activePanel = null" class="px-2.5 py-1 rounded border text-slate-600 self-end">Cancel</button>
        </div>

        <!-- Help Panel -->
        <div
            v-if="activePanel === 'help'"
            class="px-3 py-2.5 bg-slate-100 border-b border-slate-200 text-xs grid sm:grid-cols-3 gap-2 text-slate-700"
        >
            <div><kbd class="px-1.5 py-0.5 bg-white border rounded font-mono">Ctrl+B</kbd> Bold &middot; <kbd class="px-1.5 py-0.5 bg-white border rounded font-mono">Ctrl+I</kbd> Italic</div>
            <div><kbd class="px-1.5 py-0.5 bg-white border rounded font-mono">Ctrl+U</kbd> Underline &middot; <kbd class="px-1.5 py-0.5 bg-white border rounded font-mono">Ctrl+Z/Y</kbd> Undo / Redo</div>
            <div><kbd class="px-1.5 py-0.5 bg-white border rounded font-mono">Tab</kbd> / <kbd class="px-1.5 py-0.5 bg-white border rounded font-mono">Shift+Tab</kbd> Indent / Outdent &middot; <kbd class="px-1.5 py-0.5 bg-white border rounded font-mono">Esc</kbd> Exit</div>
        </div>

        <!-- Code View Surface -->
        <textarea
            v-if="sourceMode"
            :id="id"
            :value="localValue"
            @input="onSourceInput"
            :style="editorStyle"
            class="w-full p-3 text-xs font-mono bg-slate-900 text-slate-100 focus:outline-none overflow-y-auto resize-none flex-1"
            :placeholder="placeholder"
        ></textarea>

        <!-- Rich WYSIWYG Surface -->
        <div
            v-else
            :id="id"
            ref="editorRef"
            contenteditable="true"
            @input="onInput"
            @blur="onBlur"
            @paste="onPaste"
            @keyup="updateToolbarState"
            @mouseup="updateToolbarState"
            @keydown="onKeydown"
            :data-placeholder="placeholder"
            :style="editorStyle"
            class="p-3.5 text-sm focus:outline-none overflow-y-auto rich-content rich-editor-body flex-1"
        ></div>

        <!-- Status Bar & Resize Handle -->
        <div class="flex items-center justify-between px-3 py-1 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 rounded-b-lg select-none">
            <div class="flex items-center gap-3">
                <span>{{ plainTextStats.words }} word{{ plainTextStats.words === 1 ? '' : 's' }}</span>
                <span>{{ plainTextStats.chars }} character{{ plainTextStats.chars === 1 ? '' : 's' }}</span>
                <span v-if="sourceMode" class="text-slate-700 font-mono font-semibold">HTML Source</span>
            </div>
            <button
                v-if="!fullscreen"
                type="button"
                @mousedown="startResize"
                title="Drag to resize editor"
                class="cursor-ns-resize px-3 py-0.5 text-slate-400 hover:text-slate-700"
            >&#9868;</button>
        </div>
    </div>
</template>

<style scoped>
.rich-editor-body:empty::before {
    content: attr(data-placeholder);
    color: #94a3b8;
    pointer-events: none;
}
</style>
