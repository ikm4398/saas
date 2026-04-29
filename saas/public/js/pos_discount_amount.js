
// // saas/public/js/pos_discount_amount.js
// // COMBINED VERSION - Total Discount + Per Item Discount Amount
// // Works with Frappe 16 POS
// // Features:
// //   - Custom Total Discount (% + Amount) before Checkout
// //   - Custom Discount Amount field for current item
// //   - Completely hides default "Add Discount" UI
// //   - Enter + Blur commit mode
// //   - Safe sync (doesn't overwrite while typing)

// console.log('%c[saas] POS Discount Combined - Total + Per Item (v4)', 'color:purple;font-weight:bold;');

// // ====================== TOTAL DISCOUNT SECTION ======================

// function getTotal() {
//     return (cur_frm && cur_frm.doc && cur_frm.doc.total) || 0;
// }

// // Sync inputs from document (only when not editing)
// function syncTotalInputsFromDoc(wrapper) {
//     if (!cur_frm?.doc || !wrapper) return;

//     const percentInput = wrapper.querySelector('.custom-discount-percent');
//     const amountInput = wrapper.querySelector('.custom-discount-amount');
//     if (!percentInput || !amountInput) return;

//     // Don't sync if user is currently editing
//     if (wrapper.dataset.editing === '1') return;

//     const percent = parseFloat(cur_frm.doc.additional_discount_percentage) || 0;
//     percentInput.value = percent;

//     const total = getTotal();
//     if (total > 0) {
//         const amount = (total * percent) / 100;
//         amountInput.value = amount.toFixed(2);
//     } else {
//         amountInput.value = '';
//     }

//     wrapper.dataset.synced = '1';
// }

// // Commit Percent → Update Amount + Doc
// function commitTotalPercent(wrapper) {
//     if (!cur_frm?.doc || !wrapper) return;

//     const percentInput = wrapper.querySelector('.custom-discount-percent');
//     const amountInput = wrapper.querySelector('.custom-discount-amount');
//     if (!percentInput || !amountInput) return;

//     const total = getTotal();
//     const percent = parseFloat(percentInput.value) || 0;

//     if (total > 0) {
//         const amount = (total * percent) / 100;
//         amountInput.value = amount.toFixed(2);
//     } else {
//         amountInput.value = '';
//     }

//     frappe.model.set_value(
//         cur_frm.doctype,
//         cur_frm.docname,
//         "additional_discount_percentage",
//         percent
//     );

//     wrapper.dataset.editing = '0';
//     wrapper.dataset.dirty = '0';

//     console.log(" Total Discount % committed:", percent);
// }

// // Commit Amount → Update Percent + Doc
// function commitTotalAmount(wrapper) {
//     if (!cur_frm?.doc || !wrapper) return;

//     const percentInput = wrapper.querySelector('.custom-discount-percent');
//     const amountInput = wrapper.querySelector('.custom-discount-amount');
//     if (!percentInput || !amountInput) return;

//     const total = getTotal();
//     const amount = parseFloat(amountInput.value) || 0;

//     if (total > 0) {
//         const percent = (amount / total) * 100;
//         percentInput.value = percent.toFixed(2);

//         frappe.model.set_value(
//             cur_frm.doctype,
//             cur_frm.docname,
//             "additional_discount_percentage",
//             percent
//         );
//     } else {
//         percentInput.value = '';
//     }

//     wrapper.dataset.editing = '0';
//     wrapper.dataset.dirty = '0';

//     console.log(" Total Discount Amount committed:", amount);
// }

// // Create Total Discount UI
// function createTotalDiscountUI(panel) {
//     if (panel.querySelector('.custom-total-discount-wrapper')) return;

//     const wrapper = document.createElement('div');
//     wrapper.className = 'custom-total-discount-wrapper';
//     wrapper.style.margin = '12px 0 8px 0';
//     wrapper.dataset.editing = '0';
//     wrapper.dataset.dirty = '0';
//     wrapper.dataset.synced = '0';

