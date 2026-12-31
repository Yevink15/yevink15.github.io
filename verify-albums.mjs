// Run with Node from a full website checkout. No network, passwords or edits.
import {readFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';
const root=fileURLToPath(new URL('.',import.meta.url));
const read=name=>readFileSync(join(root,name));
const window={};
runInNewContext(read('data.js').toString(),{window},{timeout:1000});
const events=window.EVENTS;
const ids=events.map(event=>event.slug);
const catalog=JSON.parse(read('downloads.js').toString().match(/const catalog=(\{.*\});/)[1]);
assert.equal(new Set(ids).size,ids.length);
assert.deepEqual(Object.keys(catalog).sort(),[...ids].sort());
assert.deepEqual(readdirSync(join(root,'albums'),{withFileTypes:true}).filter(f=>f.isDirectory()).map(f=>f.name).sort(),[...ids].sort());
let total=0;
for (const album of events) {
  const {slug,photoIds,duplicateOf={}}=album;
  const dir='albums/'+(album.folder||slug)+'/';
  const visible=new Set(photoIds);
  assert.equal(visible.size,photoIds.length,slug);
  assert.ok(read('work/'+slug+'/index.html').toString().includes('data-slug="'+slug+'"'),slug);
  for (const [id,original] of Object.entries(duplicateOf)) {
    assert.ok(!visible.has(id)&&visible.has(original),slug+' duplicate '+id);
  }
  const all=[...photoIds,...Object.keys(duplicateOf)].sort();
  assert.equal(all.length,album.count,slug);
  assert.deepEqual(catalog[slug].slice().sort(),all,slug+' original IDs');
  for (const folder of [dir,dir+'thumbs/']) {
    const files=readdirSync(join(root,folder)).filter(f=>/\.jpe?g$/i.test(f)).sort();
    assert.deepEqual(files,[...all,'cover'].map(id=>id+'.jpg').sort(),folder);
    const used=new Map();
    for (const id of [...visible,'cover']) {
      const file=folder+id+'.jpg', data=read(file);
      assert.ok(data.length>100 && data.readUInt16BE(0)===0xffd8,file);
      if (id==='cover') continue;
      const hash=createHash('sha256').update(data).digest('hex');
      assert.ok(!used.has(hash),file+' repeats '+used.get(hash));
      used.set(hash,id);
    }
  }
  total+=visible.size;
  console.log(slug,visible.size);
}
console.log(events.length+' galleries, '+total+' visible photos and matching previews');
