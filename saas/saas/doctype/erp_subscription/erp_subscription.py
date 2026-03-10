# Copyright (c) 2026, Dndts and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document
from frappe.utils import getdate, today


class ERPSubscription(Document):
    def before_save(self):
        self.set_status_based_on_dates()
        self.disable_user_on_expire()

    def set_status_based_on_dates(self):
        """Auto set Status (same as before)"""
        today_date = getdate(today())

        if self.trial_period_start_date and self.trial_period_end_date and today_date <= getdate(self.trial_period_end_date):
            self.status = "Trialing"
            return

        if self.subscription_start_date and self.subscription_end_date:
            if today_date <= getdate(self.subscription_end_date):
                self.status = "Activate"
            else:
                self.status = "Expire"
        else:
            self.status = "Expire"

    def disable_user_on_expire(self):
        """If status changed to Expire → disable the linked User"""
        if self.status != "Expire":
            return

        if not self.user:
            return

        try:
            user = frappe.get_doc("User", self.user)

            if user.enabled == 1:  # Only disable if currently active
                user.enabled = 0
                user.flags.ignore_permissions = True
                user.save(ignore_version=True)
                frappe.db.commit()

                frappe.logger().info(f"✅ User {self.user} has been disabled because ERP Subscription {self.name} expired.")

                # Optional: Show message in UI
                frappe.msgprint(f"User {self.user} has been disabled due to expired subscription.", alert=True)

        except frappe.DoesNotExistError:
            frappe.log_error(f"User {self.user} not found in ERP Subscription {self.name}", "Subscription Error")
        except Exception as e:
            frappe.log_error(f"Error disabling user {self.user}: {str(e)}", "Subscription Error")