'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const get=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const {judge,makeStory,makeClassic,storyRows,createDeck,festivalDecks,passMark}=new Function(get('classic.js')+'\n'+get('stories.js')+'\n'+get('festival.js')+'\nreturn {judge,makeStory,makeClassic,storyRows,createDeck,festivalDecks,passMark};')();
const seen=new Set();
for(const row of storyRows){
  assert.equal(row.length,7);
  for(let l=0;l<3;l++){
    const q=makeStory(row,l);
    assert.equal(q.parts.length,[4,5,7][l]);
    assert.equal(judge(q,q.text).length,q.parts.length,q.text);
    assert(!q.text.includes('undefined')&&!q.text.includes('||'));
    seen.add(q.text);
  }
}
assert.equal(seen.size,storyRows.length*3);
const hero=makeStory(storyRows[0],1);
assert.deepEqual(judge(hero,'我猜是戴着蛙镜的打饭阿姨！'),['look','actor']);
assert.deepEqual(judge(hero,'她在月亮上悄悄地晃动勺子。'),['where','how','action']);
assert.deepEqual(judge(hero,'不是食堂大妈，是一只企鹅'),[]);
assert.deepEqual(judge(hero,'这个人没戴泳镜，也不在月球上。'),[]);
assert.deepEqual(judge(makeStory(storyRows[1],2),'不是企鹅，是只鸭子'),[]);
assert.deepEqual(judge(makeClassic('房子'),'小屋'),['answer']);
assert.deepEqual(judge(makeClassic('房子'),'这是一座小屋。'),['answer']);
assert.deepEqual(judge(makeClassic('鱼'),'鲨鱼'),[]);
for(let i=0;i<30;i++){const deck=createDeck(storyRows.length,i);assert.notEqual(deck.at(-1),i);assert.equal(new Set(deck).size,storyRows.length)}
console.log('PASS',seen.size,'stories, synonyms, negations, classic mode and non-repeating draw');
const all=festivalDecks.flat();
assert.deepEqual(festivalDecks.map(x=>x.length),[24,24,54,61]);
assert.equal(new Set(all.map(q=>q.text)).size,163);
assert.deepEqual(festivalDecks.map(d=>d[0].text),['戴墨镜的西瓜','正在蹦迪的企鹅','穿着裙子倒立的班主任','在月球上偷偷抖勺的食堂大妈']);
assert.deepEqual(judge(festivalDecks[0][0],'戴着太阳镜的一片西瓜'),['look','actor']);
assert.deepEqual(judge(festivalDecks[1][0],'一只企鹅在跳舞'),['actor','action']);
assert.deepEqual(judge(festivalDecks[2][0],'一位穿短裙的老师头朝下'),['look','actor','action']);
for(const q of all){
  assert.equal(judge(q,q.text).length,q.parts.length,q.text);
  assert.equal(passMark(q),Math.ceil(q.parts.length/2));
  assert.deepEqual(judge(q,''),[]);
  if(q.tier===0||q.tier===1){assert.equal(q.parts.length,2);assert(q.tip.length>5)}
}
console.log('PASS',all.length,'unique festival prompts and pass thresholds');
