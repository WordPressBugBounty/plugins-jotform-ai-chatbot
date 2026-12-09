<?php

/**
* Plugin Name: AI Chatbot by Jotform
* Plugin URI: http://wordpress.org/plugins/jotform-ai-chatbot/
* Description: AI chatbot that automates support, answers FAQs, drives WooCommerce sales, generates leads, and boosts engagement — easy setup, no coding!
* Author: Jotform
* License: GPLv2 or later
* License URI: https://www.gnu.org/licenses/gpl-2.0.html
* Version: 3.9.4
* Requires at least: 6.6
* Author URI: https://www.jotform.com/
* Text Domain: jotform-ai-chatbot
* Domain Path: /languages
*/

// Exit if accessed directly
if (!defined('ABSPATH')) {
    exit(0);
}

// Define plugin constants for main file, directory path, and URL
define('JAIC_PLUGIN_VERSION', '3.9.4');
define('JAIC_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('JAIC_PLUGIN_URL', plugin_dir_url(__FILE__));

/**
 * Enqueue admin scripts and styles for the plugin
 */
function jotform_ai_chatbot_admin_enqueue($hook) {
    $allowed_pages = [
        'toplevel_page_jotform_ai_chatbot',
        'jotform-ai-chatbot_page_jotform_ai_chatbot_conversations',
        'jotform-ai-chatbot_page_jotform_ai_chatbot_settings'
    ];

    if (!in_array($hook, $allowed_pages)) {
        return;
    }

    $isDevEnv = isset($_SERVER["SERVER_NAME"]) && $_SERVER["SERVER_NAME"] === "localhost";
    $buildDir = $isDevEnv ? "dist" : "lib";

    // Required WP script
    wp_enqueue_script('wp-date');

    // Main plugin assets
    wp_register_script(
        'plugin-script',
        JAIC_PLUGIN_URL . "{$buildDir}/app/app.js",
        ['wp-i18n', 'wp-element', 'react', 'react-dom', 'react-jsx-runtime'],
        JAIC_PLUGIN_VERSION,
        true
    );

    wp_set_script_translations(
        'plugin-script',
        'jotform-ai-chatbot',
        plugin_dir_path(__FILE__) . 'languages'
    );

    wp_enqueue_script('plugin-script');

    // Main plugin css
    $css_path = plugin_dir_path(__FILE__) . "{$buildDir}/app/app.css";
    if (file_exists($css_path)) {
        $custom_css = file_get_contents($css_path);
        wp_register_style('jotform-ai-chatbot-style', false, [], JAIC_PLUGIN_VERSION);
        wp_enqueue_style('jotform-ai-chatbot-style');
        wp_add_inline_style('jotform-ai-chatbot-style', $custom_css);
    }

    // Preloader script
    wp_register_script(
        "plugin-preloader-script",
        JAIC_PLUGIN_URL . "lib/admin.js",
        ['wp-i18n'],
        JAIC_PLUGIN_VERSION,
        true
    );

    wp_set_script_translations(
        'plugin-preloader-script',
        'jotform-ai-chatbot',
        plugin_dir_path(__FILE__) . 'languages'
    );

    wp_enqueue_script('plugin-preloader-script');
}
add_action("admin_enqueue_scripts", "jotform_ai_chatbot_admin_enqueue");

/**
 * Callback Function for Developers Section
 *
 * Renders the plugin interface within the WordPress admin settings page.
 * Initializes JavaScript environment variables required for the plugin.
 */
function jotform_ai_chatbot_developers_callback($args) {
    global $jaic_core;

    // Set Page WP Nounce Fields
    wp_nonce_field("jotform-ai-chatbot", "_nonce");
    ?>
    <input type="hidden" id="platform_api_url" name="platform_api_url" value="<?php echo esc_html($jaic_core->getPlatformAPIURL()); ?>" />
    <div id="jfpChatbot-app">
        <div class="jfLoader-wrapper">
            <div class="jfLoader"></div>
            <strong><?php echo esc_html__("Jotform AI Chatbot wizard is loading...", "jotform-ai-chatbot"); ?></strong>
        </div>
    </div>
    <?php
}

/**
 * Add plugin to WP menu
 *
 * Creates a new menu entry for the plugin in the WordPress admin dashboard.
 */
function jotform_ai_chatbot_plugin_options_page() {
    add_menu_page(
        "Jotform AI Chatbot",
        "Jotform AI Chatbot",
        "manage_options",
        "jotform_ai_chatbot",
        "jotform_ai_chatbot_render_plugin",
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGZpbGw9IiNhN2FhYWQiIHZpZXdCb3g9IjAgMCAyNCAyNCI+CiAgPHBhdGggZmlsbC1ydWxlPSJldmVub2RkIgogICAgZD0iTTMuNjY3IDEyLjMxMWEyLjUxNSAyLjUxNSAwIDAgMSAwLTMuNTczTDkuNyAyLjc0YTIuNTU1IDIuNTU1IDAgMCAxIDMuNTk3IDAgMi41MTUgMi41MTUgMCAwIDEgMCAzLjU3NEw3LjI2MyAxMi4zMWEyLjU1NSAyLjU1NSAwIDAgMS0zLjU5NyAwWm05LjQ3IDUuMzc1YTIuNTE1IDIuNTE1IDAgMCAwIDAgMy41NzQgMi41NTUgMi41NTUgMCAwIDAgMy41OTggMGwzLjU4NC0zLjU2MmEyLjUxNSAyLjUxNSAwIDAgMCAwLTMuNTczIDIuNTU1IDIuNTU1IDAgMCAwLTMuNTk3IDBsLTMuNTg1IDMuNTYxWk03LjQ2NyAyMmMuNTM2IDAgLjgwMy0uNjI3LjQyNS0uOTkzTDMuOTM1IDE3LjE3Yy0uMzc4LS4zNjYtMS4wMjUtLjEwOC0xLjAyNS40MTJ2My4yNTNjMCAuNjQyLjUzOSAxLjE2NCAxLjIgMS4xNjRoMy4zNTdabTEuMTMxLTguOTg4YTIuNTE1IDIuNTE1IDAgMCAwIDAgMy41NzQgMi41NTUgMi41NTUgMCAwIDAgMy41OTcgMGw4LjE1Mi04LjA5OGEyLjUxNSAyLjUxNSAwIDAgMCAwLTMuNTc0IDIuNTU1IDIuNTU1IDAgMCAwLTMuNTk3IDBsLTguMTUyIDguMDk4WiIKICAgIGNsaXAtcnVsZT0iZXZlbm9kZCIgLz4KPC9zdmc+"
    );

    $options = get_option('jotform_ai_chatbot_options');
    $options = !empty($options) ? json_decode($options, true) : [];

    // Determine link text based on the presence of ai chatbot
    $link_text = (!empty($options["agentId"])) ? __('My AI Chatbot', "jotform-ai-chatbot") : __('Create AI Chatbot', "jotform-ai-chatbot");

    add_submenu_page(
        'jotform_ai_chatbot',
        $link_text,
        $link_text,
        'manage_options',
        'jotform_ai_chatbot',
        'jotform_ai_chatbot_render_plugin'
    );

    add_submenu_page(
        'jotform_ai_chatbot',
        __('Conversations', "jotform-ai-chatbot"),
        __('Conversations', "jotform-ai-chatbot"),
        'manage_options',
        'jotform_ai_chatbot_conversations',
        'jotform_ai_chatbot_conversations_callback'
    );

    add_submenu_page(
        'jotform_ai_chatbot',
        __('Settings', "jotform-ai-chatbot"),
        __('Settings', "jotform-ai-chatbot"),
        'manage_options',
        'jotform_ai_chatbot_settings',
        'jotform_ai_chatbot_settings_callback'
    );
}
add_action("admin_menu", "jotform_ai_chatbot_plugin_options_page");


/**
 * Callback function for rendering the AI Chatbot settings page in the WordPress admin area.
 *
 * - Outputs the page wrapper and heading using the current admin page title.
 * - Delegates additional settings/content rendering to `jotform_ai_chatbot_developers_callback()`.
 *
 * @param array $args Arguments passed to the settings page (if any).
 */
function jotform_ai_chatbot_settings_callback($args) {
    ?>
    <div class="wrap">
        <h1><?php echo esc_html(get_admin_page_title()); ?></h1>
        <hr class="wp-header-end">
    </div>
    <?php
    jotform_ai_chatbot_developers_callback($args);
}

/**
 * Callback function for rendering the AI Chatbot conversations page in the WordPress admin area.
 *
 * - Displays the page wrapper and heading using the current admin page title.
 * - Hands off the rest of the page content rendering to `jotform_ai_chatbot_developers_callback()`.
 *
 * @param array $args Arguments passed to the conversations page (if any).
 */
function jotform_ai_chatbot_conversations_callback($args) {
    ?>
    <div class="wrap">
        <h1><?php echo esc_html(get_admin_page_title()); ?></h1>
        <hr class="wp-header-end">
    </div>
    <?php
    jotform_ai_chatbot_developers_callback($args);
}

/**
 * Add plugin to Admin Bar
 *
 * Adds a new menu item to the WordPress admin bar for quick access to the plugin settings.
 */
function jotform_ai_chatbot_admin_bar_menu($wp_admin_bar) {
    if (current_user_can("manage_options")) {
        $icon_svg = '<svg xmlns="http://www.w3.org/2000/svg" style="display: inline-block; vertical-align: bottom; margin-right: 4px;" fill="currentColor" viewBox="0 0 24 24" width="16" height="32"><path fill-rule="evenodd" d="M3.667 12.311a2.515 2.515 0 0 1 0-3.573L9.7 2.74a2.555 2.555 0 0 1 3.597 0 2.515 2.515 0 0 1 0 3.574L7.263 12.31a2.555 2.555 0 0 1-3.597 0Zm9.47 5.375a2.515 2.515 0 0 0 0 3.574 2.555 2.555 0 0 0 3.598 0l3.584-3.562a2.515 2.515 0 0 0 0-3.573 2.555 2.555 0 0 0-3.597 0l-3.585 3.561ZM7.467 22c.536 0 .803-.627.425-.993L3.935 17.17c-.378-.366-1.025-.108-1.025.412v3.253c0 .642.539 1.164 1.2 1.164h3.357Zm1.131-8.988a2.515 2.515 0 0 0 0 3.574 2.555 2.555 0 0 0 3.597 0l8.152-8.098a2.515 2.515 0 0 0 0-3.574 2.555 2.555 0 0 0-3.597 0l-8.152 8.098Z" clip-rule="evenodd"></path></svg>';
        $parent_id = "jotform_ai_chatbot";

        // Main menu item
        $wp_admin_bar->add_node([
            "id"     => $parent_id,
            "title"  => $icon_svg . " " . esc_html__("Jotform AI Chatbot", "jotform-ai-chatbot"),
            "href"   => admin_url("admin.php?page=jotform_ai_chatbot")
        ]);

        // Submenu: Conversations
        $wp_admin_bar->add_node([
            "id"     => "jotform_ai_chatbot_conversations",
            "parent" => $parent_id,
            "title"  => esc_html__("Conversations", "jotform-ai-chatbot"),
            "href"   => admin_url("admin.php?page=jotform_ai_chatbot_conversations"),
        ]);

        // Submenu: Settings
        $wp_admin_bar->add_node([
            "id"     => "jotform_ai_chatbot_settings",
            "parent" => $parent_id,
            "title"  => esc_html__("Settings", "jotform-ai-chatbot"),
            "href"   => admin_url("admin.php?page=jotform_ai_chatbot_settings"),
        ]);
    }
}
add_action("admin_bar_menu", "jotform_ai_chatbot_admin_bar_menu", 100);

/**
 * Hide notices on the plugin page to avoid confusion
 */
function jaic_hide_notices() {
    $screen = get_current_screen();
    if ($screen && ($screen->id === 'toplevel_page_jotform_ai_chatbot' || $screen->id === 'jotform-ai-chatbot_page_jotform_ai_chatbot_conversations' || $screen->id === 'jotform-ai-chatbot_page_jotform_ai_chatbot_settings')) {
        echo '<style>
            #wpbody-content > .notice:not(.jaic-website-widgets-banner),
            #wpbody-content > .updated:not(.jaic-website-widgets-banner),
            #wpbody-content > .error:not(.jaic-website-widgets-banner),
            #wpbody-content > .update-nag:not(.jaic-website-widgets-banner),
            #wpbody-content > .wrap > .notice:not(.jaic-website-widgets-banner),
            #wpbody-content > .wrap > .updated:not(.jaic-website-widgets-banner),
            #wpbody-content > .wrap > .error:not(.jaic-website-widgets-banner),
            #wpbody-content > .wrap > .update-nag:not(.jaic-website-widgets-banner) {
                display: none !important;
            }
        </style>';
    }
}

