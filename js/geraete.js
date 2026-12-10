/* ===== Machines (gym training) =====
   Catalogue of the machines in Aron's gym (Fitness First Trier). `ok: true` = confirmed by a photo of the machine.
   Every machine has 1–4 variants (how to train on it) with how-to (i) and tips (t) in DE + KO.
   Muscles: prim = main muscles (red on the map), sec = helper muscles (pink). A variant may override them.
   Pictograms are own animated SVGs in the style of the machine stickers (white figure, red dashed motion arc,
   yellow adjustment arrow) – the original sticker artwork is never copied. */

const AREAS = ['abs', 'back', 'chest', 'shoulders', 'arms', 'legs'];
const MUSCLE_AREA = {
  abs: 'abs', obliques: 'abs', hipflex: 'abs',
  traps: 'back', upperback: 'back', lats: 'back', lowerback: 'back',
  chest: 'chest', shoulders: 'shoulders',
  biceps: 'arms', triceps: 'arms', forearms: 'arms',
  glutes: 'legs', quads: 'legs', hamstrings: 'legs', adductors: 'legs', abductors: 'legs', calves: 'legs'
};
const MUSCLE_NAMES = {
  de: { abs: 'Gerader Bauch', obliques: 'Seitliche Bauchmuskeln', hipflex: 'Hüftbeuger', traps: 'Trapez', upperback: 'Oberer Rücken', lats: 'Breiter Rückenmuskel', lowerback: 'Unterer Rücken', chest: 'Brust', shoulders: 'Schultern', biceps: 'Bizeps', triceps: 'Trizeps', forearms: 'Unterarme', glutes: 'Gesäss', quads: 'Vorderer Oberschenkel', hamstrings: 'Hinterer Oberschenkel', adductors: 'Innere Oberschenkel', abductors: 'Äussere Hüfte', calves: 'Waden' },
  ko: { abs: '복직근', obliques: '옆구리(복사근)', hipflex: '고관절 굴곡근', traps: '승모근', upperback: '등 상부', lats: '광배근', lowerback: '허리(척추기립근)', chest: '가슴', shoulders: '어깨', biceps: '이두근', triceps: '삼두근', forearms: '전완근', glutes: '둔근', quads: '대퇴사두근', hamstrings: '햄스트링', adductors: '허벅지 안쪽', abductors: '엉덩이 바깥쪽', calves: '종아리' }
};
const SETUP_KEYS = ['seat', 'back', 'pad', 'start', 'foot', 'handle'];

