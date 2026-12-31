// ==UserScript==
// @name         Universal Google Sans
// @namespace    Violentmonkey Script
// @description  Apply Google Sans universally
// @version      v1.3
// @match        *://*/*
// @author       iamhaunt
// @license      MIT
// @grant        GM_addStyle
// @grant        GM_getResourceURL
// @resource     myFont https://raw.githubusercontent.com/iamhaunt/userscript-fonts/main/GoogleSans-Regular.woff2
// @run-at       document-start
// @downloadURL https://update.greasyfork.org/scripts/585445/Universal%20Google%20Sans.user.js
// @updateURL https://update.greasyfork.org/scripts/585445/Universal%20Google%20Sans.meta.js
// ==/UserScript==

(function () {
    'use strict';

    if (location.hostname === 'gemini.google.com') return;

    const fontName = 'CustomGoogleSans';
    const fontDecl = `'${fontName}', sans-serif`;

    const ICONS = [
        'i', 'svg', 'svg *', 'mat-icon',
        '[class*="icon"]', '[class*="Icon"]',
        '[class*="symbol"]', '[class*="Symbol"]',
        '.fa', '.fas', '.far', '.fab', '[class*="fa-"]'
    ];
    const CODE_AND_MATH = [
        'code', 'pre', 'kbd', 'samp', 'tt', 'math',
        '.monaco-editor', '.CodeMirror', '.cm-editor', '.xterm',
        '.katex', 'mjx-container'
    ];
    const SKIP = [...ICONS, ...CODE_AND_MATH, ...CODE_AND_MATH.map(s => `${s} *`)].join(', ');

    const css = `
        @font-face {
            font-family: '${fontName}';
            src: url('${GM_getResourceURL('myFont')}') format('woff2');
            font-display: swap;
        }

        :root, html, body, ytd-app {
            --yt-spec-font-family: ${fontDecl} !important;
            --yt-primary-font-family: ${fontDecl} !important;
            --yt-caption-font-family: ${fontDecl} !important;
            --ytd-tab-system-font-family: ${fontDecl} !important;
            --yt-font-family: ${fontDecl} !important;
        }

        *:not(${SKIP}):not(#_):not(#_) {
            font-family: ${fontDecl} !important;
        }
    `;

    GM_addStyle(css);

    const styles = new WeakMap();

    const hook = (root, parent) => {
        if (!parent) return;
        let style = styles.get(root);
        if (!style) {
            style = document.createElement('style');
            style.textContent = css;
            styles.set(root, style);
            observer.observe(root, { childList: true, subtree: true });
        }
        if (!style.isConnected) parent.appendChild(style);
        scan(root);
    };

    const check = (el) => {
        if (el.shadowRoot) hook(el.shadowRoot, el.shadowRoot);
        if (el.tagName === 'IFRAME') {
            try {
                const doc = el.contentDocument;
                if (doc?.documentElement) hook(doc.documentElement, doc.head);
            } catch (_) {}
        }
    };

    const scan = (root) => {
        if (root.nodeType === 1) check(root);
        root.querySelectorAll?.('*').forEach(check);
    };

    const observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
            m.addedNodes.forEach(node => {
                if (node.nodeType === 1) scan(node);
            });
        }
    });

    observer.observe(document.documentElement, { childList: true, subtree: true });
    scan(document.documentElement);

    setInterval(() => {
        if (!document.hidden) scan(document);
    }, 2000);
})();