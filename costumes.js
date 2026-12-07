// 衣装の追加・表示文言の変更はここで行います。
const COSTUMES = [
  {
    "id": 1,
    "name": "文化祭-吸血鬼",
    "detail": "eeo Cafe",
    "normal": "assets/normal/01_normal.png",
    "gnosia": "assets/gnosia/16_gnosia.png"
  },
  {
    "id": 2,
    "name": "スーツ",
    "detail": "東京タワーコラボ",
    "normal": "assets/normal/02_normal.png",
    "gnosia": "assets/gnosia/18_gnosia.png"
  },
  {
    "id": 3,
    "name": "人狼衣装",
    "detail": "タワーレコードポップアップ",
    "normal": "assets/normal/03_normal.png",
    "gnosia": "assets/gnosia/11_gnosia.png"
  },
  {
    "id": 4,
    "name": "軍服",
    "detail": "アニメイトウィンターフェア2026",
    "normal": "assets/normal/04_normal.png",
    "gnosia": "assets/gnosia/12_gnosia.png"
  },
  {
    "id": 5,
    "name": "Dr.沙明",
    "detail": "COCOLLABO",
    "normal": "assets/normal/05_normal.png",
    "gnosia": "assets/gnosia/02_gnosia.png"
  },
  {
    "id": 6,
    "name": "猫耳宇宙服",
    "detail": "まねきねこコラボ",
    "normal": "assets/normal/06_normal.png",
    "gnosia": "assets/gnosia/03_gnosia.png"
  },
  {
    "id": 7,
    "name": "ベレー帽",
    "detail": "11月開催Favoteria",
    "normal": "assets/normal/07_normal.png",
    "gnosia": "assets/gnosia/09_gnosia.png"
  },
  {
    "id": 8,
    "name": "執事衣装",
    "detail": "11月開催Favoteria",
    "normal": "assets/normal/08_normal.png",
    "gnosia": "assets/gnosia/17_gnosia.png"
  },
  {
    "id": 9,
    "name": "ウサ耳",
    "detail": "6月開催Favoteria",
    "normal": "assets/normal/09_normal.png",
    "gnosia": "assets/gnosia/01_gnosia.png"
  },
  {
    "id": 10,
    "name": "文化祭 バンド衣装",
    "detail": "eeo Cafe",
    "normal": "assets/normal/10_normal.png",
    "gnosia": "assets/gnosia/07_gnosia.png"
  },
  {
    "id": 11,
    "name": "いつもの服",
    "detail": "",
    "normal": "assets/normal/11_normal.png",
    "gnosia": "assets/gnosia/05_gnosia.png"
  },
  {
    "id": 12,
    "name": "猫耳",
    "detail": "ナンジャタウン",
    "normal": "assets/normal/12_normal.png",
    "gnosia": "assets/gnosia/04_gnosia.png"
  },
  {
    "id": 13,
    "name": "デニム衣装",
    "detail": "namcoコラボ",
    "normal": "assets/normal/13_normal.png",
    "gnosia": "assets/gnosia/13_gnosia.png"
  },
  {
    "id": 14,
    "name": "サンタ帽",
    "detail": "PRIROLL",
    "normal": "assets/normal/14_normal.png",
    "gnosia": "assets/gnosia/10_gnosia.png"
  },
  {
    "id": 15,
    "name": "ウェイター2",
    "detail": "コラボカフェ本舗LOOP3",
    "normal": "assets/normal/15_normal.png",
    "gnosia": "assets/gnosia/14_gnosia.png"
  },
  {
    "id": 16,
    "name": "ウェイター",
    "detail": "コラボカフェ本舗LOOP2",
    "normal": "assets/normal/16_normal.png",
    "gnosia": "assets/gnosia/15_gnosia.png"
  },
  {
    "id": 17,
    "name": "着物",
    "detail": "カラオケの鉄人コラボ",
    "normal": "assets/normal/17_normal.png",
    "gnosia": "assets/gnosia/06_gnosia.png"
  },
  {
    "id": 18,
    "name": "白×花の衣装",
    "detail": "ggMART",
    "normal": "assets/normal/18_normal.png",
    "gnosia": "assets/gnosia/08_gnosia.png"
  }
];

const SECRET_COSTUME = {id:19,name:"上裸",detail:"シークレット衣装",normal:"assets/normal/19_normal.png",secret:"assets/normal/19_normal.png"};
