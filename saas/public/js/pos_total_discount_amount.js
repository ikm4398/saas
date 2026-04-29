// saas/public/js/pos_discount_amount.js
// FIXED VERSION for Frappe 16 POS
// Changes in this version:
// 1. System "Add Discount" button + "Additional XX% discount applied" badge hidden completely
// 2. Discount % and Amount fields load values from previous POS invoices
// 3. Better insertion point before Checkout / Complete Order
// 4. Sync guarded so it does NOT overwrite while user is typing
// 5. ENTER / BLUR mode: values are committed only on Enter or blur

console.log('%c[saas] TOTAL Discount FINAL UI - FIXED v3', 'color:purple;font-weight:bold;');

// ================= GET TOTAL =================
function getTotal() {
    return (cur_frm && cur_frm.doc && cur_frm.doc.total) || 0;
}

// ================= SYNC CUSTOM INPUTS FROM DOC =================
// Do not overwrite while user is typing/focused.
function syncInputsFromDoc(wrapper) {
    if (!cur_frm?.doc || !wrapper) return;

    const percentInput = wrapper.querySelector('.custom-discount-percent');
    const amountInput = wrapper.querySelector('.custom-discount-amount');
    if (!percentInput || !amountInput) return;

    // Skip sync while user is actively editing
    if (wrapper.dataset.editing === '1') return;

    const percent = parseFloat(cur_frm.doc.additional_discount_percentage) || 0;
    percentInput.value = percent;

    const total = getTotal();
    if (total > 0) {
        const amount = (total * percent) / 100;
        amountInput.value = amount.toFixed(2);
    } else {
        amountInput.value = '';
    }

    wrapper.dataset.synced = '1';
}

// ================= COMMIT HELPERS =================
function commitPercent(wrapper) {
    if (!cur_frm?.doc || !wrapper) return;

    const percentInput = wrapper.querySelector('.custom-discount-percent');
    const amountInput = wrapper.querySelector('.custom-discount-amount');
    if (!percentInput || !amountInput) return;

    const total = getTotal();
    const percent = parseFloat(percentInput.value) || 0;

    if (!total) {
        amountInput.value = '';
        return;
    }

    const amount = (total * percent) / 100;
    amountInput.value = amount.toFixed(2);

    frappe.model.set_value(
        cur_frm.doctype,
        cur_frm.docname,
        "additional_discount_percentage",
        percent
    );

    wrapper.dataset.editing = '0';
    wrapper.dataset.dirty = '0';

    console.log("✅ TOTAL % → Amount", amount);
}

function commitAmount(wrapper) {
    if (!cur_frm?.doc || !wrapper) return;

    const percentInput = wrapper.querySelector('.custom-discount-percent');
    const amountInput = wrapper.querySelector('.custom-discount-amount');
    if (!percentInput || !amountInput) return;

    const total = getTotal();
    const amount = parseFloat(amountInput.value) || 0;

    if (!total) {
        percentInput.value = '';
        return;
    }

    const percent = (amount / total) * 100;
    percentInput.value = percent.toFixed(2);

    frappe.model.set_value(
        cur_frm.doctype,
        cur_frm.docname,
        "additional_discount_percentage",
        percent
    );

    wrapper.dataset.editing = '0';
    wrapper.dataset.dirty = '0';

    console.log("✅ TOTAL Amount → %", percent);
}

