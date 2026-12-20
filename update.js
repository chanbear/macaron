// usage: node update.js 일반 슈퍼 전설 천상 다이아
const fs = require('fs'), { execSync } = require('child_process');
const IDS = ['normal', 'super', 'legend', 'heaven', 'diamond'];
function apply(data, prices, date) {
  if (prices.length !== 5 || !prices.every(p => p > 0)) throw new Error('가격 5개가 필요해요');
  IDS.forEach((id, i) => { const r = prices[i] / data.now[id]; if (r > 2.5 || r < 0.4) throw new Error(id + ' 값이 이상해요: ' + prices[i]); });
  const hour = date.getHours(), isNewHour = hour !== data.end;
  return {
    updated: date.toTimeString().slice(0, 5), day: date.getMonth() + 1 + '-' + date.getDate(), end: hour,
    now: Object.fromEntries(IDS.map((id, i) => [id, prices[i]])),
    t: [...(data.t ?? []), [Math.floor(date / 1000), ...prices]].slice(-1000), // 확대 차트용 [초, 가격 5개]
    h: Object.fromEntries(IDS.map((id, i) => [id, isNewHour ? [...data.h[id].slice(1), prices[i]] : data.h[id]]))
  };
}
const next = apply(JSON.parse(fs.readFileSync('data.json')), process.argv.slice(2).map(Number), new Date());
fs.writeFileSync('data.json', JSON.stringify(next));
execSync('git add data.json && git -c user.name=chanbear -c user.email=96415808+chanbear@users.noreply.github.com commit -qm "chore: update prices" ' + (process.env.NO_PUSH ? '' : ' && git push -q'), { stdio: 'inherit' }); // 봇은 1분마다 모아서 push
console.log('ok', next.updated, next.end);
