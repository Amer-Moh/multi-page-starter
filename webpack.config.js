/**
 * Webpack config extending wp-scripts default.
 *
 * @package StaticLPs
 */

const path = require( 'path' );
const fs = require( 'fs' );
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );
const RemoveEmptyScriptsPlugin = require( 'webpack-remove-empty-scripts' );
const MiniCssExtractPlugin = require( 'mini-css-extract-plugin' );

module.exports = ( env = {} ) => {
	// Force providing a landing page name
	if ( ! env.lp || typeof env.lp !== 'string' ) {
		console.error( '\x1b[31m%s\x1b[0m', '❌ Error: No landing page specified!' );
		console.error( '\x1b[36m%s\x1b[0m', '👉 Usage: npm run build -- --env lp=your-lp-folder' );
		console.error( '' );
		process.exit( 1 );
	}

	const lpFolder = env.lp;
	const lpPath = path.resolve( __dirname, 'src', lpFolder );

	// Check if the folder actually exists
	if ( ! fs.existsSync( lpPath ) ) {
		console.error( '\x1b[31m%s\x1b[0m', `❌ Error: Folder "src/${ lpFolder }" not found.` );
		process.exit( 1 );
	}

	// Updated plugin to copy all JS files (except scripts.js) and images for the specific LP
	class CopyVendorFilesPlugin {
		apply( compiler ) {
			const pluginName = 'CopyVendorFilesPlugin';
			
			compiler.hooks.afterEmit.tap( pluginName, () => {
				// Directories to check for JS files
				const jsSourceDirs = [
					path.resolve( lpPath, 'assets/vendors' ),
					path.resolve( lpPath, 'assets/js' )
				];
				const distJsDir = path.resolve( lpPath, 'dist/js' );
				
				jsSourceDirs.forEach( ( sourceDir ) => {
					if ( ! fs.existsSync( sourceDir ) ) return;

					const files = fs.readdirSync( sourceDir );
					files.forEach( ( file ) => {
						const sourceFile = path.resolve( sourceDir, file );
						const destFile = path.resolve( distJsDir, file );

						// Only copy .js files, skip the main scripts.js, and ignore subdirectories
						if ( 
							file.endsWith( '.js' ) && 
							file !== 'scripts.js' && 
							fs.lstatSync( sourceFile ).isFile() 
						) {
							// Ensure dist/js directory exists
							if ( ! fs.existsSync( distJsDir ) ) {
								fs.mkdirSync( distJsDir, { recursive: true } );
							}
							fs.copyFileSync( sourceFile, destFile );
						}
					} );
				} );

				// Copy images from assets/images to dist/images
				const imagesSourceDir = path.resolve( lpPath, 'assets/images' );
				const distImagesDir = path.resolve( lpPath, 'dist/images' );

				if ( fs.existsSync( imagesSourceDir ) ) {
					// Ensure dist/images directory exists
					if ( ! fs.existsSync( distImagesDir ) ) {
						fs.mkdirSync( distImagesDir, { recursive: true } );
					}

					const imageFiles = fs.readdirSync( imagesSourceDir );
					imageFiles.forEach( ( file ) => {
						const sourceFile = path.resolve( imagesSourceDir, file );
						const destFile = path.resolve( distImagesDir, file );

						// Copy image files (common formats)
						if ( 
							fs.lstatSync( sourceFile ).isFile() &&
							/\.(webp|png|jpg|jpeg|svg|gif|ico)$/i.test( file )
						) {
							fs.copyFileSync( sourceFile, destFile );
						}
					} );
				}
			} );
		}
	}

	// Build entry object dynamically, only including files that exist
	const entryFiles = [
		{ key: 'js/scripts', file: 'assets/js/scripts.js' },
		{ key: 'style', file: 'assets/scss/common.scss' },
		{ key: 'single', file: 'assets/scss/single.scss' },
		{ key: 'archive', file: 'assets/scss/archive.scss' },
		{ key: 'editor-style', file: 'assets/scss/editor-style.scss' },
	];
	
	const entry = {};
	entryFiles.forEach( ( { key, file } ) => {
		const filePath = path.resolve( lpPath, file );
		if ( fs.existsSync( filePath ) ) {
			entry[key] = filePath;
		} 
	} );

	return {
		...defaultConfig,
		entry: entry,
		output: {
			...defaultConfig.output,
			path: path.resolve( lpPath, 'dist' ),
			filename: '[name].min.js',
		},
		plugins: [
			...defaultConfig.plugins.filter( ( plugin ) => {
				const pluginName = plugin.constructor.name;
				// Remove DependencyExtractionWebpackPlugin (generates .asset.php files)
				if ( pluginName === 'DependencyExtractionWebpackPlugin' )
					return false;
				// Remove RTL plugin (generates -rtl.css files)
				if (
					pluginName === 'RtlCssPlugin' ||
					pluginName === 'RtlCssWebpackPlugin'
				)
					return false;
				// Replace MiniCssExtractPlugin with custom config
				if ( pluginName === 'MiniCssExtractPlugin' ) return false;
				return true;
			} ),
			// Custom MiniCssExtractPlugin to control CSS filename
			new MiniCssExtractPlugin( {
				filename: 'css/[name].min.css',
			} ),
			new RemoveEmptyScriptsPlugin( {
				stage: RemoveEmptyScriptsPlugin.STAGE_AFTER_PROCESS_PLUGINS,
			} ),
			new CopyVendorFilesPlugin(),
		],
	};
};