/* ---------- catalogue ---------- */
const MACHINES = [
  {
    id: 'shoulder_press', sticker: 'SHOULDER PRESS', brand: 'Technogym', ok: true,
    de: { n: 'Schulterpresse' }, ko: { n: '숄더 프레스' },
    prim: ['shoulders'], sec: ['triceps'], setup: ['seat'],
    view: 'front', pose: { hx: 100, hy: 130, l: 6, ls: -6 },
    from: { a: 92, f: 92 }, to: { a: 168, f: 8 }, track: ['WL', 'WR'], draw: 'press',
    vars: [
      { id: 'neutral', de: { n: 'Neutraler Griff', i: ['Sitz so einstellen, dass die Griffe auf Schulterhöhe sind.', 'Rücken fest an die Lehne, Füsse flach auf den Boden.', 'Griffe nach oben drücken, bis die Arme fast gestreckt sind, dann langsam bis Schulterhöhe zurück.'], t: ['Ellbogen oben nicht ganz durchdrücken.', 'Kein Hohlkreuz: Bauch leicht anspannen, Rücken bleibt an der Lehne.', 'Schultern unten lassen, nicht zu den Ohren ziehen.'] },
        ko: { n: '뉴트럴 그립', i: ['손잡이가 어깨 높이에 오도록 의자를 맞춰요.', '등은 등받이에 붙이고 발은 바닥에 평평하게 둬요.', '팔이 거의 펴질 때까지 위로 밀고, 어깨 높이까지 천천히 내려요.'], t: ['위에서 팔꿈치를 완전히 잠그지 마세요.', '허리가 뜨지 않게 배에 살짝 힘을 줘요.', '어깨가 귀 쪽으로 올라가지 않게 내려 두세요.'] } },
      { id: 'wide', de: { n: 'Breiter Griff', i: ['Äussere Griffe fassen, Handflächen zeigen nach vorne.', 'Rücken an die Lehne, Bauch fest.', 'Nach oben drücken und langsam bis Schulterhöhe zurück.'], t: ['Ellbogen zeigen leicht nach vorne, nicht ganz zur Seite.', 'Nur so tief gehen, wie es in der Schulter angenehm ist.', 'Gleichmässig mit beiden Armen drücken.'] },
        ko: { n: '와이드 그립', i: ['바깥쪽 손잡이를 잡고 손바닥은 앞을 향해요.', '등은 등받이에, 배에 힘을 줘요.', '위로 밀고 어깨 높이까지 천천히 내려요.'], t: ['팔꿈치는 완전히 옆이 아니라 살짝 앞을 향해요.', '어깨가 편한 범위까지만 내려가요.', '양팔로 똑같이 밀어요.'] } }
    ]
  },
  {
    id: 'vertical_traction', sticker: 'VERTICAL TRACTION', brand: 'Technogym', ok: true,
    de: { n: 'Latzug (Vertical Traction)' }, ko: { n: '랫 풀다운 (버티컬 트랙션)' },
    prim: ['lats'], sec: ['biceps', 'upperback'], setup: ['seat'],
    view: 'front', pose: { hx: 100, hy: 132, l: 6, ls: -6 },
    from: { a: 158, f: 6 }, to: { a: 42, f: 122 }, track: ['WL', 'WR'], draw: 'pull',
    vars: [
      { id: 'wide', de: { n: 'Breiter Griff', i: ['Sitz so einstellen, dass die Oberschenkel fest unter dem Polster liegen.', 'Griffe breit fassen, Brust raus, leicht nach hinten lehnen.', 'Ellbogen nach unten und hinten ziehen, bis die Hände etwa auf Kinnhöhe sind, dann langsam zurück.'], t: ['Zuerst die Schulterblätter nach unten ziehen, dann die Arme beugen.', 'Nicht mit Schwung aus dem Oberkörper arbeiten.', 'Oben die Arme fast ganz strecken: volle Bewegung.'] },
        ko: { n: '와이드 그립', i: ['허벅지가 패드 아래에 단단히 고정되도록 의자를 맞춰요.', '손잡이를 넓게 잡고 가슴을 펴고 살짝 뒤로 기대요.', '팔꿈치를 아래·뒤로 당겨 손이 턱 높이에 오면 천천히 돌아가요.'], t: ['먼저 견갑골을 아래로 내린 다음 팔을 굽혀요.', '상체 반동을 쓰지 마세요.', '위에서는 팔을 거의 끝까지 펴서 가동범위를 다 써요.'] } },
      { id: 'neutral', sec: ['biceps', 'upperback', 'forearms'], de: { n: 'Enger Griff', i: ['Innere Griffe fassen, Handflächen zeigen zueinander.', 'Brust raus, Blick nach vorne.', 'Ellbogen eng am Körper nach unten ziehen, langsam zurück.'], t: ['Ellbogen bleiben nah am Körper.', 'Unten kurz halten und die Schulterblätter zusammendrücken.', 'Handgelenke gerade halten.'] },
        ko: { n: '내로우 그립', i: ['안쪽 손잡이를 잡고 손바닥이 서로 마주 보게 해요.', '가슴을 펴고 앞을 봐요.', '팔꿈치를 몸 가까이 붙여 아래로 당기고 천천히 돌아가요.'], t: ['팔꿈치를 몸에서 멀어지지 않게 해요.', '아래에서 잠깐 멈추고 견갑골을 모아요.', '손목은 곧게 유지해요.'] } },
      { id: 'single', side: true, de: { n: 'Einarmig', i: ['Mit einer Hand einen Griff fassen, die andere Hand ruht auf dem Oberschenkel.', 'Aufrecht sitzen, Bauch fest.', 'Ellbogen zur Hüfte ziehen, langsam zurück; danach Seite wechseln.'], t: ['Oberkörper nicht zur Seite drehen.', 'Mit dem schwächeren Arm anfangen.', 'Gleiches Gewicht und gleiche Wiederholungen auf beiden Seiten.'] },
        ko: { n: '한 팔', i: ['한 손으로 손잡이를 잡고 다른 손은 허벅지 위에 둬요.', '곧게 앉아 배에 힘을 줘요.', '팔꿈치를 골반 쪽으로 당기고 천천히 돌아가요. 그다음 반대쪽.'], t: ['상체가 옆으로 돌아가지 않게 해요.', '약한 팔부터 시작해요.', '양쪽 무게와 횟수를 같게 해요.'] } }
    ]
  },
  {
    id: 'chest_press', sticker: 'CHEST PRESS', brand: 'Technogym', ok: true,
    de: { n: 'Brustpresse' }, ko: { n: '체스트 프레스' },
    prim: ['chest'], sec: ['shoulders', 'triceps'], setup: ['seat'],
    view: 'side', pose: { hx: 90, hy: 122, t: -4, th: -90, sh: 90 },
    from: { a: 75, f: -150 }, to: { a: -86, f: 0 }, track: ['W'], draw: 'chestpress',
    vars: [
      { id: 'horizontal', de: { n: 'Horizontaler Griff', i: ['Sitz so einstellen, dass die Griffe auf Brusthöhe sind.', 'Schulterblätter zusammen und an die Lehne drücken.', 'Griffe nach vorne drücken, bis die Arme fast gestreckt sind, dann langsam zurück.'], t: ['Ellbogen etwas unter Schulterhöhe halten.', 'Schultern bleiben hinten, nicht nach vorne rollen.', 'Langsam zurück, das Gewicht nicht aufschlagen lassen.'] },
        ko: { n: '수평 그립', i: ['손잡이가 가슴 높이에 오도록 의자를 맞춰요.', '견갑골을 모아 등받이에 붙여요.', '팔이 거의 펴질 때까지 앞으로 밀고 천천히 돌아가요.'], t: ['팔꿈치는 어깨보다 약간 아래로.', '어깨가 앞으로 말리지 않게 뒤에 둬요.', '천천히 돌아가고 무게 판이 부딪히지 않게 해요.'] } },
      { id: 'vertical', sec: ['shoulders', 'triceps'], de: { n: 'Vertikaler Griff', i: ['Senkrechte Griffe fassen, Daumen zeigen nach oben.', 'Rücken an die Lehne, Füsse fest am Boden.', 'Nach vorne drücken, langsam zurück.'], t: ['Ellbogen näher am Körper als beim horizontalen Griff.', 'Arme vorne nicht durchdrücken.', 'Gleichmässig ausatmen beim Drücken.'] },
        ko: { n: '수직 그립', i: ['세로 손잡이를 잡고 엄지는 위를 향해요.', '등은 등받이에, 발은 바닥에 단단히.', '앞으로 밀고 천천히 돌아가요.'], t: ['수평 그립보다 팔꿈치를 몸에 더 가깝게.', '앞에서 팔을 완전히 잠그지 마세요.', '밀 때 숨을 내쉬어요.'] } }
    ]
  },
  {
    id: 'low_row', sticker: 'LOW ROW', brand: 'Technogym', ok: false,
    de: { n: 'Rudermaschine (Low Row)' }, ko: { n: '시티드 로우 (로우 로우)' },
    prim: ['upperback', 'lats'], sec: ['biceps', 'shoulders'], setup: ['seat', 'pad'],
    view: 'side', pose: { hx: 88, hy: 124, t: 6, th: -90, sh: 88 },
    from: { a: -84, f: 0 }, to: { a: 52, f: -142 }, track: ['W'], draw: 'row',
    vars: [
      { id: 'narrow', de: { n: 'Enger Griff', i: ['Brust ans Polster, Sitzhöhe so, dass die Griffe auf Brusthöhe sind.', 'Griffe mit gestreckten Armen fassen.', 'Ellbogen eng am Körper nach hinten ziehen, langsam zurück.'], t: ['Brust bleibt am Polster, nicht zurücklehnen.', 'Am Ende die Schulterblätter zusammendrücken.', 'Schultern nicht hochziehen.'] },
        ko: { n: '내로우 그립', i: ['가슴을 패드에 대고 손잡이가 가슴 높이에 오게 맞춰요.', '팔을 편 상태로 손잡이를 잡아요.', '팔꿈치를 몸에 붙여 뒤로 당기고 천천히 돌아가요.'], t: ['가슴은 패드에 붙이고 뒤로 기대지 마세요.', '끝에서 견갑골을 모아요.', '어깨를 올리지 마세요.'] } },
      { id: 'wide', prim: ['upperback', 'shoulders'], sec: ['traps', 'biceps'], de: { n: 'Breiter Griff', i: ['Obere/äussere Griffe fassen, Handflächen nach unten.', 'Brust ans Polster.', 'Ellbogen seitlich nach hinten ziehen, langsam zurück.'], t: ['Ellbogen etwa auf Schulterhöhe.', 'Trifft mehr den oberen Rücken und die hintere Schulter.', 'Weniger Gewicht als beim engen Griff.'] },
        ko: { n: '와이드 그립', i: ['위쪽·바깥쪽 손잡이를 손바닥이 아래를 향하게 잡아요.', '가슴을 패드에 대요.', '팔꿈치를 옆으로 벌려 뒤로 당기고 천천히 돌아가요.'], t: ['팔꿈치는 어깨 높이 정도.', '등 상부와 뒤쪽 어깨에 더 자극이 와요.', '내로우 그립보다 가볍게 해요.'] } },
      { id: 'single', side: true, de: { n: 'Einarmig', i: ['Einen Griff fassen, Brust am Polster.', 'Ellbogen nach hinten ziehen, langsam zurück.', 'Danach Seite wechseln.'], t: ['Oberkörper nicht mitdrehen.', 'Gleich viele Wiederholungen pro Seite.', 'Gut, um eine schwächere Seite auszugleichen.'] },
        ko: { n: '한 팔', i: ['손잡이 하나를 잡고 가슴은 패드에.', '팔꿈치를 뒤로 당기고 천천히 돌아가요.', '그다음 반대쪽.'], t: ['상체가 같이 돌지 않게 해요.', '양쪽 횟수를 같게.', '약한 쪽을 보완하기 좋아요.'] } }
    ]
  },
  {
    id: 'pectoral', sticker: 'PECTORAL', brand: 'Technogym', ok: false,
    de: { n: 'Butterfly (Pectoral)' }, ko: { n: '펙 덱 플라이 (버터플라이)' },
    prim: ['chest'], sec: ['shoulders'], setup: ['seat', 'start'],
    view: 'front', pose: { hx: 100, hy: 132, l: 6, ls: -6, f: 8 },
    from: { a: 96, al: 1 }, to: { a: 70, al: .42 }, track: ['WL', 'WR'], draw: 'fly',
    vars: [
      { id: 'std', de: { n: 'Arme leicht gebeugt', i: ['Sitz so einstellen, dass die Arme auf Schulterhöhe sind.', 'Startposition so wählen, dass du nur eine leichte Dehnung in der Brust spürst.', 'Arme vor der Brust zusammenführen, kurz halten, langsam öffnen.'], t: ['Ellbogen leicht gebeugt lassen, der Winkel bleibt gleich.', 'Nicht zu weit nach hinten öffnen.', 'Rücken bleibt an der Lehne.'] },
        ko: { n: '팔 살짝 굽힘', i: ['팔이 어깨 높이에 오도록 의자를 맞춰요.', '가슴이 살짝 늘어나는 정도로 시작 위치를 정해요.', '가슴 앞에서 팔을 모으고 잠깐 멈춘 뒤 천천히 벌려요.'], t: ['팔꿈치는 살짝 굽힌 채 각도를 유지해요.', '뒤로 너무 많이 벌리지 마세요.', '등은 등받이에 붙여요.'] } }
    ]
  },
  {
    id: 'rear_delt', sticker: 'REAR DELT', brand: 'Technogym', ok: false,
    de: { n: 'Reverse Butterfly (hintere Schulter)' }, ko: { n: '리어 델트 플라이' },
    prim: ['shoulders', 'upperback'], sec: ['traps'], setup: ['seat', 'start'],
    view: 'front', back: true, pose: { hx: 100, hy: 132, l: 6, ls: -6, f: 8 },
    from: { a: 70, al: .42 }, to: { a: 96, al: 1 }, track: ['WL', 'WR'], draw: 'fly',
    vars: [
      { id: 'std', de: { n: 'Mit Blick zum Polster', i: ['Mit der Brust zum Polster sitzen, Griffe auf Schulterhöhe.', 'Arme vorne, Ellbogen leicht gebeugt.', 'Arme in einem Bogen nach hinten öffnen, langsam zurück.'], t: ['Bewegung kommt aus der hinteren Schulter, nicht aus dem Rücken.', 'Schultern nicht hochziehen.', 'Leichtes Gewicht, saubere Bewegung.'] },
        ko: { n: '패드를 보고 앉기', i: ['가슴을 패드 쪽으로 향해 앉고 손잡이는 어깨 높이.', '팔은 앞으로, 팔꿈치는 살짝 굽혀요.', '팔을 반원을 그리며 뒤로 벌리고 천천히 돌아가요.'], t: ['허리가 아니라 뒤쪽 어깨로 움직여요.', '어깨를 올리지 마세요.', '가벼운 무게로 정확하게.'] } }
    ]
  },
  {
    id: 'leg_press', sticker: 'LEG PRESS', brand: 'Technogym', ok: false,
    de: { n: 'Beinpresse' }, ko: { n: '레그 프레스' },
    prim: ['quads', 'glutes'], sec: ['hamstrings', 'calves'], setup: ['back', 'foot'],
    view: 'side', pose: { hx: 74, hy: 132, t: -38, a: 14, f: -40 },
    from: { th: -142, sh: 78 }, to: { th: -76, sh: 2 }, track: ['A'], draw: 'legpress',
    vars: [
      { id: 'std', de: { n: 'Füsse hüftbreit', i: ['Rückenlehne so einstellen, dass die Knie am Start etwa 90° gebeugt sind.', 'Füsse hüftbreit in die Mitte der Platte.', 'Platte wegdrücken, bis die Beine fast gestreckt sind, langsam zurück.'], t: ['Knie zeigen in Richtung Zehen, nicht nach innen.', 'Knie oben nicht durchdrücken.', 'Gesäss bleibt auf dem Sitz, unteren Rücken nicht abheben.'] },
        ko: { n: '골반 너비', i: ['시작할 때 무릎이 약 90°가 되도록 등받이를 맞춰요.', '발은 골반 너비로 발판 가운데에.', '다리가 거의 펴질 때까지 밀고 천천히 돌아가요.'], t: ['무릎은 발끝 방향, 안으로 모이지 않게.', '위에서 무릎을 잠그지 마세요.', '엉덩이와 허리가 의자에서 뜨지 않게 해요.'] } },
      { id: 'high', prim: ['glutes', 'hamstrings'], sec: ['quads'], de: { n: 'Füsse hoch', i: ['Füsse oben auf die Platte, etwas breiter.', 'Gleiche Bewegung wie normal.', 'Durch die Fersen drücken.'], t: ['Trifft mehr Gesäss und hintere Oberschenkel.', 'Fersen bleiben auf der Platte.', 'Nicht zu tief, wenn das Becken sich einrollt.'] },
        ko: { n: '발 높게', i: ['발을 발판 위쪽에 조금 넓게 둬요.', '동작은 기본과 같아요.', '뒤꿈치로 밀어요.'], t: ['엉덩이와 햄스트링에 더 자극이 와요.', '뒤꿈치가 발판에서 떨어지지 않게.', '골반이 말리면 그 전까지만 내려가요.'] } },
      { id: 'single', side: true, de: { n: 'Einbeinig', i: ['Ein Fuss in die Mitte der Platte, der andere auf den Boden oder die Fussstütze.', 'Weniger Gewicht als beidbeinig.', 'Drücken, langsam zurück, dann Seite wechseln.'], t: ['Knie bleibt stabil über dem Fuss.', 'Gleich viele Wiederholungen pro Seite.', 'Gut für Seitenunterschiede.'] },
        ko: { n: '한 다리', i: ['한 발은 발판 가운데, 다른 발은 바닥이나 발받침에.', '두 다리보다 가볍게.', '밀고 천천히 돌아간 뒤 반대쪽.'], t: ['무릎이 발 위에서 흔들리지 않게.', '양쪽 횟수를 같게.', '좌우 차이를 줄이는 데 좋아요.'] } }
    ]
  },
  {
    id: 'leg_extension', sticker: 'LEG EXTENSION', brand: 'Technogym', ok: true,
    de: { n: 'Beinstrecker' }, ko: { n: '레그 익스텐션' },
    prim: ['quads'], sec: [], setup: ['back', 'pad'],
    view: 'side', pose: { hx: 88, hy: 118, t: -4, th: -90, a: 10, f: -36 },
    from: { sh: 96 }, to: { sh: 8 }, track: ['A'], draw: 'legext',
    vars: [
      { id: 'std', de: { n: 'Beidbeinig', i: ['Lehne so einstellen, dass das Knie auf Höhe der Drehachse ist.', 'Polster vorne knapp über dem Fussgelenk.', 'Beine strecken, oben kurz halten, langsam zurück.'], t: ['Griffe festhalten, Gesäss bleibt auf dem Sitz.', 'Nicht mit Schwung hochschnellen.', 'Unten das Gewicht nicht ablegen.'] },
        ko: { n: '두 다리', i: ['무릎이 기계 회전축과 같은 높이에 오도록 등받이를 맞춰요.', '패드는 발목 바로 위 앞쪽에.', '다리를 펴고 위에서 잠깐 멈춘 뒤 천천히 내려요.'], t: ['손잡이를 잡고 엉덩이가 뜨지 않게.', '반동으로 차올리지 마세요.', '아래에서 무게를 완전히 내려놓지 마세요.'] } },
      { id: 'single', side: true, de: { n: 'Einbeinig', i: ['Gleiche Einstellung, nur ein Bein arbeitet.', 'Strecken, kurz halten, langsam zurück.', 'Danach Seite wechseln.'], t: ['Gut bei Seitenunterschieden.', 'Hüfte bleibt gerade.', 'Wenig Gewicht wählen.'] },
        ko: { n: '한 다리', i: ['설정은 같고 한 다리만 움직여요.', '펴고 잠깐 멈춘 뒤 천천히 내려요.', '그다음 반대쪽.'], t: ['좌우 차이가 있을 때 좋아요.', '골반은 곧게.', '가벼운 무게로.'] } }
    ]
  },
  {
    id: 'leg_curl', sticker: 'LEG CURL', brand: 'Technogym', ok: true,
    de: { n: 'Beinbeuger (sitzend)' }, ko: { n: '시티드 레그 컬' },
    prim: ['hamstrings'], sec: [], setup: ['back', 'pad'],
    view: 'side', pose: { hx: 88, hy: 118, t: -4, th: -90, a: 10, f: -36 },
    from: { sh: 6 }, to: { sh: 108 }, track: ['A'], draw: 'legcurl',
    vars: [
      { id: 'std', de: { n: 'Beidbeinig', i: ['Lehne so einstellen, dass das Knie auf Höhe der Drehachse ist.', 'Oberschenkelpolster fest auf die Beine, Unterschenkelpolster hinten an der Wade.', 'Fersen nach unten und hinten ziehen, langsam zurück.'], t: ['Hüfte bleibt am Sitz.', 'Zehen leicht anziehen.', 'Langsam zurück, nicht vom Gewicht hochziehen lassen.'] },
        ko: { n: '두 다리', i: ['무릎이 회전축과 같은 높이에 오도록 등받이를 맞춰요.', '허벅지 패드는 단단히, 종아리 패드는 종아리 뒤쪽에.', '뒤꿈치를 아래·뒤로 당기고 천천히 돌아가요.'], t: ['골반은 의자에 붙여요.', '발끝은 살짝 몸 쪽으로.', '무게에 끌려가지 않게 천천히 돌아가요.'] } }
    ]
  },
  {
    id: 'adductor', sticker: 'ADDUCTOR', brand: 'Technogym', ok: true,
    de: { n: 'Adduktoren (Beine schliessen)' }, ko: { n: '이너 타이 (어덕션)' },
    prim: ['adductors'], sec: [], setup: ['start'],
    view: 'front', pose: { hx: 100, hy: 120, a: 18, f: -28 },
    from: { l: 46, ls: -46 }, to: { l: 6, ls: -6 }, track: ['KL', 'KR'], draw: 'thigh', inner: true,
    vars: [
      { id: 'std', de: { n: 'Beine schliessen', i: ['Startposition so wählen, dass du eine leichte Dehnung spürst.', 'Polster an der Innenseite der Knie.', 'Beine zusammendrücken, kurz halten, langsam öffnen.'], t: ['Rücken an der Lehne, Griffe festhalten.', 'Nicht zu weit öffnen.', 'Langsam zurück, nicht aufschlagen lassen.'] },
        ko: { n: '다리 모으기', i: ['살짝 늘어나는 느낌이 드는 시작 위치를 정해요.', '패드는 무릎 안쪽에.', '다리를 모으고 잠깐 멈춘 뒤 천천히 벌려요.'], t: ['등은 등받이에, 손잡이를 잡아요.', '너무 넓게 벌리지 마세요.', '천천히 돌아가고 부딪히지 않게.'] } }
    ]
  },
  {
    id: 'abductor', sticker: 'ABDUCTOR', brand: 'Technogym', ok: true,
    de: { n: 'Abduktoren (Beine öffnen)' }, ko: { n: '아웃 타이 (어브덕션)' },
    prim: ['glutes', 'abductors'], sec: [], setup: ['start'],
    view: 'front', pose: { hx: 100, hy: 120, a: 18, f: -28 },
    from: { l: 6, ls: -6 }, to: { l: 44, ls: -44 }, track: ['KL', 'KR'], draw: 'thigh',
    vars: [
      { id: 'std', de: { n: 'Beine öffnen', i: ['Polster an der Aussenseite der Knie.', 'Aufrecht sitzen, Griffe festhalten.', 'Beine nach aussen drücken, kurz halten, langsam schliessen.'], t: ['Oberkörper leicht nach vorne lehnen trifft mehr das Gesäss.', 'Nicht mit Schwung arbeiten.', 'Becken bleibt ruhig.'] },
        ko: { n: '다리 벌리기', i: ['패드는 무릎 바깥쪽에.', '곧게 앉아 손잡이를 잡아요.', '다리를 바깥으로 밀고 잠깐 멈춘 뒤 천천히 모아요.'], t: ['상체를 살짝 앞으로 숙이면 엉덩이에 더 자극이 와요.', '반동을 쓰지 마세요.', '골반은 움직이지 않게.'] } }
    ]
  },
  {
    id: 'abdominal_crunch', sticker: 'ABDOMINAL CRUNCH', brand: 'Technogym', ok: false,
    de: { n: 'Bauchmaschine (Crunch)' }, ko: { n: '앱도미널 크런치 머신' },
    prim: ['abs'], sec: ['obliques'], setup: ['seat'],
    view: 'side', pose: { hx: 90, hy: 122, th: -90, sh: 88, a: -18, f: -150 },
    from: { t: -6 }, to: { t: 38 }, track: ['head'], draw: 'crunch',
    vars: [
      { id: 'std', de: { n: 'Crunch', i: ['Sitz so einstellen, dass die Polster auf Brust- oder Schulterhöhe liegen.', 'Füsse unter die Rollen, Griffe fassen.', 'Oberkörper einrollen, als würdest du das Brustbein zum Bauchnabel bringen, langsam zurück.'], t: ['Bewegung kommt aus dem Bauch, nicht aus den Armen.', 'Ausatmen beim Einrollen.', 'Nicht ganz nach hinten zurücklehnen, Spannung halten.'] },
        ko: { n: '크런치', i: ['패드가 가슴이나 어깨 높이에 오도록 의자를 맞춰요.', '발은 롤러 아래, 손잡이를 잡아요.', '명치를 배꼽 쪽으로 말듯이 상체를 말고 천천히 돌아가요.'], t: ['팔이 아니라 배로 움직여요.', '말 때 숨을 내쉬어요.', '뒤로 완전히 기대지 말고 긴장을 유지해요.'] } }
    ]
  },
  {
    id: 'lower_back', sticker: 'LOWER BACK', brand: 'Technogym', ok: true,
    de: { n: 'Rückenstrecker' }, ko: { n: '로워 백 익스텐션' },
    prim: ['lowerback'], sec: [], setup: ['seat', 'start'],
    view: 'side', pose: { hx: 88, hy: 122, th: -90, sh: 88, a: -24, f: -140 },
    from: { t: 34 }, to: { t: -8 }, track: ['head'], draw: 'lowback',
    vars: [
      { id: 'std', de: { n: 'Rückenstrecken', i: ['Rückenpolster auf Höhe der Schulterblätter, Füsse auf die Stütze.', 'Arme vor der Brust verschränken oder Griffe fassen.', 'Oberkörper kontrolliert nach hinten strecken bis zur aufrechten Position, langsam zurück.'], t: ['Nicht ins Hohlkreuz überstrecken.', 'Langsam und ohne Schwung.', 'Leichtes Gewicht, das Ziel ist Kontrolle.'] },
        ko: { n: '등 펴기', i: ['등 패드는 견갑골 높이, 발은 발받침에.', '팔은 가슴 앞에 교차하거나 손잡이를 잡아요.', '상체를 똑바로 설 때까지 천천히 뒤로 펴고 돌아가요.'], t: ['허리를 과하게 젖히지 마세요.', '반동 없이 천천히.', '가벼운 무게로 조절에 집중해요.'] } }
    ]
  },
  {
    id: 'rotary_torso', sticker: 'ROTARY TORSO', brand: 'Technogym', ok: false,
    de: { n: 'Rumpfrotation (Rotary Torso)' }, ko: { n: '로터리 토르소' },
    prim: ['obliques'], sec: ['abs'], setup: ['start'],
    view: 'front', side: true, pose: { hx: 100, hy: 132, l: 6, ls: -6, a: 30, f: -62 },
    from: { tw: -1 }, to: { tw: 1 }, track: ['head'], draw: 'rotary',
    vars: [
      { id: 'std', de: { n: 'Drehung', i: ['Startposition für eine Seite einstellen, Knie zwischen die Polster.', 'Arme an die Brustpolster, aufrecht sitzen.', 'Oberkörper langsam zur Seite drehen, kontrolliert zurück; danach andere Seite.'], t: ['Becken bleibt fest, nur der Oberkörper dreht.', 'Kleine, langsame Bewegung, kein Schwung.', 'Ausatmen beim Drehen.'] },
        ko: { n: '회전', i: ['한쪽 방향으로 시작 위치를 맞추고 무릎을 패드 사이에.', '팔은 가슴 패드에, 곧게 앉아요.', '상체를 천천히 옆으로 돌리고 돌아가요. 그다음 반대쪽.'], t: ['골반은 고정, 상체만 돌려요.', '작고 느리게, 반동 없이.', '돌릴 때 숨을 내쉬어요.'] } }
    ]
  },
  {
    id: 'arm_curl', sticker: 'ARM CURL', brand: 'Technogym', ok: false,
    de: { n: 'Bizepsmaschine (Arm Curl)' }, ko: { n: '암 컬 머신' },
    prim: ['biceps'], sec: ['forearms'], setup: ['seat'],
    view: 'side', pose: { hx: 84, hy: 124, t: 10, th: -90, sh: 88, a: -62 },
    from: { f: -8 }, to: { f: -122 }, track: ['W'], draw: 'armpad',
    vars: [
      { id: 'std', de: { n: 'Beidarmig', i: ['Sitz so einstellen, dass die Oberarme ganz auf dem Polster liegen und die Ellbogen auf der Drehachse sind.', 'Griffe mit den Handflächen nach oben fassen.', 'Unterarme hochbeugen, oben kurz halten, langsam strecken.'], t: ['Oberarme bleiben auf dem Polster.', 'Unten die Arme fast ganz strecken.', 'Handgelenke gerade halten.'] },
        ko: { n: '두 팔', i: ['위팔이 패드에 완전히 닿고 팔꿈치가 회전축에 오도록 의자를 맞춰요.', '손바닥이 위를 향하게 손잡이를 잡아요.', '팔을 굽혀 올리고 잠깐 멈춘 뒤 천천히 펴요.'], t: ['위팔은 패드에서 떨어지지 않게.', '아래에서 팔을 거의 끝까지 펴요.', '손목은 곧게.'] } }
    ]
  },
  {
    id: 'arm_extension', sticker: 'ARM EXTENSION', brand: 'Technogym', ok: false,
    de: { n: 'Trizepsmaschine (Arm Extension)' }, ko: { n: '암 익스텐션 머신' },
    prim: ['triceps'], sec: [], setup: ['seat'],
    view: 'side', pose: { hx: 84, hy: 124, t: 10, th: -90, sh: 88, a: -62 },
    from: { f: -122 }, to: { f: -6 }, track: ['W'], draw: 'armpad',
    vars: [
      { id: 'std', de: { n: 'Beidarmig', i: ['Sitz so einstellen, dass die Ellbogen auf der Drehachse liegen.', 'Oberarme aufs Polster, Griffe fassen.', 'Arme strecken, kurz halten, langsam beugen.'], t: ['Oberarme bleiben ruhig auf dem Polster.', 'Ellbogen nicht nach aussen kippen lassen.', 'Oben nicht durchdrücken.'] },
        ko: { n: '두 팔', i: ['팔꿈치가 회전축에 오도록 의자를 맞춰요.', '위팔을 패드에 대고 손잡이를 잡아요.', '팔을 펴고 잠깐 멈춘 뒤 천천히 굽혀요.'], t: ['위팔은 패드 위에서 움직이지 않게.', '팔꿈치가 바깥으로 벌어지지 않게.', '끝에서 팔꿈치를 잠그지 마세요.'] } }
    ]
  },
  {
    id: 'knee_raise', sticker: 'KNEE RAISE', brand: '', ok: false, body: true,
    de: { n: 'Knieheben (Captain\'s Chair)' }, ko: { n: '니 레이즈 (캡틴스 체어)' },
    prim: ['abs', 'hipflex'], sec: ['obliques'], setup: [],
    view: 'side', pose: { hx: 96, hy: 106, t: 0, a: 0, f: -90 },
    from: { th: -4, sh: 6 }, to: { th: -100, sh: 86 }, track: ['K'], draw: 'chair',
    vars: [
      { id: 'knees', de: { n: 'Knie anziehen', i: ['Unterarme auf die Polster, Rücken an die Lehne, Beine hängen lassen.', 'Knie bis mindestens auf Hüfthöhe hochziehen.', 'Becken am Ende leicht einrollen, langsam absenken.'], t: ['Nicht schwingen: unten kurz ruhig werden.', 'Rücken bleibt an der Lehne.', 'Ausatmen beim Hochziehen.'] },
        ko: { n: '무릎 올리기', i: ['팔뚝은 패드에, 등은 등받이에 대고 다리를 늘어뜨려요.', '무릎을 최소 골반 높이까지 올려요.', '끝에서 골반을 살짝 말고 천천히 내려요.'], t: ['흔들지 말고 아래에서 잠깐 멈춰요.', '등은 등받이에 붙여요.', '올릴 때 숨을 내쉬어요.'] } },
      { id: 'straight', de: { n: 'Gestreckte Beine', i: ['Startposition wie beim Knieheben.', 'Beine fast gestreckt bis auf Hüfthöhe heben.', 'Langsam absenken.'], t: ['Deutlich schwerer als mit gebeugten Knien.', 'Kein Hohlkreuz.', 'Lieber weniger Wiederholungen, dafür sauber.'] },
        ko: { n: '다리 펴서', i: ['시작 자세는 무릎 올리기와 같아요.', '다리를 거의 편 채 골반 높이까지 올려요.', '천천히 내려요.'], t: ['무릎을 굽힐 때보다 훨씬 어려워요.', '허리가 뜨지 않게.', '횟수를 줄이더라도 정확하게.'] } },
      { id: 'oblique', prim: ['obliques', 'abs'], sec: ['hipflex'], de: { n: 'Schräg (seitlich)', i: ['Knie abwechselnd zur linken und rechten Schulter ziehen.', 'Becken dreht leicht mit.', 'Langsam absenken.'], t: ['Nicht pendeln.', 'Eine Wiederholung = links + rechts.', 'Ausatmen beim Hochziehen.'] },
        ko: { n: '사선', i: ['무릎을 왼쪽·오른쪽 어깨 쪽으로 번갈아 올려요.', '골반이 살짝 같이 돌아가요.', '천천히 내려요.'], t: ['흔들지 마세요.', '왼쪽 + 오른쪽 = 1회.', '올릴 때 숨을 내쉬어요.'] } }
    ]
  },
  {
    id: 'cable', sticker: 'DUAL ADJUSTABLE PULLEY', brand: 'Technogym', ok: false,
    de: { n: 'Kabelzug' }, ko: { n: '케이블 머신' },
    prim: ['triceps'], sec: [], setup: ['handle'],
    view: 'side', pose: { hx: 92, hy: 108, t: 10, th: 0, sh: 0, a: -8 },
    from: { f: -118 }, to: { f: -4 }, track: ['W'], draw: 'cable',
    vars: [
      { id: 'pushdown', de: { n: 'Trizepsdrücken', i: ['Rolle ganz oben, Seil oder Stange fassen.', 'Ellbogen seitlich am Körper, leicht nach vorne gelehnt.', 'Unterarme nach unten strecken, langsam zurück bis etwa 90°.'], t: ['Ellbogen bleiben am Körper, nur die Unterarme bewegen sich.', 'Schultern unten.', 'Unten kurz halten.'] },
        ko: { n: '트라이셉스 푸시다운', i: ['도르래를 맨 위에 두고 로프나 바를 잡아요.', '팔꿈치는 몸 옆에, 상체는 살짝 앞으로.', '팔을 아래로 펴고 약 90°까지 천천히 돌아가요.'], t: ['팔꿈치는 몸에 붙이고 팔뚝만 움직여요.', '어깨는 내려요.', '아래에서 잠깐 멈춰요.'] } },
      { id: 'crunch', prim: ['abs'], sec: ['obliques'], de: { n: 'Kabel-Crunch (kniend)', i: ['Rolle oben, Seil fassen, vor dem Turm knien.', 'Hände neben dem Kopf, Hüfte bleibt hoch.', 'Oberkörper einrollen, Ellbogen Richtung Knie, langsam zurück.'], t: ['Bewegung aus dem Bauch, nicht aus den Armen.', 'Hüfte bewegt sich nicht nach hinten.', 'Ausatmen beim Einrollen.'] },
        ko: { n: '케이블 크런치 (무릎 꿇고)', i: ['도르래는 위, 로프를 잡고 기계 앞에 무릎을 꿇어요.', '손은 머리 옆, 골반은 높게 유지해요.', '팔꿈치를 무릎 쪽으로 상체를 말고 천천히 돌아가요.'], t: ['팔이 아니라 배로 움직여요.', '골반이 뒤로 빠지지 않게.', '말 때 숨을 내쉬어요.'] } },
      { id: 'woodchop', side: true, prim: ['obliques'], sec: ['abs', 'shoulders'], de: { n: 'Holzhacker', i: ['Rolle oben, seitlich zum Turm stehen, Griff mit beiden Händen.', 'Arme fast gestreckt diagonal nach unten zur anderen Hüfte ziehen.', 'Langsam zurück, danach Seite wechseln.'], t: ['Drehung kommt aus dem Rumpf, Arme bleiben lang.', 'Füsse fest, Knie leicht gebeugt.', 'Kontrolliert, kein Schwung.'] },
        ko: { n: '우드찹', i: ['도르래는 위, 기계 옆으로 서서 두 손으로 손잡이를 잡아요.', '팔을 거의 편 채 반대쪽 골반 쪽으로 대각선으로 당겨요.', '천천히 돌아가고 반대쪽도.'], t: ['팔이 아니라 몸통으로 돌려요.', '발은 단단히, 무릎은 살짝 굽혀요.', '반동 없이 조절해요.'] } },
      { id: 'facepull', prim: ['shoulders', 'upperback'], sec: ['traps'], de: { n: 'Face Pull', i: ['Rolle auf Kopfhöhe, Seil fassen, Daumen zeigen nach hinten.', 'Einen Schritt zurück, Arme gestreckt.', 'Seil zum Gesicht ziehen, Ellbogen hoch und nach aussen, langsam zurück.'], t: ['Gut für Haltung und hintere Schulter.', 'Leichtes Gewicht.', 'Am Ende die Schulterblätter zusammen.'] },
        ko: { n: '페이스 풀', i: ['도르래는 머리 높이, 엄지가 뒤를 향하게 로프를 잡아요.', '한 걸음 뒤로, 팔을 펴요.', '팔꿈치를 높이·바깥으로 하며 얼굴 쪽으로 당기고 천천히 돌아가요.'], t: ['자세와 뒤쪽 어깨에 좋아요.', '가벼운 무게로.', '끝에서 견갑골을 모아요.'] } }
    ]
  },
  /* ----- added 09.12.2026 from Aron's photos (Fitness First Trier Zentrum) ----- */
  {
    id: 'lat_machine', sticker: 'LAT MACHINE', brand: 'Technogym', ok: true,
    de: { n: 'Latzug mit Stange (Lat Machine)' }, ko: { n: '랫 풀다운 (바)' },
    prim: ['lats'], sec: ['biceps', 'shoulders'], setup: ['seat'],
    view: 'front', back: true, pose: { hx: 100, hy: 132, l: 6, ls: -6 },
    from: { a: 158, f: 6 }, to: { a: 42, f: 122 }, track: ['WL', 'WR'], draw: 'pull',
    vars: [
      { id: 'wide', de: { n: 'Breite Stange zur Brust', i: ['Knie fest unter das Polster, Stange breit fassen.', 'Brust raus, Oberkörper leicht nach hinten lehnen.', 'Stange zur oberen Brust ziehen, langsam wieder hochlassen, bis die Arme fast gestreckt sind.'], t: ['Rücken gerade halten (steht auch auf dem Gerät).', 'Zurück langsamer als beim Ziehen.', 'Am Ende die Griffe kontrolliert zurückführen, das Gewicht nicht fallen lassen.'] },
        ko: { n: '와이드 바, 가슴으로', i: ['무릎을 패드 아래에 고정하고 바를 넓게 잡아요.', '가슴을 펴고 상체를 살짝 뒤로 기대요.', '바를 가슴 위쪽까지 당기고 팔이 거의 펴질 때까지 천천히 올려요.'], t: ['등은 곧게 유지해요 (기구에도 적혀 있어요).', '돌아갈 때는 당길 때보다 천천히.', '끝나면 손잡이를 천천히 돌려놓고 무게를 떨어뜨리지 마세요.'] } },
      { id: 'under', sec: ['biceps', 'forearms'], de: { n: 'Untergriff schulterbreit', i: ['Stange schulterbreit fassen, Handflächen zeigen zu dir.', 'Brust raus, Blick nach vorne.', 'Ellbogen eng nach unten ziehen, bis die Stange auf Kinnhöhe ist, langsam zurück.'], t: ['Trifft mehr den Bizeps.', 'Schultern unten lassen.', 'Kein Schwung aus dem Oberkörper.'] },
        ko: { n: '언더그립 어깨 너비', i: ['바를 어깨 너비로, 손바닥이 나를 보게 잡아요.', '가슴을 펴고 앞을 봐요.', '팔꿈치를 몸 가까이 아래로 당겨 바가 턱 높이에 오면 천천히 돌아가요.'], t: ['이두근에 더 자극이 와요.', '어깨는 내려 두세요.', '상체 반동을 쓰지 마세요.'] } }
    ]
  },
  {
    id: 'assisted_dip_chin', sticker: 'DIP/KLIMMZUG UNTERSTÜTZT', brand: 'Life Fitness', ok: true, assist: true,
    de: { n: 'Dip & Klimmzug mit Unterstützung' }, ko: { n: '어시스트 딥 & 친업' },
    prim: ['lats'], sec: ['biceps', 'shoulders'], setup: [],
    view: 'side', pose: { hx: 100, hy: 150, t: 0, th: 0, sh: 90, a: -172, f: 0 },
    from: { hy: 150, a: -172, f: 0 }, to: { hy: 116, a: -95, f: -137 }, track: ['head'], draw: 'assist',
    vars: [
      { id: 'chin', de: { n: 'Klimmzug', i: ['Gewicht als Unterstützung einstellen: mehr kg = leichter.', 'Füsse auf die Fussablagen, Griffe oben fassen, Knie auf das Polster.', 'Körper langsam nach oben ziehen, Brust raus; kontrolliert zurück, bis die Arme fast gestreckt sind.'], t: ['Ziel über die Wochen: weniger Unterstützung.', 'Zum Absteigen das Polster ganz hochbringen, bis die Gewichte aufliegen, dann rückwärts absteigen.', 'Nicht ruckartig hochziehen.'] },
        ko: { n: '친업', i: ['보조 무게를 맞춰요: kg가 많을수록 쉬워요.', '발은 발판에, 위 손잡이를 잡고 무릎을 패드에 올려요.', '가슴을 펴고 천천히 몸을 끌어올린 뒤 팔이 거의 펴질 때까지 천천히 내려가요.'], t: ['몇 주에 걸쳐 보조 무게를 줄이는 게 목표예요.', '내릴 때는 패드를 끝까지 올려 무게가 닿게 한 뒤 뒤로 내려와요.', '반동으로 당기지 마세요.'] } },
      { id: 'dip', prim: ['triceps', 'chest'], sec: ['shoulders'], from: { hy: 120, a: 0, f: 0 }, to: { hy: 140, a: 50, f: -105 },
        de: { n: 'Dip', i: ['Griffe in die innere oder äussere Position drehen, Füsse auf die Fussablagen.', 'Griffe fassen, Knie auf das Polster, Arme gestreckt.', 'Körper kontrolliert absenken, Brust raus, Schultern zurück; langsam wieder hochdrücken.'], t: ['Nur so tief, wie es in der Schulter angenehm ist.', 'Ellbogen zeigen nach hinten, nicht weit nach aussen.', 'Mehr kg = mehr Hilfe; Ziel ist, sie langsam zu senken.'] },
        ko: { n: '딥', i: ['손잡이를 안쪽이나 바깥쪽으로 돌리고 발은 발판에.', '손잡이를 잡고 무릎을 패드에, 팔은 펴요.', '가슴을 펴고 어깨를 뒤로 한 채 천천히 내려갔다가 다시 밀어 올라와요.'], t: ['어깨가 편한 깊이까지만 내려가요.', '팔꿈치는 뒤쪽으로, 옆으로 많이 벌리지 마세요.', 'kg가 많을수록 도움이 커요. 조금씩 줄여 가요.'] } }
    ]
  },
  {
    id: 'ab_crunch', sticker: 'AB CRUNCH', brand: 'Technogym', ok: true, plates: 'one',
    de: { n: 'Bauchbank mit Scheiben (Ab Crunch)' }, ko: { n: '앱 크런치 벤치 (원판)' },
    prim: ['abs'], sec: [], setup: [],
    view: 'side', pose: { hx: 112, hy: 140, th: -128, sh: 100, a: 172, f: -150 },
    from: { t: -62 }, to: { t: -18 }, track: ['head'], draw: 'abbench',
    vars: [
      { id: 'std', de: { n: 'Crunch', i: ['Scheiben auf den Hebel stecken (0 bis 30 kg, 5- und 10-kg-Scheiben).', 'Zurücklegen, Füsse fest, Griffe neben dem Kopf fassen.', 'Oberkörper einrollen, bis die Schulterblätter abheben; langsam zurück.'], t: ['Ohne Scheiben anfangen und die Bewegung lernen.', 'Kinn leicht zur Brust, Nacken nicht ziehen.', 'Ausatmen beim Einrollen, unten Spannung halten.'] },
        ko: { n: '크런치', i: ['레버에 원판을 끼워요 (0–30kg, 5kg·10kg 원판).', '뒤로 누워 발을 고정하고 머리 옆 손잡이를 잡아요.', '견갑골이 뜰 때까지 상체를 말고 천천히 돌아가요.'], t: ['처음엔 원판 없이 동작부터 익혀요.', '턱은 살짝 당기고 목을 끌지 마세요.', '말 때 숨을 내쉬고 아래에서도 긴장을 유지해요.'] } }
    ]
  },
  {
    id: 'hack_squat', sticker: 'HACK SQUAT', brand: 'Hammer Strength', ok: true, plates: 'side',
    de: { n: 'Hackenschmidt-Kniebeuge (Hack Squat)' }, ko: { n: '핵 스쿼트' },
    prim: ['quads', 'glutes'], sec: ['hamstrings'], setup: [],
    view: 'side', pose: { hx: 90, hy: 100, t: -35, a: -60, f: -120 },
    from: { hx: 90, hy: 100, th: -35, sh: 0 }, to: { hx: 110, hy: 129, th: -93, sh: 116 }, track: ['H'], draw: 'hack',
    vars: [
      { id: 'std', de: { n: 'Füsse schulterbreit', i: ['Rücken an das Polster, Schultern unter die Polster, Füsse schulterbreit auf die Platte.', 'Sicherung lösen, Knie langsam beugen, bis die Oberschenkel etwa waagrecht sind.', 'Durch die ganze Fusssohle hochdrücken, oben Knie nicht durchdrücken.'], t: ['Der Schlitten wiegt schon 57 kg (Aufkleber). Trag hier nur die Scheiben ein.', 'Knie zeigen in Richtung Zehen.', 'Rücken bleibt ganz am Polster.'] },
        ko: { n: '발 어깨 너비', i: ['등을 패드에, 어깨를 패드 아래에, 발은 어깨 너비로 발판에.', '안전 장치를 풀고 허벅지가 거의 수평이 될 때까지 천천히 무릎을 굽혀요.', '발바닥 전체로 밀어 올라가고 위에서 무릎을 잠그지 마세요.'], t: ['썰매 자체가 이미 57kg이에요 (스티커). 여기엔 원판 무게만 적어요.', '무릎은 발끝 방향으로.', '등은 패드에서 떨어지지 않게.'] } }
    ]
  },
  {
    id: 'pendulum_kickback', sticker: 'PENDULUM KICK BACK', brand: 'Glutebuilder', ok: true, plates: 'one',
    de: { n: 'Pendel-Kickback (Gesäss)' }, ko: { n: '펜듈럼 킥백' },
    prim: ['glutes', 'hamstrings'], sec: [], setup: ['pad'],
    view: 'side', pose: { hx: 100, hy: 112, t: 42, a: -78, f: 0 },
    from: { th: -62, sh: 92 }, to: { th: 58, sh: 14 }, track: ['A'], draw: 'kickback',
    vars: [
      { id: 'std', side: true, de: { n: 'Einbeinig nach hinten', i: ['Brust ans Polster, Griffe fassen, ein Fuss auf das Fusspolster.', 'Bein mit Kraft aus dem Gesäss nach hinten und oben drücken.', 'Oben kurz halten, langsam zurück; danach Seite wechseln.'], t: ['Kein Hohlkreuz: Bauch fest, Becken bleibt gerade.', 'Standbein leicht gebeugt.', 'Gleiche Wiederholungen auf beiden Seiten.'] },
        ko: { n: '한 다리 뒤로', i: ['가슴을 패드에 대고 손잡이를 잡고 한 발을 발 패드에 올려요.', '엉덩이 힘으로 다리를 뒤·위로 밀어요.', '위에서 잠깐 멈추고 천천히 돌아간 뒤 반대쪽.'], t: ['허리가 꺾이지 않게 배에 힘, 골반은 곧게.', '지지하는 다리는 살짝 굽혀요.', '양쪽 횟수를 같게.'] } }
    ]
  },
  {
    id: 'hip_thrust', sticker: 'HIP THRUST ELITE', brand: 'Glutebuilder', ok: true, plates: 'side',
    de: { n: 'Hip Thrust (Maschine)' }, ko: { n: '힙 스러스트 머신' },
    prim: ['glutes', 'hamstrings'], sec: [], setup: ['pad'],
    view: 'side', pose: { a: 40, f: 0 },
    from: { hx: 100, hy: 140, t: -70, th: -115, sh: 103 }, to: { hx: 103, hy: 124, t: -90, th: -90, sh: 90 }, track: ['H'], draw: 'hipthrust',
    vars: [
      { id: 'std', de: { n: 'Hüfte hoch', i: ['Oberer Rücken auf das Polster, Gurt bzw. Polster über die Hüfte, Füsse flach auf die Platte.', 'Hüfte nach oben drücken, bis Oberkörper und Oberschenkel eine Linie bilden.', 'Oben das Gesäss fest anspannen, langsam absenken.'], t: ['Knie oben etwa im rechten Winkel.', 'Kinn leicht zur Brust, Rippen unten: kein Hohlkreuz.', 'Durch die Fersen drücken.'] },
        ko: { n: '골반 올리기', i: ['등 위쪽을 패드에, 벨트나 패드를 골반 위에, 발은 발판에 평평하게.', '상체와 허벅지가 일직선이 될 때까지 골반을 밀어 올려요.', '위에서 엉덩이를 꽉 조이고 천천히 내려요.'], t: ['위에서 무릎은 약 90°.', '턱은 살짝 당기고 갈비뼈는 내려서 허리가 꺾이지 않게.', '뒤꿈치로 밀어요.'] } }
    ]
  },
  {
    id: 'multi_abductor', sticker: '3D MULTI ABDUCTOR', brand: 'Glutebuilder', ok: true, plates: 'one',
    de: { n: '3D Multi Abduktor (Gesäss)' }, ko: { n: '3D 멀티 어브덕터' },
    prim: ['glutes'], sec: ['abductors'], setup: ['back'],
    view: 'front', pose: { hx: 100, hy: 120, a: 18, f: -28 },
    from: { l: 6, ls: -6 }, to: { l: 46, ls: -46 }, track: ['KL', 'KR'], draw: 'thigh',
    vars: [
      { id: 'upright', de: { n: 'Lehne steil', i: ['Rückenlehne steil stellen, Polster an der Aussenseite der Knie.', 'Griffe fassen, Rücken an die Lehne.', 'Knie nach aussen drücken, kurz halten, langsam zurück.'], t: ['Becken bleibt ruhig, kein Schwung.', 'Oben 1 Sekunde halten.', 'Die Lehne verstellt, welchen Teil vom Gesäss du triffst.'] },
        ko: { n: '등받이 세움', i: ['등받이를 세우고 패드는 무릎 바깥쪽에.', '손잡이를 잡고 등은 등받이에.', '무릎을 바깥으로 밀고 잠깐 멈춘 뒤 천천히 돌아가요.'], t: ['골반은 고정, 반동 없이.', '끝에서 1초 멈춰요.', '등받이 각도에 따라 엉덩이의 다른 부분에 자극이 와요.'] } },
      { id: 'reclined', de: { n: 'Lehne flach', i: ['Rückenlehne weiter nach hinten stellen.', 'Polster an der Aussenseite der Knie, Griffe fassen.', 'Knie nach aussen drücken, kurz halten, langsam zurück.'], t: ['Trifft eher den unteren, grossen Gesässmuskel.', 'Gleiche Wiederholungen wie bei der steilen Lehne, dann vergleichen.', 'Langsam zurück, nicht aufschlagen lassen.'] },
        ko: { n: '등받이 눕힘', i: ['등받이를 더 뒤로 젖혀요.', '패드는 무릎 바깥쪽, 손잡이를 잡아요.', '무릎을 바깥으로 밀고 잠깐 멈춘 뒤 천천히 돌아가요.'], t: ['아래쪽 큰 엉덩이 근육에 더 자극이 와요.', '세운 등받이와 같은 횟수로 해 보고 비교해요.', '천천히 돌아가고 부딪히지 않게.'] } }
    ]
  },
  {
    id: 'hip_thrust_tg', sticker: 'HIP THRUST', brand: 'Technogym', ok: true, plates: 'side',
    de: { n: 'Hip Thrust (Technogym, gelb)' }, ko: { n: '힙 스러스트 (테크노짐)' },
    prim: ['glutes'], sec: ['hamstrings', 'quads'], setup: ['pad'],
    view: 'side', pose: { a: 40, f: 0 },
    from: { hx: 100, hy: 140, t: -70, th: -115, sh: 103 }, to: { hx: 103, hy: 124, t: -90, th: -90, sh: 90 }, track: ['H'], draw: 'hipthrust',
    vars: [
      { id: 'std', de: { n: 'Hüfte hoch', i: ['Polster auf die Länge deiner Beine einstellen (gelber Pfeil auf dem Aufkleber).', 'Oberer Rücken auf das Polster, Hüftpolster über die Hüfte, Füsse flach auf die Platte.', 'Hüfte hochdrücken, bis Oberkörper und Oberschenkel eine Linie bilden, langsam absenken.'], t: ['Oben das Gesäss 1 Sekunde fest anspannen.', 'Kein Hohlkreuz: Rippen unten, Kinn leicht zur Brust.', 'Durch die Fersen drücken.'] },
        ko: { n: '골반 올리기', i: ['다리 길이에 맞게 패드를 조절해요 (스티커의 노란 화살표).', '등 위쪽을 패드에, 골반 패드를 골반 위에, 발은 발판에 평평하게.', '상체와 허벅지가 일직선이 될 때까지 골반을 올리고 천천히 내려요.'], t: ['위에서 1초 동안 엉덩이를 꽉 조여요.', '허리가 꺾이지 않게 갈비뼈를 내리고 턱은 살짝 당겨요.', '뒤꿈치로 밀어요.'] } }
    ]
  },
  {
    id: 'incline_bench', sticker: 'SCHRÄGBANK (Langhantel)', brand: '', ok: true, plates: 'side',
    de: { n: 'Schrägbankdrücken (Langhantel)' }, ko: { n: '인클라인 벤치 프레스 (바벨)' },
    prim: ['chest'], sec: ['shoulders', 'triceps'], setup: [],
    view: 'side', pose: { hx: 100, hy: 132, t: -60, th: -90, sh: 90 },
    from: { a: 30, f: -150 }, to: { a: -120, f: 0 }, track: ['W'], draw: 'bench',
    vars: [
      { id: 'std', de: { n: 'Langhantel', i: ['Rücken und Kopf auf die Lehne, Füsse flach auf den Boden, Stange etwas breiter als schulterbreit fassen.', 'Stange aus der Ablage heben und kontrolliert zur oberen Brust senken.', 'Nach oben drücken, bis die Arme fast gestreckt sind.'], t: ['Die Stange wiegt 20 kg. Trag hier nur die Scheiben pro Seite ein.', 'Schulterblätter zusammen und nach unten, Po bleibt auf dem Sitz.', 'Bei schwerem Gewicht nur mit Hilfe (Spotter) trainieren.'] },
        ko: { n: '바벨', i: ['등과 머리를 등받이에, 발은 바닥에, 바는 어깨보다 조금 넓게 잡아요.', '바를 거치대에서 들어 가슴 위쪽까지 천천히 내려요.', '팔이 거의 펴질 때까지 밀어 올려요.'], t: ['바는 20kg이에요. 여기엔 한쪽 원판 무게만 적어요.', '견갑골은 모으고 내리고, 엉덩이는 의자에서 떼지 마세요.', '무거운 무게는 보조자와 함께.'] } }
    ]
  },
  {
    id: 'decline_bench', sticker: 'NEGATIVBANK (Langhantel)', brand: '', ok: true, plates: 'side',
    de: { n: 'Negativbankdrücken (Langhantel)' }, ko: { n: '디클라인 벤치 프레스 (바벨)' },
    prim: ['chest'], sec: ['triceps', 'shoulders'], setup: ['foot'],
    view: 'side', pose: { hx: 122, hy: 112, t: -105, th: -125, sh: 110 },
    from: { a: 75, f: -150 }, to: { a: -75, f: 0 }, track: ['W'], draw: 'bench', decline: true,
    vars: [
      { id: 'std', de: { n: 'Langhantel', i: ['Beine unter die Rollen haken, zurücklegen, Kopf auf das Polster.', 'Stange etwas breiter als schulterbreit fassen und aus der Ablage heben.', 'Zur unteren Brust senken und wieder hochdrücken.'], t: ['Die Stange wiegt 20 kg. Trag hier nur die Scheiben pro Seite ein.', 'Ellbogen etwa 45° vom Körper, nicht ganz zur Seite.', 'Nur mit Hilfe (Spotter) schwer trainieren, Kopf liegt tiefer.'] },
        ko: { n: '바벨', i: ['다리를 롤러 아래에 걸고 누워 머리를 패드에 대요.', '바를 어깨보다 조금 넓게 잡고 거치대에서 들어요.', '가슴 아래쪽까지 내렸다가 다시 밀어 올려요.'], t: ['바는 20kg이에요. 여기엔 한쪽 원판 무게만 적어요.', '팔꿈치는 몸에서 약 45°, 완전히 옆으로 벌리지 마세요.', '머리가 낮으니 무거운 무게는 보조자와 함께.'] } }
    ]
  }
];