//     wrapper.innerHTML = `
//         <div style="display:flex; gap:12px;">
//             <div style="flex:1;">
//                 <label style="font-size:12px; color:#666;">Discount (%)</label>
//                 <input
//                     type="number"
//                     class="form-control custom-discount-percent"
//                     placeholder="0"
//                     step="0.01"
//                     inputmode="decimal"
//                 >
//             </div>
//             <div style="flex:1;">
//                 <label style="font-size:12px; color:#666;">Discount Amount (NPR)</label>
//                 <input
//                     type="number"
//                     class="form-control custom-discount-amount"
//                     placeholder="0.00"
//                     step="0.01"
//                     inputmode="decimal"
//                 >
//             </div>
//         </div>
//     `;

//     // Insert before Checkout / Complete Order button
//     const checkoutBtn = Array.from(panel.querySelectorAll('button'))
//         .find(btn => {
//             const txt = btn.textContent.trim().toLowerCase();
//             return txt.includes('checkout') || txt.includes('complete order');
//         }) || panel.querySelector('.checkout-btn');

//     if (checkoutBtn && checkoutBtn.parentNode) {
//         checkoutBtn.parentNode.insertBefore(wrapper, checkoutBtn);
//     } else {
//         panel.appendChild(wrapper);
//     }

//     const percentInput = wrapper.querySelector('.custom-discount-percent');
//     const amountInput = wrapper.querySelector('.custom-discount-amount');

//     const markEditing = (field) => {
//         wrapper.dataset.editing = '1';
//         wrapper.dataset.activeField = field;
//         wrapper.dataset.dirty = '1';
//     };

//     // Percent Field Events
//     percentInput.addEventListener('focus', () => markEditing('percent'));
//     percentInput.addEventListener('input', () => markEditing('percent'));
//     percentInput.addEventListener('keydown', (e) => {
//         if (e.key === 'Enter') {
//             e.preventDefault();
//             commitTotalPercent(wrapper);
//             percentInput.blur();
//         }
//     });
//     percentInput.addEventListener('blur', () => {
//         if (wrapper.dataset.activeField === 'percent' && wrapper.dataset.dirty === '1') {
//             commitTotalPercent(wrapper);
//         }
//     });

//     // Amount Field Events
//     amountInput.addEventListener('focus', () => markEditing('amount'));
//     amountInput.addEventListener('input', () => markEditing('amount'));
//     amountInput.addEventListener('keydown', (e) => {
//         if (e.key === 'Enter') {
//             e.preventDefault();
//             commitTotalAmount(wrapper);
//             amountInput.blur();
//         }
//     });
//     amountInput.addEventListener('blur', () => {
//         if (wrapper.dataset.activeField === 'amount' && wrapper.dataset.dirty === '1') {
//             commitTotalAmount(wrapper);
//         }
//     });

//     // Initial sync
//     setTimeout(() => syncTotalInputsFromDoc(wrapper), 400);
// }

// // Hide default discount UI completely
// function hideDefaultDiscountUI(panel) {
//     const hideElements = () => {
//         // Hide "Add Discount" button and similar
//         const allBtns = panel.querySelectorAll('button, [role="button"], .btn');
//         allBtns.forEach(el => {
//             const text = el.textContent.trim().toLowerCase();
//             if (text.includes('add discount') || 
//                 (text.includes('discount') && !text.includes('custom'))) {
//                 el.style.setProperty('display', 'none', 'important');
//                 el.style.setProperty('visibility', 'hidden', 'important');
//             }
//         });

//         // Hide "Additional XX% discount applied" badge
//         const allElements = panel.querySelectorAll('div, span, p, label, .badge, .alert');
//         allElements.forEach(el => {
//             const text = el.textContent.trim();
//             if (text.includes('Additional') && text.includes('discount applied')) {
//                 el.style.setProperty('display', 'none', 'important');
//                 el.style.setProperty('visibility', 'hidden', 'important');
//             }
//         });

//         // Hide default discount percentage fields
//         const inputs = panel.querySelectorAll('input');
//         inputs.forEach(input => {
//             const ph = (input.placeholder || '').toLowerCase();
//             if (ph.includes('%') || ph.includes('discount')) {
//                 const group = input.closest('.form-group, .input-group, div[class*="discount"]');
//                 if (group && !group.classList.contains('custom-total-discount-wrapper')) {
//                     group.style.setProperty('display', 'none', 'important');
//                 }
//             }
//         });
//     };