add_action('admin_head', 'jaic_hide_notices');

/**
 * Hide submenus conditionally
 */
function jaic_hide_submenus() {
    $options = get_option("jotform_ai_chatbot_options");
    $options = !empty($options) ? json_decode($options, true) : [];
    if (empty($options["agentId"])) {
        ?>
        <script>
            jQuery(document).ready(function($) {
                const sidebarMenu = $('#toplevel_page_jotform_ai_chatbot > ul');
                const conversationsMenuItem = sidebarMenu?.find('a[href="admin.php?page=jotform_ai_chatbot_conversations"]');
                const conversationsAdminBarMenuItem = $('#wp-admin-bar-jotform_ai_chatbot_conversations');

                // Hide sidebar submenu 
                $(conversationsMenuItem).hide();
                // Hide admin bar submenu
                $(conversationsAdminBarMenuItem).hide();
            });
        </script>
        <?php
    }

    if (empty($options["apiKey"])) {
        ?>
        <script>
            jQuery(document).ready(function($) {
                const sidebarMenu = $('#toplevel_page_jotform_ai_chatbot > ul');
                const settingsTabMenu = sidebarMenu?.find('a[href="admin.php?page=jotform_ai_chatbot_settings"]');
                const settingsAdminBarMenuItem = $('#wp-admin-bar-jotform_ai_chatbot_settings');

                // Hide sidebar submenu 
                $(settingsTabMenu).hide();
                // Hide admin bar submenu
                $(settingsAdminBarMenuItem).hide();
            });
        </script>
        <?php
    }
}

