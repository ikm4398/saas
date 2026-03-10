app_name = "saas"
app_title = "Saas"
app_publisher = "Dndts"
app_description = "Saas"
app_email = "ikm4398@gmail.com"
app_license = "mit"

# Apps
# ------------------
signup_form_template = "saas/templates/signup.html"

scheduler_events = {
    "daily": [
        "saas.patches.subscription_status.erp_subscription.daily_update_subscription_status"
    ]
}