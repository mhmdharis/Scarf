<?php
/**
 * Plugin Name: HS Storefront Account
 * Description: Connects the Next.js account area to WooCommerce customers and orders.
 * Version: 1.0.4
 * Requires PHP: 8.1
 * Requires Plugins: woocommerce
 */
defined( 'ABSPATH' ) || exit;

use Automattic\WooCommerce\StoreApi\Exceptions\RouteException;
use Automattic\WooCommerce\StoreApi\SchemaController;
use Automattic\WooCommerce\StoreApi\Schemas\V1\OrderSchema;
use Automattic\WooCommerce\StoreApi\StoreApi;

add_action( 'plugins_loaded', static function () {
    // Resend 1.0.0 calls this class when wp_mail() fails, even outside wp-admin.
    if ( defined( 'RESEND_VERSION' ) && '1.0.0' === RESEND_VERSION &&
        defined( 'RESEND__PLUGIN_DIR' ) && ! class_exists( 'Resend_Admin', false ) ) {
        $dependency = RESEND__PLUGIN_DIR . 'class-resend-admin.php';
        if ( is_readable( $dependency ) ) {
            require_once $dependency;
        }
    }
} );

add_action( 'before_woocommerce_init', static function () {
    if ( class_exists( Automattic\WooCommerce\Utilities\FeaturesUtil::class ) ) {
        Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
    }
} );

function hssa_error( $code, $message, $status ) {
    return new WP_Error( $code, $message, array( 'status' => $status ) );
}

function hssa_secret_hash() {
    if ( defined( 'HS_ACCOUNT_SECRET' ) ) {
        $secret = (string) HS_ACCOUNT_SECRET;
        return strlen( $secret ) >= 32 ? hash( 'sha256', $secret ) : '';
    }
    return (string) get_option( 'hssa_secret_hash', '' );
}

function hssa_origin( $value ) {
    $origin = untrailingslashit( trim( $value ) );
    $parts = wp_parse_url( $origin );
    if ( empty( $parts['host'] ) || isset( $parts['user'] ) || isset( $parts['pass'] ) || isset( $parts['query'] ) ||
        isset( $parts['fragment'] ) || ! empty( $parts['path'] ) ) {
        return '';
    }
    $scheme = $parts['scheme'] ?? '';
    $local = in_array( $parts['host'], array( 'localhost', '127.0.0.1', '[::1]' ), true );
    return ( 'https' === $scheme || ( 'http' === $scheme && $local ) ) ? $origin : '';
}

function hssa_storefront_origin() {
    $value = defined( 'HS_ACCOUNT_STOREFRONT_URL' ) ? (string) HS_ACCOUNT_STOREFRONT_URL : (string) get_option( 'hssa_origin', '' );
    return hssa_origin( $value );
}

add_action( 'admin_menu', static function () {
    add_options_page( 'Storefront accounts', 'Storefront accounts', 'manage_options', 'hs-storefront-account', 'hssa_settings_page' );
} );

