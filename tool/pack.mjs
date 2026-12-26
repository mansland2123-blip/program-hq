import {packager} from '@electron/packager';
const [platform]=process.argv.slice(2);
console.log(await packager({dir:'../app',out:process.env.OUT||'../dist',ignore:process.env.PUBLIC?[/^\/starter\.gz$/]:undefined,platform,arch:'x64',overwrite:true,electronVersion:'45.8.2',name:'Program HQ',icon:platform==='win32'?'../icon.ico':undefined,asar:true,quiet:true}));