const MACHINE_MAP = Object.fromEntries(MACHINES.map(m => [m.id, m]));
const machineById = id => MACHINE_MAP[id];
const mName = m => (m[I18N.lang] || m.de).n;
function mVar(m, vid) { return m.vars.find(v => v.id === vid) || m.vars[0]; }
function varText(v) { return v[I18N.lang] || v.de; }
function varMuscles(m, v) { return { prim: (v && v.prim) || m.prim, sec: (v && v.sec) || m.sec }; }
function areasOf(muscles) { return [...new Set(muscles.map(x => MUSCLE_AREA[x]))]; }
/* how well a machine variant fits the chosen areas: main muscle 2 points, helper muscle 1 point */
function areaScore(m, v, areas) {
  const { prim, sec } = varMuscles(m, v);
  let s = 0;
  prim.forEach(x => { if (areas.includes(MUSCLE_AREA[x])) s += 2; });
  sec.forEach(x => { if (areas.includes(MUSCLE_AREA[x])) s += .5; });
  return s;
}
/* main area of a machine variant (first main muscle) – used for the statistics */
function mainArea(m, v) { return MUSCLE_AREA[varMuscles(m, v).prim[0]]; }

/* ---------- muscle map in the sticker style (dark panel, red = main, pink = helper) ---------- */
function muscleMapPro(prim, sec, opt) {
  const col = k => prim.includes(k) ? '#e5482f' : sec.includes(k) ? '#f4a49a' : '#e9e9ea';
  const B = '#e9e9ea';
  // one half of the body (x 0–60); the other half is mirrored
  const half = back => `
    <ellipse cx="60" cy="19" rx="11" ry="14" fill="${B}"/>
    <path d="M54 30 h6 v10 h-6z" fill="${B}"/>
    ${back ? `
      <path d="M60 34 L49 40 L38 46 L50 50 L60 52Z" fill="${col('traps')}"/>
      <path d="M60 52 L50 51 L53 72 L60 78Z" fill="${col('upperback')}"/>
      <path d="M48 54 L52 56 L56 80 L58 96 L46 98 Q38 76 41 58Z" fill="${col('lats')}"/>
      <path d="M52 96 L60 95 L60 114 L52 114Z" fill="${col('lowerback')}"/>
      <path d="M40 112 L47 113 L45 124 L38 121Z" fill="${col('abductors')}"/>
      <path d="M40 118 L59 117 L59 142 Q47 146 38 138Z" fill="${col('glutes')}"/>
      <path d="M40 146 L58 148 L56 180 L43 180 Q38 162 40 146Z" fill="${col('hamstrings')}"/>
      <path d="M43 186 L54 186 L52 232 L45 232 Q40 208 43 186Z" fill="${col('calves')}"/>
      <ellipse cx="28" cy="74" rx="6" ry="12" fill="${col('triceps')}"/>
    ` : `
      <path d="M60 34 L52 38 L42 46 L60 46Z" fill="${col('traps')}"/>
      <path d="M60 47 L42 49 Q36 60 42 68 L60 68Z" fill="${col('chest')}"/>
      ${[0, 1, 2, 3].map(r => `<rect x="52" y="${71 + r * 10}" width="7.5" height="8.8" rx="2" fill="${col('abs')}"/>`).join('')}
      <path d="M43 70 L50 72 L50 110 L44 106 Q39 88 43 70Z" fill="${col('obliques')}"/>
      <path d="M44 110 L58 114 L57 122 L46 120Z" fill="${col('hipflex')}"/>
      <path d="M40 120 L54 124 L52 180 L42 180 Q35 150 40 120Z" fill="${col('quads')}"/>
      <path d="M54 124 L60 126 L59 150 L53 170Z" fill="${col('adductors')}"/>
      <path d="M43 186 L54 186 L52 232 L45 232 Q41 208 43 186Z" fill="${B}"/>
      <ellipse cx="28" cy="74" rx="6" ry="12" fill="${col('biceps')}"/>
    `}
    <ellipse cx="35" cy="53" rx="9" ry="10" fill="${col('shoulders')}"/>
    <path d="M23 86 L32 88 L26 120 L18 118Z" fill="${col('forearms')}"/>
    <ellipse cx="20" cy="126" rx="4" ry="6" fill="${B}"/>
    <path d="M44 234 L53 234 L55 244 L42 244Z" fill="${B}"/>`;
  const body = (x, back) => `<g transform="translate(${x},6)" stroke="#1c1c1e" stroke-width="1.3" stroke-linejoin="round">
      ${half(back)}<g transform="translate(120,0) scale(-1,1)">${half(back)}</g></g>`;
  const legend = opt && opt.legend === false ? '' : `<g font-size="9" fill="#bdbdc2" font-family="inherit">
      <circle cx="16" cy="258" r="4" fill="#e5482f"/><text x="24" y="261">${esc(t('mPrim'))}</text>
      <circle cx="120" cy="258" r="4" fill="#f4a49a"/><text x="128" y="261">${esc(t('mSec'))}</text></g>`;
  return `<svg viewBox="0 0 260 268" class="muscle-pro" aria-hidden="true"><rect width="260" height="268" rx="18" fill="#1c1c1e"/>
    ${body(6, true)}${body(134, false)}${legend}</svg>`;
}

