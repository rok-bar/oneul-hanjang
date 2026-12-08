/* 오늘한장 — 활동별 안내 페이지와 사이트맵을 만든다.
   site/index.html 을 바탕으로 site/<slug>/index.html 13개와 site/sitemap.xml 을 쓴다.
   만든 파일은 저장소에 올리지 않고(.gitignore) 배포할 때마다 새로 만든다.
   실행: node tools/build-pages.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const SITE = path.join(__dirname, '..', 'site');
const BASE = 'https://rok-bar.github.io/oneul-hanjang/';
const NOTE = '오늘한장은 여가와 인지 자극 활동을 돕는 자료이며, 질병의 예방 · 진단 · 치료 효과를 보장하지 않습니다.';

require(path.join(SITE, 'js', 'rng.js'));
require(path.join(SITE, 'js', 'activities.js'));
const knownIds = new Set(globalThis.OH.activities.map(a => a.id));

/* 난이도·문항 수 설명은 site/js/activities.js 의 실제 동작과 맞춰 둔다. */
const PAGES = [
  {
    slug: 'calc', id: 'calc', name: '덧셈 · 뺄셈',
    title: '어르신 덧셈 · 뺄셈 계산 활동지 무료 인쇄',
    h1: '어르신 덧셈 · 뺄셈 활동지',
    desc: '큰 글씨 덧셈 · 뺄셈 문제를 누를 때마다 새로 만들어 A4로 인쇄하세요. 난이도 3단계, 정답지 포함. 주야간보호센터 · 요양원 인지 프로그램과 가정용 두뇌 운동 자료.',
    lead: '큰 글씨 계산 문제가 누를 때마다 새로 만들어집니다. 난이도를 고르고 바로 인쇄하세요. 정답지도 함께 나옵니다.',
    about: '한 자리 덧셈에서 두 자리 계산, 구구단까지 숫자를 다루는 활동입니다. 계산은 예전에 익힌 것을 꺼내 쓰는 활동이라 어르신들이 비교적 편하게 시작하실 수 있습니다. 주야간보호센터와 요양원의 인지 프로그램 시간, 방문요양, 가정에서 하는 두뇌 운동에 두루 쓰입니다.',
    levels: ['한 자리 수끼리 더하고 빼는 12문제입니다. 글씨가 가장 큽니다.', '두 자리 수에 한 자리 수를 더하고 빼는 12문제입니다.', '두 자리 수끼리의 덧셈 · 뺄셈과 구구단 곱셈이 섞인 16문제입니다.'],
    tips: ['처음에는 쉬움으로 시작해 다 맞히는 경험을 먼저 드리세요.', '손가락, 바둑알, 동전 같은 물건을 함께 세어도 좋습니다.', '빨리 푸는 것보다 끝까지 해내는 데 의미를 두고, 틀린 답은 함께 다시 세어 보세요.']
  },
  {
    slug: 'number-sequence', id: 'sequence', name: '빠진 숫자 채우기',
    title: '빠진 숫자 채우기 활동지 — 어르신 숫자 규칙 찾기',
    h1: '빠진 숫자 채우기 활동지',
    desc: '숫자가 놓인 규칙을 찾아 빈칸을 채우는 어르신 인지활동지. 누를 때마다 새 문제, 난이도 3단계, 정답지 포함, A4 무료 인쇄.',
    lead: '줄지어 놓인 숫자의 규칙을 찾아 빈칸을 채우는 활동지입니다. 누를 때마다 새 문제가 나옵니다.',
    about: '숫자를 순서대로 세고, 일정하게 커지거나 작아지는 규칙을 알아차리는 활동입니다. 한 장에 여섯 줄이 나오고, 줄마다 앞의 두 칸은 항상 채워져 있어 규칙을 찾을 실마리가 됩니다.',
    levels: ['1씩 또는 2씩 커지는 숫자에서 빈칸 두 개를 채웁니다.', '2 · 3 · 5 · 10씩 커지거나 1씩 작아지는 숫자에서 빈칸 세 개를 채웁니다.', '3 · 4 · 6 · 7씩 커지거나 2 · 3 · 5씩 작아지는 숫자에서 빈칸 네 개를 채웁니다.'],
    tips: ['먼저 채워진 숫자를 소리 내어 함께 읽어 보세요.', '“얼마씩 커졌을까요?” 하고 물어 규칙을 말로 찾게 도와주세요.', '거꾸로 세는 줄은 어려울 수 있으니 천천히 진행하세요.']
  },
  {
    slug: 'money', id: 'money', name: '돈 세기',
    title: '돈 세기 활동지 — 어르신 동전 · 지폐 계산',
    h1: '돈 세기 활동지',
    desc: '동전과 지폐 그림을 보고 합계를 구하는 어르신 인지활동지. 누를 때마다 새 문제, 난이도 3단계, 정답지 포함, A4 무료 인쇄.',
    lead: '동전과 지폐 그림을 보고 모두 얼마인지 세어 보는 활동지입니다. 누를 때마다 금액이 바뀝니다.',
    about: '돈을 세는 일은 장보기, 버스 요금 내기처럼 일상과 바로 이어지는 활동입니다. 10원부터 10,000원까지 우리나라 돈 단위로 문제를 만들고, 큰 돈부터 차례로 놓아 세기 쉽게 했습니다.',
    levels: ['100원과 500원 동전 3~5개를 세는 4문제입니다.', '50원 · 100원 · 500원 동전과 1,000원 지폐 4~6개를 세는 4문제입니다.', '10원 동전부터 10,000원 지폐까지 6~8개를 세는 3문제입니다.'],
    tips: ['실제 동전과 지폐를 옆에 놓고 같이 세면 훨씬 쉽습니다.', '큰 돈부터 세고 작은 돈을 더해 가도록 안내해 주세요.', '“이 돈으로 시장에서 무엇을 살까요?” 같은 이야기로 이어가 보세요.']
  },
  {
    slug: 'word-search', id: 'wordsearch', name: '낱말 찾기',
    title: '어르신 낱말 찾기 프린트 — 무료 인지활동지',
    h1: '어르신 낱말 찾기 활동지',
    desc: '글자판에서 낱말을 찾는 큰 글씨 낱말 찾기 활동지. 과일 · 음식 · 명절 · 옛 추억 등 10가지 주제, 누를 때마다 새 글자판, 정답지 포함, A4 무료 인쇄.',
    lead: '글자판 속에 숨은 낱말을 찾아 묶는 활동지입니다. 주제와 글자판이 누를 때마다 새로 바뀝니다.',
    about: '과일, 동물, 음식, 꽃과 나무, 명절과 풍습, 집안 물건, 우리나라 도시, 옛 추억, 날씨와 계절, 직업까지 열 가지 주제의 익숙한 낱말을 씁니다. 낱말은 왼쪽에서 오른쪽, 위에서 아래로만 읽히고 거꾸로는 숨기지 않았습니다. 찾을 낱말이 글자판에 한 번씩만 나오도록 확인해서 만듭니다.',
    levels: ['가로 · 세로 6칸 글자판에서 낱말 4개를 찾습니다.', '8칸 글자판에서 낱말 6개를 찾습니다.', '10칸 글자판에서 낱말 8개를 찾고, 대각선으로 숨은 낱말도 있습니다.'],
    tips: ['찾을 낱말을 먼저 소리 내어 읽고, 첫 글자부터 찾아보게 하세요.', '찾은 낱말은 목록에서 지워 가면 덜 헷갈립니다.', '주제에 얽힌 옛이야기를 나누면 회상 활동으로도 이어집니다.']
  },
  {
    slug: 'chosung-quiz', id: 'chosung', name: '초성 퀴즈',
    title: '어르신 초성 퀴즈 활동지 — 프린트용 초성 게임',
    h1: '초성 퀴즈 활동지',
    desc: '초성을 보고 낱말을 맞히는 어르신 초성 퀴즈 활동지. 주제 힌트 포함, 누를 때마다 새 문제, 난이도 3단계, 정답지 포함, A4 무료 인쇄.',
    lead: '초성을 보고 낱말을 떠올려 쓰는 활동지입니다. 문제마다 주제를 알려 드리고, 누를 때마다 새 문제가 나옵니다.',
    about: '낱말을 떠올리고 글자로 쓰는 활동입니다. 문제마다 과일, 음식, 직업 같은 주제가 함께 적혀 있어 실마리가 됩니다. 한 장에 여덟 문제가 나옵니다.',
    levels: ['첫 글자를 알려 주는 2~3글자 낱말입니다. (예: 사ㄱ → 사과)', '초성만 보고 맞히는 2~3글자 낱말입니다. (예: ㅅㄱ → 사과)', '초성만 보고 맞히는 3~5글자 낱말입니다.'],
    tips: ['초성이 같은 다른 낱말을 쓰셔도 정답으로 인정해 주세요.', '여럿이 함께할 때는 소리 내어 맞히는 놀이로 바꿔도 좋습니다.', '막히면 “먹는 것이에요”, “빨간색이에요” 같은 말 힌트를 더해 주세요.']
  },
  {
    slug: 'proverb', id: 'proverb', name: '속담 완성',
    title: '속담 완성하기 활동지 — 어르신 속담 퀴즈 프린트',
    h1: '속담 완성하기 활동지',
    desc: '빈칸을 채워 속담을 완성하는 어르신 속담 퀴즈 활동지. 익숙한 우리 속담 48가지, 누를 때마다 새 문제, 난이도 3단계, 정답지 포함, A4 무료 인쇄.',
    lead: '익숙한 우리 속담의 빈칸을 채우는 활동지입니다. 누를 때마다 속담이 새로 섞여 나옵니다.',
    about: '“가는 말이 고와야 오는 말이 곱다”처럼 어르신들께 익숙한 속담 48가지에서 문제를 냅니다. 오래 써 온 말을 떠올리는 활동이라 반응이 좋고, 속담의 뜻을 이야기 나누는 시간으로 이어가기 좋습니다.',
    levels: ['보기에서 알맞은 말을 골라 쓰는 8문제입니다.', '빈칸에 초성 힌트가 있는 8문제입니다.', '힌트 없이 채우는 10문제입니다.'],
    tips: ['앞부분을 읽어 드리고 뒷말을 소리 내어 이어 보게 해 보세요.', '완성한 뒤에는 “이 속담은 언제 쓰는 말일까요?” 하고 여쭤보세요.', '글씨 쓰기가 어려운 분은 말로 답하고 진행자가 적어 드려도 됩니다.']
  },
  {
    slug: 'find-different', id: 'odd', name: '다른 글자 찾기',
    title: '다른 글자 찾기 활동지 — 어르신 집중력 프린트',
    h1: '다른 글자 찾기 활동지',
    desc: '줄마다 하나씩 숨은 다른 글자를 찾는 어르신 집중 활동지. 누를 때마다 새 문제, 난이도 3단계, 정답지 포함, A4 무료 인쇄.',
    lead: '같은 글자들 사이에 숨은 다른 글자 하나를 찾는 활동지입니다. 누를 때마다 글자와 자리가 바뀝니다.',
    about: '‘물’ 사이에 숨은 ‘불’처럼, 비슷하게 생긴 글자를 하나하나 살펴 다른 것을 골라내는 활동입니다. 차분히 살펴보는 연습이 되고, 규칙이 단순해서 긴 설명 없이도 바로 시작할 수 있습니다.',
    levels: ['6글자씩 6줄입니다. ‘물’과 ‘불’처럼 차이가 뚜렷한 글자를 씁니다.', '8글자씩 7줄입니다. ‘곰’과 ‘곱’처럼 받침이 다른 글자를 씁니다.', '10글자씩 8줄입니다. ‘재’와 ‘제’처럼 아주 비슷한 글자를 씁니다.'],
    tips: ['손가락이나 자를 대고 한 글자씩 짚어 가며 보게 하세요.', '찾은 글자를 소리 내어 읽어 보면 차이를 확인하기 쉽습니다.', '눈이 쉽게 피로해지는 분은 쉬움 단계의 큰 글씨를 쓰세요.']
  },
  {
    slug: 'maze', id: 'maze', name: '미로 찾기',
    title: '어르신 미로 찾기 프린트 — 무료 인지활동지',
    h1: '어르신 미로 찾기 활동지',
    desc: '굵은 선으로 그린 큰 미로 찾기 활동지. 누를 때마다 새 미로, 난이도 3단계, 정답 경로 포함, A4 무료 인쇄. 주야간보호센터 · 요양원 · 가정용.',
    lead: '굵은 선으로 그린 미로가 누를 때마다 새로 만들어집니다. 정답지에는 지나가는 길이 표시됩니다.',
    about: '출발에서 도착까지 길을 찾아 선을 긋는 활동입니다. 길을 미리 눈으로 따라가 보고 손으로 옮기는 과정이 들어 있어, 집중해서 살펴보고 손을 쓰는 활동으로 쓰입니다. 모든 미로는 도착까지 가는 길이 하나뿐이도록 만듭니다.',
    levels: ['가로 · 세로 7칸의 넓은 미로입니다. 선이 가장 굵습니다.', '10칸 미로입니다.', '14칸의 촘촘한 미로입니다.'],
    tips: ['먼저 손가락으로 길을 따라가 본 뒤 연필로 그리게 하세요.', '막다른 길에 들어서면 지우지 말고 되돌아 나오면 됩니다.', '색연필이나 굵은 사인펜을 쓰면 선이 잘 보입니다.']
  },
  {
    slug: 'sudoku', id: 'sudoku', name: '숫자 퍼즐',
    title: '쉬운 스도쿠 프린트 — 어르신 숫자 퍼즐 활동지',
    h1: '쉬운 스도쿠 (숫자 퍼즐) 활동지',
    desc: '4칸 · 6칸짜리 쉬운 스도쿠를 큰 글씨로 인쇄하세요. 누를 때마다 새 퍼즐, 답이 하나뿐인 문제만, 난이도 3단계, 정답지 포함, A4 무료 인쇄.',
    lead: '4칸과 6칸짜리 쉬운 스도쿠입니다. 누를 때마다 새 퍼즐이 나오고, 한 장에 두 판이 들어갑니다.',
    about: '가로줄, 세로줄, 굵은 선으로 묶인 칸에 같은 숫자가 겹치지 않게 채우는 숫자 퍼즐입니다. 신문에 나오는 9칸 스도쿠보다 훨씬 작아서 처음 하시는 분도 해 볼 수 있습니다. 답이 하나로 정해지는 퍼즐만 골라서 냅니다.',
    levels: ['4칸 퍼즐에 빈칸이 6개입니다. 숫자는 1부터 4까지만 씁니다.', '4칸 퍼즐에 빈칸이 9개입니다.', '6칸 퍼즐에 빈칸이 18개입니다. 숫자는 1부터 6까지 씁니다.'],
    tips: ['빈칸이 하나만 남은 줄부터 찾으면 쉽게 풀립니다.', '“이 줄에 없는 숫자가 무엇일까요?” 하고 함께 세어 보세요.', '연필로 쓰고 지우개를 함께 준비해 주세요.']
  },
  {
    slug: 'calendar', id: 'date', name: '오늘 날짜 · 달력',
    title: '오늘 날짜 알기 · 달력 활동지 — 어르신 지남력 프린트',
    h1: '오늘 날짜 알기 · 달력 활동지',
    desc: '오늘 날짜와 요일을 쓰고 이번 달 달력의 빈칸을 채우는 어르신 활동지. 매달 그 달 달력으로 만들어지며 난이도 3단계, 정답지 포함, A4 무료 인쇄.',
    lead: '오늘 날짜와 요일, 계절을 쓰고 이번 달 달력의 빈칸을 채우는 활동지입니다. 만드는 달의 달력으로 자동으로 맞춰집니다.',
    about: '오늘이 몇 월 며칠 무슨 요일인지, 지금이 어느 계절인지 확인하는 활동입니다. 날짜와 때를 아는 힘을 지남력이라고 하는데, 센터에서는 하루를 시작하는 인사 활동으로 많이 씁니다. 달력은 활동지를 만드는 달에 맞춰 그려집니다.',
    levels: ['달력에서 빈칸 5개를 채웁니다.', '빈칸 9개를 채우고, 이번 달이 며칠까지 있는지 답합니다.', '빈칸 14개를 채우고, 이번 달 날수 · 첫 일요일 · 15일의 요일을 묻는 질문 3개에 답합니다.'],
    tips: ['벽 달력이나 신문 날짜를 함께 보며 시작하세요.', '오늘 날짜에 동그라미를 치고 이번 달 행사나 생신을 적어 보세요.', '날마다 같은 시간에 하면 하루를 여는 습관이 됩니다.']
  },
  {
    slug: 'clock', id: 'clock', name: '시계 보기',
    title: '시계 보기 활동지 — 어르신 시계 읽기 프린트',
    h1: '시계 보기 활동지',
    desc: '바늘 시계를 보고 몇 시 몇 분인지 쓰는 어르신 인지활동지. 누를 때마다 새 문제, 난이도 3단계, 정답지 포함, A4 무료 인쇄.',
    lead: '바늘 시계를 보고 몇 시 몇 분인지 쓰는 활동지입니다. 누를 때마다 시각이 바뀝니다.',
    about: '큰 숫자와 굵은 바늘로 그린 시계 여섯 개가 한 장에 나옵니다. 짧은 바늘이 시, 긴 바늘이 분을 가리키는 것을 떠올리며 읽는 활동이고, 하루 일과 이야기로 이어가기 좋습니다.',
    levels: ['정각과 30분만 나옵니다.', '15분 단위(정각, 15분, 30분, 45분)로 나옵니다.', '5분 단위로 나옵니다.'],
    tips: ['실제 벽시계를 함께 보며 짧은 바늘부터 읽게 하세요.', '“이 시간에는 보통 무엇을 하세요?” 하고 일과와 연결해 보세요.', '분 읽기가 어려우면 쉬움 단계에서 시만 먼저 맞혀도 좋습니다.']
  },
  {
    slug: 'copy-drawing', id: 'copy', name: '따라 그리기',
    title: '따라 그리기 활동지 — 어르신 점 잇기 프린트',
    h1: '따라 그리기 (점 잇기) 활동지',
    desc: '왼쪽 그림과 똑같이 점판에 선을 그어 보는 어르신 따라 그리기 활동지. 누를 때마다 새 모양, 난이도 3단계, A4 무료 인쇄.',
    lead: '왼쪽 그림을 보고 오른쪽 점판에 똑같이 선을 그어 보는 활동지입니다. 누를 때마다 모양이 새로 만들어집니다.',
    about: '점과 점을 이어 보기와 같은 모양을 만드는 활동입니다. 모양을 눈으로 살피고 위치를 가늠해 손으로 옮기는 과정이 들어 있어, 손을 쓰는 활동으로 색칠하기와 함께 많이 씁니다. 한 장에 두 문제가 나옵니다.',
    levels: ['가로 · 세로 4개씩 놓인 점판에 선 6개짜리 모양입니다.', '5개씩 놓인 점판에 선 9개짜리 모양입니다.', '6개씩 놓인 점판에 선 13개짜리 모양입니다.'],
    tips: ['시작하는 점을 함께 찾아 표시해 두면 수월합니다.', '선을 하나 그을 때마다 보기에서 같은 선을 짚어 확인하세요.', '자를 대고 그려도 좋고, 색연필로 선마다 색을 달리해도 좋습니다.']
  },
  {
    slug: 'coloring', id: 'mandala', name: '색칠하기',
    title: '어르신 색칠하기 도안 무료 인쇄 — 만다라 색칠공부',
    h1: '어르신 색칠하기 도안 (만다라)',
    desc: '누를 때마다 새로운 만다라 무늬가 만들어지는 어르신 색칠하기 도안. 큰 칸부터 촘촘한 무늬까지 난이도 3단계, A4 무료 인쇄.',
    lead: '누를 때마다 새로운 만다라 무늬가 만들어집니다. 마음에 드는 무늬가 나올 때까지 바꿔 보고 인쇄하세요.',
    about: '둥글게 퍼지는 꽃잎 무늬를 좋아하는 색으로 칠하는 활동입니다. 정해진 답이 없어 누구나 부담 없이 할 수 있고, 다 칠한 작품을 벽에 걸어 두기에도 좋습니다. 쉬움 단계는 칸이 커서 굵은 크레파스로도 칠할 수 있습니다.',
    levels: ['6~8갈래의 큼직한 무늬 두 겹입니다.', '8~12갈래 무늬 세 겹입니다.', '12~16갈래의 촘촘한 무늬 네 겹입니다.'],
    tips: ['색연필, 사인펜, 크레파스 가운데 손에 편한 것을 고르게 하세요.', '안쪽에서 바깥쪽으로, 같은 모양은 같은 색으로 칠하면 보기 좋습니다.', '완성한 날짜와 이름을 적어 전시하면 성취감이 커집니다.']
  }
];