//     hideElements();

//     // Observer for dynamic elements
//     const observer = new MutationObserver(hideElements);
//     observer.observe(panel, { childList: true, subtree: true });
// }

// // ====================== PER ITEM DISCOUNT SECTION ======================

// function getCurrentItem() {
//     if (!cur_frm || !cur_frm.doc) return null;
//     const items = cur_frm.doc.items || [];
//     return items.length ? items[items.length - 1] : null;
// }

// function tryAddItemDiscountField() {
//     const panel = document.querySelector('.item-details-panel, [class*="item-details"]');
//     if (!panel) return;

//     const discountLabel = Array.from(panel.querySelectorAll('label'))
//         .find(l => l.textContent.trim() === 'Discount (%)');

//     if (!discountLabel || panel.querySelector('.custom-discount-amount')) return;

//     const parent = discountLabel.closest('.form-group');
//     if (!parent) return;

//     const div = document.createElement('div');
//     div.className = 'form-group custom-discount-amount';
//     div.style.marginTop = '10px';

//     div.innerHTML = `
//         <label>Discount Amount (NPR)</label>
//         <input type="number" class="form-control discount-amount-input" placeholder="0.00" step="0.01">
//     `;

//     parent.parentNode.insertBefore(div, parent.nextSibling);

//     const input = div.querySelector('input');

//     // Amount → Percent
//     const updateFromAmount = () => {
//         const item = getCurrentItem();
//         if (!item) return;

//         const amount = parseFloat(input.value) || 0;
//         const price = item.price_list_rate || 0;
//         const qty = item.qty || 1;

//         if (price <= 0) return;

//         const percent = (amount / (price * qty)) * 100;

//         frappe.model.set_value(item.doctype, item.name, "discount_percentage", percent);
//         console.log(" Item Discount Amount → % :", percent.toFixed(2));
//     };

//     // Percent → Amount
//     const updateFromPercent = () => {
//         const item = getCurrentItem();
//         if (!item) return;

//         const price = item.price_list_rate || 0;
//         const qty = item.qty || 1;
//         const percent = parseFloat(item.discount_percentage) || 0;

//         const amount = (price * qty * percent) / 100;
//         input.value = amount.toFixed(2);
//     };

//     // Events
//     input.addEventListener('keydown', (e) => {
//         if (e.key === 'Enter') {
//             updateFromAmount();
//             input.blur();
//         }
//     });

//     input.addEventListener('blur', updateFromAmount);

//     // Watch for changes in default % field
//     const observer = new MutationObserver(updateFromPercent);
//     observer.observe(panel, { childList: true, subtree: true });

//     // Initial sync
//     setTimeout(updateFromPercent, 300);

//     console.log('%c[saas] Per Item Discount Amount field added', 'color:#00cc00;font-weight:bold;');
// }

// // ====================== MAIN INIT ======================

// function initPOSDiscounts() {
//     const panel = document.querySelector('.pos-bill, .pos-summary, [class*="totals"], [class*="invoice"], .pos-cart, .pos-payment, .pos-checkout');

//     if (panel) {
//         createTotalDiscountUI(panel);
//         hideDefaultDiscountUI(panel);

//         const wrapper = panel.querySelector('.custom-total-discount-wrapper');
//         if (wrapper) {
//             syncTotalInputsFromDoc(wrapper);
//         }
//     }

//     // Try adding per-item discount field
//     tryAddItemDiscountField();
// }

// // Run periodically + initial calls
// setInterval(initPOSDiscounts, 400);
// setTimeout(initPOSDiscounts, 800);
// setTimeout(initPOSDiscounts, 1500);

// console.log('%c[saas] Combined POS Discount System Loaded Successfully', 'color:purple;font-weight:bold;');

// saas/public/js/pos_discount_amount.js
// COMBINED VERSION - Total Discount + Per Item Discount Amount
// Works with Frappe 16 POS

console.log('%c[saas] POS Discount Combined - Total + Per Item (v5)', 'color:purple;font-weight:bold;');

