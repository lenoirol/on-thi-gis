// Kiểm tra dữ liệu: node kiem-tra.js
const assert=require('assert');global.window={};require('./data.js');
const {Q,C,T}=window.GIS;
assert.strictEqual(Q.length,526);assert.strictEqual(new Set(Q.map(q=>q.id)).size,526);
for(const q of Q){assert(q.t&&q.w&&q.o.length===4&&q.o.every(Boolean),q.id);assert('ABCD'.includes(q.a),q.id);assert.deepStrictEqual(Object.keys(q.x),[...'ABCD'].filter(k=>k!==q.a),q.id);if(q.s)assert(T[q.s[0]-1].s[q.s[1]],q.id)}
assert.strictEqual(new Set(C.map(c=>c.id)).size,C.length);for(const c of C)assert(c.f&&c.k&&T[c.c-1],c.id);
console.log(`Đạt: ${Q.length} câu, ${C.length} thẻ nhớ, ${T.length} phần lý thuyết`);
