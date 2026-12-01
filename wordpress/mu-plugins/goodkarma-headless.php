<?php
/**
 * Plugin Name: Good Karma Headless
 * Description: WooCommerce runs headless behind https://begoodweargood.com. Visitors who land on this WordPress site's front end are sent to the storefront, and search engines are told not to index it. wp-admin, wp-login, the REST/Store APIs and WooCommerce callbacks keep working. Also provides the customer-account API the storefront uses for sign-in, sign-up and password resets.
 * Version: 1.1.0
 *
 * Install: upload this file to wp-content/mu-plugins/ (create the folder if it doesn't exist).
 * Must-use plugins load automatically and can't be switched off from the Plugins screen.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const GK_STOREFRONT = 'https://begoodweargood.com';

/**
 * Send front-end page views to the storefront.
 * REST API (/wp-json), wc-api callbacks, wp-admin, wp-login.php and cron never reach
 * template_redirect, so they're unaffected.
 */
add_action( 'template_redirect', function () {
	// robots.txt and favicon are served after this hook; let WordPress output them.
	if ( is_robots() || ( function_exists( 'is_favicon' ) && is_favicon() ) ) {
		return;
	}

	// Store staff can still preview the WordPress front end.
	if ( is_user_logged_in() && current_user_can( 'edit_posts' ) ) {
		return;
	}

	// Keep WooCommerce payment pages working for a future online gateway.
	if ( function_exists( 'is_wc_endpoint_url' ) && ( is_wc_endpoint_url( 'order-pay' ) || is_wc_endpoint_url( 'order-received' ) ) ) {
		return;
	}

	$target = GK_STOREFRONT . '/';

	if ( function_exists( 'is_product' ) && is_product() ) {
		$target = GK_STOREFRONT . '/products/' . rawurlencode( get_post_field( 'post_name', get_queried_object_id() ) );
	} elseif ( function_exists( 'is_product_category' ) && is_product_category() ) {
		$target = GK_STOREFRONT . '/products?category=' . rawurlencode( get_queried_object()->slug );
	} elseif ( function_exists( 'is_shop' ) && is_shop() ) {
		$target = GK_STOREFRONT . '/products';
	} elseif ( function_exists( 'is_account_page' ) && is_account_page() ) {
		$target = GK_STOREFRONT . '/account';
	}

	wp_redirect( $target, 302, 'Good Karma Headless' );
	exit;
} );

// Never index the backend.
add_filter( 'wp_robots', function ( $robots ) {
	$robots['noindex']  = true;
	$robots['nofollow'] = true;
	return $robots;
} );

add_filter( 'robots_txt', function () {
	return "User-agent: *\nDisallow: /\n";
}, 99 );

// Product "permalinks" shown in wp-admin and emails point at the storefront.
add_filter( 'post_type_link', function ( $url, $post ) {
	if ( 'product' === $post->post_type && 'publish' === $post->post_status ) {
		return GK_STOREFRONT . '/products/' . rawurlencode( $post->post_name );
	}
	return $url;
}, 10, 2 );

// "My account" links in WooCommerce emails (e.g. the new-account email) point at the storefront.
add_filter( 'woocommerce_get_myaccount_page_permalink', function () {
	return GK_STOREFRONT . '/account';
} );

/* ==========================================================================
 * Customer accounts API for the storefront
 *
 * POST /wp-json/goodkarma/v1/{login,register,me,logout,password/forgot,
 *                             password/reset,password/change}
 *
 * Only the storefront's server may call these: each request must carry the
 * WooCommerce REST API key it already uses (X-GK-Key / X-GK-Secret headers,
 * read/write key). Sessions are WordPress session tokens, so "Log out
 * everywhere" on a user's profile in wp-admin also signs them out of the
 * storefront. Store staff (anyone who can edit posts) can't sign in here.
 * ======================================================================== */

const GK_SESSION_TTL         = 2592000; // 30 days
const GK_MAX_LOGIN_FAILS     = 5;       // per account, per 15 minutes
const GK_MAX_LOGIN_FAILS_IP  = 20;      // per IP, per 15 minutes
const GK_MAX_SIGNUPS_IP      = 5;       // per IP, per hour
const GK_MAX_RESET_EMAILS    = 3;       // per account, per hour
const GK_MAX_RESET_EMAILS_IP = 10;      // per IP, per hour
const GK_MAX_BAD_RESET_IP    = 10;      // invalid reset links per IP, per 15 minutes