// ====================== TOTAL DISCOUNT SECTION ======================

function getTotal() {
    return (cur_frm && cur_frm.doc && cur_frm.doc.total) || 0;
}

function syncTotalInputsFromDoc(wrapper) {
    if (!cur_frm?.doc || !wrapper) return;
    const percentInput = wrapper.querySelector('.custom-discount-percent');
    const amountInput = wrapper.querySelector('.custom-discount-amount');
    if (!percentInput || !amountInput) return;
    if (wrapper.dataset.editing === '1') return;

    const percent = parseFloat(cur_frm.doc.additional_discount_percentage) || 0;
    percentInput.value = percent;

    const total = getTotal();
    if (total > 0) {
        amountInput.value = ((total * percent) / 100).toFixed(2);
    } else {
        amountInput.value = '';
    }
    wrapper.dataset.synced = '1';
}

function commitTotalPercent(wrapper) {
    if (!cur_frm?.doc || !wrapper) return;
    const percentInput = wrapper.querySelector('.custom-discount-percent');
    const amountInput = wrapper.querySelector('.custom-discount-amount');
    if (!percentInput || !amountInput) return;

    const total = getTotal();
    const percent = parseFloat(percentInput.value) || 0;
    amountInput.value = total > 0 ? ((total * percent) / 100).toFixed(2) : '';

    frappe.model.set_value(cur_frm.doctype, cur_frm.docname, "additional_discount_percentage", percent);
    wrapper.dataset.editing = '0';
    wrapper.dataset.dirty = '0';
    console.log("Total Discount % committed:", percent);
}

function commitTotalAmount(wrapper) {
    if (!cur_frm?.doc || !wrapper) return;
    const percentInput = wrapper.querySelector('.custom-discount-percent');
    const amountInput = wrapper.querySelector('.custom-discount-amount');
    if (!percentInput || !amountInput) return;

    const total = getTotal();
    const amount = parseFloat(amountInput.value) || 0;

    if (total > 0) {
        const percent = (amount / total) * 100;
        percentInput.value = percent.toFixed(2);
        frappe.model.set_value(cur_frm.doctype, cur_frm.docname, "additional_discount_percentage", percent);
    } else {
        percentInput.value = '';
    }
    wrapper.dataset.editing = '0';
    wrapper.dataset.dirty = '0';
    console.log("Total Discount Amount committed:", amount);
}

function createTotalDiscountUI(panel) {
    if (panel.querySelector('.custom-total-discount-wrapper')) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'custom-total-discount-wrapper';
    wrapper.style.margin = '12px 0 8px 0';
    wrapper.dataset.editing = '0';
    wrapper.dataset.dirty = '0';
    wrapper.dataset.synced = '0';

    wrapper.innerHTML = `
        <div style="display:flex; gap:12px;">
            <div style="flex:1;">
                <label style="font-size:12px; color:#666;">Discount (%)</label>
                <input type="number" class="form-control custom-discount-percent"
                    placeholder="0" step="0.01" inputmode="decimal">
            </div>
            <div style="flex:1;">
                <label style="font-size:12px; color:#666;">Discount Amount (NPR)</label>
                <input type="number" class="form-control custom-discount-amount"
                    placeholder="0.00" step="0.01" inputmode="decimal">
            </div>
        </div>
    `;

    const checkoutBtn = Array.from(panel.querySelectorAll('button'))
        .find(btn => {
            const txt = btn.textContent.trim().toLowerCase();
            return txt.includes('checkout') || txt.includes('complete order');
        }) || panel.querySelector('.checkout-btn');

    if (checkoutBtn && checkoutBtn.parentNode) {
        checkoutBtn.parentNode.insertBefore(wrapper, checkoutBtn);
    } else {
        panel.appendChild(wrapper);
    }

    const percentInput = wrapper.querySelector('.custom-discount-percent');
    const amountInput = wrapper.querySelector('.custom-discount-amount');

    const markEditing = (field) => {
        wrapper.dataset.editing = '1';
        wrapper.dataset.activeField = field;
        wrapper.dataset.dirty = '1';
    };

    percentInput.addEventListener('focus', () => markEditing('percent'));
    percentInput.addEventListener('input', () => markEditing('percent'));
    percentInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); commitTotalPercent(wrapper); percentInput.blur(); }
    });
    percentInput.addEventListener('blur', () => {
        if (wrapper.dataset.activeField === 'percent' && wrapper.dataset.dirty === '1') commitTotalPercent(wrapper);
    });

    amountInput.addEventListener('focus', () => markEditing('amount'));
    amountInput.addEventListener('input', () => markEditing('amount'));
    amountInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); commitTotalAmount(wrapper); amountInput.blur(); }
    });
    amountInput.addEventListener('blur', () => {
        if (wrapper.dataset.activeField === 'amount' && wrapper.dataset.dirty === '1') commitTotalAmount(wrapper);
    });

    setTimeout(() => syncTotalInputsFromDoc(wrapper), 400);
}