/* ---------- animated pictograms ---------- */
const PK = { fig: '#f4f4f5', mach: '#7d828c', mach2: '#b6bac2', red: '#e5482f', yel: '#f5c400', bg: '#1c1c1e' };
const rad = d => d * Math.PI / 180;
// rotate the downward unit vector (0, len) by deg (SVG: clockwise)
const dir = (deg, len) => [-Math.sin(rad(deg)) * len, Math.cos(rad(deg)) * len];
const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
const ln = (p, q, w, c) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${c || PK.fig}" stroke-width="${w}" stroke-linecap="round"/>`;
const dot = (p, r, c) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${c || PK.fig}"/>`;

/* forward kinematics: returns all joint points for a pose */
function picPoints(m, o) {
  const H = [o.hx, o.hy], P = { H, t: o.t };
  if (m.view === 'side') {
    P.S = add(H, dir(180 + o.t, 48));
    P.head = add(H, dir(180 + o.t, 67));
    P.E = add(P.S, dir(o.t + o.a, 27));
    P.W = add(P.E, dir(o.t + o.a + o.f, 25));
    P.K = add(H, dir(o.th, 38));
    P.A = add(P.K, dir(o.th + o.sh, 36));
    P.T = add(P.A, dir(o.th + o.sh - 90, 11));
  } else {
    const tw = o.tw || 0, sx = 1 - .32 * Math.abs(tw), al = o.al == null ? 1 : o.al;
    P.head = [H[0] + tw * 7, H[1] - 66];
    const side = s => {   // s = -1 left half on screen, +1 right half (mirrored)
      const Sh = [H[0] + s * 18 * sx + tw * 6, H[1] - 46];
      const a = s < 0 ? o.a : (o.aR ?? o.a), f = s < 0 ? o.f : (o.fR ?? o.f);
      const e = dir(a, 26 * al), w = dir(a + f, 24 * al);
      const E = [Sh[0] + s * -e[0], Sh[1] + e[1]], W = [E[0] + s * -w[0], E[1] + w[1]];
      const Hp = [H[0] + s * 10, H[1] + 2];
      const k = dir(o.l || 0, 22), sh = dir((o.l || 0) + (o.ls || 0), 34);
      const K = [Hp[0] + s * -k[0], Hp[1] + k[1]], A = [K[0] + s * -sh[0], K[1] + sh[1]];
      return { Sh, E, W, Hp, K, A };
    };
    const L = side(-1), R = side(1);
    Object.assign(P, { SL: L.Sh, EL: L.E, WL: L.W, HL: L.Hp, KL: L.K, AL: L.A, SR: R.Sh, ER: R.E, WR: R.W, HR: R.Hp, KR: R.K, AR: R.A });
  }
  return P;
}

