// ==UserScript==
// @name        SF Rounded Everwhere
// @namespace    Violentmonkey Script
// @version      1.2
// @license      MIT
// @match        *://*/*
// @author       iamhaunt
// @grant        GM_addStyle
// @grant        GM_getResourceURL
// @resource     myFont https://raw.githubusercontent.com/iamhaunt/userscript-fonts/main/SFRounded-Regular.woff2
// @description Custom SF Rounded on YouTube
// @downloadURL https://update.greasyfork.org/scripts/595655/SF%20Rounded%20Everwhere.user.js
// @updateURL https://update.greasyfork.org/scripts/595655/SF%20Rounded%20Everwhere.meta.js
// ==/UserScript==

(function() {
    'use strict';

    const fontName = 'SFRounded';
    const fontUrl = GM_getResourceURL('myFont');

    const css = `
        @font-face {
            font-family: '${fontName}';
            src: url('${fontUrl}') format('woff2');
            font-display: swap;
        }

        body *:not(i):not([class*="icon"]):not([class*="fa"]):not([class*="material-icons"]):not([class*="symbol"]):not(svg):not(path) {
            font-family: '${fontName}', -apple-system, BlinkMacSystemFont, sans-serif !important;
        }

        .ytp-caption-segment,
        .ytp-caption-segment *,
        .caption-window,
        .caption-visual-line,
        .ytp-caption-window-container * {
            font-family: '${fontName}', sans-serif !important;
        }
    `;

    GM_addStyle(css);

    const fixCaptions = () => {
        const segments = document.querySelectorAll('.ytp-caption-segment');
        for (let i = 0; i < segments.length; i++) {
            if (segments[i].style.fontFamily !== fontName) {
                segments[i].style.setProperty('font-family', `'${fontName}', sans-serif`, 'important');
            }
        }
    };

    const observer = new MutationObserver(fixCaptions);

    const startObserver = () => {
        const target = document.body || document.documentElement;
        if (target) {
            observer.observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
            fixCaptions();
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startObserver);
    } else {
        startObserver();
    }
})();