add_action( 'rest_api_init', function () {
	$routes = array(
		'login'           => 'gk_rest_login',
		'register'        => 'gk_rest_register',
		'me'              => 'gk_rest_me',
		'logout'          => 'gk_rest_logout',
		'password/forgot' => 'gk_rest_forgot',
		'password/reset'  => 'gk_rest_reset',
		'password/change' => 'gk_rest_change_password',
	);
	foreach ( $routes as $path => $callback ) {
		register_rest_route( 'goodkarma/v1', '/' . $path, array(
			'methods'             => 'POST',
			'callback'            => $callback,
			'permission_callback' => 'gk_rest_storefront_only',
		) );
	}
} );

/** Allow only requests signed with a read/write WooCommerce REST API key. */
function gk_rest_storefront_only( WP_REST_Request $request ) {
	$key    = (string) $request->get_header( 'x-gk-key' );
	$secret = (string) $request->get_header( 'x-gk-secret' );
	if ( '' === $key || '' === $secret || ! function_exists( 'wc_api_hash' ) ) {
		return gk_error( 'gk_forbidden', 'Forbidden.', 403 );
	}
	global $wpdb;
	$row = $wpdb->get_row( $wpdb->prepare(
		"SELECT consumer_secret, permissions FROM {$wpdb->prefix}woocommerce_api_keys WHERE consumer_key = %s",
		wc_api_hash( sanitize_text_field( $key ) )
	) );
	if ( ! $row || 'read_write' !== $row->permissions || ! hash_equals( (string) $row->consumer_secret, $secret ) ) {
		return gk_error( 'gk_forbidden', 'Forbidden.', 403 );
	}
	return true;
}

/* ---------- helpers ---------- */

function gk_error( $code, $message, $status ) {
	return new WP_Error( $code, $message, array( 'status' => $status ) );
}

/** A string request parameter ('' if missing or not a string). Passwords are not trimmed. */
function gk_param( WP_REST_Request $request, $name, $trim = true ) {
	$value = $request->get_param( $name );
	if ( ! is_string( $value ) ) {
		return '';
	}
	return $trim ? trim( $value ) : $value;
}

/** The shopper's IP as forwarded by the storefront; '' if missing (IP limits are then skipped). */
function gk_client_ip( WP_REST_Request $request ) {
	$ip = trim( (string) $request->get_header( 'x-gk-client-ip' ) );
	return filter_var( $ip, FILTER_VALIDATE_IP ) ? $ip : '';
}

function gk_limit_key( $bucket, $id ) {
	return 'gk_rl_' . $bucket . '_' . md5( strtolower( (string) $id ) );
}

function gk_limited( $bucket, $id, $max ) {
	return '' !== $id && (int) get_transient( gk_limit_key( $bucket, $id ) ) >= $max;
}

function gk_count( $bucket, $id, $window ) {
	if ( '' === $id ) {
		return;
	}
	$key = gk_limit_key( $bucket, $id );
	set_transient( $key, (int) get_transient( $key ) + 1, $window );
}

function gk_too_many( $minutes ) {
	return gk_error( 'gk_too_many_attempts', sprintf( 'Too many attempts. Please wait %d minutes and try again.', $minutes ), 429 );
}

/** Same rules as the storefront's form validation (web/src/lib/validation.ts). */
function gk_password_problem( $password, $email ) {
	if ( strlen( $password ) < 8 ) {
		return 'Password must be at least 8 characters.';
	}
	if ( strlen( $password ) > 128 ) {
		return 'Password must be 128 characters or fewer.';
	}
	if ( ! preg_match( '/[A-Za-z]/', $password ) || ! preg_match( '/[0-9]/', $password ) ) {
		return 'Password must include at least one letter and one number.';
	}
	if ( 0 === strcasecmp( $password, $email ) ) {
		return "Password can't be your email address.";
	}
	return '';
}

function gk_is_customer( $user ) {
	return $user instanceof WP_User && ! user_can( $user, 'edit_posts' );
}

function gk_customer_data( WP_User $user ) {
	$customer = new WC_Customer( $user->ID );
	return array(
		'id'        => $user->ID,
		'email'     => $user->user_email,
		'firstName' => $customer->get_first_name(),
		'lastName'  => $customer->get_last_name(),
		'billing'   => $customer->get_billing(),
	);
}

function gk_start_session( WP_User $user ) {
	$expires = time() + GK_SESSION_TTL;
	$token   = WP_Session_Tokens::get_instance( $user->ID )->create( $expires );
	return array(
		'session'  => array(
			'userId'  => $user->ID,
			'token'   => $token,
			'expires' => $expires,
		),
		'customer' => gk_customer_data( $user ),
	);
}