function figSide(P) {
  return ln(P.H, P.K, 15) + ln(P.K, P.A, 12) + ln(P.A, P.T, 7)
    + ln(P.H, P.S, 21) + dot(P.head, 11)
    + ln(P.S, P.E, 11) + ln(P.E, P.W, 10) + dot(P.W, 5.5);
}
function figFront(P, back) {
  const torso = `<path d="M${P.SL[0] - 4} ${P.SL[1] - 3} L${P.SR[0] + 4} ${P.SR[1] - 3} L${P.HR[0] + 4} ${P.HR[1] + 4} L${P.HL[0] - 4} ${P.HL[1] + 4}Z" fill="${PK.fig}" stroke="${PK.fig}" stroke-width="8" stroke-linejoin="round"/>`;
  const limbs = s => ln(P['H' + s], P['K' + s], 13) + ln(P['K' + s], P['A' + s], 11)
    + ln(P['S' + s], P['E' + s], 11) + ln(P['E' + s], P['W' + s], 10) + dot(P['W' + s], 5.5);
  const neck = ln([P.head[0], P.head[1] + 8], [(P.SL[0] + P.SR[0]) / 2, P.SL[1]], 9);
  const spine = back ? `<line x1="${(P.SL[0] + P.SR[0]) / 2}" y1="${P.SL[1] + 4}" x2="${P.H[0]}" y2="${P.H[1] - 4}" stroke="${PK.bg}" stroke-width="1.6" opacity=".35"/>` : '';
  return limbs('L') + limbs('R') + torso + spine + neck + dot(P.head, 12);
}

