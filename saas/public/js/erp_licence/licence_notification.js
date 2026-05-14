frappe.provide("frappe.licence");

$(document).ready(() => {
    const licence = frappe.boot?.erp_licence;
    if (!licence) return;

    if (!licence.valid) {
        // Block — show error banner
        frappe.msgprint({
            title: "Licence Invalid",
            message: licence.message,
            indicator: "red",
        });
        return;
    }

    if (licence.expiring_soon) {
        // Post-login toast notification
        frappe.show_alert({
            message: `${licence.message}`,
            indicator: "orange",
        }, 15);  // stays for 15 seconds
    }
});