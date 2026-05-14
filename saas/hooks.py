app_name = "saas"
app_title = "Saas"
app_publisher = "Dndts"
app_description = "Saas"
app_email = "ikm4398@gmail.com"
app_license = "mit"

# Apps
# ------------------
app_include_js = [
    f"/assets/{app_name}/js/erp_licence/licence_notification.js",
]

web_include_js = [
    f"/assets/{app_name}/js/erp_licence/licence_notification.js",
]

page_js = {
    "point-of-sale": f"{app_name}/public/js/pos_discount_amount.js"
}

on_session_creation = f"{app_name}.utils.erp_licence.licence_utils.check_licence_on_login"
boot_session = f"{app_name}.utils.erp_licence.licence_utils.add_licence_info_to_boot"

