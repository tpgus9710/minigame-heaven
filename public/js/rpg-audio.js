/* =====================================================================
 *  🔊 키우기 게임 효과음 (v15.0) — 소리 파일 없이 짧게 만들어요 (메뉴 → 소리 · 음량 설정을 따라요)
 *  같은 소리가 너무 자주 겹치지 않게 소리마다 최소 간격이 있어요 (적 수백 마리가 한꺼번에 맞아도 시끄럽지 않게)
 * ===================================================================== */
const RpgAudio = (() => {
  const last = {};
  let noiseBuf = null;
  const ctx = () => {
    if (typeof Sound === 'undefined' || !Sound.on || Sound.hush || !Sound.vol) return null;
    Sound.unlock();
    const c = Sound.ctx;
    return c && c.state === 'running' ? c : null;
  };
  const gap = (k, ms) => { const t = performance.now(); if (t - (last[k] || 0) < ms) return false; last[k] = t; return true; };
  function tone(f0, f1, dur, type = 'sine', vol = 0.2, at = 0) {
    const c = ctx(); if (!c) return;
    try {
      const t0 = c.currentTime + 0.005 + at, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol * Sound.vol * 0.55, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
    } catch { /* 무시 */ }
  }
  function noise(dur, vol = 0.2, f = 900, q = 0.7, at = 0) {
    const c = ctx(); if (!c) return;
    try {
      if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate * 0.6, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const t0 = c.currentTime + 0.005 + at, s = c.createBufferSource(), bf = c.createBiquadFilter(), g = c.createGain();
      s.buffer = noiseBuf; bf.type = 'lowpass'; bf.frequency.setValueAtTime(f, t0); bf.frequency.exponentialRampToValueAtTime(Math.max(60, f * 0.25), t0 + dur); bf.Q.value = q;
      g.gain.setValueAtTime(vol * Sound.vol * 0.6, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      s.connect(bf); bf.connect(g); g.connect(c.destination); s.start(t0); s.stop(t0 + dur + 0.02);
    } catch { /* 무시 */ }
  }
  return {
    shot(kind) {
      if (!gap('shot', 70)) return;
      if (kind === 'arrow' || kind === 'knife') tone(900, 420, 0.07, 'triangle', 0.08);
      else if (kind === 'whip') noise(0.07, 0.1, 6000, 2);
      else if (kind === 'cross') tone(500, 900, 0.09, 'sine', 0.06);
      else if (kind === 'frost') tone(2000, 900, 0.14, 'sine', 0.05);
      else if (kind === 'beam' || kind === 'laser') { tone(400, 1600, 0.16, 'sawtooth', 0.025); noise(0.12, 0.05, 5000, 1); }
      else if (kind === 'rail') { tone(1800, 200, 0.12, 'sawtooth', 0.035); }
      else if (kind === 'hole') tone(160, 60, 0.4, 'sine', 0.12);
      else if (kind === 'flame') noise(0.1, 0.05, 1500, 0.5);
      else if (kind === 'magic') tone(700, 1200, 0.09, 'sine', 0.06);
      else if (kind === 'shotgun') noise(0.09, 0.12, 2400);
      else if (kind === 'saber') noise(0.08, 0.07, 4000, 2);
      else if (kind === 'thump') tone(220, 90, 0.1, 'triangle', 0.1);
      else tone(1100, 600, 0.05, 'square', 0.035);
    },
    hit() { if (gap('hit', 45)) tone(320 + Math.random() * 60, 180, 0.04, 'triangle', 0.06); },
    kill() { if (gap('kill', 60)) tone(520, 260, 0.06, 'triangle', 0.07); },
    xp() { if (gap('xp', 55)) tone(1200 + Math.random() * 300, 1800, 0.05, 'sine', 0.045); },
    coin() { if (gap('coin', 70)) { tone(1320, 1320, 0.05, 'square', 0.03); tone(1760, 1760, 0.08, 'square', 0.03, 0.05); } },
    level() { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.12, 'triangle', 0.12, i * 0.07)); },
    evo() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f * 1.01, 0.16, 'triangle', 0.13, i * 0.06)); },
    pick() { tone(660, 990, 0.08, 'sine', 0.1); },
    heal() { tone(520, 1040, 0.22, 'sine', 0.1); },
    boom(big) { if (gap('boom', big ? 120 : 80)) noise(big ? 0.45 : 0.2, big ? 0.32 : 0.14, big ? 700 : 1200); },
    zap() { if (gap('zap', 90)) { noise(0.12, 0.1, 5000, 3); tone(1800, 300, 0.1, 'sawtooth', 0.03); } },
    hurt() { if (gap('hurt', 160)) tone(220, 110, 0.14, 'square', 0.07); },
    warn() { [0, 0.32, 0.64].forEach(t => tone(440, 330, 0.24, 'square', 0.07, t)); },
    door() { tone(330, 660, 0.2, 'triangle', 0.1); tone(495, 990, 0.25, 'triangle', 0.08, 0.08); },
    win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.12, i * 0.11)); },
    lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.98, 0.22, 'triangle', 0.1, i * 0.16)); },
    chest(r) { noise(0.25, 0.1, 900); tone(440, 880, 0.3, 'triangle', 0.08, 0.6); if (r >= 2) [784, 988, 1319].forEach((f, i) => tone(f, f, 0.18, 'sine', 0.1, 0.78 + i * 0.08)); },
    tick() { if (gap('tick', 60)) tone(1500, 1400, 0.03, 'square', 0.025); },
    jackpot() { [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.11, i * 0.07)); noise(0.3, 0.06, 6000, 1, 0.35); },
    fuse() { noise(0.5, 0.12, 2400, 1); [262, 392, 523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, f * 1.01, 0.2, i % 2 ? 'sine' : 'triangle', 0.12, 0.05 + i * 0.055)); },
    hidden() { [440, 554, 659, 880, 1109, 1319].forEach((f, i) => tone(f, f, 0.35, 'sine', 0.1, i * 0.09)); tone(220, 440, 0.8, 'triangle', 0.06); },
    frost() { if (gap('frost', 150)) { tone(2400, 1200, 0.18, 'sine', 0.05); tone(3200, 1800, 0.14, 'sine', 0.035, 0.04); } },
    star() { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, f, 0.1, 'square', 0.03, i * 0.05)); },
    goldy() { [988, 1319, 988, 1319].forEach((f, i) => tone(f, f, 0.08, 'square', 0.035, i * 0.09)); },
    combo(n) { const b = 523 * Math.pow(1.06, Math.min(12, Math.log2(Math.max(1, n / 50)) * 3)); [b, b * 1.25, b * 1.5].forEach((f, i) => tone(f, f, 0.1, 'triangle', 0.09, i * 0.06)); },
    great() { [659, 988, 1319, 1760].forEach((f, i) => tone(f, f * 1.01, 0.14, 'triangle', 0.11, i * 0.06)); noise(0.2, 0.05, 7000, 1, 0.2); },
    ui(op) { if (op === 'up' || op === 'tal' || op === 'tune') tone(660, 1320, 0.12, 'triangle', 0.09); else if (op === 'merge' || op === 'mergeAll') { tone(392, 784, 0.2, 'triangle', 0.1); tone(784, 1568, 0.25, 'sine', 0.08, 0.12); } else tone(600, 800, 0.05, 'sine', 0.05); },
  };
})();