add_action('admin_footer', 'jaic_hide_submenus');

/**
 * Enqueue scripts for the deactivate modal
 *
 * @param string $hook The current admin page hook.
 */
function jaic_deactivate_modal_scripts($hook) {
    if ($hook !== 'plugins.php') {
        return;
    }

    wp_enqueue_style('jaic-deactivate-modal', JAIC_PLUGIN_URL . 'lib/css/jaic-deactivate-modal.css', [], JAIC_PLUGIN_VERSION);

    wp_register_script(
        'jaic-deactivate-modal',
        plugins_url('lib/jaic-deactivate-modal.js', __FILE__),
        ['wp-i18n'],
        JAIC_PLUGIN_VERSION,
        true
    );

    wp_set_script_translations(
        'jaic-deactivate-modal',
        'jotform-ai-chatbot',
        plugin_dir_path(__FILE__) . 'languages'
    );

    wp_enqueue_script('jaic-deactivate-modal');

    wp_localize_script('jaic-deactivate-modal', 'jaicPluginData', [
        'pluginFile' => plugin_basename(__FILE__)
    ]);
}
add_action('admin_enqueue_scripts', 'jaic_deactivate_modal_scripts');

/**
 * Display the deactivate modal
 *
 * @return void
 */
function jaic_deactivate_modal() {
    $formURL = "https://submit.jotform.com/submit/252104898587975";
    $plugin_file = JAIC_PLUGIN_DIR . '/jotform-ai-chatbot.php';
    $plugin_data = get_file_data($plugin_file, [
        'Version' => 'Version'
    ]);
    $current_version = $plugin_data['Version'] ?? '-';
    $current_user = wp_get_current_user();
    $current_user_email = esc_attr($current_user->user_email ?? '');
    ?>
    <dialog id="jaic_deactivate_modal" class="jaic_modal" aria-labelledby="jaic_deactivate_title" aria-describedby="jaic_deactivate_description">
        <iframe name="jaic_hidden_iframe" id="jaic_hidden_iframe" title="<?php echo esc_attr__("Deactivation feedback submission", "jotform-ai-chatbot"); ?>" hidden></iframe>
        <h2 id="jaic_deactivate_title" class="jaic_title" tabindex="-1" autofocus>
            <span aria-hidden="true">😞</span> <?php echo esc_html__("We’re sorry to see you go", "jotform-ai-chatbot"); ?>
        </h2>
        <p id="jaic_deactivate_description" class="jaic_subtext">
            <?php echo esc_html__("Help us understand why you’re deactivating. Your feedback makes us better.", "jotform-ai-chatbot"); ?>
        </p>
        <form id="jaic_deactivate_form" action="<?php echo esc_url($formURL); ?>" method="post" target="jaic_hidden_iframe">
            <input type="hidden" name="q3_domain" value="<?php echo esc_attr(wp_parse_url(home_url(), PHP_URL_HOST)); ?>">
            <input type="hidden" name="q7_version" value="<?php echo esc_attr($current_version); ?>">
            <label for="jaic_email" class="jaic_input_label">
                <?php echo esc_html__("Email", "jotform-ai-chatbot"); ?>
                <span>(<?php echo esc_html__("optional", "jotform-ai-chatbot"); ?>)</span>
            </label>
            <p id="jaic_email_description" class="jaic_input_subtext">
                <?php echo esc_html__("Please provide your email address so we may contact you if needed.", "jotform-ai-chatbot"); ?>
            </p>
            <div id='jaic_email_wrapper'>
                <input type='text' id='jaic_email' class='jaic-text-input' name='q10_email' inputmode='email' autocomplete='email' aria-describedby='jaic_email_description' placeholder='<?php echo esc_attr__("Email", "jotform-ai-chatbot"); ?>' value="<?php echo esc_attr($current_user_email); ?>" />
            </div>
            <fieldset class="jaic_reasons">
                <legend class="jaic_subtitle">
                    <?php echo esc_html__("Why are you leaving?", "jotform-ai-chatbot"); ?>
                </legend>

                <?php
                $reasons = [
                    "only_testing" => [
                        "label" => __("I was only testing the plugin", "jotform-ai-chatbot"),
                        "value" => "I was only testing the plugin"
                    ],
                    "no_longer_needed" => [
                        "label" => __("I no longer need the plugin", "jotform-ai-chatbot"),
                        "value" => "I no longer need the plugin"
                    ],
                    "temporarily_deactivated" => [
                        "label" => __("I temporarily deactivated it", "jotform-ai-chatbot"),
                        "value" => "I temporarily deactivated it"
                    ],
                    "not_working" => [
                        "label" => __("I couldn’t get it to work", "jotform-ai-chatbot"),
                        "value" => "I couldn’t get it to work"
                    ],
                    "published_not_visible" => [
                        "label" => __("I published it, but it didn’t appear on my site", "jotform-ai-chatbot"),
                        "value" => "I published it, but it didn’t appear on my site"
                    ],
                    "sign_up_issue" => [
                        "label" => __("I couldn’t sign up / log in", "jotform-ai-chatbot"),
                        "value" => "I couldn’t sign up / log in"
                    ],
                    "woocommerce_issue" => [
                        "label" => __("I have an issue with WooCommerce integration", "jotform-ai-chatbot"),
                        "value" => "I have an issue with WooCommerce integration"
                    ],
                    "performance" => [
                        "label" => __("It affected my site’s performance", "jotform-ai-chatbot"),
                        "value" => "It affected my site’s performance"
                    ],
                    "missing_features" => [
                        "label" => __("It doesn’t have the features I need", "jotform-ai-chatbot"),
                        "value" => "It doesn’t have the features I need"
                    ],
                    "better_alternative" => [
                        "label" => __("I found a better alternative", "jotform-ai-chatbot"),
                        "value" => "I found a better alternative"
                    ],
                    "other" => [
                        "label" => __("Other", "jotform-ai-chatbot"),
                        "value" => "Other"
                    ]
                ];
                ?>

                <?php foreach ($reasons as $value => $reason): ?>
                    <div class='jaic_option' data-id='<?php echo esc_attr($value); ?>'>
                        <div class='checkmark'>
                            <input type='radio' name='q4_feedback' required value='<?php echo esc_attr($reason["value"]); ?>' id='jaic_<?php echo esc_attr($value); ?>'>
                            <span class='checkmark-inner' aria-hidden='true'></span>
                        </div>
                        <label for='jaic_<?php echo esc_attr($value); ?>'><?php echo esc_html($reason["label"]); ?></label>
                    </div>
                <?php endforeach; ?>

                <div id="jaic_detail_text_wrapper" hidden>
                    <label for="jaic_detail_text" class="jaic_input_label" id="jaic_detail_text_label">
                        <?php echo esc_html__("Tell us more…", "jotform-ai-chatbot"); ?>
                    </label>
                    <input type="text" name="q5_detail" id="jaic_detail_text" class="jaic-text-input">
                </div>
            </fieldset>

            <div class="jaic_buttons">
                <button type="button" class="jaic secondary">
                    <?php echo esc_html__("Continue to use", "jotform-ai-chatbot"); ?>
                </button>
                <button type="submit" class="jaic primary" disabled>
                    <span class="jaic_text">
                        <?php echo esc_html__("Submit & Deactivate", "jotform-ai-chatbot"); ?>
                    </span>
                    <span class="jaic_loader" aria-hidden="true"></span>
                </button>
            </div>
        </form>
        <p id="jaic_deactivate_status" class="screen-reader-text" role="status"></p>
    </dialog>
    <?php
}
add_action('admin_footer-plugins.php', 'jaic_deactivate_modal');

