// Prints the Reels cards as static HTML, built from the portfolioVideos list and the
// card template in Portfolo/js/script.js, so search engines and AI crawlers can read them.
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const list = src.match(/const portfolioVideos = (\[[\s\S]*?\n\]);/)[1];
const esc = src.match(/const escapeHtml = [^\n]*;/)[0];
const fn = src.match(/function videoCardHtml\([\s\S]*?\n    }\n/)[0];
if (process.argv[3] === '--json') { process.stdout.write(JSON.stringify(eval(list).filter(v => v && v.title && v.instagramUrl))); process.exit(0); }
const code = `const portfolioVideos = ${list};\n${esc}\n${fn}\n` + `
const featuredIndex = Math.max(0, portfolioVideos.findIndex(v => v && v.featured));
let out = '';
portfolioVideos.forEach((video, i) => {
  if (!video || !video.title || !video.instagramUrl) return;
  const isFeatured = i === featuredIndex;
  out += '<article class="reel-card' + (isFeatured ? ' is-featured' : '') + '">' + videoCardHtml(video, isFeatured) + '</article>\\n';
});
out;`;
// lazy-load the thumbnails so /work does not download all of them up front
process.stdout.write(eval(code).replace(/<img class="reel-thumb" /g, '<img class="reel-thumb" loading="lazy" '));
