// 把 carton-mark 的网页和服务端复制进来，打包时用同一份代码
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', '..', 'carton-mark'), dst = path.join(__dirname, '..', 'app');
fs.rmSync(dst, { recursive: true, force: true });
fs.mkdirSync(dst, { recursive: true });
fs.copyFileSync(path.join(src, 'server.js'), path.join(dst, 'server.js'));
fs.cpSync(path.join(src, 'public'), path.join(dst, 'public'), { recursive: true, filter: (p) => !p.endsWith('.DS_Store') });
console.log('已同步 carton-mark → app/');
