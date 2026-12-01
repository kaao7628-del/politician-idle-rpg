import { OwnedHero } from '../types/game';

export const TOWN_TAP_DAILY_CAP = 20;

export type BondCategory = 'HISTORY' | 'RIVAL' | 'MEME' | 'ASSEMBLY' | 'YEOUIDO';

export interface BondStatBonus {
  atkPct?: number;
  hpPct?: number;
  critDmgPct?: number;
  critRatePct?: number;
  goldPct?: number;
  expPct?: number;
  skillDmgPct?: number;
  aspdPct?: number;
}

export interface BondDialogueLine {
  speakerId: string;
  text: string;
  mood: '활짝' | '격노' | '당황' | '능글' | '진지' | '환호';
}

export interface BondStoryDef {
  id: string;
  title: string;
  subtitle: string;
  category: BondCategory;
  heroIds: string[];
  bonuses: BondStatBonus;
  bonusLabel: string;
  reward: {
    dia?: number;
    dice?: number;
  };
  skit: BondDialogueLine[];
}

export const BOND_CATEGORY_META: Record<
  BondCategory,
  { label: string; badgeClass: string }
> = {
  HISTORY: {
    label: '역사 비화',
    badgeClass: 'bg-gold-500/20 text-gold-200 border-gold-400/60',
  },
  RIVAL: {
    label: '정계 라이벌',
    badgeClass: 'bg-dan-500/20 text-dan-300 border-dan-400/60',
  },
  MEME: {
    label: '밈스타 연합',
    badgeClass: 'bg-purple-500/20 text-purple-200 border-purple-400/60',
  },
  ASSEMBLY: {
    label: '국회 전설',
    badgeClass: 'bg-patina-700/30 text-patina-200 border-patina-400/60',
  },
  YEOUIDO: {
    label: '여의도 일상',
    badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/60',
  },
};

