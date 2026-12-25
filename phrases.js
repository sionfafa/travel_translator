/* ============================================================
   여행 필수 회화 7종 — 48문장
   백옥분(@baegogbun3) 님 피클 검수·보강본 반영 (2026-12-25)

   - 구조: [{ id, label, items: [{ ko, en, enPron, ja, jaRomaji, jaPron }] }]
   - 항목의 괄호 표현(예: "창가(복도)", "window (aisle)")은 화면에는 그대로
     보여 주고, TTS(읽어주기)에서는 app.js의 speak()가 괄호 안을 빼고 읽습니다.
   - 회화 내용을 수정할 때는 이 파일의 PHRASE_CATEGORIES만 교체하고
     sw.js의 CACHE_VERSION을 올려 주세요.
   ============================================================ */

const PHRASE_CATEGORIES = [
  {
    "id": "airport",
    "label": "공항",
    "items": [
      {
        "ko": "여권과 탑승권 여기 있습니다.",
        "en": "Here is my passport and boarding pass.",
        "enPron": "히어 이즈 마이 패스포트 앤드 보딩 패스.",
        "ja": "パスポートと搭乗券です。",
        "jaRomaji": "Pasupōto to tōjōken desu.",
        "jaPron": "파스포-토 토 토-죠-켄 데스."
      },
      {
        "ko": "체크인 카운터가 어디인가요?",
        "en": "Where is the check-in counter?",
        "enPron": "웨어 이즈 더 체크인 카운터?",
        "ja": "チェックインカウンターはどこですか？",
        "jaRomaji": "Chekkuin kauntā wa doko desu ka?",
        "jaPron": "쳇쿠인 카운타- 와 도코 데스카?"
      },
      {
        "ko": "탑승구까지 얼마나 걸리나요?",
        "en": "How long does it take to get to the gate?",
        "enPron": "하우 롱 더즈 잇 테이크 투 겟 투 더 게이트?",
        "ja": "搭乗口までどのくらいかかりますか？",
        "jaRomaji": "Tōjōguchi made donokurai kakarimasu ka?",
        "jaPron": "토-죠-구치 마데 도노쿠라이 카카리마스카?"
      },
      {
        "ko": "이 가방은 기내에 들고 탈 수 있나요?",
        "en": "Can I carry this bag on board?",
        "enPron": "캔 아이 캐리 디스 백 온 보드?",
        "ja": "このバッグは機内に持ち込めますか？",
        "jaRomaji": "Kono baggu wa kinai ni mochikomemasu ka?",
        "jaPron": "코노 밧구 와 키나이 니 모치코메마스카?"
      },
      {
        "ko": "창가(복도) 자리로 부탁합니다.",
        "en": "A window (aisle) seat, please.",
        "enPron": "어 윈도우 (아일) 시트, 플리즈.",
        "ja": "窓側（通路側）の席をお願いします。",
        "jaRomaji": "Madogawa (tsūrogawa) no seki o onegai shimasu.",
        "jaPron": "마도가와 (츠-로가와) 노 세키 오 오네가이시마스."
      },
      {
        "ko": "수하물 찾는 곳이 어디인가요?",
        "en": "Where is the baggage claim?",
        "enPron": "웨어 이즈 더 배기지 클레임?",
        "ja": "手荷物受取所はどこですか？",
        "jaRomaji": "Tenimotsu uketorijo wa doko desu ka?",
        "jaPron": "테니모츠 우케토리죠 와 도코 데스카?"
      },
      {
        "ko": "짐이 아직 안 나왔어요.",
        "en": "My luggage hasn't arrived yet.",
        "enPron": "마이 러기지 해즌트 어라이브드 옛.",
        "ja": "荷物がまだ届いていません。",
        "jaRomaji": "Nimotsu ga mada todoite imasen.",
        "jaPron": "니모츠 가 마다 토도이테 이마센."
      }
    ]
  },
  {
    "id": "transport",
    "label": "교통",
    "items": [
      {
        "ko": "이 주소로 가 주세요.",
        "en": "Please take me to this address.",
        "enPron": "플리즈 테이크 미 투 디스 어드레스.",
        "ja": "この住所までお願いします。",
        "jaRomaji": "Kono jūsho made onegai shimasu.",
        "jaPron": "코노 쥬-쇼 마데 오네가이시마스."
      },
      {
        "ko": "여기서 얼마나 걸리나요?",
        "en": "How long does it take from here?",
        "enPron": "하우 롱 더즈 잇 테이크 프롬 히어?",
        "ja": "ここからどのくらいかかりますか？",
        "jaRomaji": "Koko kara donokurai kakarimasu ka?",
        "jaPron": "코코 카라 도노쿠라이 카카리마스카?"
      },
      {
        "ko": "다음 역이 어디인가요?",
        "en": "What is the next station?",
        "enPron": "왓 이즈 더 넥스트 스테이션?",
        "ja": "次の駅はどこですか？",
        "jaRomaji": "Tsugi no eki wa doko desu ka?",
        "jaPron": "츠기 노 에키 와 도코 데스카?"
      },
      {
        "ko": "여기서 갈아타야 하나요?",
        "en": "Do I need to transfer here?",
        "enPron": "두 아이 니드 투 트랜스퍼 히어?",
        "ja": "ここで乗り換えますか？",
        "jaRomaji": "Koko de norikaemasu ka?",
        "jaPron": "코코 데 노리카에마스카?"
      },
      {
        "ko": "요금이 얼마인가요?",
        "en": "How much is the fare?",
        "enPron": "하우 머치 이즈 더 페어?",
        "ja": "料金はいくらですか？",
        "jaRomaji": "Ryōkin wa ikura desu ka?",
        "jaPron": "료-킨 와 이쿠라 데스카?"
      },
      {
        "ko": "여기서 세워 주세요.",
        "en": "Please stop here.",
        "enPron": "플리즈 스톱 히어.",
        "ja": "ここで降ろしてください。",
        "jaRomaji": "Koko de oroshite kudasai.",
        "jaPron": "코코 데 오로시테 쿠다사이."
      },
      {
        "ko": "영수증 부탁합니다.",
        "en": "Can I get a receipt, please?",
        "enPron": "캔 아이 겟 어 리시트, 플리즈?",
        "ja": "領収書をお願いします。",
        "jaRomaji": "Ryōshūsho o onegai shimasu.",
        "jaPron": "료-슈-쇼 오 오네가이시마스."
      }
    ]
  },
  {
    "id": "restaurant",
    "label": "식당",
    "items": [
      {
        "ko": "두 명 자리 있나요?",
        "en": "A table for two, please.",
        "enPron": "어 테이블 포 투, 플리즈.",
        "ja": "2名です。席はありますか？",
        "jaRomaji": "Ni-mei desu. Seki wa arimasu ka?",
        "jaPron": "니메이 데스. 세키 와 아리마스카?"
      },
      {
        "ko": "한국어(영어) 메뉴판 있나요?",
        "en": "Do you have a Korean (English) menu?",
        "enPron": "두 유 해브 어 코리안 (잉글리시) 메뉴?",
        "ja": "韓国語（英語）のメニューはありますか？",
        "jaRomaji": "Kankokugo (Eigo) no menyū wa arimasu ka?",
        "jaPron": "칸코쿠고 (에이고) 노 메뉴- 와 아리마스카?"
      },
      {
        "ko": "이거 추천해 주실 수 있나요?",
        "en": "What do you recommend?",
        "enPron": "왓 두 유 레커멘드?",
        "ja": "おすすめは何ですか？",
        "jaRomaji": "Osusume wa nan desu ka?",
        "jaPron": "오스스메 와 난 데스카?"
      },
      {
        "ko": "저는 견과류(갑각류) 알레르기가 있어요.",
        "en": "I have a nut (shellfish) allergy.",
        "enPron": "아이 해브 어 넛 (셸피시) 앨러지.",
        "ja": "ナッツ（甲殻類）のアレルギーがあります。",
        "jaRomaji": "Nattsu (kōkakurui) no arerugī ga arimasu.",
        "jaPron": "낫츠 (코-카쿠루이) 노 아레루기- 가 아리마스."
      },
      {
        "ko": "물 한 잔 더 주세요.",
        "en": "Can I have some more water, please?",
        "enPron": "캔 아이 해브 섬 모어 워터, 플리즈?",
        "ja": "お水をいただけますか？",
        "jaRomaji": "Omizu o itadakemasu ka?",
        "jaPron": "오미즈 오 이타다케마스카?"
      },
      {
        "ko": "계산 부탁합니다.",
        "en": "Check, please.",
        "enPron": "체크, 플리즈.",
        "ja": "お会計をお願いします。",
        "jaRomaji": "Okaikei o onegai shimasu.",
        "jaPron": "오카이케이 오 오네가이시마스."
      },
      {
        "ko": "포장할 수 있나요?",
        "en": "Can I get this to go?",
        "enPron": "캔 아이 겟 디스 투 고?",
        "ja": "テイクアウトできますか？",
        "jaRomaji": "Teikuauto dekimasu ka?",
        "jaPron": "테이쿠아우토 데키마스카?"
      }
    ]
  },
  {
    "id": "shopping",
    "label": "쇼핑",
    "items": [
      {
        "ko": "이거 얼마인가요?",
        "en": "How much is this?",
        "enPron": "하우 머치 이즈 디스?",
        "ja": "これはいくらですか？",
        "jaRomaji": "Kore wa ikura desu ka?",
        "jaPron": "코레 와 이쿠라 데스카?"
      },
      {
        "ko": "카드 결제 되나요?",
        "en": "Can I pay by card?",
        "enPron": "캔 아이 페이 바이 카드?",
        "ja": "カードで払えますか？",
        "jaRomaji": "Kādo de haraemasu ka?",
        "jaPron": "카-도 데 하라에마스카?"
      },
      {
        "ko": "면세(택스프리) 되나요?",
        "en": "Is tax-free shopping available?",
        "enPron": "이즈 택스프리 쇼핑 어베일러블?",
        "ja": "免税はできますか？",
        "jaRomaji": "Menzei wa dekimasu ka?",
        "jaPron": "멘제이 와 데키마스카?"
      },
      {
        "ko": "더 큰(작은) 사이즈 있나요?",
        "en": "Do you have a larger (smaller) size?",
        "enPron": "두 유 해브 어 라저 (스몰러) 사이즈?",
        "ja": "もう少し大きい（小さい）サイズはありますか？",
        "jaRomaji": "Mō sukoshi ōkii (chiisai) saizu wa arimasu ka?",
        "jaPron": "모- 스코시 오-키이 (치이사이) 사이즈 와 아리마스카?"
      },
      {
        "ko": "입어 봐도 될까요?",
        "en": "Can I try this on?",
        "enPron": "캔 아이 트라이 디스 온?",
        "ja": "試着してもいいですか？",
        "jaRomaji": "Shichaku shite mo ii desu ka?",
        "jaPron": "시챠쿠 시테모 이이 데스카?"
      },
      {
        "ko": "봉투 하나 주세요.",
        "en": "A bag, please.",
        "enPron": "어 백, 플리즈.",
        "ja": "袋をお願いします。",
        "jaRomaji": "Fukuro o onegai shimasu.",
        "jaPron": "후쿠로 오 오네가이시마스."
      },
      {
        "ko": "그냥 둘러보는 중이에요.",
        "en": "I'm just looking, thank you.",
        "enPron": "아임 저스트 루킹, 땡큐.",
        "ja": "見ているだけです。ありがとうございます。",
        "jaRomaji": "Mite iru dake desu. Arigatō gozaimasu.",
        "jaPron": "미테 이루 다케 데스. 아리가토- 고자이마스."
      }
    ]
  },
  {
    "id": "hotel",
    "label": "호텔",
    "items": [
      {
        "ko": "체크인(체크아웃) 부탁합니다.",
        "en": "I'd like to check in (check out), please.",
        "enPron": "아이드 라이크 투 체크인 (체크아웃), 플리즈.",
        "ja": "チェックイン（チェックアウト）をお願いします。",
        "jaRomaji": "Chekkuin (chekkuauto) o onegai shimasu.",
        "jaPron": "쳇쿠인 (쳇쿠아우토) 오 오네가이시마스."
      },
      {
        "ko": "체크인 전(후)에 짐을 맡길 수 있나요?",
        "en": "Can I store my luggage before check-in (after check-out)?",
        "enPron": "캔 아이 스토어 마이 러기지 비포 체크인 (애프터 체크아웃)?",
        "ja": "荷物を預かってもらえますか？",
        "jaRomaji": "Nimotsu o azukatte moraemasu ka?",
        "jaPron": "니모츠 오 아즈캇테 모라에마스카?"
      },
      {
        "ko": "와이파이 비밀번호가 뭐예요?",
        "en": "What is the Wi-Fi password?",
        "enPron": "왓 이즈 더 와이파이 패스워드?",
        "ja": "Wi-Fiのパスワードを教えてください。",
        "jaRomaji": "Waifai no pasuwādo o oshiete kudasai.",
        "jaPron": "와이파이 노 파스와-도 오 오시에테 쿠다사이."
      },
      {
        "ko": "조식은 몇 시부터 몇 시까지인가요?",
        "en": "What time is breakfast served?",
        "enPron": "왓 타임 이즈 브렉퍼스트 서브드?",
        "ja": "朝食は何時から何時までですか？",
        "jaRomaji": "Chōshoku wa nanji kara nanji made desu ka?",
        "jaPron": "쵸-쇼쿠 와 난지 카라 난지 마데 데스카?"
      },
      {
        "ko": "수건을 좀 더 주실 수 있나요?",
        "en": "Could I get some extra towels, please?",
        "enPron": "쿠드 아이 겟 섬 엑스트라 타월스, 플리즈?",
        "ja": "タオルをもう少しいただけますか？",
        "jaRomaji": "Taoru o mō sukoshi itadakemasu ka?",
        "jaPron": "타오루 오 모- 스코시 이타다케마스카?"
      },
      {
        "ko": "방에 열쇠를 두고 나왔어요.",
        "en": "I locked myself out of my room.",
        "enPron": "아이 록드 마이셀프 아웃 오브 마이 룸.",
        "ja": "鍵を部屋に置いたまま出ました。",
        "jaRomaji": "Kagi o heya ni oita mama demashita.",
        "jaPron": "카기 오 헤야 니 오이타 마마 데마시타."
      },
      {
        "ko": "택시를 불러 주실 수 있나요?",
        "en": "Could you call a taxi for me?",
        "enPron": "쿠드 유 콜 어 택시 포 미?",
        "ja": "タクシーを呼んでいただけますか？",
        "jaRomaji": "Takushī o yonde itadakemasu ka?",
        "jaPron": "타쿠시- 오 욘데 이타다케마스카?"
      }
    ]
  },
  {
    "id": "restroom",
    "label": "화장실",
    "items": [
      {
        "ko": "화장실이 어디에 있나요?",
        "en": "Where is the restroom?",
        "enPron": "웨어 이즈 더 레스트룸?",
        "ja": "トイレはどこですか？",
        "jaRomaji": "Toire wa doko desu ka?",
        "jaPron": "토이레 와 도코 데스카?"
      },
      {
        "ko": "여기 화장실을 써도 될까요?",
        "en": "May I use your restroom?",
        "enPron": "메이 아이 유즈 유어 레스트룸?",
        "ja": "トイレを借りてもいいですか？",
        "jaRomaji": "Toire o karite mo ii desu ka?",
        "jaPron": "토이레 오 카리테모 이이 데스카?"
      },
      {
        "ko": "화장실 비밀번호가 있나요?",
        "en": "Is there a code for the restroom?",
        "enPron": "이즈 데어 어 코드 포 더 레스트룸?",
        "ja": "トイレの暗証番号はありますか？",
        "jaRomaji": "Toire no anshō bangō wa arimasu ka?",
        "jaPron": "토이레 노 안쇼- 반고- 와 아리마스카?"
      },
      {
        "ko": "휴지가 떨어졌어요.",
        "en": "It's out of toilet paper.",
        "enPron": "잇츠 아웃 오브 토일렛 페이퍼.",
        "ja": "トイレットペーパーがありません。",
        "jaRomaji": "Toiretto pēpā ga arimasen.",
        "jaPron": "토이렛토 페-파- 가 아리마센."
      },
      {
        "ko": "수유실(기저귀 갈이대)이 어디 있나요?",
        "en": "Where is the baby changing room?",
        "enPron": "웨어 이즈 더 베이비 체인징 룸?",
        "ja": "授乳室（おむつ替え台）はどこですか？",
        "jaRomaji": "Junyūshitsu (omutsugaedai) wa doko desu ka?",
        "jaPron": "쥬뉴-시츠 (오무츠가에다이) 와 도코 데스카?"
      },
      {
        "ko": "장애인 화장실은 어디 있나요?",
        "en": "Where is the accessible restroom?",
        "enPron": "웨어 이즈 더 액세서블 레스트룸?",
        "ja": "多目的トイレはどこですか？",
        "jaRomaji": "Tamokuteki toire wa doko desu ka?",
        "jaPron": "타모쿠테키 토이레 와 도코 데스카?"
      }
    ]
  },
  {
    "id": "emergency",
    "label": "응급",
    "items": [
      {
        "ko": "도와주세요!",
        "en": "Please help me!",
        "enPron": "플리즈 헬프 미!",
        "ja": "助けてください！",
        "jaRomaji": "Tasukete kudasai!",
        "jaPron": "타스케테 쿠다사이!"
      },
      {
        "ko": "구급차(경찰)를 불러 주세요.",
        "en": "Please call an ambulance (the police).",
        "enPron": "플리즈 콜 언 앰뷸런스 (더 폴리스).",
        "ja": "救急車（警察）を呼んでください。",
        "jaRomaji": "Kyūkyūsha (keisatsu) o yonde kudasai.",
        "jaPron": "큐-큐-샤 (케이사츠) 오 욘데 쿠다사이."
      },
      {
        "ko": "가장 가까운 병원(약국)이 어디인가요?",
        "en": "Where is the nearest hospital (pharmacy)?",
        "enPron": "웨어 이즈 더 니어리스트 호스피털 (파머시)?",
        "ja": "一番近い病院（薬局）はどこですか？",
        "jaRomaji": "Ichiban chikai byōin (yakkyoku) wa doko desu ka?",
        "jaPron": "이치반 치카이 뵤-인 (얏쿄쿠) 와 도코 데스카?"
      },
      {
        "ko": "여권(지갑)을 잃어버렸어요.",
        "en": "I lost my passport (wallet).",
        "enPron": "아이 로스트 마이 패스포트 (월릿).",
        "ja": "パスポート（財布）をなくしました。",
        "jaRomaji": "Pasupōto (saifu) o nakushimashita.",
        "jaPron": "파스포-토 (사이후) 오 나쿠시마시타."
      },
      {
        "ko": "몸이 많이 아파요.",
        "en": "I feel very sick.",
        "enPron": "아이 필 베리 식.",
        "ja": "とても具合が悪いです。",
        "jaRomaji": "Totemo guai ga warui desu.",
        "jaPron": "토테모 구아이 가 와루이 데스."
      },
      {
        "ko": "한국 대사관에 연락하고 싶어요.",
        "en": "I'd like to contact the Korean Embassy.",
        "enPron": "아이드 라이크 투 콘택트 더 코리안 엠버시.",
        "ja": "韓国大使館に連絡したいです。",
        "jaRomaji": "Kankoku taishikan ni renraku shitai desu.",
        "jaPron": "칸코쿠 타이시칸 니 렌라쿠 시타이 데스."
      },
      {
        "ko": "통역이 필요합니다.",
        "en": "I need an interpreter.",
        "enPron": "아이 니드 언 인터프리터.",
        "ja": "通訳が必要です。",
        "jaRomaji": "Tsūyaku ga hitsuyō desu.",
        "jaPron": "츠-야쿠 가 히츠요- 데스."
      }
    ]
  }
];

if (typeof window !== 'undefined') window.PHRASE_CATEGORIES = PHRASE_CATEGORIES;
if (typeof module !== 'undefined' && module.exports) module.exports = PHRASE_CATEGORIES;
