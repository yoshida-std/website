// あいつの「頭」（顔・目・帽子）を、体がどちらを向いても、カメラへ向け続ける小さな部品。
//   使い方: 毎フレーム、描く前に AitsuFace.update(aitsu, camera) を呼ぶ（aitsu は gltf.scene.children[0]、名前は「Aitsu」）。
//   - 体の向きがカメラから見て 95° までは、頭はカメラのほうを向く（目も見える）。
//   - 後ろ向き（150° より後ろ）では、頭は体といっしょに後ろを向く。目は 120° から消える（後ろ向きは、正面の反転）。
//   - 95°〜150° のあいだは、なめらかにつなぐ。
// three.js（r128）が先に読みこまれていること。
(function (g) {
  const FRONT_FULL = 95 * Math.PI / 180, BACK_FULL = 150 * Math.PI / 180, EYES_OFF = 120 * Math.PI / 180;
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const _cache = new WeakMap();
  const _f = new THREE.Vector3(), _c = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion();
  function update(root, camera) {
    let u = _cache.get(root);   // 部品の探しなおしをさけるための記憶（clone した体ごとに別）
    if (!u) _cache.set(root, u = {
      model: root.getObjectByName('model'), head: root.getObjectByName('head'),
      eyes: [root.getObjectByName('eyeL'), root.getObjectByName('eyeR')]
    });
    if (!u.model || !u.head) return 0;
    root.updateWorldMatrix(true, true); camera.updateWorldMatrix(true, false);
    u.model.matrixWorld.decompose(_p, _q, _c);                 // _p: 体の位置
    _f.set(0, 0, 1).applyQuaternion(_q); _f.y = 0;              // 体の前（水平）
    _c.setFromMatrixPosition(camera.matrixWorld).sub(_p); _c.y = 0; // 体からカメラへ（水平）
    if (_f.lengthSq() < 1e-8 || _c.lengthSq() < 1e-8) return 0;
    _f.normalize(); _c.normalize();
    const phi = Math.atan2(_f.z * _c.x - _f.x * _c.z, _f.x * _c.x + _f.z * _c.z); // 体の前 → カメラ（−π〜π）
    const a = Math.abs(phi);
    u.head.rotation.y = phi * (1 - sstep(FRONT_FULL, BACK_FULL, a));
    const show = a < EYES_OFF;
    for (const e of u.eyes) if (e) e.visible = show;
    return phi;
  }
  g.AitsuFace = { update };
})(window);