/** The customer whose session (userId + token) is in the request, or null. */
function gk_session_user( WP_REST_Request $request ) {
	$id    = absint( $request->get_param( 'userId' ) );
	$token = gk_param( $request, 'token' );
	if ( ! $id || '' === $token ) {
		return null;
	}
	$user = get_user_by( 'id', $id );
	if ( ! gk_is_customer( $user ) ) {
		return null;
	}
	return WP_Session_Tokens::get_instance( $id )->verify( $token ) ? $user : null;
}

/* ---------- endpoints ---------- */

function gk_rest_login( WP_REST_Request $request ) {
	$email    = sanitize_email( gk_param( $request, 'email' ) );
	$password = gk_param( $request, 'password', false );
	$ip       = gk_client_ip( $request );

	if ( ! is_email( $email ) || '' === $password ) {
		return gk_error( 'gk_invalid', 'Enter your email and password.', 400 );
	}
	if ( gk_limited( 'login', $email, GK_MAX_LOGIN_FAILS ) || gk_limited( 'login_ip', $ip, GK_MAX_LOGIN_FAILS_IP ) ) {
		return gk_too_many( 15 );
	}

	$user = get_user_by( 'email', $email );
	if ( ! $user || ! wp_check_password( $password, $user->user_pass, $user->ID ) ) {
		// Not firing wp_login_failed on purpose: IP-based lockout plugins would see the
		// storefront server's IP and lock out every shopper at once.
		gk_count( 'login', $email, 15 * MINUTE_IN_SECONDS );
		gk_count( 'login_ip', $ip, 15 * MINUTE_IN_SECONDS );
		return gk_error( 'gk_bad_login', 'Incorrect email or password.', 401 );
	}
	if ( ! gk_is_customer( $user ) ) {
		return gk_error( 'gk_staff_account', 'Store staff accounts sign in at the WordPress dashboard, not here.', 403 );
	}
	if ( function_exists( 'wp_password_needs_rehash' ) && wp_password_needs_rehash( $user->user_pass, $user->ID ) ) {
		wp_set_password( $password, $user->ID );
	}

	delete_transient( gk_limit_key( 'login', $email ) );
	return gk_start_session( $user );
}

function gk_rest_register( WP_REST_Request $request ) {
	$email    = sanitize_email( gk_param( $request, 'email' ) );
	$password = gk_param( $request, 'password', false );
	$first    = sanitize_text_field( gk_param( $request, 'firstName' ) );
	$last     = sanitize_text_field( gk_param( $request, 'lastName' ) );
	$ip       = gk_client_ip( $request );

	if ( ! is_email( $email ) ) {
		return gk_error( 'gk_invalid_email', 'Enter a valid email address.', 400 );
	}
	if ( '' === $first || mb_strlen( $first ) > 50 ) {
		return gk_error( 'gk_invalid_first_name', 'Enter your first name.', 400 );
	}
	if ( '' === $last || mb_strlen( $last ) > 50 ) {
		return gk_error( 'gk_invalid_last_name', 'Enter your last name.', 400 );
	}
	$problem = gk_password_problem( $password, $email );
	if ( $problem ) {
		return gk_error( 'gk_weak_password', $problem, 400 );
	}
	if ( gk_limited( 'register_ip', $ip, GK_MAX_SIGNUPS_IP ) ) {
		return gk_too_many( 60 );
	}
	if ( email_exists( $email ) ) {
		return gk_error( 'gk_email_exists', 'An account with this email already exists. Sign in, or reset your password.', 409 );
	}

	$names    = array( 'first_name' => $first, 'last_name' => $last );
	$username = function_exists( 'wc_create_new_customer_username' ) ? wc_create_new_customer_username( $email, $names ) : '';
	$id       = wc_create_new_customer( $email, $username, $password, $names );
	if ( is_wp_error( $id ) ) {
		return gk_error( 'gk_register_failed', wp_strip_all_tags( $id->get_error_message() ), 400 );
	}
	gk_count( 'register_ip', $ip, HOUR_IN_SECONDS );

	$customer = new WC_Customer( $id );
	$customer->set_billing_first_name( $first );
	$customer->set_billing_last_name( $last );
	$customer->set_billing_email( $email );
	$customer->save();

	return gk_start_session( get_user_by( 'id', $id ) );
}

function gk_rest_me( WP_REST_Request $request ) {
	$user = gk_session_user( $request );
	if ( ! $user ) {
		return gk_error( 'gk_not_signed_in', 'Please sign in.', 401 );
	}
	return array( 'customer' => gk_customer_data( $user ) );
}

function gk_rest_logout( WP_REST_Request $request ) {
	$id    = absint( $request->get_param( 'userId' ) );
	$token = gk_param( $request, 'token' );
	if ( $id && '' !== $token ) {
		WP_Session_Tokens::get_instance( $id )->destroy( $token );
	}
	return array( 'ok' => true );
}

