export const KNOWLEDGE_CATEGORIES = [
  "基础知识",
  "团战 SOP",
  "DPS 教学",
  "坦克教学",
  "治疗教学",
  "辅助教学",
  "Scout 教学",
  "武器专精",
] as const;

export type KnowledgeCategory = (typeof KNOWLEDGE_CATEGORIES)[number];

export type KnowledgeSection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  diagram?: "positioning";

  image?: {
    src: string;
    alt: string;
  };

  videoUrl?: string;

  note?: string;
};

export type KnowledgeArticle = {
  slug: string;
  title: string;
  category: KnowledgeCategory;
  pinned?: boolean;
  updatedAt?: string;
  sections: KnowledgeSection[];
};

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    slug: "zvz-sop",
    title: "團戰核心觀念 SOP",
    category: "团战 SOP",

    sections: [
      {
        title: "團戰核心觀念",
        paragraphs: [
          "團戰不是比誰先交技能，而是比誰能活下來打滿技能組、抓準對方真空期，並讓全隊在同一秒同拍落地",
        ],
      },

      {
        title: "1. 運用〈保命技能〉規避／削弱〈對方集火〉",

        paragraphs: [
          "原則：先靠〈調整站位〉省牌，再依威脅類型交技，避免無意義消耗 CD，確保活下來後仍能最大化〈技能組的效益〉",
        ],

        bullets: [
          "無敵幀｜完全規避判定 → 留給對方高爆發斬殺或關鍵大招落下的瞬間",
          "加最大生命｜拉高血線容錯 → 準備硬扛一波集火，或血線逼近斬殺線時",
          "加抗性／減傷｜降低承傷比例 → 吃傷害之前預判開啟（殘血才開效益大減）",
          "免強制位移｜維持陣型與輸出位 → 對方開團進場、準備拉人／擊飛拆陣的瞬間",
        ],

        note: "減傷與免位移屬於「前置型」保命，必須在被控或吃傷前就按；等血量見底或已經被拖進敵陣才交，只會白白浪費 CD",
      },

      {
        title: "2. 運用〈站位拉扯〉化解壓力，維持〈技能覆蓋率〉",

        paragraphs: [
          "拉扯不是無腦後跑，而是用進退走位逼對方空招或脫節，同時避免跑太遠導致輸出斷檔、補師奶不到人",
        ],

        bullets: [
          "拉扯方向鐵律：永遠朝向團隊的支援線拉扯，絕不往無人的外圍角落跑",
          "避免重疊站位：除了前後進退，也要微調左右角度，防止被對方範圍控場一次打包",
        ],
      },

      {
        title: "各職位站位重點差異",

        bullets: [
          "前排坦克（錨點：戰線）\n控制戰線彈性，卡在「能攔截、能回撤」的距離。對方前壓時用防開逼退，不把敵人直接放進後排臉上；前壓反打時也絕不超出補師治療半徑",

          "後排輸出（錨點：極限射程）\n卡在技能剛好能摸到目標的邊緣進退。與其他輸出拉開扇形角度避免重疊，確保對方開團最多只能摸到一兩人，其餘輸出能立刻反打",

          "補師／輔助（錨點：隊伍重心）\n慢半拍進場、快半拍後撤，絕對不吃第一波範圍控制，才能準時交出解控、減傷與治療。被貼臉時往我方防守坦克或有控制技的隊友身邊拉，讓隊友順手拆火",
        ],
      },

      {
        title: "3. 捕捉〈技能真空期〉，掌握〈反打時機〉",

        paragraphs: [
          "保命與拉扯的最終目的，是耗乾對方進攻資源後完成「守轉攻」。實戰盯緊對方三類核心資源：先手控制、核心爆發、團隊減傷／保命",
        ],

        bullets: [
          "對方開團空招／被防開打斷：立刻停止後撤，前排補控、輸出直接灌在對方脫節的前排身上",

          "對方集火打完但沒收掉人：對方進入〈技能真空期〉，補師穩住血線，輸出立刻前壓反灌逼牌或收頭",

          "對方開出團隊減傷／無敵：捏住爆發 1～2 秒持續壓迫走位，等減傷結束的瞬間再全數砸下",
        ],

        note: "反打看的是「技能狀態」不是血量。賺到擊殺或血量優勢就果斷收手重整，切忌無腦深追，把反打時機反手送給對方",
      },

      {
        title: "4. 嚴守〈陣型紀律〉與〈團隊同步〉",

        paragraphs: [
          "10 個人各自交出 100 分的技能，威力遠不如 10 個人在同 1 秒、對同一個點交出 80 分的技能",
        ],

        bullets: [
          "留在支援半徑內：脫離補師治療與前排防開範圍，再好的個人操作也會成為團隊破口",

          "控制與輸出同拍落地：嚴格對齊指揮倒數與集火點，不提早交招在無關目標上，避免真正集火時自己處於 CD",

          "進退節奏統一：喊進就同步壓上，喊退就果斷收手，拒絕撤退時貪刀或單獨繞路，避免隊伍被拉長切斷",
        ],

        note: "好陣型不是全部人黏在一起，而是「形散神聚」——人與人保持適當微距防打包，但移動方向、進退節奏與集火目標完全同步",
      },
    ],
  },

  {
    slug: "positioning",
    title: "ZvZ 站位圖",
    category: "基础知识",

    sections: [
      {
        title: "團戰站位示意圖",

        paragraphs: [
          "圖內是相對位子並非絕對站位，請自行理解",
          "有自己的理解且不會死、能打出來，都是好位子",
        ],

        diagram: "positioning",
      },
    ],
  },

  {
    slug: "scout-defensive-tank-guide",
    title: "防守坦與 Scout 須知",
    category: "Scout 教学",

    sections: [
      {
        title: "Scout 須知",

        note: "最好騎跑速 130% 以上坐騎，以免被抓雞或是對方主團抓",
      },

      {
        title: "Scout｜1. 自保",

        paragraphs: [
          "如果沒特殊需求，基本上都站在過圖點上，保持隨時可以過圖，或躲在領地內，有圈出現再去看就好",
          "不要在地圖上四處繞，以免增加自身風險",
        ],
      },

      {
        title: "Scout｜2. 報位",

        bullets: ["看到圈，判斷圈大小", "跟上，找車頭位置，準備回報"],
      },

      {
        title: "Scout｜3. 回報",

        paragraphs: ["一律以 N、W、S、E 方位回報"],

        bullets: [
          "哪張地圖",
          "哪間聯盟、哪間公會",
          "混亂等級（DE 多少）",
          "目前隊伍在地圖位置",
          "往地圖哪個方向走，或是停在哪個點（善用地形或地圖建築報點）",
        ],

        note: "報點範例：水橋 N 方向、坡上、領地 S 方向、地堡等",
      },

      {
        title: "Scout｜4. 找 BS 小技巧",

        bullets: [
          "一般大型 ZvZ Bomb Squad 約 5～10 人左右，或是起很高的單人 Bomb",
          "見到紅名先一個一個點 Y，快速查看配裝",
          "尋找敵方有無 Bomb Squad，回報敵方 BS 在我方主隊什麼方向，將情報報給主 CALL",
          "如果有 Bomb Squad，判斷自己是否有能力防守（例如時停無法防守墓鞋）。如果沒法，請其他能防的防坦去盯",
          "敵方 BS 下馬，BS 開小紅衣或刺客衣 → 馬上報給主 CALL → BS 啟動",
        ],
      },

      {
        title: "常見 Bomb Squad 配置",

        bullets: [
          "遠程：王劍、刺刀、長弓、穿霧",
          "近戰：鐮刀",
          "單人：地獄火、光鳥、冰河",
          "特別 Bomb Squad：圍城弩、時停隕石",
        ],
      },

      {
        title: "防守坦須知｜1. 發現",

        paragraphs: [
          "看到地圖上出現圈，自發性地在 TS 溝通，主動上馬去探查情報，跟上對方部隊車頭",
        ],
      },

      {
        title: "防守坦須知｜2. 回報",

        bullets: [
          "哪間聯盟、哪間公會",
          "混亂等級（DE 多少）",
          "目前隊伍在地圖位置",
          "往地圖哪個方向走，或是停在哪個點（善用地形或地圖建築報點）",
          "是否有下馬、在哪下馬、OC 了嗎？",
        ],

        paragraphs: ["報點範例：水橋 N 方向、坡上、領地 S 方向、地堡等"],

        note: "緊急情況時可搶麥，一定要在 DC 回報給主 CALL 知道",
      },
    ],
  },
];

export function getKnowledgeArticle(slug: string) {
  return KNOWLEDGE_ARTICLES.find((article) => article.slug === slug);
}
