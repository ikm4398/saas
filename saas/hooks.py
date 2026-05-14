app_name = "saas"
app_title = "Saas"
app_publisher = "Dndts"
app_description = "Saas"
app_email = "ikm4398@gmail.com"
app_license = "mit"

# Apps
# ------------------
# Include js, css files in header of desk.html
app_include_js = [
    f"/assets/{app_name}/js/erp_licence/licence_notification.js",
]
# Include js, css files in header of web template
web_include_js = [
    f"/assets/{app_name}/js/erp_licence/licence_notification.js",
]
# Include custom scss in every website theme (without file extension ".scss")
on_session_creation = f"{app_name}.utils.erp_licence.licence_utils.check_licence_on_login"
boot_session = f"{app_name}.utils.erp_licence.licence_utils.add_licence_info_to_boot"

scheduler_events = {
    "cron": {
        "0 0 * * *": f"{app_name}.utils.erp_licence.licence_utils.daily_licence_check"
    }
}

# Include custom scss in every website theme (without file extension ".scss")
page_js = {
    "point-of-sale": f"{app_name}/public/js/pos_discount_amount.js"
}


