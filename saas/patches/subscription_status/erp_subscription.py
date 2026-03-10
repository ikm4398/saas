import frappe
from frappe.utils import getdate, today


def daily_update_subscription_status():
    today_date = getdate(today())

    subscriptions = frappe.get_all(
        "ERP Subscription",
        fields=["name", "user", "status", "trial_period_end_date", "subscription_end_date"]
    )

    for sub in subscriptions:
        doc = frappe.get_doc("ERP Subscription", sub.name)
        old_status = doc.status

        # Re-calculate status
        if doc.trial_period_end_date and today_date <= getdate(doc.trial_period_end_date):
            doc.status = "Trialing"
        elif doc.subscription_end_date and today_date <= getdate(doc.subscription_end_date):
            doc.status = "Activate"
        else:
            doc.status = "Expire"

        if old_status != doc.status or doc.status == "Expire":
            doc.flags.ignore_permissions = True
            doc.save()          # This will trigger disable_user_on_expire()
            frappe.db.commit()