function hssa_settings_page() {
    if ( ! current_user_can( 'manage_options' ) ) {
        return;
    }
    if ( isset( $_POST['hssa_save'] ) ) {
        check_admin_referer( 'hssa_save_settings' );
        $origin = hssa_origin( sanitize_text_field( wp_unslash( $_POST['hssa_origin'] ?? '' ) ) );
        $hash = trim( sanitize_text_field( wp_unslash( $_POST['hssa_secret_hash'] ?? '' ) ) );
        if ( ( ! defined( 'HS_ACCOUNT_STOREFRONT_URL' ) && ! $origin ) ||
            ( ! defined( 'HS_ACCOUNT_SECRET' ) && ( $hash || ! hssa_secret_hash() ) && ! preg_match( '/^[a-f0-9]{64}$/D', $hash ) ) ) {
            echo '<div class="notice notice-error"><p>Enter a valid storefront origin and the SHA-256 hash of the account secret.</p></div>';
        } else {
            if ( ! defined( 'HS_ACCOUNT_STOREFRONT_URL' ) ) {
                update_option( 'hssa_origin', $origin, false );
            }
            if ( $hash && ! defined( 'HS_ACCOUNT_SECRET' ) ) {
                update_option( 'hssa_secret_hash', $hash, false );
            }
            echo '<div class="notice notice-success"><p>Storefront account settings saved.</p></div>';
        }
    }
    echo '<div class="wrap"><h1>Storefront accounts</h1><p>Connect the Next.js account page to this WooCommerce store.</p>';
    echo '<form method="post"><table class="form-table"><tbody>';
    wp_nonce_field( 'hssa_save_settings' );
    printf( '<tr><th><label for="hssa_origin">Storefront origin</label></th><td><input id="hssa_origin" name="hssa_origin" type="url" class="regular-text" value="%s"%s><p class="description">Password links use this address. Use HTTPS for production or http://localhost:3000 for local testing.</p></td></tr>', esc_attr( hssa_storefront_origin() ), disabled( defined( 'HS_ACCOUNT_STOREFRONT_URL' ), true, false ) );
    printf( '<tr><th><label for="hssa_secret_hash">Account secret hash</label></th><td><input id="hssa_secret_hash" name="hssa_secret_hash" type="text" class="regular-text code" autocomplete="off" maxlength="64"%s><p class="description">%s</p></td></tr>', disabled( defined( 'HS_ACCOUNT_SECRET' ), true, false ), hssa_secret_hash() ? 'Configured. Leave blank to keep the current value.' : 'Use the SHA-256 hash of WOO_ACCOUNT_SECRET.' );
    echo '</tbody></table>';
    submit_button( 'Save settings', 'primary', 'hssa_save' );
    echo '</form></div>';
}

function hssa_authorized_server( WP_REST_Request $request ) {
    $hash = hssa_secret_hash();
    $secret = (string) $request->get_header( 'X-HS-Account-Secret' );
    return strlen( $secret ) >= 32 && strlen( $secret ) <= 256 && hash_equals( $hash, hash( 'sha256', $secret ) );
}

function hssa_customer( $user ) {
    return $user instanceof WP_User && array_values( $user->roles ) === array( 'customer' );
}

function hssa_session_user( $session ) {
    if ( ! is_string( $session ) || ! preg_match( '/^([1-9][0-9]{0,9})\.([a-zA-Z0-9]{43})$/D', $session, $matches ) ) {
        return null;
    }
    $user = get_user_by( 'id', (int) $matches[1] );
    if ( ! hssa_customer( $user ) || get_user_meta( $user->ID, '_hssa_unverified', true ) ) {
        return null;
    }
    return WP_Session_Tokens::get_instance( $user->ID )->verify( $matches[2] ) ? $user : null;
}

function hssa_rate_limit( $scope, $identity, $max, $ttl ) {
    $key = 'hssa_' . hash_hmac( 'sha256', $scope . ':' . $identity, wp_salt( 'auth' ) );
    $count = (int) get_transient( $key );
    if ( $count >= $max ) {
        return false;
    }
    set_transient( $key, $count + 1, $ttl );
    return true;
}

function hssa_create_customer( $email, $order_id = 0 ) {
    global $wpdb;
    // Serialize storefront registration and checkout for the same email.
    $lock = 'hssa_' . substr( hash( 'sha256', $wpdb->users . ':' . $email ), 0, 59 );
    if ( '1' !== (string) $wpdb->get_var( $wpdb->prepare( 'SELECT GET_LOCK(%s, 5)', $lock ) ) ) {
        return hssa_error( 'signup_busy', 'Account setup could not start.', 503 );
    }
    try {
        $existing = get_user_by( 'email', $email );
        if ( $existing ) {
            if ( $order_id && hssa_customer( $existing ) && (int) get_user_meta( $existing->ID, '_hssa_checkout_order', true ) === $order_id ) {
                return $existing->ID;
            }
            return hssa_error( 'existing_user_email', 'An account already uses this email address.', 409 );
        }
        $meta = array( '_hssa_unverified' => '1' );
        if ( $order_id ) {
            $meta['_hssa_checkout_order'] = $order_id;
        }
        return wp_insert_user( array(
            'user_login' => 'hs_' . wp_generate_password( 24, false ),
            'user_email' => $email, 'user_pass' => wp_generate_password( 48 ), 'role' => 'customer',
            'meta_input' => $meta,
        ) );
    } finally {
        $wpdb->get_var( $wpdb->prepare( 'SELECT RELEASE_LOCK(%s)', $lock ) );
    }
}

