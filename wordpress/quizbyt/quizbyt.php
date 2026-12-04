<?php
/**
 * Plugin Name:       QuizByt: Free Quizzes and Interactive Lessons
 * Plugin URI:        https://github.com/drupalmind/quizbyt-embed
 * Description:       Put a free, self-marking QuizByt quiz or an interactive lesson in any post or page. Pick a class, a subject and a topic, and it is on your page. No account, no API key, no cookies.
 * Version:           1.0.0
 * Requires at least: 6.1
 * Requires PHP:      7.4
 * Author:            QuizByt
 * Author URI:        https://app.quizbyt.com/
 * License:           MIT
 * License URI:       https://opensource.org/licenses/MIT
 * Text Domain:       quizbyt
 *
 * @package QuizByt
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'QUIZBYT_VERSION', '1.0.0' );
define( 'QUIZBYT_FILE', __FILE__ );

/**
 * The QuizByt address. Filterable so a staging copy can be tested.
 */
function quizbyt_host() {
	return untrailingslashit( apply_filters( 'quizbyt_host', 'https://app.quizbyt.com' ) );
}

/**
 * The catalogue of embeddable classes, subjects and topics, cached for
 * twelve hours. Read only by the editor and the settings page, never on
 * a visitor's page view.
 *
 * @return array|WP_Error
 */
function quizbyt_catalog( $refresh = false ) {
	$cached = get_transient( 'quizbyt_catalog' );
	if ( ! $refresh && is_array( $cached ) ) {
		return $cached;
	}
	$res = wp_remote_get( quizbyt_host() . '/embed/catalog.json', array( 'timeout' => 15 ) );
	if ( is_wp_error( $res ) ) {
		return $res;
	}
	$data = json_decode( wp_remote_retrieve_body( $res ), true );
	if ( 200 !== wp_remote_retrieve_response_code( $res ) || empty( $data['classes'] ) ) {
		return new WP_Error( 'quizbyt_catalog', __( 'Could not load the QuizByt topic list. Try again in a minute.', 'quizbyt' ) );
	}
	set_transient( 'quizbyt_catalog', $data, 12 * HOUR_IN_SECONDS );
	return $data;
}

/**
 * The embed: an iframe and a credit line. Used by the shortcode and the block.
 *
 * @param array $atts class, subject, topic, type (quiz|lesson), or quiz (an id); height, max_width.
 */
function quizbyt_render( $atts ) {
	$atts = shortcode_atts(
		array(
			'class'     => '',
			'subject'   => '',
			'topic'     => '',
			'type'      => 'quiz',
			'quiz'      => '',
			'height'    => '',
			'max_width' => '',
			'title'     => '',
		),
		(array) $atts,
		'quizbyt'
	);
	$slug = '/^[a-z0-9-]{1,128}$/';
	$host = quizbyt_host();
	$type = 'lesson' === $atts['type'] ? 'lesson' : 'quiz';

	if ( '' !== $atts['quiz'] && preg_match( '/^[A-Za-z0-9_-]{1,128}$/', $atts['quiz'] ) ) {
		$src   = $host . '/embed/quiz/' . rawurlencode( $atts['quiz'] );
		$page  = $host . '/';
		$label = __( 'QuizByt quiz', 'quizbyt' );
		$type  = 'quiz';
	} elseif ( preg_match( $slug, $atts['class'] ) && preg_match( $slug, $atts['subject'] ) && preg_match( $slug, $atts['topic'] ) ) {
		$path  = $atts['class'] . '/' . $atts['subject'] . '/' . $atts['topic'];
		$src   = $host . '/embed/topic/' . $path . '/' . $type;
		$page  = $host . '/' . $path;
		$label = sprintf(
			/* translators: 1: quiz or lesson, 2: topic name */
			__( 'QuizByt %1$s: %2$s', 'quizbyt' ),
			'lesson' === $type ? __( 'lesson', 'quizbyt' ) : __( 'quiz', 'quizbyt' ),
			str_replace( '-', ' ', $atts['topic'] )
		);
	} else {
		if ( current_user_can( 'edit_posts' ) ) {
			return '<p class="quizbyt-missing">' . esc_html__( 'QuizByt: choose a class, a subject and a topic for this embed.', 'quizbyt' ) . '</p>';
		}
		return '';
	}

	wp_enqueue_script( 'quizbyt-sizer' );
	$height    = absint( $atts['height'] ) ? absint( $atts['height'] ) : ( 'lesson' === $type ? 900 : 640 );
	$max_width = preg_match( '/^\d{2,4}(px|%)$/', $atts['max_width'] ) ? $atts['max_width'] : ( 'lesson' === $type ? '880px' : '720px' );
	$title     = '' !== $atts['title'] ? $atts['title'] : $label;

	$html  = '<figure class="quizbyt-frame quizbyt-frame--' . esc_attr( $type ) . '" style="margin:1.5em 0">';
	$html .= '<iframe src="' . esc_url( $src ) . '" title="' . esc_attr( $title ) . '" loading="lazy" allow="autoplay; fullscreen"';
	$html .= ' style="display:block;width:100%;border:0;border-radius:16px;max-width:' . esc_attr( $max_width ) . ';height:' . (int) $height . 'px"></iframe>';
	$html .= '<figcaption style="font-size:14px;margin-top:6px">';
	$html .= sprintf(
		/* translators: 1: Quiz or Lesson, 2: linked QuizByt name */
		esc_html__( '%1$s by %2$s: free lessons, quizzes and worksheets.', 'quizbyt' ),
		'lesson' === $type ? esc_html__( 'Lesson', 'quizbyt' ) : esc_html__( 'Quiz', 'quizbyt' ),
		'<a href="' . esc_url( $page ) . '">QuizByt</a>'
	);
	$html .= '</figcaption></figure>';
	return $html;
}