/* ---------- 도구 ---------- */
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fail = msg => { throw new Error(msg); };

function block(html, key, replacement) {
  const re = new RegExp(`<!-- ${key}:start -->[\\s\\S]*?<!-- ${key}:end -->`);
  if (!re.test(html)) fail(`index.html 에 표식이 없습니다: ${key}`);
  return html.replace(re, () => replacement);
}
function swap(html, pattern, replacement) {
  const count = (html.match(pattern) || []).length;
  if (count < 1) fail(`바꿀 곳을 찾지 못했습니다: ${pattern}`);
  return html.replace(pattern, () => replacement);
}

function lastModified() {
  try { return execSync('git log -1 --format=%cs', { cwd: SITE, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); }
  catch (e) { return new Date().toISOString().slice(0, 10); }
}

/* ---------- 만들기 ---------- */
const source = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');

// 설정 점검: 활동 id 가 실제로 있고, 메인 페이지가 모든 안내 페이지로 링크하는지
const ids = new Set();
for (const p of PAGES) {
  if (!knownIds.has(p.id)) fail(`없는 활동 id: ${p.id}`);
  if (ids.has(p.id)) fail(`활동 id 중복: ${p.id}`);
  ids.add(p.id);
  if (!source.includes(`href="${p.slug}/"`)) fail(`메인 페이지에 링크가 없습니다: ${p.slug}/`);
  if (p.levels.length !== 3 || p.tips.length < 2) fail(`설명 누락: ${p.slug}`);
}
if (ids.size !== knownIds.size) fail('안내 페이지가 없는 활동이 있습니다.');

function render(p) {
  const url = BASE + p.slug + '/';
  const others = PAGES.filter(o => o.slug !== p.slug);
  let html = source;

  html = swap(html, /<title>[^<]*<\/title>/, `<title>${esc(p.title)} | 오늘한장</title>`);
  html = swap(html, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(p.desc)}">`);
  html = swap(html, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(p.title)} | 오늘한장">`);
  html = swap(html, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(p.lead)}">`);
  html = swap(html, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  html = swap(html, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);

  // 한 단계 아래 폴더에서 열리므로 공용 파일 경로를 올려 준다.
  html = swap(html, /href="styles\.css"/, 'href="../styles.css"');
  html = swap(html, /src="js\//g, 'src="../js/');
  html = swap(html, /class="brand" href="#top"/, 'class="brand" href="../"');
  html = swap(html, /<section class="maker" id="maker"/, `<section class="maker" id="maker" data-acts="${p.id}"`);

  const crumbs = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '오늘한장', item: BASE },
      { '@type': 'ListItem', position: 2, name: p.name, item: url }
    ]
  };
  html = swap(html, /<\/head>/, `  <script type="application/ld+json">${JSON.stringify(crumbs)}</script>\n</head>`);

  html = block(html, 'nav', `<nav aria-label="주요 메뉴">
      <a href="#maker">만들기</a>
      <a href="#guide">활동 안내</a>
      <a href="../#kinds">모든 활동지</a>
    </nav>`);

  html = block(html, 'hero', `<section class="hero">
      <p class="crumbs"><a href="../">오늘한장</a> › <a href="../#kinds">활동지 종류</a> › ${esc(p.name)}</p>
      <h1>${esc(p.h1)}</h1>
      <p>${esc(p.lead)}</p>
    </section>`);

  html = block(html, 'info', `<section class="info guide" id="guide">
      <h2>${esc(p.name)} 활동은</h2>
      <p>${esc(p.about)}</p>

      <h2>난이도 안내</h2>
      <ul class="plain">
${['쉬움', '보통', '어려움'].map((lv, i) => `        <li><strong>${lv}</strong> — ${esc(p.levels[i])}</li>`).join('\n')}
      </ul>

      <h2>진행 도움말</h2>
      <ul class="plain">
${p.tips.map(t => `        <li>${esc(t)}</li>`).join('\n')}
      </ul>

      <h2>다른 활동지</h2>
      <ul class="kinds">
${others.map(o => `        <li><a href="../${o.slug}/"><strong>${esc(o.name)}</strong><span>${esc(o.h1)}</span></a></li>`).join('\n')}
        <li><a href="../"><strong>골고루 섞어 만들기</strong><span>13가지 활동을 한 번에</span></a></li>
      </ul>

      <p class="hint" style="margin-top:32px">${NOTE}</p>
    </section>`);

  return html;
}

for (const p of PAGES) {
  const dir = path.join(SITE, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), render(p));
}

const lastmod = lastModified();
const urls = [BASE, ...PAGES.map(p => BASE + p.slug + '/')];
fs.writeFileSync(path.join(SITE, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => `  <url><loc>${u}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n') +
  '\n</urlset>\n');

console.log(`안내 페이지 ${PAGES.length}개와 sitemap.xml(${urls.length}개 주소, ${lastmod})을 만들었습니다.`);