function hssa_send_link( WP_User $user, $from_checkout = false ) {
    $origin = hssa_storefront_origin();
    if ( ! $origin ) {
        return false;
    }
    $key = get_password_reset_key( $user );
    if ( is_wp_error( $key ) ) {
        return false;
    }
    $link = $origin . '/account/reset#' . http_build_query( array(
        'key'   => $key,
        'login' => $user->user_login,
    ), '', '&', PHP_QUERY_RFC3986 );
    $intro = $from_checkout
        ? "Your HS by Saman order is in. We created an account so you can follow it in My Account. Sign in with " . $user->user_email . " after setting your password.\n\n"
        : '';
    return wp_mail( $user->user_email, 'HS by Saman — Set your account password',
        $intro . "Open this link to verify your email and set your password:\n\n" . $link .
        "\n\nIf you did not request this link, you can ignore this email." );
}

function hssa_account_view( WP_User $user ) {
    return array( 'email' => $user->user_email );
}

function hssa_order_view( WC_Order $order, $include_items = false ) {
    $created = $order->get_date_created();
    $data = array(
        'id'          => $order->get_id(),
        'number'      => (string) $order->get_order_number(),
        'status'      => $order->get_status(),
        'statusLabel' => html_entity_decode( wp_strip_all_tags( wc_get_order_status_name( $order->get_status() ) ) ),
        'createdAt'   => $created ? gmdate( DATE_ATOM, $created->getTimestamp() ) : null,
        'total'       => $order->get_total(),
        'currency'    => $order->get_currency(),
    );
    if ( $include_items ) {
        $data['payment'] = $order->get_payment_method_title();
        $data['items'] = array_values( array_map( static function ( WC_Order_Item_Product $item ) {
            return array(
                'id' => $item->get_id(), 'name' => $item->get_name(),
                'quantity' => $item->get_quantity(), 'total' => $item->get_total(),
            );
        }, $order->get_items() ) );
    }
    return $data;
}

