set -e
npx esbuild main.js --bundle --format=iife --outfile=bundle.new.js --log-level=error
mv bundle.new.js bundle.js; echo BUILD OK