export const BOND_STORIES: BondStoryDef[] = [
  {
    id: 'yeouido_newbie_bootcamp',
    title: '국회 초선 생존기',
    subtitle: '초선 인턴 × 보급관 × 대변인 × 유튜브 논객',
    category: 'YEOUIDO',
    heroIds: ['rookie_mp', 'special_fund_clerk', 'chief_spokesperson', 'youtube_pundit'],
    bonuses: { atkPct: 10, hpPct: 10, goldPct: 10 },
    bonusLabel: '공격력 +10% · 체력 +10% · 세비 +10%',
    reward: { dia: 1500, dice: 3 },
    skit: [
      {
        speakerId: 'rookie_mp',
        text: '선배님! 첫 등원인데 의사봉 휘두르는 법보다 영수증 처리부터 배워야 하나요?',
        mood: '당황',
      },
      {
        speakerId: 'special_fund_clerk',
        text: '어허, 신입. 여의도 제1원칙은 영수증은 기억에서, 특활비는 서랍에서 찾는 거란다.',
        mood: '능글',
      },
      {
        speakerId: 'chief_spokesperson',
        text: '방금 발언에 대해 우리 당은 깊은 유감을 표하며, 오해가 없길 바랍니다.',
        mood: '진지',
      },
      {
        speakerId: 'youtube_pundit',
        text: '여러분 보셨죠?! 방금 단독 입수했습니다! 슈퍼챗 쏘시면 2부 썰 바로 풉니다!',
        mood: '환호',
      },
    ],
  },
  {
    id: 'bongha_to_pyeongsan',
    title: '봉하에서 평산까지',
    subtitle: '노무현 × 문재인',
    category: 'HISTORY',
    heroIds: ['roh_mh', 'moon_ji'],
    bonuses: { atkPct: 15, skillDmgPct: 20 },
    bonusLabel: '공격력 +15% · 궁극기 +20%',
    reward: { dia: 3000, dice: 5 },
    skit: [
      {
        speakerId: 'roh_mh',
        text: '문 실장! 여기 여의도 무한대전이라는데, 우리도 기타 한 대 메고 한판 시원하게 붙어볼까?',
        mood: '활짝',
      },
      {
        speakerId: 'moon_ji',
        text: '대통령님, 출전 전에 제가 정리해 온 A4 용지 3장부터 차분히 읽고 나가시지요.',
        mood: '진지',
      },
      {
        speakerId: 'roh_mh',
        text: '야~ 기분 좋다! 근데 싸움터에 A4 용지를 들고 오면 적이 기다려주나? 그냥 사자후로 밀자고!',
        mood: '환호',
      },
      {
        speakerId: 'moon_ji',
        text: '알겠습니다. 대신 전투 끝나고 평산책방에 들러 차 한잔 하시죠. 사람이 먼저니까요.',
        mood: '활짝',
      },
    ],
  },
  {
    id: 'prosecutor_breakup',
    title: '검찰 선후배 결별기',
    subtitle: '윤석열 × 한동훈',
    category: 'RIVAL',
    heroIds: ['prosecutor_boss', 'han_dh'],
    bonuses: { atkPct: 15, critDmgPct: 25 },
    bonusLabel: '공격력 +15% · 치명 피해 +25%',
    reward: { dia: 3000, dice: 5 },
    skit: [
      {
        speakerId: 'prosecutor_boss',
        text: '야 동훈아! 오랜만에 보스 잡고 회식이나 하자. 내가 황금비율 폭탄주 말아놨어!',
        mood: '활짝',
      },
      {
        speakerId: 'han_dh',
        text: '선배님, 저는 제로콜라만 마신다는 점, 이미 여러 차례 말씀드리지 않았습니까?',
        mood: '능글',
      },
      {
        speakerId: 'prosecutor_boss',
        text: '뭐?! 어퍼컷 맛 좀 볼래? 특수부 시절에는 90도 폴더 인사 잘만 하더니!',
        mood: '격노',
      },
      {
        speakerId: 'han_dh',
        text: '그 질문에는 제가 반문하겠습니다. 지금 제로콜라가 죄입니까? 자, 보스나 잡으러 가시죠.',
        mood: '진지',
      },
    ],
  },
  {
    id: 'kfa_hearing_trio',
    title: '축협 3대장 청문회',
    subtitle: '홍명보 × 클린스만 × 정몽규',
    category: 'MEME',
    heroIds: ['hong_mb', 'klinsmann', 'chung_mg'],
    bonuses: { hpPct: 15, goldPct: 15 },
    bonusLabel: '체력 +15% · 세비 +15%',
    reward: { dia: 2500, dice: 4 },
    skit: [
      {
        speakerId: 'chung_mg',
        text: '여러분, 오해입니다. 이번 덱 편성도 절차적 정당성을 거쳐 4선 연임급으로 완성했습니다.',
        mood: '진지',
      },
      {
        speakerId: 'hong_mb',
        text: '맞습니다. 어제 밤에 집 앞 빵집에서 잠깐 뵙고 의리로 합류하기로 결단했습니다.',
        mood: '능글',
      },
      {
        speakerId: 'klinsmann',
        text: '하하하! 다들 왜 그렇게 심각해요? 저는 캘리포니아에서 줌으로 응원할게요! 스마일~!',
        mood: '활짝',
      },
      {
        speakerId: 'chung_mg',
        text: '이 감동적인 과정을 곧 책으로 출간하겠습니다. 5점 만점에 4.5점은 주실 거죠?',
        mood: '능글',
      },
    ],
  },
  {
    id: 'baekbeom_special_corps',
    title: '백범과 역사의 특무단',
    subtitle: '김구 × 이순신 × 세종대왕 × 광개토대왕',
    category: 'HISTORY',
    heroIds: ['kim_gu', 'yi_ss', 'sejong', 'gwanggaeto'],
    bonuses: { atkPct: 20, hpPct: 20, critDmgPct: 30 },
    bonusLabel: '공격력 +20% · 체력 +20% · 치명 피해 +30%',
    reward: { dia: 5000, dice: 8 },
    skit: [
      {
        speakerId: 'sejong',
        text: '여의도라 하는 곳이 밤낮없이 소란하구나. 과인이 훈민정음 메테오로 말귀부터 틔워주마.',
        mood: '진지',
      },
      {
        speakerId: 'yi_ss',
        text: '전하, 신에게는 아직 12척의 거북선과 10인 풀덱이 남아 있사옵니다. 전열은 맡겨주소서.',
        mood: '진지',
      },
      {
        speakerId: 'gwanggaeto',
        text: '수비는 장군께 맡기겠소! 나는 여의도를 넘어 만주벌판 스테이지 1000까지 직진한다!',
        mood: '환호',
      },
      {
        speakerId: 'kim_gu',
        text: '허허, 무력도 좋지만 우리가 꿈꾸는 나라는 아름다운 문화강국이라오. 자, 함께 출정합시다!',
        mood: '활짝',
      },
    ],
  },
  {
    id: 'matdai_meme_alliance',
    title: '맞다이 밈스타 연합',
    subtitle: '민희진 × 과즙세연 × 럭키비키',
    category: 'MEME',
    heroIds: ['min_hj', 'gwajeup_sy', 'lucky_vicky'],
    bonuses: { critRatePct: 6, aspdPct: 10 },
    bonusLabel: '치명 확률 +6% · 공격 속도 +10%',
    reward: { dia: 2500, dice: 4 },
    skit: [
      {
        speakerId: 'min_hj',
        text: '아니 개저씨 보스들아, 들어올 거면 파란 볼캡 쓰고 정면으로 맞다이로 들어와!',
        mood: '격노',
      },
      {
        speakerId: 'gwajeup_sy',
        text: '언니 진정해요~ 카메라 플래시 터지는데 일단 횡단보도 포즈부터 잡고 가야죠!',
        mood: '활짝',
      },
      {
        speakerId: 'lucky_vicky',
        text: '보스 패턴이 너무 아프다구? 오히려 내 무적 스킬 쿨타임 딱 맞춰준 거네? 완전 럭키비키잖아!',
        mood: '환호',
      },
      {
        speakerId: 'min_hj',
        text: '...어? 원영적 사고 그거 은근히 멘탈 방어에 좋은데? 오늘 기자회견도 럭키비키로 간다!',
        mood: '능글',
      },
    ],
  },
  {
    id: 'baek_sugar_hell',
    title: '백종원의 설탕 지옥',
    subtitle: '백종원 × 오은영 × 쯔양',
    category: 'MEME',
    heroIds: ['baek_jw', 'oh_ey', 'tzuyang'],
    bonuses: { hpPct: 18, expPct: 15 },
    bonusLabel: '체력 +18% · 지지율 +15%',
    reward: { dia: 2500, dice: 4 },
    skit: [
      {
        speakerId: 'baek_jw',
        text: '이 집 여의도 회식 메뉴, 보니까 기본기가 안 돼 있어유! 설탕 종이컵으로 세 컵만 부어봐유!',
        mood: '활짝',
      },
      {
        speakerId: 'oh_ey',
        text: '대표님, 잠깐 멈춰보세요. 지금 설탕을 계속 붓는 행동은 내면의 인정 욕구 신호예요.',
        mood: '진지',
      },
      {
        speakerId: 'tzuyang',
        text: '어머, 박사님 말씀하시는 사이에 제가 방금 소곱창 40인분이랑 설탕 떡볶이 다 먹어버렸어요!',
        mood: '환호',
      },
      {
        speakerId: 'baek_jw',
        text: '워매! 쯔양 씨가 저렇게 잘 먹으면 장사 대박이지유! 오 박사님, 처방전 대신 앞치마 입으셔유!',
        mood: '활짝',
      },
    ],
  },
  {
    id: 'streamer_2400_rescue',
    title: '2400선 인방 구원단',
    subtitle: '랄로 × 침착맨 × 김계란 × 대상혁',
    category: 'MEME',
    heroIds: ['ralo_coin', 'chimchakman', 'kim_egg', 'faker_goat'],
    bonuses: { atkPct: 15, critDmgPct: 30 },
    bonusLabel: '공격력 +15% · 치명 피해 +30%',
    reward: { dia: 3000, dice: 5 },
    skit: [
      {
        speakerId: 'ralo_coin',
        text: '2400선 깨졌다아악!! 내 세비 풀롱 쳤는데 구조대 언제 오냐고!!',
        mood: '격노',
      },
      {
        speakerId: 'chimchakman',
        text: '어쩔티비~ 삼국지에서도 관도대전 때 원소가 풀롱 쳤다가 청산당했거든요. 킹받죠?',
        mood: '능글',
      },
      {
        speakerId: 'kim_egg',
        text: '정신 차리세요! 차트 볼 시간에 스쿼트 100개! 3대 600 찍으면 손절도 안 떨립니다!',
        mood: '진지',
      },
      {
        speakerId: 'faker_goat',
        text: '동요하지 마세요. 모든 차트와 모든 스테이지의 길은 결국 저를 통합니다.',
        mood: '진지',
      },
    ],
  },
  {
    id: 'four_presidents_summit',
    title: '여의도 4대 대통령 회동',
    subtitle: '박정희 × 김대중 × 김영삼 × 이명박',
    category: 'HISTORY',
    heroIds: ['park_jh', 'kim_dj', 'kim_ys', 'lee_mb'],
    bonuses: { atkPct: 20, goldPct: 20 },
    bonusLabel: '공격력 +20% · 세비 +20%',
    reward: { dia: 4500, dice: 7 },
    skit: [
      {
        speakerId: 'park_jh',
        text: '자, 이 게임 스테이지 도로망부터 확 뚫어야지. 경부고속도로처럼 직선으로 밀어붙여!',
        mood: '진지',
      },
      {
        speakerId: 'kim_ys',
        text: '닭의 목을 비틀어도 새벽은 온다! 개혁의 철퇴로 적 보스 기강부터 확 잡아뿌자!',
        mood: '격노',
      },
      {
        speakerId: 'kim_dj',
        text: '너무 강공만 고집 마십시오. 햇볕처럼 따뜻한 버프로 아군을 감싸야 승산이 큽니다.',
        mood: '활짝',
      },
      {
        speakerId: 'lee_mb',
        text: '다들 말씀이 좋으신데, 제가 해봐서 압니다. 일단 4대강 불도저에 녹조 라떼 한 잔 돌립시다!',
        mood: '능글',
      },
    ],
  },
  {
    id: 'assembly_legend_props',
    title: '국회 전설의 소품전',
    subtitle: '나경원 × 강기갑 × 김무성 × 박근혜',
    category: 'ASSEMBLY',
    heroIds: ['na_kw', 'kang_kg', 'kim_ms', 'park_gh'],
    bonuses: { skillDmgPct: 25, hpPct: 12 },
    bonusLabel: '궁극기 +25% · 체력 +12%',
    reward: { dia: 2500, dice: 4 },
    skit: [
      {
        speakerId: 'na_kw',
        text: '본회의장 문이 잠겨 있다고요? 걱정 마세요, 제 빠루 하나면 어떤 보스 방패도 열립니다.',
        mood: '진지',
      },
      {
        speakerId: 'kang_kg',
        text: '하하! 문 따느라 고생하실 필요 없소! 무중력 공중부양으로 단상 위를 뛰어넘으면 그만이오!',
        mood: '환호',
      },
      {
        speakerId: 'kim_ms',
        text: '장비는 가볍게 챙겨야지. 자, 내 캐리어는 안 보고도 정확히 보좌관한테 노룩패스!',
        mood: '능글',
      },
      {
        speakerId: 'park_gh',
        text: '우주의 기운을 모아 수첩에 적어두었습니다. 정말 간절히 원하면 전설이 뜰 것입니다.',
        mood: '활짝',
      },
    ],
  },
  {
    id: 'yeouido_alba_strike',
    title: '여의도 알바 총파업',
    subtitle: '편돌이 × 폭주 라이더 × 9호선 출근러 × 붕어빵 사장님',
    category: 'YEOUIDO',
    heroIds: ['convenience_alba', 'delivery_rider', 'line9_commuter', 'bungeoppang_vendor'],
    bonuses: { goldPct: 20, expPct: 20 },
    bonusLabel: '세비 +20% · 지지율 +20%',
    reward: { dia: 1500, dice: 3 },
    skit: [
      {
        speakerId: 'line9_commuter',
        text: '혼잡도 230% 급행열차 뚫고 국회의사당역 내렸더니... 벌써 야근 각이네요.',
        mood: '당황',
      },
      {
        speakerId: 'convenience_alba',
        text: '손님 힘내세요. 자정 지나면 폐기 삼각김밥이랑 핫식스 제가 몰래 빼놓을게요.',
        mood: '활짝',
      },
      {
        speakerId: 'delivery_rider',
        text: '의원회관 야식 치킨 단건배달 3분 컷! 길 비키세요, 지금 피크타임이라 바쁩니다!',
        mood: '환호',
      },
      {
        speakerId: 'bungeoppang_vendor',
        text: '자자, 팥붕이냐 슈붕이냐 싸우지들 말고 하나씩 먹어! 여의도 민심은 따끈한 붕어빵에서 나와!',
        mood: '활짝',
      },
    ],
  },
  {
    id: 'shield_and_icebreaker',
    title: '방탄과 쇄빙선의 동맹',
    subtitle: '이재명 × 조국 × 정청래',
    category: 'RIVAL',
    heroIds: ['bulletproof_leader', 'cho_gk', 'jung_cr'],
    bonuses: { hpPct: 18, skillDmgPct: 18 },
    bonusLabel: '체력 +18% · 궁극기 +18%',
    reward: { dia: 3000, dice: 5 },
    skit: [
      {
        speakerId: 'bulletproof_leader',
        text: '전열 방탄막 전개 완료했습니다. 기본사회 힐량까지 돌리면 보스 폭딜도 끄떡없습니다.',
        mood: '진지',
      },
      {
        speakerId: 'cho_gk',
        text: '3년은 너무 깁니다. 이 스테이지 보스도 3초 안에 쇄빙선으로 뚫고 지나가겠습니다.',
        mood: '능글',
      },
      {
        speakerId: 'jung_cr',
        text: '잠깐! 저쪽 보스가 회의 진행을 방해하고 있습니다! 10분간 즉시 퇴장을 명합니다!',
        mood: '격노',
      },
      {
        speakerId: 'bulletproof_leader',
        text: '허허, 정 위원장님 퇴장 카드가 제일 센 것 같은데요? 그대로 밀어붙입시다!',
        mood: '활짝',
      },
    ],
  },
  {
    id: 'straight_talk_debate',
    title: '100분 토론 팩폭 대전',
    subtitle: '홍준표 × 이준석 × 유시민 × 안철수',
    category: 'RIVAL',
    heroIds: ['hong_jp', 'lee_js', 'yoo_sm', 'ahn_cs'],
    bonuses: { critRatePct: 5, critDmgPct: 25 },
    bonusLabel: '치명 확률 +5% · 치명 피해 +25%',
    reward: { dia: 3000, dice: 5 },
    skit: [
      {
        speakerId: 'hong_jp',
        text: '어이 젊은 친구, 따릉이 타고 다니면서 훈수 두지 말고 화력이나 제대로 쏴봐라! 무야홍!',
        mood: '격노',
      },
      {
        speakerId: 'lee_js',
        text: '대표님, 데이터 기반으로 말씀드리면 지금 제 DPS가 전 분기 대비 38% 높게 나옵니다.',
        mood: '능글',
      },
      {
        speakerId: 'yoo_sm',
        text: '두 분 논리에 중대한 오류가 있습니다. 지금 딜사이클이 아니라 시너지 구조부터 봐야죠.',
        mood: '진지',
      },
      {
        speakerId: 'ahn_cs',
        text: '저기... 잠깐만요! 그럼 지금 제가 여기 덱의 아바타라는 말씀이십니까?!',
        mood: '당황',
      },
    ],
  },
  {
    id: 'mz_yeouido_nightlife',
    title: 'MZ 여의도 퇴근 챌린지',
    subtitle: '이영지 × 주현영 × 한강 고양이 × 마라탕후루',
    category: 'YEOUIDO',
    heroIds: ['lee_yj', 'joo_hy', 'frozen_cat', 'maratang_girl'],
    bonuses: { aspdPct: 12, expPct: 15 },
    bonusLabel: '공격 속도 +12% · 지지율 +15%',
    reward: { dia: 2000, dice: 4 },
    skit: [
      {
        speakerId: 'lee_yj',
        text: '여러분!! 오늘 국감 끝났으니까 광장 텐션 끝까지 올려!! 목청 터지게 가보자고!!',
        mood: '환호',
      },
      {
        speakerId: 'joo_hy',
        text: '아, 네! 안녕하십니까! 방금 에어팟으로 들었는데요, 혹시 퇴근 후 2차 계획은 어떻게...!',
        mood: '당황',
      },
      {
        speakerId: 'frozen_cat',
        text: '속보입니다. 꽁꽁 얼어붙은 한강 위로 퇴근하는 직장인들이 걸어 다니고 있습니다. 둠칫!',
        mood: '능글',
      },
      {
        speakerId: 'maratang_girl',
        text: '선배~! 보스 다 잡았으니까 마라탕 사주세요! 그럼 제가 탕후루까지 풀코스로 쏠게요!',
        mood: '활짝',
      },
    ],
  },
];