function hssa_handle_account( WP_REST_Request $request ) {
    if ( ! function_exists( 'wc_get_orders' ) ) {
        return hssa_error( 'unavailable', 'Accounts are temporarily unavailable.', 503 );
    }
    $data = $request->get_json_params();
    $action = (string) $request['action'];
    if ( 'health' === $action ) {
        return array( 'ready' => (bool) hssa_storefront_origin(), 'checkout_signup' => function_exists( 'as_enqueue_async_action' ) );
    }
    $email = is_string( $data['email'] ?? null ) ? strtolower( trim( $data['email'] ) ) : '';
    if ( 'receipt' === $action ) {
        $id = filter_var( $data['id'] ?? null, FILTER_VALIDATE_INT, array( 'options' => array( 'min_range' => 1 ) ) );
        $order = $id ? wc_get_order( $id ) : false;
        $key = is_string( $data['key'] ?? null ) ? $data['key'] : '';
        if ( ! $order instanceof WC_Order || 'linked' !== $order->get_meta( '_hssa_checkout_signup' ) ||
            ! $order->get_customer_id() || ! $email || 0 !== strcasecmp( $order->get_billing_email(), $email ) ||
            ! $key || ! hash_equals( $order->get_order_key(), $key ) ) {
            return hssa_error( 'not_found', 'Order not found.', 404 );
        }
        return StoreApi::container()->get( SchemaController::class )->get( OrderSchema::IDENTIFIER )->get_item_response( $order );
    }
    $password = is_string( $data['password'] ?? null ) ? $data['password'] : '';
    $session = $request->get_header( 'X-HS-Customer-Session' );

    if ( in_array( $action, array( 'register', 'forgot' ), true ) ) {
        if ( strlen( $email ) > 100 || ! is_email( $email ) ) {
            return hssa_error( 'invalid_email', 'Enter a valid email address.', 400 );
        }
        $sent_response = array( 'accepted' => true );
        if ( ! hssa_rate_limit( 'email-link', $email, 3, HOUR_IN_SECONDS ) ) {
            return $sent_response;
        }
        $user = get_user_by( 'email', $email );
        if ( ! $user && 'register' === $action ) {
            $id = hssa_create_customer( $email );
            if ( is_wp_error( $id ) ) {
                return $sent_response;
            }
            $user = get_user_by( 'id', $id );
        }
        if ( hssa_customer( $user ) && ! hssa_send_link( $user ) ) {
            // Keep the public response uniform for existing and unknown accounts.
            error_log( 'HS Storefront Account: the password setup email could not be sent.' );
        }
        return $sent_response;
    }

    if ( 'reset' === $action ) {
        $key = is_string( $data['key'] ?? null ) ? $data['key'] : '';
        $login = is_string( $data['login'] ?? null ) ? $data['login'] : '';
        if ( strlen( $password ) < 12 || strlen( $password ) > 200 || ! preg_match( '/^[a-zA-Z0-9]{20}$/D', $key ) ||
            ! $login || strlen( $login ) > 60 || ! hssa_rate_limit( 'reset', $login, 10, 15 * MINUTE_IN_SECONDS ) ) {
            return hssa_error( 'invalid_reset', 'Use a valid email link and a password of at least 12 characters.', 400 );
        }
        $user = check_password_reset_key( $key, $login );
        if ( ! hssa_customer( $user ) ) {
            return hssa_error( 'invalid_reset', 'This link is invalid or expired. Request a new one.', 400 );
        }
        reset_password( $user, $password );
        delete_user_meta( $user->ID, '_hssa_unverified' );
        WP_Session_Tokens::get_instance( $user->ID )->destroy_all();
        return array( 'updated' => true );
    }

    if ( 'login' === $action ) {
        $error = hssa_error( 'invalid_login', 'Check your email and password, or request a new password link.', 401 );
        if ( strlen( $email ) > 100 || ! is_email( $email ) || ! $password || strlen( $password ) > 200 ) {
            return $error;
        }
        if ( ! hssa_rate_limit( 'login', $email, 10, 15 * MINUTE_IN_SECONDS ) ) {
            return hssa_error( 'rate_limit', 'Too many attempts. Please try again later.', 429 );
        }
        $user = wp_authenticate( $email, $password );
        if ( ! hssa_customer( $user ) || get_user_meta( $user->ID, '_hssa_unverified', true ) ) {
            return $error;
        }
        $token = WP_Session_Tokens::get_instance( $user->ID )->create( time() + DAY_IN_SECONDS );
        return array( 'token' => $user->ID . '.' . $token );
    }

    $user = hssa_session_user( $session );
    if ( ! $user ) {
        return hssa_error( 'sign_in', 'Please sign in to continue.', 401 );
    }
    if ( 'logout' === $action ) {
        WP_Session_Tokens::get_instance( $user->ID )->destroy( explode( '.', $session, 2 )[1] );
        return array( 'signedOut' => true );
    }
    if ( 'profile' === $action ) {
        return hssa_account_view( $user );
    }
    if ( 'order' === $action ) {
        $id = filter_var( $data['id'] ?? null, FILTER_VALIDATE_INT, array( 'options' => array( 'min_range' => 1 ) ) );
        $order = $id ? wc_get_order( $id ) : false;
        if ( ! $order instanceof WC_Order || $order->get_type() !== 'shop_order' ||
            (int) $order->get_customer_id() !== (int) $user->ID || $order->has_status( array( 'checkout-draft', 'trash', 'auto-draft' ) ) ) {
            return hssa_error( 'not_found', 'Order not found.', 404 );
        }
        return hssa_order_view( $order, true );
    }

    $page = max( 1, min( 10000, (int) ( $data['page'] ?? 1 ) ) );
    $result = wc_get_orders( array(
        'customer_id' => $user->ID, 'type' => 'shop_order', 'limit' => 20, 'page' => $page,
        'status' => array_keys( wc_get_order_statuses() ), 'paginate' => true,
        'orderby' => 'date', 'order' => 'DESC',
    ) );
    return array(
        'orders' => array_values( array_map( 'hssa_order_view', $result->orders ) ),
        'pages'  => (int) $result->max_num_pages,
    );
}

