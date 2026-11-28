const fs = require('fs');
const [src, dst] = process.argv.slice(2);
const s = fs.readFileSync(src, 'utf8');
const lines = s.split(/(?<=\n)/);
const kept = lines.filter(l => !/^- \*\*Next actor:\*\*/.test(l));
fs.writeFileSync(dst, kept.join(''));
console.log(`removed ${lines.length - kept.length} line(s)`);
