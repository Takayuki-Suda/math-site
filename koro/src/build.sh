cd /home/claude/world && npx esbuild index.js --bundle --minify --format=iife --target=es2020 --outfile=/home/claude/math-site/koro/world.js 2>&1 | grep -i error
npx esbuild duelindex.js --bundle --minify --format=iife --target=es2020 --outfile=/home/claude/math-site/koro/duel.js 2>&1 | grep -i error