export const BOND_STORY_MAP: Record<string, BondStoryDef> = Object.fromEntries(
  BOND_STORIES.map((b) => [b.id, b])
);

export function isBondUnlocked(
  bond: BondStoryDef,
  ownedHeroes: Record<string, OwnedHero>
): boolean {
  return bond.heroIds.every((id) => Boolean(ownedHeroes[id]));
}

export function countClaimableBonds(
  ownedHeroes: Record<string, OwnedHero>,
  claimedBonds: string[] = []
): number {
  const claimedSet = new Set(claimedBonds);
  return BOND_STORIES.filter(
    (b) => !claimedSet.has(b.id) && isBondUnlocked(b, ownedHeroes)
  ).length;
}

export function computeBondBonuses(
  claimedBonds: string[] = []
): Required<BondStatBonus> {
  const acc: Required<BondStatBonus> = {
    atkPct: 0,
    hpPct: 0,
    critDmgPct: 0,
    critRatePct: 0,
    goldPct: 0,
    expPct: 0,
    skillDmgPct: 0,
    aspdPct: 0,
  };
  const seen = new Set<string>();
  for (const id of claimedBonds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const bond = BOND_STORY_MAP[id];
    if (!bond) continue;
    acc.atkPct += bond.bonuses.atkPct ?? 0;
    acc.hpPct += bond.bonuses.hpPct ?? 0;
    acc.critDmgPct += bond.bonuses.critDmgPct ?? 0;
    acc.critRatePct += bond.bonuses.critRatePct ?? 0;
    acc.goldPct += bond.bonuses.goldPct ?? 0;
    acc.expPct += bond.bonuses.expPct ?? 0;
    acc.skillDmgPct += bond.bonuses.skillDmgPct ?? 0;
    acc.aspdPct += bond.bonuses.aspdPct ?? 0;
  }
  return acc;
}
