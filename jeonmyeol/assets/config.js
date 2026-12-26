/* 사이트에 맞게 바꾸는 값은 전부 여기 있습니다. */
window.WIPEOUT_CONFIG = {
  /* 홈 버튼을 누르면 저장한 뒤 이 주소로 갑니다. 비워 두면 게임 첫 화면으로 갑니다. */
  homeUrl: '../index.html',

  /* 구글 앱스 스크립트 웹앱 주소(…/exec). 비워 두면 이 기기 기록만 보입니다. */
  rankUrl: '',

  /* #bannerSlot 에 내용이 있을 때 배너를 보여 줄 화면. 전투 중(play)에는 절대 안 나옵니다. */
  bannerOn: ['title', 'shop', 'clear', 'over', 'rank'],

  /* #layerSlot 에 내용이 있으면 첫 화면에서 접속당 한 번 뜹니다.
     0보다 크면 그 횟수만큼 층을 깰 때마다 쉼터에서도 한 번 뜹니다. */
  layerEveryClears: 0
};
