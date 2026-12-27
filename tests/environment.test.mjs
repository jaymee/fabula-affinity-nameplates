import test from "node:test";
import assert from "node:assert/strict";
import { MODULE_ID } from "../scripts/constants.mjs";

for (const generation of [13,14]) {
  test(`entry point initializes on Foundry ${generation} and keeps safe prototype defaults`,async()=>{
    const callbacks=new Map(),module={};
    globalThis.Hooks={once:(name,fn)=>callbacks.set(name,fn),on:(name,fn)=>callbacks.set(name,fn)};
    globalThis.game={release:{generation},system:{id:'projectfu'},user:{isGM:true},modules:new Map([[MODULE_ID,module]]),settings:{register(){}}};
    try {
      await import(`../scripts/main.mjs?environment=${generation}`);callbacks.get('init')();
      assert.equal(typeof module.api?.refresh,'function');
      assert.equal(typeof callbacks.get('refreshToken'),'function');
      let defaults;
      callbacks.get('preCreateActor')({prototypeToken:{flags:{}},updateSource:changes=>{defaults=changes;}});
      assert.equal(defaults[`prototypeToken.flags.${MODULE_ID}.enabled`],true);
      assert.equal(Object.values(defaults[`prototypeToken.flags.${MODULE_ID}.revealedElements`]).some(Boolean),false);
    } finally {delete globalThis.Hooks;delete globalThis.game;}
  });
}
for(const [generation,system] of [[12,'projectfu'],[15,'projectfu'],[14,'other-system']]){
  test(`entry point rejects unsupported environment ${generation}/${system}`,async()=>{
    const callbacks=new Map(),module={};
    globalThis.Hooks={once:(name,fn)=>callbacks.set(name,fn),on:(name,fn)=>callbacks.set(name,fn)};
    globalThis.game={release:{generation},system:{id:system},user:{isGM:true},modules:new Map([[MODULE_ID,module]]),settings:{register(){}}};
    try {
      await import(`../scripts/main.mjs?environment=${generation}-${system}`);callbacks.get('init')();
      assert.equal(module.api,undefined);
    } finally {delete globalThis.Hooks;delete globalThis.game;}
  });
}
