あいつ 3Dモデル（2026-12-05 版）
==============================

ゲーム「あいつが走る！」の「あいつ」の3Dモデルです（glTF 2.0 / .glb）。
ページ: https://yoshida-std.github.io/website/portfolio/charip/aitsu/3d/

■ 利用条件
CC0 1.0（パブリックドメイン相当）。商用利用・改変・再配布・グッズ化・販売ができ、
連絡もクレジット表記も不要です。無保証・自己責任。くわしくは LICENSE.txt。
キャラクター「あいつ」は、よそおいさんのキャラクター（CC0）です。 https://yosooi.jp/aitsu/

■ 入っているもの
aitsu.glb             モデル本体（アニメ入り）
aitsu-face.js         頭をカメラへ向ける部品（Three.js r128 用）
GLTFLoader.js         glTF を読む部品（Three.js r128 用。three.min.js のあとに読む）
eye-normal.png        目の絵（ふつう）
eye-hurt-left.png     目の絵（やられ・左）
eye-hurt-right.png    目の絵（やられ・右）
prompt.txt            AI（Claude Code など）にゲームへ取り込ませる指示文
LICENSE.txt           利用条件
README.txt            このファイル

■ モデルの仕様
- 形式: glTF 2.0（バイナリ .glb）。単位なし。足もとが原点、上が +Y、体の前は +Z。高さは約62。
- いちばん外のノード「Aitsu」の中に「model」があり、その中が次の部品です。
    body                      体（下半分）
    limbs                     armL・armR（腕。肩が支点）と legL・legR（足。つけねが支点）
    head                      headSkin（顔）・hat（帽子）・eyeL・eyeR（目の板）
  左右は、正面から見た画面の左右です。
- 材質: 体・帽子は白（#f4f4f2、両面）。目は光の影響を受けない板で、絵を差しかえられます。
- アニメ（すべてくり返し）:
    run 走る（0.6秒） / idle 待つ（2.8秒） / jump ジャンプ中（1.0秒）
    hurt やられ（0.45秒） / goal ゴール（0.6秒）
  やられ顔の目は、アニメでは変わりません。hurt のときに eye-hurt-left.png / eye-hurt-right.png へ差しかえてください
  （texture.flipY = false にして、material.map を替える）。

■ 頭の向き（aitsu-face.js）
頭（head）は体と別の部品です。体の向きにかかわらず、頭（顔・帽子・目）はカメラのほうを向きます。
- 頭の形・帽子は、ゲームと同じに、少し右へ傾けた形が「正面」です。
- 体がカメラから約95°までは頭がカメラを向き、約150°より後ろは体と同じ向きになり、目は約120°で消えます。
- 使い方（毎フレーム、描く前に）:  AitsuFace.update(aitsu, camera);
Three.js 以外（Unity・Godot・Blender など）では、この動きは入っていません。head ノードの Y 回転を、
「体の前（+Z）とカメラの向きの水平なずれ」に合わせて、同じ考え方で回してください
（くわしい式は aitsu-face.js の中にあります）。

■ Three.js（r128）での最小の例
  <script src="three.min.js"></script>
  <script src="GLTFLoader.js"></script>
  <script src="aitsu-face.js"></script>
  <script>
    // scene・camera・renderer は用意してある前提。ファイルは http で配信して開く（file:// では読めません）
    let aitsu, mixer;
    new THREE.GLTFLoader().load('aitsu.glb', (g) => {
      scene.add(g.scene);
      aitsu = g.scene.children[0];
      mixer = new THREE.AnimationMixer(g.scene);
      mixer.clipAction(THREE.AnimationClip.findByName(g.animations, 'run')).play();
    });
    // 毎フレーム:  if (mixer) { mixer.update(dt); AitsuFace.update(aitsu, camera); }  renderer.render(scene, camera);
  </script>
  ライトは AmbientLight と DirectionalLight を置くときれいに見えます。
  ゲームと同じ明るさにするなら、AmbientLight(0xffffff, 0.7) と DirectionalLight(0xffffff, 0.62)（位置 (-400, 900, 700)）。

■ ゲームに取り込むとき
prompt.txt を AI に貼り、「やってほしいこと」の欄にゲームでの使い方を書いてください。

■ ほかのアプリで開くとき
Blender・Unity・Godot などは、.glb をそのまま読み込めます（Unity は glTF の読み込み部品が別に必要です）。
この配布物を、Three.js 以外で確かめてはいません。

ヨシダスタジオ  https://yoshida-std.github.io/website/portfolio/