/**
 * Initialize Plugin Settings
 *
 * Registers plugin settings and settings sections.
 */
function jotform_ai_chatbot_initialize_plugin($action) {
    // Construct the API endpoint URL to initialize settings on Jotform side
    $url = "https://api.jotform.com/ai-chatbot/installment";
    $domain = rawurlencode(wp_parse_url(home_url(), PHP_URL_HOST));

    // Payload
    $payload = [
        "platform" => "wordpress",
        "domain"   => $domain,
        "action"   => $action . "_V2"
    ];

    // Request params
    $args = [
        "method"    => "POST",
        "body"      => wp_json_encode($payload),
        "headers"   => [
            "Content-Type" => "application/json"
        ]
    ];

    // Add the API Key if already generated
    $options = get_option("jotform_ai_chatbot_options");
    $options = !empty($options) ? json_decode($options, true) : [];
    if (isset($options["apiKey"]) && !empty($options["apiKey"])) {
        $args["headers"]["APIKEY"] = $options["apiKey"];
    }

    // Make the request
    wp_remote_request($url, $args);
}

/**
 * Hook into plugin activation to initialize the Jotform AI Chatbot plugin.
 *
 * This function checks if the currently activated plugin is this plugin itself.
 * If so, it triggers the plugin initialization logic with the 'activated' status.
 *
 * @param string $plugin The path to the plugin being activated.
 */
