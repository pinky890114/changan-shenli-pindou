// 後台登入的暴力破解防護:記憶體內計數,單一程序即可(本站是單機 SQLite)。
// 注意:重啟程序後計數會歸零。
const WINDOW_MS = 15 * 60 * 1000; // 15 分鐘
const MAX_FAILS_PER_IP = 5;
const MAX_FAILS_GLOBAL = 50; // 所有來源合計,擋分散式猜測
const MAX_TRACKED_IPS = 10_000; // 避免偽造大量來源把記憶體撐爆

const failsByIp = new Map<string, number[]>();
let globalFails: number[] = [];

function recent(times: number[], now: number): number[] {
  return times.filter((t) => now - t < WINDOW_MS);
}

// 目前是否被鎖定(被鎖定時連正確密碼也一律拒絕)
export function isLoginLocked(ip: string): boolean {
  const now = Date.now();
  globalFails = recent(globalFails, now);
  if (globalFails.length >= MAX_FAILS_GLOBAL) return true;
  const mine = recent(failsByIp.get(ip) ?? [], now);
  if (mine.length === 0) failsByIp.delete(ip);
  else failsByIp.set(ip, mine);
  return mine.length >= MAX_FAILS_PER_IP;
}

// 記錄一次失敗
export function recordLoginFailure(ip: string): void {
  const now = Date.now();
  globalFails = recent(globalFails, now);
  globalFails.push(now);
  if (!failsByIp.has(ip) && failsByIp.size >= MAX_TRACKED_IPS) {
    // 清掉已過期的;仍滿的話丟掉最舊的一筆
    for (const [k, v] of failsByIp) {
      if (recent(v, now).length === 0) failsByIp.delete(k);
    }
    if (failsByIp.size >= MAX_TRACKED_IPS) {
      failsByIp.delete(failsByIp.keys().next().value as string);
    }
  }
  failsByIp.set(ip, [...recent(failsByIp.get(ip) ?? [], now), now]);
}

// 登入成功:清掉該來源的失敗紀錄(全站合計不清,避免被拿來洗掉額度)
export function clearLoginFailures(ip: string): void {
  failsByIp.delete(ip);
}