/* machine parts behind (b) and in front (f) of the figure */
const R_ = (x, y, w, h, c, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r ?? 3}" fill="${c || PK.mach}"/>`;
const DRAW = {
  press(P) {
    return { b: R_(92, 40, 16, 112, PK.mach) + R_(80, 134, 40, 9, PK.mach2) + R_(97, 143, 6, 38),
      f: ['L', 'R'].map(s => ln(P['W' + s], [P['W' + s][0] + (s === 'L' ? 8 : -8), P['W' + s][1] + 2], 6, PK.mach2)).join('') };
  },
  pull(P) {
    const top = [100, 12];
    return { b: R_(30, 8, 140, 7, PK.mach) + R_(96, 40, 8, 100) + R_(80, 136, 40, 9, PK.mach2) + R_(97, 145, 6, 36),
      f: ['L', 'R'].map(s => ln(P['W' + s], [P['W' + s][0] * .6 + top[0] * .4, top[1]], 2, PK.mach2) + ln([P['W' + s][0] - 7, P['W' + s][1]], [P['W' + s][0] + 7, P['W' + s][1]], 5, PK.mach2)).join('')
        + R_(70, 120, 60, 9, PK.mach) };
  },
  fly(P) {
    return { b: R_(92, 40, 16, 112) + R_(80, 136, 40, 9, PK.mach2) + R_(97, 145, 6, 36),
      f: ['L', 'R'].map(s => ln([P['W' + s][0], P['W' + s][1] - 9], [P['W' + s][0], P['W' + s][1] + 9], 6, PK.mach2)).join('') };
  },
  thigh(P, m) {
    const off = m.inner ? 1 : -1;
    return { b: R_(92, 40, 16, 96) + R_(76, 122, 48, 9, PK.mach2) + R_(97, 131, 6, 50),
      f: ['L', 'R'].map(s => { const K = P['K' + s], d = (s === 'L' ? 1 : -1) * off * 8; return R_(K[0] + d - 4, K[1] - 10, 8, 20, PK.mach2, 4); }).join('') };
  },
  rotary(P) {
    return { b: R_(92, 60, 16, 76) + R_(76, 136, 48, 9, PK.mach2) + R_(97, 145, 6, 36),
      f: R_(P.head[0] - 26, 90, 52, 10, PK.mach2, 5) };
  },
  chestpress(P) {
    const piv = [150, 26];
    return { b: `<g transform="rotate(-4 70 96)">${R_(64, 52, 12, 70)}</g>` + R_(62, 124, 56, 9, PK.mach2) + R_(88, 133, 7, 48) + R_(150, 20, 10, 160),
      f: ln(piv, P.W, 6, PK.mach2) + ln([P.W[0], P.W[1] - 8], [P.W[0], P.W[1] + 8], 6, PK.mach2) };
  },
  row(P) {
    const piv = [162, 150];
    return { b: R_(60, 126, 52, 9, PK.mach2) + R_(84, 135, 7, 46) + R_(122, 66, 10, 44, PK.mach2, 5) + R_(125, 110, 6, 72) + R_(158, 140, 10, 42),
      f: ln(piv, P.W, 6, PK.mach2) + dot(P.W, 4, PK.mach2) };
  },
  legpress(P) {
    const A = P.A, d = dir(-90 + 64, 1), n = [d[1], -d[0]];
    const plate = `<line x1="${(A[0] + 6 + n[0] * 22).toFixed(1)}" y1="${(A[1] + n[1] * 22).toFixed(1)}" x2="${(A[0] + 6 - n[0] * 22).toFixed(1)}" y2="${(A[1] - n[1] * 22).toFixed(1)}" stroke="${PK.mach2}" stroke-width="7" stroke-linecap="round"/>`;
    return { b: `<g transform="rotate(-38 74 132)">${R_(58, 56, 12, 74)}</g>` + R_(54, 134, 52, 9, PK.mach2) + R_(74, 143, 7, 38) + ln([A[0] + 10, A[1]], [186, A[1] + 8], 5, PK.mach) + R_(10, 178, 180, 4, PK.mach),
      f: plate };
  },
  legext(P) {
    return { b: R_(62, 62, 12, 60) + R_(62, 122, 58, 9, PK.mach2) + R_(84, 131, 7, 50), f: dot(add(P.A, dir(P.th0 || 0, 0)).map((v, i) => v + (i ? -2 : 6)), 7, PK.mach2) + R_(118, 112, 18, 8, PK.mach2, 4) };
  },
  legcurl(P) {
    return { b: R_(62, 62, 12, 60) + R_(62, 122, 58, 9, PK.mach2) + R_(84, 131, 7, 50), f: R_(108, 104, 30, 9, PK.mach2, 4) + dot([P.A[0] - 2, P.A[1] + 6], 7, PK.mach2) };
  },
  crunch(P) {
    const pad = add(P.S, dir(-90 + 180 + 0, 0));
    return { b: R_(64, 52, 12, 70) + R_(62, 122, 58, 9, PK.mach2) + R_(84, 131, 7, 50), f: dot([pad[0] + 9, pad[1] + 4], 7, PK.mach2) + dot([P.A[0] + 2, P.A[1] - 6], 6, PK.mach2) };
  },
  lowback(P) {
    const sx = P.S[0] - 12, sy = P.S[1] + 14;
    return { b: R_(62, 122, 58, 9, PK.mach2) + R_(84, 131, 7, 50) + dot([sx, sy], 8, PK.mach2), f: dot([P.A[0] + 4, P.A[1] + 4], 6, PK.mach2) };
  },
  armpad(P) {
    const e = P.E, s = P.S;
    return { b: R_(60, 126, 52, 9, PK.mach2) + R_(82, 135, 7, 46) + `<line x1="${s[0] + 2}" y1="${s[1] + 14}" x2="${e[0] + 2}" y2="${e[1] + 11}" stroke="${PK.mach}" stroke-width="14" stroke-linecap="round"/>` + R_(e[0] - 4, e[1] + 14, 8, 181 - e[1] - 14),
      f: ln([P.W[0], P.W[1] - 7], [P.W[0], P.W[1] + 7], 6, PK.mach2) };
  },
  chair(P) {
    return { b: R_(68, 24, 12, 110) + R_(68, 134, 8, 47) + R_(76, 72, 52, 9, PK.mach2), f: '' };
  },
  cable(P) {
    const top = [160, 20];
    return { b: R_(156, 10, 16, 172) + dot(top, 6, PK.mach2), f: ln(top, P.W, 2, PK.mach2) + ln([P.W[0] - 6, P.W[1]], [P.W[0] + 6, P.W[1]], 5, PK.mach2) };
  },
  /* assisted dip / chin: tower behind, knee pad rises with the body */
  assist(P, m, v) {
    const dip = v && v.id === 'dip';
    return { b: (dip ? ln([92, 124], [124, 124], 6, PK.mach2) : '') + R_(150, 14, 12, 168) + R_(98, 14, 64, 8) + R_(P.A[0] - 6, P.K[1] + 7, P.K[0] - P.A[0] + 14, 9, PK.mach2, 4) + R_(P.K[0] - 22, P.K[1] + 16, 6, Math.max(0, 181 - P.K[1] - 16)),
      f: dip ? '' : ln([100, 46], [124, 46], 6, PK.mach2) };
  },
  abbench() {
    return { b: ln([116, 150], [46, 104], 13, PK.mach) + R_(74, 150, 7, 31) + R_(146, 140, 7, 41) + ln([116, 152], [154, 146], 9, PK.mach) + R_(30, 178, 140, 4), f: '' };
  },
  hack(P) {
    const bk = p => [p[0] - 9.8, p[1] + 6.9];
    return { b: ln([40, 50], [121, 164], 5, PK.mach) + ln(bk(P.H), bk(P.S), 11, PK.mach2) + ln([124, 174], [158, 150], 7, PK.mach2) + R_(20, 178, 160, 4), f: '' };
  },
  kickback(P) {
    const st = [P.H[0] + 2, P.H[1]], sk = [st[0] - 2, st[1] + 36], sa = [sk[0] + 2, 181];
    return { b: `<g opacity=".45">${ln(st, sk, 14) + ln(sk, sa, 11)}</g>` + R_(150, 40, 10, 142) + ln([P.S[0] + 12, P.S[1] - 8], [P.S[0] + 4, P.S[1] + 18], 12, PK.mach2) + R_(20, 178, 160, 4),
      f: dot([P.A[0] - 4, P.A[1] - 2], 6, PK.mach2) };
  },
  /* barbell bench (incline / decline): pad behind the back, uprights, plate seen end-on at the hands */
  bench(P, m) {
    const u = dir(180 + (P.t || 0), 1), bk = [u[1], -u[0]];   // direction behind the back
    const off = p => [p[0] + bk[0] * 9, p[1] + bk[1] * 9];
    const top = add(P.S, dir(180 + (P.t || 0), 22));
    let b = ln(off(P.H), off(top), 12, PK.mach) + R_(P.S[0] - 16, 30, 7, 151) + R_(10, 178, 180, 4);
    b += m.decline ? R_(P.H[0] - 3, P.H[1] + 10, 7, Math.max(0, 178 - P.H[1] - 10)) + dot([P.A[0] + 2, P.A[1] + 8], 6, PK.mach2)
      : R_(P.H[0] - 10, P.H[1] + 8, 22, 7, PK.mach2) + R_(P.H[0] - 3, P.H[1] + 15, 7, Math.max(0, 178 - P.H[1] - 15));
    return { b, f: `<circle cx="${P.W[0].toFixed(1)}" cy="${P.W[1].toFixed(1)}" r="15" fill="none" stroke="${PK.mach2}" stroke-width="5"/>` + dot(P.W, 4, PK.mach2) };
  },
  hipthrust(P) {
    return { b: R_(30, 128, 34, 10, PK.mach2, 5) + R_(44, 138, 7, 43) + R_(130, 164, 36, 6, PK.mach2) + R_(150, 170, 7, 10) + R_(20, 178, 160, 4),
      f: R_(P.H[0] - 13, P.H[1] - 15, 26, 8, PK.mach2, 4) };
  }
};

