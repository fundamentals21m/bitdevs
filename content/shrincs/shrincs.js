// Signature-size calculator for /content/shrincs.
// Draft sizes follow shrincs-bip@ab78e53 constants:
//   stateful(depth) = 1 (indicator) + 16 (R) + ceil(min(depth, 64) / 8) (leaf index)
//                     + 2 (WOTS+C counter) + 512 (32 chains x 16 B) + 16 * depth
//   In UXMSS the q-th signature uses the leaf at depth q, except the last two leaves
//   share depth 255, so q = 256 has the same size as q = 255.
// The Dec 2025 line is the original post's formula 292 + 16q + 16 (no stateless cap applied).
(function () {
  const slider = document.getElementById('q');
  if (!slider) return;
  const MAX = 7856; // bar scale: SLH-DSA-SHA2-128s
  const fmt = n => n.toLocaleString('en-US') + ' B';
  const draft = q => {
    const depth = Math.min(q, 255);
    return 1 + 16 + Math.ceil(Math.min(depth, 64) / 8) + 2 + 512 + 16 * depth;
  };
  const original = q => 292 + 16 * q + 16;
  const set = (id, bar, n) => {
    document.getElementById(id).textContent = fmt(n);
    document.getElementById(bar).style.width = Math.min(100, n / MAX * 100).toFixed(2) + '%';
  };
  function update() {
    const q = Number(slider.value);
    document.getElementById('qv').textContent = q;
    set('n-sf', 'b-sf', draft(q));
    set('n-orig', 'b-orig', original(q));
  }
  slider.addEventListener('input', update);
  update();
})();