function jaic_jotform_ai_plugin_activation($plugin) {
    if ($plugin === plugin_basename(__FILE__)) {
        jotform_ai_chatbot_initialize_plugin('activated');
    }
}
add_action('activated_plugin', 'jaic_jotform_ai_plugin_activation');

/**
 * Hook into plugin deactivation to handle cleanup or state changes for the Jotform AI Chatbot plugin.
 *
 * This function checks if the currently deactivated plugin is this plugin itself.
 * If so, it triggers the plugin deinitialization logic with the 'deactivated' status.
 *
 * @param string $plugin The path to the plugin being deactivated.
 */
function jaic_jotform_ai_plugin_deactivation($plugin) {
    if ($plugin === plugin_basename(__FILE__)) {
        jotform_ai_chatbot_initialize_plugin('deactivated');
        wp_clear_scheduled_hook('jotform_ai_chatbot_cron_hook');
    }
}
add_action('deactivated_plugin', 'jaic_jotform_ai_plugin_deactivation');

/**
 * Hook into plugin uninstallation to perform final cleanup for the Jotform AI Chatbot plugin.
 *
 * This function checks if the plugin being uninstalled is this plugin.
 * If so, it triggers the plugin cleanup logic with the 'uninstalled' status.
 *
 * @param string $plugin The path to the plugin being uninstalled.
 */
function jaic_jotform_ai_plugin_uninstallation($plugin) {
    if ($plugin === plugin_basename(__FILE__)) {
        jotform_ai_chatbot_initialize_plugin('uninstalled');
        wp_clear_scheduled_hook('jotform_ai_chatbot_cron_hook');
    }
}
register_uninstall_hook(__FILE__, 'jaic_jotform_ai_plugin_uninstallation');

/**
 * Hook into plugin update to handle update-specific logic for the Jotform AI Chatbot plugin.
 *
 * This function listens for plugin update actions and checks if this plugin is among those being updated.
 * If so, it triggers the plugin initialization logic with the 'updated' status.
 *
 * @param WP_Upgrader $upgrader_object The upgrader class handling the update process.
 * @param array $options Array of update options, including 'action', 'type', and 'plugins'.
 */
function jaic_jotform_ai_plugin_updating($upgrader_object, $options) {
    if ($options['action'] === 'update' && $options['type'] === 'plugin') {
        $plugin_basename = plugin_basename(__FILE__);
        foreach ($options['plugins'] as $plugin) {
            if ($plugin === $plugin_basename) {
                jotform_ai_chatbot_initialize_plugin('updated');
                break;
            }
        }
    }
}
add_action('upgrader_process_complete', 'jaic_jotform_ai_plugin_updating', 10, 2);

/**
 * Initialize plugin settings for the Jotform AI Chatbot plugin.
 *
 * - Adds a permission check on `wp_loaded` to restrict access to administrators.
 * - Registers the plugin settings with a custom sanitization callback.
 * - Adds a settings section to the plugin's settings page in the WordPress admin.
 */
function jotform_ai_chatbot_plugin_settings_init() {
    add_action("wp_loaded", function () {
        if (!current_user_can("manage_options")) {
            wp_die(esc_html__("You do not have sufficient permissions to access this page.", "jotform-ai-chatbot"));
        }
    });

    register_setting(
        'jotform_ai_chatbot',
        'jotform_ai_chatbot_options',
        [
            'type'              => 'array',
            'sanitize_callback' => 'jotform_ai_chatbot_sanitize_options',
        ]
    );
    add_settings_section(
        "jotform_ai_chatbot_main_section",
        esc_html__("Jotform AI Chatbot", "jotform-ai-chatbot"),
        "jotform_ai_chatbot_developers_callback",
        "jotform_ai_chatbot",
        [
            "before_section" => "<div class=\"jfpChatbot-plugin-section\">",
            "after_section" => "</div>"
        ]
    );
}
add_action("admin_init", "jotform_ai_chatbot_plugin_settings_init");

