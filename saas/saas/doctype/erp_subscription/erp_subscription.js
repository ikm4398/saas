frappe.ui.form.on("ERP Subscription", {
    refresh: function(frm) {
        frm.trigger("set_status");
    },
    trial_period_start_date: function(frm) { frm.trigger("set_status"); },
    trial_period_end_date: function(frm) { frm.trigger("set_status"); },
    subscription_start_date: function(frm) { frm.trigger("set_status"); },
    subscription_end_date: function(frm) { frm.trigger("set_status"); },

    set_status: function(frm) {
        let today = frappe.datetime.get_today();

        if (frm.doc.trial_period_end_date && today <= frm.doc.trial_period_end_date) {
            frm.set_value("status", "Trialing");
        }
        else if (frm.doc.subscription_end_date) {
            if (today <= frm.doc.subscription_end_date) {
                frm.set_value("status", "Activate");
            } else {
                frm.set_value("status", "Expire");
            }
        }
    }
});