add_action( 'rest_api_init', static function () {
    register_rest_route( 'hs-account/v1', '/(?P<action>health|register|login|logout|forgot|reset|profile|orders|order|receipt)', array(
        'methods' => 'POST', 'permission_callback' => 'hssa_authorized_server', 'callback' => 'hssa_handle_account',
    ) );
} );

add_filter( 'rest_post_dispatch', static function ( $response, $server, WP_REST_Request $request ) {
    if ( str_starts_with( $request->get_route(), '/hs-account/v1/' ) ) {
        $response->header( 'Cache-Control', 'private, no-store' );
    }
    return $response;
}, 10, 3 );

add_action( 'woocommerce_store_api_checkout_update_order_from_request', static function ( WC_Order $order, WP_REST_Request $request ) {
    $session = $request->get_header( 'X-HS-Customer-Session' );
    if ( 'POST' !== $request->get_method() ) {
        return;
    }
    if ( ! $session ) {
        if ( ! $order->get_customer_id() && hssa_authorized_server( $request ) && hssa_storefront_origin() ) {
            $order->update_meta_data( '_hssa_checkout_signup', 'pending' );
        }
        return;
    }
    $user = hssa_authorized_server( $request ) ? hssa_session_user( $session ) : null;
    if ( ! $user || ( $order->get_customer_id() && (int) $order->get_customer_id() !== (int) $user->ID ) ) {
        throw new RouteException( 'hssa_checkout_session', 'Your account session has expired. Sign in and try again.', 401 );
    }
    $order->set_customer_id( $user->ID );
    $order->delete_meta_data( '_hssa_checkout_signup' );
}, 10, 2 );

function hssa_can_enroll_order( WC_Order $order ) {
    return 'pending' === $order->get_meta( '_hssa_checkout_signup' ) &&
        ! $order->get_customer_id() &&
        $order->has_status( array( 'processing', 'on-hold', 'completed' ) ) &&
        ( 'cod' === $order->get_payment_method() || 0.0 === (float) $order->get_total() );
}

add_action( 'woocommerce_order_status_changed', static function ( $order_id, $from, $to, WC_Order $order ) {
    if ( function_exists( 'as_enqueue_async_action' ) && hssa_can_enroll_order( $order ) ) {
        as_enqueue_async_action( 'hssa_enroll_checkout_customer', array( (int) $order_id ), 'hs-storefront-account', true );
    }
}, 10, 4 );

add_action( 'hssa_enroll_checkout_customer', static function ( $order_id ) {
    $order = wc_get_order( $order_id );
    if ( ! $order instanceof WC_Order || ! hssa_can_enroll_order( $order ) ) {
        return;
    }

    $email = strtolower( trim( $order->get_billing_email() ) );
    if ( strlen( $email ) > 100 || ! is_email( $email ) ) {
        $order->delete_meta_data( '_hssa_checkout_signup' );
        $order->save_meta_data();
        return;
    }

    $customer_id = hssa_create_customer( $email, (int) $order_id );
    if ( is_wp_error( $customer_id ) ) {
        if ( 'existing_user_email' === $customer_id->get_error_code() ) {
            $order->delete_meta_data( '_hssa_checkout_signup' );
            $order->save_meta_data();
        } else {
            $order->add_order_note( 'The storefront could not create an account for this order.' );
        }
        return;
    }

    $order->set_customer_id( $customer_id );
    $order->update_meta_data( '_hssa_checkout_signup', 'linked' );
    $order->save();

    $customer = get_user_by( 'id', $customer_id );
    if ( ! hssa_customer( $customer ) || ! hssa_send_link( $customer, true ) ) {
        $order->add_order_note( 'The account was created, but WordPress could not send the password setup email. The customer can request another link from My Account.' );
    }
} );
