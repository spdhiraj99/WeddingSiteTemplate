import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {choriHaryanvi,chaseHaryanvi} from '../game/haryanvi.mjs';
for(const [file,name,translation] of [['chori.js','strings',choriHaryanvi],['game.js','text',chaseHaryanvi]]){
 test(`${file} has Haryanvi for every English game string`,()=>{
  const source=readFileSync(new URL('../game/'+file,import.meta.url),'utf8');
  const object=source.slice(source.indexOf(`const ${name} = {`)>=0?source.indexOf(`const ${name} = {`):source.indexOf(`const ${name}={`));
  const english=runInNewContext('({'+object.match(/en:\s*\{([\s\S]*?)\},\s*hi:/)[1]+'})');
  for(const key of Object.keys(english))assert.ok(typeof translation[key]==='string'&&translation[key].length,`Missing ${key}`);
 });
}