// ====================== HIDE DEFAULT DISCOUNT UI ======================

// Inject a persistent <style> tag to hide the Add Discount button via CSS
// This fires before JS runs and survives Vue/React re-renders
function injectDiscountHideStyle() {
    if (document.getElementById('saas-hide-discount-style')) return;

    const style = document.createElement('style');
    style.id = 'saas-hide-discount-style';
    style.textContent = `
        /* Hide "Add Discount" dashed button - Frappe 16 POS */
        .pos-cart .add-discount-wrapper,
        .pos-cart [class*="add-discount"],
        .pos-cart .discount-btn,
        .pos-cart .add-discount,
        .pos-cart button.add-discount,
        .pos-invoice [class*="add-discount"],
        .pos-invoice .add-discount,
        .pos-bill [class*="add-discount"],
        [class*="pos"] [class*="add-discount"],
        [class*="pos"] .discount-section,

        /* Target by dashed border style (the badge look) */
        .pos-cart .field-discount,
        .pos-cart [data-fieldname="discount_percentage"],

        /* Hide the rendered discount badge/applied text */
        .pos-cart .discount-row,
        .pos-cart .additional-discount-wrapper,
        [class*="additional-discount"],
        [class*="discount-applied"] {
            display: none !important;
            visibility: hidden !important;
        }
    `;
    document.head.appendChild(style);
    console.log('%c[saas] Discount hide <style> injected', 'color:orange;');
}

function hideDefaultDiscountUI(panel) {
    // Inject CSS-based hiding (persistent, survives re-renders)
    injectDiscountHideStyle();

    const hideElements = () => {
        // 1. Hide any button whose text contains "discount" (but not our custom ones)
        panel.querySelectorAll('button, [role="button"], .btn').forEach(el => {
            const text = el.textContent.trim().toLowerCase();
            if (text.includes('add discount') || text.includes('discount')) {
                if (!el.closest('.custom-total-discount-wrapper')) {
                    el.style.setProperty('display', 'none', 'important');
                    el.style.setProperty('visibility', 'hidden', 'important');
                }
            }
        });

        // 2. Hide dashed-border discount button (Frappe 16 renders as a div/button with dashed border)
        panel.querySelectorAll('div, button, a').forEach(el => {
            if (el.closest('.custom-total-discount-wrapper')) return;
            const style = window.getComputedStyle(el);
            const text = el.textContent.trim().toLowerCase();
            // Target by dashed border + discount text (the badge in screenshot)
            if (
                (style.borderStyle === 'dashed' || style.border.includes('dashed')) &&
                text.includes('discount')
            ) {
                el.style.setProperty('display', 'none', 'important');
                el.style.setProperty('visibility', 'hidden', 'important');
            }
        });

        // 3. Hide "Additional XX% discount applied" badge
        panel.querySelectorAll('div, span, p, label, .badge, .alert').forEach(el => {
            if (el.closest('.custom-total-discount-wrapper')) return;
            const text = el.textContent.trim();
            if (text.includes('Additional') && text.includes('discount applied')) {
                el.style.setProperty('display', 'none', 'important');
                el.style.setProperty('visibility', 'hidden', 'important');
            }
        });

        // 4. Hide default discount % input groups (NOT our custom ones)
        panel.querySelectorAll('input').forEach(input => {
            if (input.closest('.custom-total-discount-wrapper')) return;
            const ph = (input.placeholder || '').toLowerCase();
            if (ph.includes('%') || ph.includes('discount')) {
                const group = input.closest('.form-group, .input-group, div[class*="discount"]');
                if (group) {
                    group.style.setProperty('display', 'none', 'important');
                }
            }
        });
    };

    hideElements();

    // MutationObserver: re-hide whenever DOM changes (Vue re-renders, etc.)
    const observer = new MutationObserver(hideElements);
    observer.observe(panel, { childList: true, subtree: true });

    // Also observe document body for elements injected outside panel
    const bodyObserver = new MutationObserver(hideElements);
    bodyObserver.observe(document.body, { childList: true, subtree: false });
}