/**
 * Sanitize Plugin Options
 *
 * Sanitizes the plugin options to ensure that only valid values are stored in the database.
 *
 * @param array|string $input The input value to sanitize.
 * @return array|string The sanitized input value.
 */
function jotform_ai_chatbot_sanitize_options($input) {
    $input = is_array($input) ? wp_unslash($input) : [];

    $sanitized = [];

    if (isset($input['apiKey'])) {
        $sanitized['apiKey'] = sanitize_text_field($input['apiKey']);
    }

    if (isset($input['agentId'])) {
        $sanitized['agentId'] = sanitize_text_field($input['agentId']);
    }

    if (isset($input['preview'])) {
        $sanitized['preview'] = sanitize_text_field($input['preview']);
    }

    if (isset($input['embed'])) {
        $sanitized['embed'] = sanitize_text_field($input['embed']);
    }

    if (isset($input['enterpriseDomain'])) {
        $sanitized['enterpriseDomain'] = sanitize_text_field($input['enterpriseDomain']);
    }

    if (isset($input['unpublish'])) {
        $sanitized['unpublish'] = sanitize_text_field($input['unpublish']);
    }

    if (isset($input['region'])) {
        $sanitized['region'] = sanitize_key($input['region']);
    }

    if (isset($input['device'])) {
        $sanitized['device'] = sanitize_key($input['device']);
    }

    if (isset($input['pages'])) {
        $pages = json_decode($input['pages'], true);

        $sanitized_pages = [
            'showOn' => [],
            'hideOn' => [],
            'active' => '',
        ];

        if (is_array($pages)) {
            foreach (['showOn', 'hideOn'] as $rule_group) {
                if (!empty($pages[$rule_group]) && is_array($pages[$rule_group])) {
                    foreach ($pages[$rule_group] as $rule) {
                        if (!is_array($rule)) {
                            continue;
                        }

                        $sanitized_pages[$rule_group][] = [
                            'id'    => isset($rule['id']) ? sanitize_text_field($rule['id']) : '',
                            'type'  => isset($rule['type']) ? sanitize_key($rule['type']) : '',
                            'match' => isset($rule['match']) ? sanitize_key($rule['match']) : '',
                            'value' => isset($rule['value']) ? sanitize_text_field($rule['value']) : '',
                        ];
                    }
                }
            }

            if (isset($pages['active']) && in_array($pages['active'], ['showOn', 'hideOn'], true)) {
                $sanitized_pages['active'] = $pages['active'];
            }
        }

        $sanitized['pages'] = wp_json_encode($sanitized_pages);
    }

    return $sanitized;
}

/**
 * Render Plugin
 *
 * Displays the plugin's settings page in the admin dashboard.
 */
function jotform_ai_chatbot_render_plugin() {
    global $jaic_core;
    $jaic_core->createKnowledgeBase();
    ?>
    <div class="wrap">
        <h1><?php echo esc_html(get_admin_page_title()); ?></h1>
        <hr class="wp-header-end">
        <div><?php do_settings_sections("jotform_ai_chatbot"); ?></div>
    </div>
    <?php
}

/**
 * Displays a visual indicator for plugin preview mode.
 *
 * This function checks if the plugin is enabled via URL query parameters or session variables.
 * If enabled, it adds custom styles and a notification bar at the top of the page.
 */
function jotform_ai_chatbot_show_preview_indicator() {
    global $jaic_core;

    if ($jaic_core->isPreviewMode()) {
        wp_enqueue_style(
            "preview-mode-style",
            JAIC_PLUGIN_URL . "lib/css/preview.css",
            [],
            JAIC_PLUGIN_VERSION
        );

        echo "<div class=\"plugin_preview_indicator_container\">";
        echo esc_html__("You are in Jotform AI Chatbot Preview Mode.", "jotform-ai-chatbot");
        echo "</div>";
    }
}
add_action("wp_head", "jotform_ai_chatbot_show_preview_indicator");

/**
 * Defines the `jotform_ai_chatbot_show_plugin` function to display the plugin.
 * Uses the global `$jaic_core` object to call the `renderChatbot()` method and outputs the plugin's HTML content.
 * Hooks the `jotform_ai_chatbot_show_plugin` function into the `wp_footer` action to ensure the plugin is added to the footer of the webpage.
 * The `wp_footer` action is triggered just before the closing </body> tag in a theme's template, making it a suitable place for rendering the plugin.
 */
function jotform_ai_chatbot_show_plugin() {
    try {
        global $jaic_core;
        $jaic_core->renderChatbot();
    } catch (\Exception $e) {
    }
}
add_action("wp_footer", "jotform_ai_chatbot_show_plugin");

/**
 * Leave chatbot cart-action URLs after WooCommerce successfully adds a product.
 * WooCommerce performs the safe redirect and keeps its normal validation/notices.
 */
