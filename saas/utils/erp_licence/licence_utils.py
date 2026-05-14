import frappe
import requests
from frappe.utils import cint

# Configuration keys for licence server and key, fetched from site_config.json
LICENCE_SERVER = frappe.conf.get("erp_licence_server")
LICENSE_KEY = frappe.conf.get("erp_licence_key")
FINGERPRINT = frappe.conf.get("server_fingerprint", frappe.local.site)

def get_licence_status():
    if not LICENSE_KEY or not LICENCE_SERVER:
        return {"valid": False, "message": "Licence key or server not configured."}
    try:
        r = requests.post(
            f"{LICENCE_SERVER}/api/method/trevo_cloud.api.verify_licence.verify_licence",
            json={"license_key": LICENSE_KEY, "server_fingerprint": FINGERPRINT},
            timeout=10,
        )
        return r.json().get("message", {})
    except Exception:
        # Fail open (or closed) depending on your preference
        cached = frappe.cache().get_value("erp_licence_status")
        return cached or {"valid": True, "message": "Offline — using cached status."}

def check_licence_on_login():
    """Fires on every new session — blocks login if licence invalid."""
    status = get_licence_status()
    frappe.cache().set_value("erp_licence_status", status, expires_in_sec=3600)

    if not status.get("valid"):
        frappe.throw(
            status.get("message", "Your ERP licence is invalid or expired."),
            frappe.AuthenticationError,
        )

# This function can be called by a scheduled task to regularly refresh the licence status
def daily_licence_check():
    """Daily midnight task: refresh licence status and log out users if invalid."""
    status = get_licence_status()
    frappe.cache().set_value("erp_licence_status", status, expires_in_sec=86400)

    if not status.get("valid"):
        frappe.set_user("Administrator")
        from frappe.sessions import clear_all_sessions

        clear_all_sessions(reason="Licence Invalid")
        frappe.logger().info("ERP licence invalid; cleared all active sessions.")


def add_licence_info_to_boot(bootinfo):
    """Sends licence info to the browser on every login — for notifications."""
    status = frappe.cache().get_value("erp_licence_status") or get_licence_status()
    bootinfo.erp_licence = status