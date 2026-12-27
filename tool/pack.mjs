import {packager} from '@electron/packager';
const [platform]=process.argv.slice(2),rtg=process.env.APP==='rtg';
console.log(await packager({dir:rtg?'../rtg':'../app',out:process.env.OUT||'../dist',ignore:process.env.PUBLIC?[/^\/starter\.gz$/]:undefined,platform,arch:'x64',overwrite:true,electronVersion:'45.8.2',name:rtg?'RTG HQ':'Program HQ',icon:platform==='win32'?rtg?'../rtg/icon.ico':'../icon.ico':undefined,asar:true,quiet:true}));