function jotform_ai_chatbot_cart_redirect($url, $product) {
    // This filter is also used to populate frontend script settings, with no product.
    if (!$product || is_admin() || wp_doing_ajax()
        || (defined('REST_REQUEST') && REST_REQUEST)
        || !isset($_SERVER['REQUEST_METHOD'])
        || !is_string($_SERVER['REQUEST_METHOD'])
        || sanitize_text_field(wp_unslash($_SERVER['REQUEST_METHOD'])) !== 'GET'
    ) {
        return $url;
    }

    // Inspect the URL that needs cleanup; WooCommerce has already processed the cart action.
    $requestUri = isset($_SERVER['REQUEST_URI']) && is_string($_SERVER['REQUEST_URI'])
        ? esc_url_raw(wp_unslash($_SERVER['REQUEST_URI']))
        : '';
    $requestQuery = wp_parse_url($requestUri, PHP_URL_QUERY);
    $requestParams = [];
    if (is_string($requestQuery)) {
        wp_parse_str($requestQuery, $requestParams);
    }

    $isChatbotCartRequest = isset($requestParams['add-to-cart'], $requestParams['jaic_source'])
        && is_string($requestParams['jaic_source'])
        && sanitize_text_field($requestParams['jaic_source']) === 'chatbot';
    if (!$isChatbotCartRequest) {
        return $url;
    }

    // Preserve custom redirects first, then the store's redirect-to-cart setting.
    if (is_string($url) && $url !== '') {
        $redirect = $url;
    } elseif (get_option('woocommerce_cart_redirect_after_add') === 'yes') {
        $redirect = wc_get_cart_url();
    } else {
        $redirect = $requestUri;
    }

    $remove = ['add-to-cart', 'quantity', 'variation_id', 'jaic_source'];
    $query = wp_parse_url($redirect, PHP_URL_QUERY);
    if (is_string($query)) {
        wp_parse_str($query, $params);
        foreach (array_keys($params) as $key) {
            if (strpos($key, 'attribute_') === 0) {
                $remove[] = $key;
            }
        }
    }

    return remove_query_arg($remove, $redirect) ?: home_url('/');
}
add_filter('woocommerce_add_to_cart_redirect', 'jotform_ai_chatbot_cart_redirect', 99, 2);

// Hook the function to register plugin
function jotform_ai_chatbot_register_plugin() {
    try {
        // Include required files for handling core functionality
        require_once JAIC_PLUGIN_DIR . "/classes/JAIC_Core.php";

        // Initialize the JAIC_Core object for managing base functionalities.
        global $jaic_core;
        $jaic_core = new JAIC\Classes\JAIC_Core([
            "checkUserRegion" => true
        ]);
    } catch (\Exception $e) {
    }
}
add_action("plugins_loaded", "jotform_ai_chatbot_register_plugin");

// Hook the function to add custom links.
function jaic_my_plugin_action_links($links) {
    $learnMoreLink = '<a href="https://link.jotform.com/utP7pEtJfP" target="_blank">' . esc_html__("Learn More", "jotform-ai-chatbot") . '</a>';
    $helpLink  = '<a href="https://link.jotform.com/gKacs8I9pG" target="_blank">' . esc_html__("Help", "jotform-ai-chatbot") . '</a>';
    $giveFeedbackLink = '<a href="https://link.jotform.com/ElmhVHf4uh?domainField=' . rawurlencode(wp_parse_url(home_url(), PHP_URL_HOST)) . '&versionField=' . JAIC_PLUGIN_VERSION . '" target="_blank">' . esc_html__("Give Feedback", "jotform-ai-chatbot") . '</a>';
    array_unshift($links, $helpLink, $learnMoreLink, $giveFeedbackLink);

    // Check if plugin is active
    if (is_plugin_active('jotform-ai-chatbot/jotform-ai-chatbot.php')) {
        // Get plugin options
        $options = get_option('jotform_ai_chatbot_options');
        $options = !empty($options) ? json_decode($options, true) : [];

        // Determine link text based on the presence of ai chatbot
        $link_text = (!empty($options["agentId"])) ? __('My AI Chatbot', "jotform-ai-chatbot") : __('Create AI Chatbot', "jotform-ai-chatbot");

        // Style the primary action as a green button for either chatbot state.
        $dashboard_link = sprintf(
            '<a href="%s" style="display: inline-block; padding: 2px 8px; border-radius: 4px; background-color: #FF6100; color: #fff; font-weight: bold; text-decoration: none;">%s</a>',
            esc_url(admin_url('admin.php?page=jotform_ai_chatbot')),
            esc_html($link_text)
        );

        // Add the new link to the beginning of the links array
        array_unshift($links, $dashboard_link);
    }

    return $links;
}
add_filter('plugin_action_links_jotform-ai-chatbot/jotform-ai-chatbot.php', 'jaic_my_plugin_action_links');

/**
 * Handles the update of a WordPress page by adding it to the pending sync queue.
 *
 * This function is triggered when a page is saved and checks if the post is published.
 * If the post is published, it adds the page to the pending sync queue.
 *
 * @param int     $post_ID The ID of the page being saved.
 * @param WP_Post $post    The WP_Post object for the page.
 * @param bool    $update  Whether this is an existing post being updated.
 */
function jotform_ai_chatbot_handle_post_update($post_ID, $post, $update) {
    // Ignore autosaves or revisions
    if (wp_is_post_autosave($post_ID) || wp_is_post_revision($post_ID)) {
        return;
    }

    // Only for post and page
    if (!in_array($post->post_type, ['post', 'page'], true)) {
        return;
    }

    // Skip if not published
    if ($post->post_status !== 'publish') {
        return;
    }

    require_once JAIC_PLUGIN_DIR . "/classes/JAIC_Core.php";

    global $jaic_core;

    if (!isset($jaic_core) || !($jaic_core instanceof \JAIC\Classes\JAIC_Core)) {
        $jaic_core = new \JAIC\Classes\JAIC_Core([
            'checkUserRegion' => true,
        ]);
    }

    $jaic_core->handlePostUpdate($post_ID, $post, $update);
}
add_action('save_post_page', 'jotform_ai_chatbot_handle_post_update', 10, 3);
add_action('save_post_post', 'jotform_ai_chatbot_handle_post_update', 10, 3);

