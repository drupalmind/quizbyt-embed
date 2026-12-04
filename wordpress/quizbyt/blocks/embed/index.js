/* QuizByt block: no build step, plain WordPress globals. */
( function ( wp ) {
	'use strict';
	var el = wp.element.createElement;
	var useState = wp.element.useState;
	var useEffect = wp.element.useEffect;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var C = wp.components;
	var catalog = null;
	var pending = null;

	function load() {
		if ( catalog ) {
			return Promise.resolve( catalog );
		}
		pending = pending || wp.apiFetch( { path: '/quizbyt/v1/catalog' } ).then( function ( d ) {
			catalog = d;
			return d;
		} );
		return pending;
	}
	function opts( list, first ) {
		return [ { label: first, value: '' } ].concat( ( list || [] ).map( function ( x ) {
			return { label: x.name, value: x.id };
		} ) );
	}
	function find( list, id ) {
		return ( list || [] ).filter( function ( x ) {
			return x.id === id;
		} )[ 0 ];
	}

	wp.blocks.registerBlockType( 'quizbyt/embed', {
		edit: function ( props ) {
			var a = props.attributes, set = props.setAttributes;
			var st = useState( catalog ), data = st[ 0 ], setData = st[ 1 ];
			var er = useState( '' ), error = er[ 0 ], setError = er[ 1 ];
			useEffect( function () {
				if ( ! data ) {
					load().then( setData ).catch( function ( e ) {
						setError( ( e && e.message ) || __( 'Could not load the QuizByt topic list.', 'quizbyt' ) );
					} );
				}
			}, [] );

			var c = data && find( data.classes, a.classId );
			var s = c && find( c.subjects, a.subject );
			var topics = s ? s.topics.filter( function ( t ) {
				return t[ a.type ];
			} ) : [];
			var t = find( topics, a.topic );
			var host = data && data.embed_url ? data.embed_url.split( '/embed/' )[ 0 ] : 'https://app.quizbyt.com';

			var pickers = [
				el( C.SelectControl, { key: 'c', label: __( 'Class', 'quizbyt' ), value: a.classId, options: opts( data && data.classes, __( 'Choose a class', 'quizbyt' ) ), onChange: function ( v ) {
					set( { classId: v, subject: '', topic: '' } );
				} } ),
				el( C.SelectControl, { key: 's', label: __( 'Subject', 'quizbyt' ), value: a.subject, disabled: ! c, options: opts( c && c.subjects, __( 'Choose a subject', 'quizbyt' ) ), onChange: function ( v ) {
					set( { subject: v, topic: '' } );
				} } ),
				el( C.SelectControl, { key: 't', label: __( 'Topic', 'quizbyt' ), value: a.topic, disabled: ! s, options: opts( topics, topics.length || ! s ? __( 'Choose a topic', 'quizbyt' ) : __( 'No lessons here yet, try Quiz', 'quizbyt' ) ), onChange: function ( v ) {
					set( { topic: v } );
				} } ),
				el( C.RadioControl, { key: 'y', label: __( 'Show', 'quizbyt' ), selected: a.type, options: [ { label: __( 'Quiz', 'quizbyt' ), value: 'quiz' }, { label: __( 'Lesson', 'quizbyt' ), value: 'lesson' } ], onChange: function ( v ) {
					set( { type: v, topic: '' } );
				} } ),
			];

			var body;
			if ( error ) {
				body = el( C.Notice, { status: 'error', isDismissible: false }, error );
			} else if ( ! data ) {
				body = el( C.Spinner );
			} else if ( t ) {
				body = el( 'iframe', {
					src: host + '/embed/topic/' + a.classId + '/' + a.subject + '/' + a.topic + '/' + a.type,
					title: 'QuizByt ' + a.type,
					style: { display: 'block', width: '100%', border: 0, borderRadius: '16px', height: ( a.type === 'lesson' ? 900 : 640 ) + 'px', maxWidth: a.type === 'lesson' ? '880px' : '720px' },
				} );
			} else {
				body = el( C.Placeholder, { icon: 'welcome-learn-more', label: __( 'QuizByt quiz or lesson', 'quizbyt' ), instructions: __( 'Pick a class, a subject and a topic.', 'quizbyt' ) }, el( 'div', { style: { width: '100%' } }, pickers ) );
			}

			return el( 'div', be.useBlockProps(),
				el( be.InspectorControls, null, el( C.PanelBody, { title: __( 'QuizByt', 'quizbyt' ) }, data ? pickers : null ) ),
				body
			);
		},
		save: function () {
			return null;
		},
	} );
} )( window.wp );