/* ease: concentric 40 % → hold 10 % → eccentric 50 % (slower way back) */
function picEase(p) {
  const io = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  return p < .4 ? io(p / .4) : p < .5 ? 1 : 1 - io((p - .5) / .5);
}
function picPose(m, v, u) {
  const from = Object.assign({}, m.from, v && v.from), to = Object.assign({}, m.to, v && v.to);
  const o = Object.assign({ t: 0, a: 0, f: 0, th: -90, sh: 90, l: 0, ls: 0 }, m.pose);
  for (const k in from) o[k] = from[k] + ((to[k] ?? from[k]) - from[k]) * u;
  return o;
}
/* motion path of the tracked points (red dashed arc), offset away from the body */
function picArcs(m, v) {
  const n = 16, out = [];
  (m.track || []).forEach(key => {
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push(picPoints(m, picPose(m, v, i / n))[key]);
    const H = picPoints(m, picPose(m, v, 0)).H;
    const c = [H[0], H[1] - 40];
    const off = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0];
      const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
      if (nx * (p[0] - c[0]) + ny * (p[1] - c[1]) < 0) { nx = -nx; ny = -ny; }
      return [p[0] + nx * 13, p[1] + ny * 13];
    });
    const d = off.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const e = off[n], f = off[n - 2], ang = Math.atan2(e[1] - f[1], e[0] - f[0]) * 180 / Math.PI;
    out.push(`<path d="${d}" fill="none" stroke="${PK.red}" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"/>
      <path d="M0 -5 L9 0 L0 5Z" fill="${PK.red}" transform="translate(${e[0].toFixed(1)} ${e[1].toFixed(1)}) rotate(${ang.toFixed(0)})"/>`);
  });
  return out.join('');
}
function picAdjust(m) {
  if (!m.setup || !(m.setup.includes('seat') || m.setup.includes('back'))) return '';
  const x = m.view === 'front' ? 132 : 40, y = m.view === 'front' ? 146 : 140;
  return `<g stroke="${PK.yel}" stroke-width="2.6" stroke-linecap="round" fill="${PK.yel}">
    <line x1="${x}" y1="${y - 13}" x2="${x}" y2="${y + 13}"/><path d="M${x - 5} ${y - 10} L${x} ${y - 17} L${x + 5} ${y - 10}Z"/><path d="M${x - 5} ${y + 10} L${x} ${y + 17} L${x + 5} ${y + 10}Z"/></g>`;
}
function picFrame(m, v, u, arcs) {
  const o = picPose(m, v, u), P = picPoints(m, o);
  const parts = DRAW[m.draw] ? DRAW[m.draw](P, m, v) : { b: '', f: '' };
  const fig = m.view === 'side' ? figSide(P) : figFront(P, m.back);
  return parts.b + arcs + fig + parts.f;
}
/* full SVG. opt.anim → animated by Picto (data-picto), opt.thumb → static end pose, no arcs */
function pictoSVG(mid, vid, opt) {
  opt = opt || {};
  const m = machineById(mid); if (!m) return '';
  const v = mVar(m, vid);
  const arcs = opt.thumb ? '' : picArcs(m, v);
  const u = opt.thumb ? .75 : 0;
  return `<svg viewBox="0 0 200 200" class="picto${opt.thumb ? ' thumb-pic' : ''}" ${opt.anim ? `data-picto="${mid}" data-var="${v.id}"` : ''} aria-hidden="true">
    <rect width="200" height="200" rx="${opt.thumb ? 0 : 18}" fill="${PK.bg}"/>
    ${picAdjust(m)}<g class="pic-arcs">${arcs}</g><g class="pic-body">${picFrame(m, v, u, '')}</g></svg>`;
}
/* animation loop for every visible pictogram (≈30 fps, 3.2 s per repetition) */
const Picto = {
  list: [], running: false, last: 0,
  scan(root) {
    (root || document).querySelectorAll('svg[data-picto]').forEach(svg => {
      if (svg._pic) return;
      const m = machineById(svg.dataset.picto);
      svg._pic = { svg, m, v: mVar(m, svg.dataset.var), body: svg.querySelector('.pic-body'), t0: performance.now() };
      this.list.push(svg._pic);
    });
    if (this.list.length && !this.running) { this.running = true; requestAnimationFrame(Picto.tick); }
  },
  tick(now) {
    Picto.list = Picto.list.filter(a => a.svg.isConnected);
    if (now - Picto.last > 33) {
      Picto.last = now;
      for (const a of Picto.list) {
        const p = ((now - a.t0) % 3200) / 3200;
        a.body.innerHTML = picFrame(a.m, a.v, picEase(p), '');
      }
    }
    if (Picto.list.length) requestAnimationFrame(Picto.tick); else Picto.running = false;
  }
};
