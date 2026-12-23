<?php
// Run with php tests/linked-receipt.php. No database, Woo requests or emails.
namespace Automattic\WooCommerce\StoreApi\Schemas\V1 {
    class OrderSchema { public const IDENTIFIER = 'order'; }
}
namespace Automattic\WooCommerce\StoreApi {
    class StoreApi {
        public static function container() { return new self(); }
        public function get( $id ) { return $this; }
        public function get_item_response( $order ) { return array( 'id' => 70 ); }
    }
}
namespace {
    define( 'ABSPATH', __DIR__ );
    function add_action( ...$args ) {}
    function add_filter( ...$args ) {}
    function wc_get_orders() { return array(); }
    function wc_get_order( $id ) { return 70 === $id ? $GLOBALS['order'] : false; }
    class WP_Error {
        public function __construct( public $code, $message, public $data ) {}
    }
    class WP_REST_Request extends ArrayObject {
        public function get_json_params() { return $this->getArrayCopy(); }
    }
    class WC_Order {
        public $linked = true;
        public function get_customer_id() { return 42; }
        public function get_meta( $key ) { return $this->linked ? 'linked' : ''; }
        public function get_billing_email() { return 'guest@example.test'; }
        public function get_order_key() { return 'wc_order_test'; }
    }
    require __DIR__ . '/../wordpress/hs-storefront-account/hs-storefront-account.php';
    $order = new WC_Order();
    $input = array( 'action' => 'receipt', 'id' => 70, 'email' => ' Guest@Example.Test ', 'key' => 'wc_order_test' );
    if ( array( 'id' => 70 ) !== hssa_handle_account( new WP_REST_Request( $input ) ) ) {
        throw new Exception( 'Expected a receipt after account enrollment' );
    }
    foreach ( array( array( 'id' => 71 ), array( 'email' => null ), array( 'email' => 'other@example.test' ),
        array( 'key' => 'invalid' ), array( 'key' => null ), array() ) as $change ) {
        $order->linked = ! empty( $change );
        $result = hssa_handle_account( new WP_REST_Request( $change + $input ) );
        if ( ! $result instanceof WP_Error || 404 !== $result->data['status'] ) {
            throw new Exception( 'Unexpected receipt access' );
        }
    }
    echo "Linked receipt and six rejected requests passed.\n";
}