// ================= CREATE UI =================
function createDiscountUI(panel) {
    if (panel.querySelector('.custom-total-discount-wrapper')) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'custom-total-discount-wrapper';
    wrapper.style.margin = '10px 0';
    wrapper.dataset.editing = '0';
    wrapper.dataset.dirty = '0';
    wrapper.dataset.synced = '0';

    wrapper.innerHTML = `
        <div style="display:flex; gap:10px;">
            <div style="flex:1;">
                <label style="font-size:12px;">Discount (%)</label>
                <input
                    type="number"
                    class="form-control custom-discount-percent"
                    placeholder="0"
                    step="0.01"
                    inputmode="decimal"
                >
            </div>
            <div style="flex:1;">
                <label style="font-size:12px;">Discount Amount (NPR)</label>
                <input
                    type="number"
                    class="form-control custom-discount-amount"
                    placeholder="0.00"
                    step="0.01"
                    inputmode="decimal"
                >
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

    // Mark field as being edited
    const markEditing = (field) => {
        wrapper.dataset.editing = '1';
        wrapper.dataset.activeField = field;
        wrapper.dataset.dirty = '1';
    };

    // ========= PERCENT FIELD =========
    percentInput.addEventListener('focus', () => markEditing('percent'));

    percentInput.addEventListener('input', () => {
        markEditing('percent');
    });

    percentInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            commitPercent(wrapper);
            percentInput.blur();
        }
    });

    percentInput.addEventListener('blur', () => {
        if (wrapper.dataset.activeField === 'percent' && wrapper.dataset.dirty === '1') {
            commitPercent(wrapper);
        }
    });

    // ========= AMOUNT FIELD =========
    amountInput.addEventListener('focus', () => markEditing('amount'));

    amountInput.addEventListener('input', () => {
        markEditing('amount');
    });

    amountInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            commitAmount(wrapper);
            amountInput.blur();
        }
    });

    amountInput.addEventListener('blur', () => {
        if (wrapper.dataset.activeField === 'amount' && wrapper.dataset.dirty === '1') {
            commitAmount(wrapper);
        }
    });

    console.log('%c[saas] ✅ Custom TOTAL Discount UI Ready', 'color:green;font-weight:bold;');

    // Initial sync after render, but do not override if user already started editing
    setTimeout(() => syncInputsFromDoc(wrapper), 400);
}

// ================= HIDE DEFAULT DISCOUNT UI COMPLETELY =================
function hideDefaultDiscount(panel) {
    const hideButtonsAndBadges = () => {
        const allBtns = panel.querySelectorAll('button, [role="button"], .btn, .d-flex');
        allBtns.forEach(el => {
            const text = el.textContent.trim().toLowerCase();
            if (text.includes('add discount') || (text.includes('discount') && !text.includes('custom'))) {
                el.style.display = 'none';
                el.style.visibility = 'hidden';
            }
        });

        const allElements = panel.querySelectorAll('div, span, p, label, .badge, .alert');
        allElements.forEach(el => {
            const text = el.textContent.trim();
            if (text.includes('Additional') && text.includes('discount applied')) {
                el.style.display = 'none';
                el.style.visibility = 'hidden';
            }
        });
    };

    hideButtonsAndBadges();

    const observer = new MutationObserver(() => {
        hideButtonsAndBadges();

        const percentInputs = panel.querySelectorAll('input');
        percentInputs.forEach(input => {
            const ph = input.placeholder || '';
            if (ph.includes('%') || ph.toLowerCase().includes('discount')) {
                const group = input.closest('.form-group, .input-group, div[class*="discount"], div[class*="total"]');
                if (group && !group.classList.contains('custom-total-discount-wrapper')) {
                    group.style.display = 'none';
                    group.style.visibility = 'hidden';
                }
            }
        });
    });

    observer.observe(panel, { childList: true, subtree: true });
}

// ================= INIT =================
function tryInit() {
    const panel = document.querySelector('.pos-bill, .pos-summary, [class*="totals"], [class*="invoice"], .pos-cart, .pos-payment, .pos-checkout');
    if (!panel) return;

    createDiscountUI(panel);
    hideDefaultDiscount(panel);

    const wrapper = panel.querySelector('.custom-total-discount-wrapper');
    if (wrapper) {
        syncInputsFromDoc(wrapper);
    }
}

// ================= RUN =================
setInterval(tryInit, 400);
setTimeout(tryInit, 800);