const j = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8'));
console.log('readAt:', j.readAt);
console.log('ids:', JSON.stringify(j.workItems.map(w => w.id)));
for (const id of ['004', '005']) {
  const w = j.workItems.find(x => x.id === id);
  console.log('\n--- ' + id + ' ---');
  console.log(w ? JSON.stringify(w, null, 2) : '(not present)');
}