// ====================== PER ITEM DISCOUNT SECTION ======================

function getCurrentItem() {
    if (!cur_frm || !cur_frm.doc) return null;
    const items = cur_frm.doc.items || [];
    return items.length ? items[items.length - 1] : null;
}

function tryAddItemDiscountField() {
    const panel = document.querySelector('.item-details-panel, [class*="item-details"]');
    if (!panel) return;

    const discountLabel = Array.from(panel.querySelectorAll('label'))
        .find(l => l.textContent.trim() === 'Discount (%)');
    if (!discountLabel || panel.querySelector('.custom-discount-amount')) return;

    const parent = discountLabel.closest('.form-group');
    if (!parent) return;

    const div = document.createElement('div');
    div.className = 'form-group custom-discount-amount';
    div.style.marginTop = '10px';
    div.innerHTML = `
        <label>Discount Amount (NPR)</label>
        <input type="number" class="form-control discount-amount-input" placeholder="0.00" step="0.01">
    `;
    parent.parentNode.insertBefore(div, parent.nextSibling);

    const input = div.querySelector('input');

    const updateFromAmount = () => {
        const item = getCurrentItem();
        if (!item) return;
        const amount = parseFloat(input.value) || 0;
        const price = item.price_list_rate || 0;
        const qty = item.qty || 1;
        if (price <= 0) return;
        const percent = (amount / (price * qty)) * 100;
        frappe.model.set_value(item.doctype, item.name, "discount_percentage", percent);
        console.log("Item Discount Amount → %:", percent.toFixed(2));
    };

    const updateFromPercent = () => {
        const item = getCurrentItem();
        if (!item) return;
        const price = item.price_list_rate || 0;
        const qty = item.qty || 1;
        const percent = parseFloat(item.discount_percentage) || 0;
        input.value = ((price * qty * percent) / 100).toFixed(2);
    };

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { updateFromAmount(); input.blur(); }
    });
    input.addEventListener('blur', updateFromAmount);

    const observer = new MutationObserver(updateFromPercent);
    observer.observe(panel, { childList: true, subtree: true });

    setTimeout(updateFromPercent, 300);
    console.log('%c[saas] Per Item Discount Amount field added', 'color:#00cc00;font-weight:bold;');
}

// ====================== MAIN INIT ======================

// Inject CSS immediately — before DOM is fully ready — to prevent flash
injectDiscountHideStyle();

function initPOSDiscounts() {
    const panel = document.querySelector(
        '.pos-bill, .pos-summary, [class*="totals"], [class*="invoice"], .pos-cart, .pos-payment, .pos-checkout'
    );

    if (panel) {
        createTotalDiscountUI(panel);
        hideDefaultDiscountUI(panel);

        const wrapper = panel.querySelector('.custom-total-discount-wrapper');
        if (wrapper) syncTotalInputsFromDoc(wrapper);
    }

    tryAddItemDiscountField();
}

// Run immediately + staggered for when Vue mounts the POS
injectDiscountHideStyle();          // run twice for safety
initPOSDiscounts();
setTimeout(initPOSDiscounts, 300);
setTimeout(initPOSDiscounts, 800);
setTimeout(initPOSDiscounts, 1500);
setInterval(initPOSDiscounts, 400);

console.log('%c[saas] Combined POS Discount System Loaded Successfully', 'color:purple;font-weight:bold;');