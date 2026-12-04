<?php
/**
 * Removes the cached topic list. The plugin stores nothing else.
 *
 * @package QuizByt
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}
delete_transient( 'quizbyt_catalog' );