/** Always answers ok (when not rate-limited), so it can't be used to discover which emails have accounts. */
function gk_rest_forgot( WP_REST_Request $request ) {
	$email = sanitize_email( gk_param( $request, 'email' ) );
	$ip    = gk_client_ip( $request );

	if ( ! is_email( $email ) ) {
		return gk_error( 'gk_invalid_email', 'Enter a valid email address.', 400 );
	}
	if ( gk_limited( 'forgot', $email, GK_MAX_RESET_EMAILS ) || gk_limited( 'forgot_ip', $ip, GK_MAX_RESET_EMAILS_IP ) ) {
		return gk_too_many( 60 );
	}
	gk_count( 'forgot', $email, HOUR_IN_SECONDS );
	gk_count( 'forgot_ip', $ip, HOUR_IN_SECONDS );

	$user = get_user_by( 'email', $email );
	if ( gk_is_customer( $user ) ) {
		$key = get_password_reset_key( $user );
		if ( ! is_wp_error( $key ) ) {
			$url  = GK_STOREFRONT . '/account/reset?' . http_build_query(
				array( 'login' => $user->user_login, 'key' => $key ),
				'',
				'&',
				PHP_QUERY_RFC3986
			);
			$name = trim( (string) $user->first_name );
			$body = '<p>' . esc_html( $name ? "Hi {$name}," : 'Hi,' ) . '</p>'
				. '<p>We received a request to reset the password for your Good Karma account (' . esc_html( $user->user_email ) . ').</p>'
				. '<p><a href="' . esc_url( $url ) . '">Choose a new password</a></p>'
				. '<p>This link works for 24 hours and can be used once. If you didn&#8217;t ask for this, you can ignore this email; your password won&#8217;t change.</p>';
			$mailer = WC()->mailer();
			$mailer->send( $user->user_email, 'Reset your Good Karma password', $mailer->wrap_message( 'Reset your password', $body ) );
		}
	}
	return array( 'ok' => true );
}

function gk_rest_reset( WP_REST_Request $request ) {
	$login    = gk_param( $request, 'login' );
	$key      = gk_param( $request, 'key' );
	$password = gk_param( $request, 'password', false );
	$ip       = gk_client_ip( $request );

	if ( gk_limited( 'reset_ip', $ip, GK_MAX_BAD_RESET_IP ) ) {
		return gk_too_many( 15 );
	}
	$user = ( '' !== $login && '' !== $key ) ? check_password_reset_key( $key, $login ) : new WP_Error( 'invalid_key' );
	if ( is_wp_error( $user ) || ! gk_is_customer( $user ) ) {
		gk_count( 'reset_ip', $ip, 15 * MINUTE_IN_SECONDS );
		return gk_error( 'gk_bad_reset_link', 'This reset link is invalid or has expired. Request a new one.', 400 );
	}
	$problem = gk_password_problem( $password, $user->user_email );
	if ( $problem ) {
		return gk_error( 'gk_weak_password', $problem, 400 );
	}

	// wp_set_password() also clears the reset key, so the link works only once.
	// (reset_password() would additionally email the site admin on every customer reset.)
	wp_set_password( $password, $user->ID );
	WP_Session_Tokens::get_instance( $user->ID )->destroy_all();
	delete_transient( gk_limit_key( 'login', $user->user_email ) );

	return gk_start_session( get_user_by( 'id', $user->ID ) );
}

function gk_rest_change_password( WP_REST_Request $request ) {
	$user = gk_session_user( $request );
	if ( ! $user ) {
		return gk_error( 'gk_not_signed_in', 'Please sign in again.', 401 );
	}
	$current = gk_param( $request, 'currentPassword', false );
	$new     = gk_param( $request, 'newPassword', false );

	if ( gk_limited( 'login', $user->user_email, GK_MAX_LOGIN_FAILS ) ) {
		return gk_too_many( 15 );
	}
	if ( ! wp_check_password( $current, $user->user_pass, $user->ID ) ) {
		gk_count( 'login', $user->user_email, 15 * MINUTE_IN_SECONDS );
		return gk_error( 'gk_wrong_password', 'Your current password is incorrect.', 400 );
	}
	$problem = gk_password_problem( $new, $user->user_email );
	if ( $problem ) {
		return gk_error( 'gk_weak_password', $problem, 400 );
	}
	if ( $new === $current ) {
		return gk_error( 'gk_same_password', 'Choose a password different from your current one.', 400 );
	}

	wp_set_password( $new, $user->ID );
	WP_Session_Tokens::get_instance( $user->ID )->destroy_all(); // signs out other devices
	return gk_start_session( get_user_by( 'id', $user->ID ) );
}
