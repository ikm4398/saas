# saas/saas/api/sign_up.py
import frappe
from frappe import _
from frappe.utils.password import update_password
from datetime import datetime, timedelta
import json

@frappe.whitelist(allow_guest=True)
def get_modules():
    """Return all active modules from database"""
    modules = frappe.get_all(
        "Module Def",
        fields=["name"],
        filters={"custom": 0},
        order_by="name"
    )
    return modules

@frappe.whitelist(allow_guest=True)
def register(
    first_name: str,
    last_name: str = "",
    email: str = "",
    password: str = "",
    phone: str = None,
    modules: str | list | None = None,
    **kwargs
):
    # Convert string to list (Frappe v16 fix)
    if isinstance(modules, str):
        try:
            modules = json.loads(modules)
        except:
            modules = []
    if not isinstance(modules, list):
        modules = []

    if not email or not password:
        frappe.throw(_("Email and Password are required"))

    if frappe.db.exists("User", email):
        frappe.throw(_("User already exists"))

    # 1. Create User
    user = frappe.get_doc({
        "doctype": "User",
        "email": email,
        "first_name": first_name,
        "last_name": last_name,
        "full_name": f"{first_name} {last_name}".strip(),
        "user_type": "Website User",
        "enabled": 1,
        "mobile_no": phone,
        "send_welcome_email": 0,
    }).insert(ignore_permissions=True)


    update_password(user.name, password)

    # 2. Create ERP Subscription
    today = frappe.utils.nowdate()
    trial_end = (datetime.strptime(today, "%Y-%m-%d") + timedelta(days=15)).strftime("%Y-%m-%d")

    sub = frappe.get_doc({
        "doctype": "ERP Subscription",
        "user": user.name,
        "trial_period_start_date": today,
        "trial_period_end_date": trial_end,
        "status": "Trialing",
        "selected_modules": json.dumps(modules) if modules else "[]",   # ← Saved here
    }).insert(ignore_permissions=True)

    # 3. Give immediate access to selected modules
    for mod in modules:
        role_name = f"{mod} User"
        if frappe.db.exists("Role", role_name):
            user.add_roles(role_name)

    frappe.db.commit()

    return {
        "success": True,
        "subscription_name": sub.name,
        "trial_end_date": trial_end,
        "user": user.name,
        "modules": modules
    }