add_action(
	'init',
	function () {
		wp_register_script( 'quizbyt-sizer', plugins_url( 'assets/sizer.js', QUIZBYT_FILE ), array(), QUIZBYT_VERSION, true );
		add_shortcode( 'quizbyt', 'quizbyt_render' );
		register_block_type(
			__DIR__ . '/blocks/embed',
			array(
				'render_callback' => function ( $attributes ) {
					return quizbyt_render(
						array(
							'class'   => isset( $attributes['classId'] ) ? $attributes['classId'] : '',
							'subject' => isset( $attributes['subject'] ) ? $attributes['subject'] : '',
							'topic'   => isset( $attributes['topic'] ) ? $attributes['topic'] : '',
							'type'    => isset( $attributes['type'] ) ? $attributes['type'] : 'quiz',
						)
					);
				},
			)
		);
	}
);

// The editor and the settings page read the catalogue through WordPress,
// so it is fetched once and cached rather than from every browser.
add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'quizbyt/v1',
			'/catalog',
			array(
				'methods'             => 'GET',
				'permission_callback' => function () {
					return current_user_can( 'edit_posts' );
				},
				'callback'            => function ( WP_REST_Request $req ) {
					$data = quizbyt_catalog( (bool) $req->get_param( 'refresh' ) );
					return is_wp_error( $data ) ? $data : rest_ensure_response( $data );
				},
			)
		);
	}
);

// Settings > QuizByt: a picker that writes the shortcode for you.
add_action(
	'admin_menu',
	function () {
		add_options_page( __( 'QuizByt', 'quizbyt' ), __( 'QuizByt', 'quizbyt' ), 'edit_posts', 'quizbyt', 'quizbyt_admin_page' );
	}
);

add_action(
	'admin_enqueue_scripts',
	function ( $hook ) {
		if ( 'settings_page_quizbyt' !== $hook ) {
			return;
		}
		wp_enqueue_style( 'quizbyt-admin', plugins_url( 'assets/admin.css', QUIZBYT_FILE ), array(), QUIZBYT_VERSION );
		wp_enqueue_script( 'quizbyt-admin', plugins_url( 'assets/admin.js', QUIZBYT_FILE ), array( 'wp-api-fetch' ), QUIZBYT_VERSION, true );
		wp_enqueue_script( 'quizbyt-sizer' );
		wp_localize_script( 'quizbyt-admin', 'QUIZBYT', array( 'host' => quizbyt_host() ) );
	}
);

function quizbyt_admin_page() {
	?>
	<div class="wrap quizbyt-admin">
		<h1><?php esc_html_e( 'QuizByt: quizzes and lessons for your site', 'quizbyt' ); ?></h1>
		<p class="quizbyt-lede"><?php esc_html_e( 'Pick a class, a subject and a topic. Copy the shortcode into any post or page, or use the QuizByt block in the editor. Every topic has a free self-marking quiz, and most have an interactive lesson.', 'quizbyt' ); ?></p>
		<div class="quizbyt-picker">
			<label><?php esc_html_e( 'Class', 'quizbyt' ); ?><select id="quizbyt-class" disabled><option><?php esc_html_e( 'Loading...', 'quizbyt' ); ?></option></select></label>
			<label><?php esc_html_e( 'Subject', 'quizbyt' ); ?><select id="quizbyt-subject" disabled></select></label>
			<label><?php esc_html_e( 'Topic', 'quizbyt' ); ?><select id="quizbyt-topic" disabled></select></label>
			<fieldset id="quizbyt-type"><legend><?php esc_html_e( 'Show', 'quizbyt' ); ?></legend>
				<label><input type="radio" name="quizbyt-type" value="quiz" checked> <?php esc_html_e( 'Quiz', 'quizbyt' ); ?></label>
				<label><input type="radio" name="quizbyt-type" value="lesson"> <?php esc_html_e( 'Lesson', 'quizbyt' ); ?></label>
			</fieldset>
		</div>
		<p id="quizbyt-error" class="notice notice-error" hidden></p>
		<h2><?php esc_html_e( 'Shortcode', 'quizbyt' ); ?></h2>
		<div class="quizbyt-copy"><input type="text" id="quizbyt-shortcode" readonly><button type="button" class="button button-primary" data-copy="quizbyt-shortcode"><?php esc_html_e( 'Copy', 'quizbyt' ); ?></button></div>
		<details><summary><?php esc_html_e( 'HTML for a site without this plugin', 'quizbyt' ); ?></summary>
			<div class="quizbyt-copy"><textarea id="quizbyt-html" rows="3" readonly></textarea><button type="button" class="button" data-copy="quizbyt-html"><?php esc_html_e( 'Copy', 'quizbyt' ); ?></button></div>
		</details>
		<h2><?php esc_html_e( 'Preview', 'quizbyt' ); ?></h2>
		<div id="quizbyt-preview"></div>
		<p class="description">
			<?php
			printf(
				/* translators: %s: link to the API documentation */
				esc_html__( 'Building an app? The QuizByt API gives you the questions as JSON: %s', 'quizbyt' ),
				'<a href="' . esc_url( quizbyt_host() . '/developer/docs' ) . '" target="_blank" rel="noopener">' . esc_html__( 'API documentation', 'quizbyt' ) . '</a>'
			);
			?>
		</p>
	</div>
	<?php
}

add_filter(
	'plugin_action_links_' . plugin_basename( __FILE__ ),
	function ( $links ) {
		array_unshift( $links, '<a href="' . esc_url( admin_url( 'options-general.php?page=quizbyt' ) ) . '">' . esc_html__( 'Pick a topic', 'quizbyt' ) . '</a>' );
		return $links;
	}
);