/**
 * Syncs pages to the knowledge base using a cron job.
 *
 * This function is triggered hourly via a scheduled event.
 * It checks for pending page updates and syncs them to the knowledge base.
 *
 * @global $jaic_core The JAIC_Core object for managing core functionalities.
 */
function jotform_ai_chatbot_cron_sync_pages() {
    require_once JAIC_PLUGIN_DIR . "/classes/JAIC_Core.php";

    global $jaic_core;

    if (!isset($jaic_core) || !($jaic_core instanceof \JAIC\Classes\JAIC_Core)) {
        $jaic_core = new \JAIC\Classes\JAIC_Core([
            'checkUserRegion' => true,
        ]);
    }

    $jaic_core->handleCronSyncPages();
}

/**
 * Schedules the cron job for syncing pages to the knowledge base.
 *
 * This function checks if the cron job is already scheduled.
 * If not, it schedules the cron job to run hourly.
 */
function jotform_ai_chatbot_schedule_cron() {
    if (!wp_next_scheduled('jotform_ai_chatbot_cron_hook')) {
        wp_schedule_event(time(), 'hourly', 'jotform_ai_chatbot_cron_hook');
    }
}
add_action('wp', 'jotform_ai_chatbot_schedule_cron');
add_action('jotform_ai_chatbot_cron_hook', 'jotform_ai_chatbot_cron_sync_pages');

/**
 * Check whether the current user has dismissed the website widgets banner.
 *
 * @return bool
 */
function jaic_is_website_widgets_banner_dismissed() {
    $user_id = get_current_user_id();

    if (!$user_id) {
        return false;
    }

    $is_dismissed = get_user_meta($user_id, '_jotform_website_widgets_banner_dismissed', true);
    $is_legacy_dismissed = get_user_meta($user_id, '_jaic_website_widgets_banner_dismissed', true);

    return (bool) ($is_dismissed || $is_legacy_dismissed);
}

/**
 * Enqueue assets for the website widgets banner.
 *
 * @return void
 */
function jaic_enqueue_banner_assets() {
    if (!current_user_can('manage_options') || jaic_is_website_widgets_banner_dismissed()) {
        return;
    }

    wp_enqueue_style(
        'jotform-website-widgets-banner',
        JAIC_PLUGIN_URL . 'lib/css/jaic-banner.css',
        [],
        JAIC_PLUGIN_VERSION
    );

    wp_enqueue_script(
        'jotform-website-widgets-banner',
        JAIC_PLUGIN_URL . 'lib/jaic-banner.js',
        [],
        JAIC_PLUGIN_VERSION,
        true
    );

    wp_localize_script('jotform-website-widgets-banner', 'jotformWebsiteWidgetsBanner', [
        'ajaxUrl' => admin_url('admin-ajax.php'),
        'nonce' => wp_create_nonce('jotform_dismiss_website_widgets_banner'),
    ]);
}
add_action('admin_enqueue_scripts', 'jaic_enqueue_banner_assets');

add_action('admin_notices', 'jaic_show_banner');

/**
 * Display the website widgets banner.
 *
 * @return void
 */
function jaic_show_banner() {
    if (
        !current_user_can('manage_options')
        || jaic_is_website_widgets_banner_dismissed()
        || did_action('jotform_website_widgets_banner_rendered')
    ) {
        return;
    }

    do_action('jotform_website_widgets_banner_rendered');

    ?>
    <div class="jotform-website-widgets-banner jaic-website-widgets-banner notice notice-info is-dismissible">
        <div class="jaic-website-widgets-banner--content-container">
            <h2 class="jaic-website-widgets-banner--title">Enhance Your WordPress Website with <span>Website Widgets</span></h2>
            <p class="jaic-website-widgets-banner--description">Add interactive widgets that capture attention, build trust, and help visitors take action.</p>
            <a
                class="jaic-website-widgets-banner--button"
                href="<?php echo esc_url('https://www.jotform.com/website-widgets/?utm_source=jotform-ai-chatbot&utm_medium=website&utm_content=website-widgets&utm_campaign=wp-website-widgets-banner'); ?>"
                target="_blank"
                rel="noopener noreferrer"
            >
                <?php echo esc_html__('Explore Jotform’s Website Widgets', 'jotform-ai-chatbot'); ?>
                <span class="screen-reader-text"><?php echo esc_html__('(opens in a new tab)', 'jotform-ai-chatbot'); ?></span>
            </a>
        </div>
        <div class="jaic-website-widgets-banner--image-container">
            <img
                src="<?php echo esc_url(JAIC_PLUGIN_URL . 'src/assets/images/ww-banner-image.png'); ?>"
                alt=""
                class="jaic-website-widgets-banner--image"
            >
        </div>
    </div>
    <?php
}

/**
 * Persist the website widgets banner dismissal for the current user.
 *
 * @return void
 */
function jaic_dismiss_website_widgets_banner() {
    check_ajax_referer('jotform_dismiss_website_widgets_banner', 'nonce');

    if (!current_user_can('manage_options')) {
        wp_send_json_error([
            'message' => esc_html__('You are not allowed to dismiss this notice.', 'jotform-ai-chatbot'),
        ], 403);
    }

    update_user_meta(get_current_user_id(), '_jotform_website_widgets_banner_dismissed', 1);

    wp_send_json_success();
}
add_action('wp_ajax_jotform_dismiss_website_widgets_banner', 'jaic_dismiss_website_widgets_banner');
