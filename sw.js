// Versi app (semver): naikkan nombor HUJUNG setiap update kecil (1.1.0 -> 1.1.1), tengah untuk update besar (1.1.x -> 1.2.0).
const VERSION = 'mycozyworld-1.68.0';
const ASSETS = [
  'my-little-world/data.js',
  'my-little-world/watak.js',
  'my-little-world/art/senarai.js',
  'my-little-world/sembang.js',
  'my-little-world/bandar.js',
  'my-little-world/bandar/air.webp',
  'my-little-world/bandar/jalan_abu.webp',
  'my-little-world/bandar/jalan_aina.webp',
  'my-little-world/bandar/jalan_senah.webp',
  'my-little-world/bandar/kedai.webp',
  'my-little-world/bandar/kelapa.webp',
  'my-little-world/bandar/muka_abu_0.webp',
  'my-little-world/bandar/muka_abu_1.webp',
  'my-little-world/bandar/muka_abu_2.webp',
  'my-little-world/bandar/muka_aina_0.webp',
  'my-little-world/bandar/muka_aina_1.webp',
  'my-little-world/bandar/muka_aina_2.webp',
  'my-little-world/bandar/muka_senah_0.webp',
  'my-little-world/bandar/muka_senah_1.webp',
  'my-little-world/bandar/muka_senah_2.webp',
  'my-little-world/bandar/pisang.webp',
  'my-little-world/bandar/rimbun.webp',
  'my-little-world/bandar/rumah_1.webp',
  'my-little-world/bandar/rumah_abu.webp',
  'my-little-world/bandar/rumah_senah.webp',
  'my-little-world/bandar/sekolah.webp',
  'my-little-world/bandar/semak.webp',
  'my-little-world/bandar/surau.webp',
  'my-little-world/bandar/tanah.webp',
  'my-little-world/bandar/warung.webp',
  'my-little-world/house.js', 'my-little-world/bath.webp', 'my-little-world/bed.webp',
  'my-little-world/closet.js',
  'my-little-world/rest0.webp',
  'my-little-world/rest1.webp',
  'my-little-world/rest2.webp',
  'my-little-world/rest3.webp',
  'my-little-world/school.webp',
  'my-little-world/sport.webp',
  'my-little-world/walk0.webp',
  'my-little-world/walk1.webp',
  'my-little-world/walk2.webp',
  'my-little-world/walk3.webp',
  'my-little-world/',
  'my-little-world/card.webp',
  'my-little-world/d0.webp',
  'my-little-world/d1.webp',
  'my-little-world/d2.webp',
  'my-little-world/game.js',
  'my-little-world/home.webp',
  'my-little-world/index.html',
  'my-little-world/mall.webp',
  'my-little-world/p0.webp',
  'my-little-world/p1.webp',
  'my-little-world/p2.webp',
  'my-little-world/p3.webp',
  'my-little-world/p4.webp',
  'my-little-world/p5.webp',
  'my-little-world/room.webp',
  'my-little-world/style.css',
  './', 'index.html', 'game.js', 'manifest.json', 'salon/index.html', 'salon/style.css', 'salon/game.js', 'salon/sprites/list.json', 'cozy-chess/', 'cozy-chess/index.html', 'cozy-chess/style.css', 'cozy-chess/chess-core.js', 'cozy-chess/ai-worker.js', 'cozy-chess/game.js', 'cozy-chess/sprites/list.json', 'cozy-tycoon/', 'cozy-tycoon/index.html', 'cozy-tycoon/style.css', 'cozy-tycoon/game.js', 'cozy-tycoon/sprites/list.json', 'cozy-kampung/', 'cozy-kampung/index.html', 'cozy-kampung/style.css', 'cozy-kampung/game.js', 'cozy-kampung/sprites/list.json', 'lepas-maghrib/', 'lepas-maghrib/index.html', 'lepas-maghrib/style.css', 'lepas-maghrib/core.js', 'lepas-maghrib/game.js', 'lepas-maghrib/dunia.js', 'lepas-maghrib/makanan.js', 'lepas-maghrib/lukisan.js', ...['apam', 'satay', 'ckt', 'lekor', 'gunting', 'nasi', 'kuih', 'bekas1', 'bekas2', 'air', 'balang'].map(n => `lepas-maghrib/sprites/makan_${n}.webp`), 'lepas-maghrib/latar.js', ...['bg_padang', 'bg_surau', 'bg_lrt', 'bg_bank', 'p_jiran', 'p_prop', 'ikon1', 'ikon2', 'd_kampung', 'd_tunang', 'd_kahwin', 'd_teres', 'd_banglo'].map(n => `lepas-maghrib/sprites/${n}.webp`), 'lepas-maghrib/grafik.js', 'lepas-maghrib/cantik.js', 'lepas-maghrib/lib/geo.min.js', 'lepas-maghrib/lib/pos.min.js', 'lepas-maghrib/impian.js', 'lepas-maghrib/muzik.js', 'lepas-maghrib/lib/three.module.min.js', 'lepas-maghrib/card.webp', ...['budak', 'kakak', 'pakcik', 'makcik', 'abang', 'uncle', 'aunty', 'rider', 'adik', 'cikgu', 'chef', 'pembantu', 'juruwang', 'pengantin_l', 'pengantin_p'].map(n => `lepas-maghrib/sprites/orang_${n}.webp`), 'cozy-cari/', 'cozy-cari/index.html', 'cozy-cari/sprites/list.json', 'perang-lidi/', 'perang-lidi/index.html', 'perang-lidi/style.css', 'perang-lidi/game.js', 'perang-lidi/arena.js', 'perang-lidi/sprites/list.json', 'cozy-fighters/', 'cozy-fighters/index.html', 'cozy-fighters/style.css', 'cozy-fighters/core.js', 'cozy-fighters/game.js', 'cozy-fighters/music.js', 'cozy-fighters/ui/wood.webp', 'cozy-fighters/ui/gold.webp', 'cozy-fighters/ui/red.webp', ...['p_mine', 'p_turret', 'p_bomb', 'p_rocket', 'logo', 'menu_portrait', 'menu_landscape', 'stage_forest', 'stage_desert', 'stage_snow', 'stage_volcano', ...['fist', 'slam', 'dagger', 'daggers', 'arrow', 'bow', 'spark', 'orb', 'boot', 'trophy', 'dummy', 'book', 'gun', 'bomb', 'flame', 'blast', 'cannon', 'leaf', 'flower', 'heart'].map(n => 'i_' + n)].map(n => `cozy-fighters/ui/${n}.webp`), 'assets/hub/card_fighters.webp', 'kebal/', 'kebal/index.html', 'kebal/style.css', 'kebal/core.js', 'kebal/game.js', 'kebal/music.js', 'kebal/lang.js', 'kebal/card.webp', 'kebal/sprites/atlas.js', ...['atlas', 'logo', 'bg_sunset', 'bg_green', 'bg_snow', 'bg_night', 'bg_volcano', 'bg_city', 'bg_space', 'bg_beach'].map(n => `kebal/sprites/${n}.webp`), 'ular-buncit/', 'ular-buncit/index.html', 'ular-buncit/style.css', 'ular-buncit/core.js', 'ular-buncit/game.js', 'ular-buncit/music.js', 'ular-buncit/card.webp', 'ular-buncit/sprites/clay/list.json', ...['muka_biasa', 'muka_panda', 'muka_garang', 'muka_cermin', 'muka_ninja', 'muka_robot', 'muka_lentik', 'muka_misai', 'muka_gelap', 'ular_pandan', 'ular_oren', 'ular_lebah', 'ular_awan', 'ular_laut', 'ular_koko', 'ular_panda', 'ular_naga', 'ular_tembikai', 'ular_strawberi', 'ular_nanas', 'ular_manggis', 'ular_durian', 'ular_donat', 'ular_onde', 'ular_aiskrim', 'ular_lapis', 'ular_kucing', 'ular_arnab', 'ular_lembu', 'ular_kumbang', 'ular_zirafah', 'ular_harimau', 'ular_pelangi', 'ular_unikorn', 'ular_robot', 'ular_ninja', 'ular_hantu', 'ular_galaksi', 'ular_emas', 'makan_besar', 'makan_kecil', 'hiasan', 'logo', 'tanah', 'luar', 'pagar', 'mahkota', 'tekstur'].map(n => `ular-buncit/sprites/clay/${n}.webp`), 'cozy-robo/', 'cozy-robo/index.html', 'cozy-robo/style.css', 'cozy-robo/core.js', 'cozy-robo/bots.js', 'cozy-robo/atlas.js', 'cozy-robo/atlas0_dd128c9e.webp', 'cozy-robo/atlas1_157a17b4.webp', 'cozy-robo/atlas2_c3e8613d.webp', ...['logo', 'arena_bengkel', 'arena_pelabuhan', 'arena_kilang'].map(n => `cozy-robo/ui/${n}.webp`), 'cozy-robo/music.js', 'cozy-robo/game.js', 'cozy-robo/card.webp', 'tolak-tolak/', 'tolak-tolak/index.html', 'pusing-teka/', 'pusing-teka/index.html', 'pusing-teka/sprites/list.json',
  ...['white', 'black'].flatMap(c => ['king', 'queen', 'rook', 'bishop', 'knight', 'pawn'].flatMap(t => ['idle', 'attack', 'hurt'].map(n => `cozy-chess/sprites/${c}_${t}_${n}.webp`))),
  'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/apple-touch-icon.png',
  ...['knight', 'archer', 'mage', 'healer'].flatMap(t => [`assets/heroes/opt/${t}_idle.webp`, `assets/heroes/opt/${t}_attack.webp`]),
  ...['knight', 'archer', 'healer'].flatMap(t => ['windup', 'hurt', 'walk1', 'walk2', 'victory', 'cast'].map(n => `assets/heroes/opt/${t}_${n}.webp`)),
  ...['windup', 'hurt', 'walk1', 'walk2', 'victory', 'cast'].map(n => `assets/heroes/opt/mage_${n}.webp`),
  ...['assassin', 'bear', 'pyro', 'gunner'].flatMap(t => ['idle', 'attack', 'windup', 'hurt', 'walk1', 'walk2', 'victory', 'cast'].map(n => `assets/heroes/opt/${t}_${n}.webp`)),
  ...['back', 'side'].flatMap(d => ['idle', 'walk1', 'walk2', 'windup', 'attack', 'hurt'].map(n => ['knight', 'archer', 'mage', 'healer', 'assassin', 'bear', 'pyro', 'gunner'].map(t => `assets/heroes/opt/${t}_${d}_${n}.webp`)).flat()),
  ...['air', 'hop', 'guard', 'fly', 'down', 'getup'].flatMap(n => ['bear', 'assassin', 'archer', 'mage', 'knight', 'gunner', 'pyro', 'healer'].map(h => `assets/heroes/opt/${h}_fight_${n}.webp`)),
  ...['idle', 'walk1', 'walk2', 'windup', 'attack', 'hurt'].map(n => `assets/heroes/opt/knight_shield_${n}.webp`),
  'assets/ui/portrait_boss.webp', ...['side_idle', 'side_walk1', 'side_walk2', 'side_windup', 'side_attack', 'side_hurt', 'windup', 'attack', 'cast', 'victory', 'throw1', 'throw2', 'fight_air', 'fight_hop', 'fight_guard', 'fight_fly', 'fight_down', 'fight_getup'].map(n => `assets/heroes/opt/boss_${n}.webp`),
  'assets/ui/logo.webp', 'assets/ios-audio.js', 'assets/version.js',
  ...['sword', 'bow', 'staff', 'shield', 'heart', 'claw', 'leaf', 'boots'].map(n => `assets/ui/items/item_${n}.webp`),
  ...['bg_forest_night', 'panel_wood', 'card_frame', 'btn_gold', 'btn_purple', 'icon_coin', 'icon_heart', 'icon_dice', 'icon_swords', 'icon_star', 'tile_stone_light', 'tile_stone_dark'].map(n => `assets/ui/${n}.webp`),
  ...['knight', 'archer', 'mage', 'healer', 'assassin', 'bear', 'pyro', 'gunner'].map(t => `assets/ui/portrait_${t}.webp`),
  ...['forest', 'desert', 'snow', 'volcano'].map(d => `assets/arena/${d}.webp`),
];
self.addEventListener('install', e => {
  // cache: 'reload' skips the browser's HTTP cache, so a new version never stores stale files
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))
    // Cozy Salon: cache semua sprite yang tersenarai dalam list.json
    .then(() => fetch('salon/sprites/list.json', { cache: 'reload' }).then(r => r.json()).then(l => c.addAll(l.map(n => new Request('salon/sprites/' + n + '.webp', { cache: 'reload' })))).catch(() => {})))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const code = e.request.mode === 'navigate' || /\/(index\.html|game\.js|manifest\.json)?$/.test(url.pathname) || /\.(js|css|json|html)$/.test(url.pathname);
  if (code) {
    // game code + css + json: network first (always newest when online), cache when offline
    e.respondWith(fetch(new Request(e.request, { cache: 'no-cache' })).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then(hit => hit || (url.pathname.endsWith('/salon/') ? caches.match('salon/index.html') : caches.match('index.html')))));
    return;
  }
  // images & sounds: cache first
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return res;
  })));
});
