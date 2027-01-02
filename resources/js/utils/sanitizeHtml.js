const ALLOWED_TAGS = new Set([
    'P', 'BR', 'DIV', 'SPAN',
    'B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'DEL', 'INS',
    'SUB', 'SUP', 'MARK', 'SMALL', 'BIG', 'FONT',
    'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
    'UL', 'OL', 'LI',
    'BLOCKQUOTE', 'PRE', 'CODE', 'HR',
    'A', 'IMG',
    'TABLE', 'CAPTION', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TH', 'TD', 'COLGROUP', 'COL',
]);

const DROP_WITH_CONTENT = new Set([
    'SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'TEMPLATE',
    'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'NOSCRIPT', 'HEAD', 'TITLE',
]);

const SAFE_COLOR_RE = /^(?:#[0-9a-f]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|[a-z]{3,20}|transparent|inherit|initial)$/i;
const SAFE_FONT_FAMILY_RE = /^[a-z0-9\s,'"-]{1,120}$/i;
const SAFE_SIZE_RE = /^(?:auto|\d{1,4}(?:\.\d{1,2})?(?:px|pt|em|rem|%))$/i;
const SAFE_LINE_HEIGHT_RE = /^(?:normal|\d{1,3}(?:\.\d{1,2})?(?:px|em|rem|%)?)$/i;
const SAFE_BORDER_RE = /^\d{1,2}px\s+(?:solid|dashed|dotted|double|none)(?:\s+(?:#[0-9a-f]{3,8}|rgba?\([^;{}()]+\)|[a-z]{3,20}))?$/i;

const STYLE_VALIDATORS = {
    'color': (v) => SAFE_COLOR_RE.test(v),
    'background-color': (v) => SAFE_COLOR_RE.test(v),
    'font-family': (v) => SAFE_FONT_FAMILY_RE.test(v) && !/(?:url|expression|javascript)/i.test(v),
    'font-size': (v) => {
        if (!SAFE_SIZE_RE.test(v)) return false;
        const m = v.match(/^(\d+(?:\.\d+)?)px$/i);
        if (m) {
            const n = Number(m[1]);
            return n >= 8 && n <= 72;
        }
        return true;
    },
    'font-weight': (v) => /^(?:normal|bold|bolder|lighter|[1-9]00)$/i.test(v),
    'font-style': (v) => /^(?:normal|italic|oblique)$/i.test(v),
    'text-decoration': (v) => /^(?:none|underline|line-through|overline)(?:\s+(?:underline|line-through|overline))*$/i.test(v),
    'text-align': (v) => /^(?:left|center|right|justify)$/i.test(v),
    'line-height': (v) => SAFE_LINE_HEIGHT_RE.test(v),
    'margin-left': (v) => SAFE_SIZE_RE.test(v),
    'padding-left': (v) => SAFE_SIZE_RE.test(v),
    'text-indent': (v) => SAFE_SIZE_RE.test(v),
    'width': (v) => SAFE_SIZE_RE.test(v),
    'max-width': (v) => SAFE_SIZE_RE.test(v),
    'height': (v) => SAFE_SIZE_RE.test(v),
    'border': (v) => SAFE_BORDER_RE.test(v),
    'border-color': (v) => SAFE_COLOR_RE.test(v),
    'border-collapse': (v) => /^(?:collapse|separate)$/i.test(v),
    'vertical-align': (v) => /^(?:top|middle|bottom|baseline|sub|super)$/i.test(v),
};

const isSafeHref = (raw) => {
    const val = String(raw || '').trim();
    if (!val) return false;
    if (val.startsWith('/') || val.startsWith('#')) return true;
    try {
        const parsed = new URL(val, typeof window !== 'undefined' ? window.location.origin : 'https://example.com');
        return parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:';
    } catch {
        return false;
    }
};

const isSafeImageSrc = (raw) => {
    const val = String(raw || '').trim();
    if (!val) return false;
    if (/^data:image\/(?:png|jpeg|jpg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(val)) {
        return val.length <= 750000;
    }
    if (val.startsWith('/')) return !val.startsWith('//');
    try {
        const parsed = new URL(val, typeof window !== 'undefined' ? window.location.origin : 'https://example.com');
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
};

const sanitizeStyle = (rawStyle) => {
    const input = String(rawStyle || '');
    if (!input || /(?:url\s*\(|expression\s*\(|javascript:|vbscript:|\\)/i.test(input)) {
        return '';
    }
    const kept = [];
    for (const part of input.split(';')) {
        const colonIdx = part.indexOf(':');
        if (colonIdx === -1) continue;
        const prop = part.slice(0, colonIdx).trim().toLowerCase();
        const val = part.slice(colonIdx + 1).trim();
        const validator = STYLE_VALIDATORS[prop];
        if (validator && val && validator(val)) {
            kept.push(`${prop}: ${val}`);
        }
    }
    return kept.join('; ');
};

export function sanitizeHtml(input) {
    if (!input) return '';
    if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
        return String(input)
            .replace(/<(script|style|iframe|object|embed|svg|math|form|input|button|textarea|select)[^>]*>[\s\S]*?<\/\1>/gi, '')
            .replace(/\s+on[a-z0-9_-]*\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    }

    const doc = new DOMParser().parseFromString(String(input), 'text/html');

    const walk = (node) => {
        const children = Array.from(node.childNodes);
        for (const child of children) {
            if (child.nodeType === Node.ELEMENT_NODE) {
                const tag = child.tagName.toUpperCase();
                if (DROP_WITH_CONTENT.has(tag)) {
                    child.remove();
                    continue;
                }
                if (!ALLOWED_TAGS.has(tag)) {
                    const frag = document.createDocumentFragment();
                    while (child.firstChild) {
                        frag.appendChild(child.firstChild);
                    }
                    child.replaceWith(frag);
                    walk(node);
                    continue;
                }

                let hasSafeHref = false;
                let hasValidImgSrc = false;

                for (const attr of Array.from(child.attributes)) {
                    const name = attr.name.toLowerCase();
                    const val = attr.value;

                    if (name === 'style') {
                        const cleanStyle = sanitizeStyle(val);
                        if (cleanStyle) {
                            child.setAttribute('style', cleanStyle);
                        } else {
                            child.removeAttribute(attr.name);
                        }
                        continue;
                    }

                    if (tag === 'A' && name === 'href') {
                        if (isSafeHref(val)) {
                            hasSafeHref = true;
                            child.setAttribute('href', val.trim());
                        } else {
                            child.removeAttribute(attr.name);
                        }
                        continue;
                    }
                    if (tag === 'A' && name === 'title') {
                        continue;
                    }
                    if (tag === 'A' && (name === 'rel' || name === 'target')) {
                        continue;
                    }

                    if (tag === 'IMG' && name === 'src') {
                        if (isSafeImageSrc(val)) {
                            hasValidImgSrc = true;
                            child.setAttribute('src', val.trim());
                        } else {
                            child.removeAttribute(attr.name);
                        }
                        continue;
                    }
                    if (tag === 'IMG' && (name === 'alt' || name === 'title')) {
                        continue;
                    }
                    if (tag === 'IMG' && (name === 'width' || name === 'height')) {
                        if (/^\d{1,4}%?$/.test(val.trim())) {
                            child.setAttribute(name, val.trim());
                        } else {
                            child.removeAttribute(attr.name);
                        }
                        continue;
                    }

                    if ((tag === 'TD' || tag === 'TH') && (name === 'colspan' || name === 'rowspan')) {
                        if (/^\d{1,2}$/.test(val.trim())) continue;
                    }
                    if (tag === 'COL' && name === 'span' && /^\d{1,2}$/.test(val.trim())) {
                        continue;
                    }

                    if (tag === 'FONT') {
                        if (name === 'color' && SAFE_COLOR_RE.test(val.trim())) continue;
                        if (name === 'size' && /^[1-7]$/.test(val.trim())) continue;
                        if (name === 'face' && SAFE_FONT_FAMILY_RE.test(val.trim())) continue;
                    }

                    child.removeAttribute(attr.name);
                }

                if (tag === 'A' && hasSafeHref) {
                    child.setAttribute('target', '_blank');
                    child.setAttribute('rel', 'noopener noreferrer');
                }
                if (tag === 'IMG' && !hasValidImgSrc) {
                    child.remove();
                    continue;
                }

                walk(child);
            } else if (child.nodeType === Node.COMMENT_NODE) {
                child.remove();
            }
        }
    };

    walk(doc.body);
    return doc.body.innerHTML.trim();
}

export function stripHtml(input) {
    if (!input) return '';
    return String(input)
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}
