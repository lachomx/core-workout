/* ===== More gym exercises + what the coach has to know about every machine =====
   Loaded after geraete.js. New: free weights, Smith machine, kettlebell, calf machine, pull-up / dip station, cardio.
   TAGS: load types for js/coach.js (PAIN_TAGS says which ones are left out while a region hurts). Pictures: js/medien.js. */
const gx = (id, sticker, n, nk, prim, sec, i, t, ik, tk, x) => Object.assign({ id, sticker, brand: '', ok: true, de: { n }, ko: { n: nk }, prim, sec, setup: [],
  vars: [{ id: 'std', de: { n: '', i, t }, ko: { n: '', i: ik, t: tk } }] }, x);
MACHINES.push(
  gx('bench_press', 'LANGHANTEL', 'Bankdrücken (Langhantel)', '벤치 프레스 (바벨)', ['chest'], ['triceps', 'shoulders'],
    ['Flach hinlegen, Augen unter der Stange, Füsse fest am Boden, Schulterblätter zusammen.', 'Stange etwas breiter als schulterbreit fassen und aus der Ablage heben.', 'Langsam zur Brustmitte senken, dann nach oben drücken.'],
    ['Ellbogen etwa 45 bis 60 Grad vom Körper, nicht ganz zur Seite.', 'Handgelenke gerade über den Ellbogen.', 'Bei schweren Sätzen Sicherung einstellen oder jemanden bitten zu sichern.'],
    ['평평하게 누워 눈을 바 아래에 두고, 발은 바닥에 단단히, 견갑골을 모아요.', '어깨보다 조금 넓게 바를 잡고 들어 올려요.', '가슴 가운데로 천천히 내린 뒤 위로 밀어요.'],
    ['팔꿈치는 몸에서 45~60도 정도.', '손목은 팔꿈치 바로 위에서 곧게.', '무거운 세트는 안전바를 맞추거나 보조를 부탁해요.'], { plates: 'side' }),
  gx('db_bench', 'KURZHANTEL', 'Bankdrücken (Kurzhanteln)', '덤벨 벤치 프레스', ['chest'], ['triceps', 'shoulders'],
    ['Auf die flache Bank legen, Hanteln über der Brust, Arme fast gestreckt.', 'Hanteln seitlich neben die Brust senken, Unterarme bleiben senkrecht.', 'Nach oben drücken, bis die Arme fast gestreckt sind.'],
    ['Schulterblätter bleiben auf der Bank zusammen.', 'Nur so tief, wie es der Schulter guttut.', 'Hanteln zum Ablegen auf die Oberschenkel nehmen, dann aufsetzen.'],
    ['벤치에 누워 덤벨을 가슴 위로 들고 팔은 거의 펴요.', '팔뚝을 수직으로 유지하며 가슴 옆으로 내려요.', '팔이 거의 펴질 때까지 밀어 올려요.'],
    ['견갑골은 벤치 위에서 모은 채로.', '어깨가 편한 깊이까지만.', '내려놓을 때는 허벅지에 올린 뒤 일어나 앉아요.'], { perSide: true }),
  gx('squat', 'LANGHANTEL', 'Kniebeuge (Langhantel)', '바벨 스쿼트', ['quads', 'glutes'], ['hamstrings', 'lowerback'],
    ['Stange auf den oberen Rücken legen, Füsse etwa schulterbreit, Zehen leicht nach aussen.', 'Hüfte nach hinten und unten, Knie folgen den Zehen, Rücken bleibt gerade.', 'Bis etwa waagrechte Oberschenkel, dann über die ganze Fusssohle hochdrücken.'],
    ['Sicherungsholme auf Hüfthöhe einstellen.', 'Vor dem Absenken einatmen und den Bauch fest machen.', 'Fersen bleiben am Boden.'],
    ['바를 등 위쪽에 올리고 발은 어깨너비, 발끝은 살짝 바깥으로.', '엉덩이를 뒤·아래로 보내고 무릎은 발끝 방향, 등은 곧게.', '허벅지가 수평이 될 때까지 내려갔다가 발바닥 전체로 밀어 올라와요.'],
    ['안전바를 골반 높이에 맞춰요.', '내려가기 전에 숨을 들이마시고 배에 힘을 줘요.', '발뒤꿈치는 바닥에 붙여요.'], { plates: 'side' }),
  gx('goblet_squat', 'KETTLEBELL', 'Goblet Squat (Kettlebell)', '고블릿 스쿼트', ['quads', 'glutes'], ['abs'],
    ['Kettlebell mit beiden Händen vor der Brust halten, Füsse schulterbreit.', 'Aufrecht in die Hocke gehen, Ellbogen zwischen die Knie.', 'Über die ganze Fusssohle aufstehen.'],
    ['Oberkörper bleibt aufrecht, Brust raus.', 'Knie zeigen in Richtung der Zehen.', 'Gute Wahl zum Aufwärmen vor der Beinpresse.'],
    ['케틀벨을 두 손으로 가슴 앞에 들고 발은 어깨너비.', '상체를 세운 채 팔꿈치가 무릎 사이로 오게 앉아요.', '발바닥 전체로 일어서요.'],
    ['상체는 세우고 가슴을 펴요.', '무릎은 발끝 방향으로.', '레그 프레스 전 준비운동으로도 좋아요.']),
  gx('romanian_deadlift', 'LANGHANTEL', 'Rumänisches Kreuzheben', '루마니안 데드리프트', ['hamstrings', 'glutes'], ['lowerback', 'forearms'],
    ['Aufrecht stehen, Stange vor den Oberschenkeln, Knie leicht gebeugt.', 'Hüfte weit nach hinten schieben, Stange nah an den Beinen senken, Rücken flach.', 'Wenn die Beinrückseite spannt, Hüfte nach vorne bringen und aufrichten.'],
    ['Die Bewegung kommt aus der Hüfte, nicht aus dem Rücken.', 'Blick schräg nach unten, Nacken lang.', 'Gewicht erst steigern, wenn der Rücken in jedem Satz flach bleibt.'],
    ['곧게 서서 바를 허벅지 앞에 들고 무릎은 살짝 굽혀요.', '엉덩이를 뒤로 멀리 보내며 바를 다리 가까이 내리고 등은 평평하게.', '허벅지 뒤가 당기면 엉덩이를 앞으로 밀며 일어서요.'],
    ['움직임은 허리가 아니라 고관절에서 나와요.', '시선은 비스듬히 아래, 목은 길게.', '매 세트 등이 평평할 때만 무게를 올려요.'], { plates: 'side' }),
  gx('smith_squat', 'MULTIPRESSE', 'Kniebeuge (Multipresse)', '스미스 머신 스쿼트', ['quads', 'glutes'], ['hamstrings'],
    ['Stange auf den oberen Rücken, Füsse ein kleines Stück vor der Stange.', 'Stange ausdrehen und senkrecht nach unten in die Hocke.', 'Hochdrücken und am Ende die Haken wieder einhängen.'],
    ['Die Schienen geben die Spur vor: weniger Gleichgewicht, mehr Kontrolle.', 'Sicherungsstopp unten einstellen.', 'Knie nicht nach innen fallen lassen.'],
    ['바를 등 위쪽에 올리고 발은 바보다 조금 앞에 둬요.', '바를 돌려 풀고 수직으로 내려가 앉아요.', '밀어 올라온 뒤 고리를 다시 걸어요.'],
    ['레일이 길을 잡아 줘서 균형 부담이 적어요.', '아래쪽 안전 스토퍼를 맞춰요.', '무릎이 안쪽으로 모이지 않게 해요.'], { plates: 'side' }),
  gx('db_row', 'KURZHANTEL', 'Rudern einarmig (Kurzhantel)', '원암 덤벨 로우', ['lats', 'upperback'], ['biceps', 'forearms'],
    ['Eine Hand und ein Knie auf die Bank, Rücken flach, Hantel hängt am gestreckten Arm.', 'Ellbogen nah am Körper Richtung Hüfte ziehen.', 'Oben kurz halten, langsam senken, danach Seite wechseln.'],
    ['Oberkörper nicht aufdrehen.', 'Schulter nicht zum Ohr ziehen.', 'Der Rücken wird durch die Bank entlastet.'],
    ['한 손과 한 무릎을 벤치에 올리고 등은 평평하게, 덤벨은 팔을 편 채 늘어뜨려요.', '팔꿈치를 몸 가까이 골반 쪽으로 당겨요.', '위에서 잠깐 멈추고 천천히 내린 뒤 반대쪽.'],
    ['몸통이 돌아가지 않게 해요.', '어깨를 귀 쪽으로 올리지 마세요.', '벤치가 허리 부담을 덜어 줘요.'], { perSide: false }),
  gx('db_shoulder_press', 'KURZHANTEL', 'Schulterdrücken (Kurzhanteln)', '덤벨 숄더 프레스', ['shoulders'], ['triceps'],
    ['Aufrecht an die Lehne setzen, Hanteln auf Schulterhöhe.', 'Nach oben drücken, bis die Arme fast gestreckt sind.', 'Langsam bis Schulterhöhe senken.'],
    ['Ellbogen leicht vor dem Körper.', 'Bauch fest, kein Hohlkreuz.', 'Leichter anfangen als an der Maschine.'],
    ['등받이에 곧게 앉아 덤벨을 어깨 높이에 둬요.', '팔이 거의 펴질 때까지 위로 밀어요.', '어깨 높이까지 천천히 내려요.'],
    ['팔꿈치는 몸보다 살짝 앞.', '배에 힘을 주고 허리를 꺾지 않아요.', '머신보다 가볍게 시작해요.'], { perSide: true }),
  gx('lateral_raise', 'KURZHANTEL', 'Seitheben', '사이드 레터럴 레이즈', ['shoulders'], ['traps'],
    ['Aufrecht stehen, leichte Hanteln neben den Oberschenkeln.', 'Arme mit leicht gebeugten Ellbogen zur Seite bis Schulterhöhe heben.', 'Langsam senken, etwa zwei bis drei Sekunden.'],
    ['Lieber leicht und sauber als schwer mit Schwung.', 'Schultern unten lassen.', 'Arme ein kleines Stück vor dem Körper heben.'],
    ['곧게 서서 가벼운 덤벨을 허벅지 옆에 둬요.', '팔꿈치를 살짝 굽힌 채 옆으로 어깨 높이까지 들어요.', '2~3초에 걸쳐 천천히 내려요.'],
    ['무겁게 흔드는 것보다 가볍고 정확하게.', '어깨는 내려 둬요.', '팔을 몸보다 살짝 앞에서 들어요.'], { perSide: true }),
  gx('db_curl', 'KURZHANTEL', 'Bizepscurl (Kurzhanteln)', '덤벨 컬', ['biceps'], ['forearms'],
    ['Aufrecht stehen, Arme hängen, Handflächen nach vorne.', 'Unterarme beugen, bis die Hanteln vor den Schultern sind.', 'Langsam ganz strecken.'],
    ['Oberarme bleiben am Körper.', 'Kein Schwung aus dem Rücken.', 'Bei Ellbogenbeschwerden mit neutralem Griff (Daumen oben) probieren.'],
    ['곧게 서서 팔을 내리고 손바닥은 앞으로.', '덤벨이 어깨 앞에 올 때까지 팔을 굽혀요.', '천천히 끝까지 펴요.'],
    ['위팔은 몸에 붙여요.', '허리 반동을 쓰지 마세요.', '팔꿈치가 불편하면 엄지를 위로 한 그립으로.'], { perSide: true }),
  gx('wrist_extension', 'KURZHANTEL', 'Handgelenk strecken', '리스트 익스텐션', ['forearms'], [],
    ['Sitzen, Unterarme auf die Oberschenkel, Handflächen nach unten, leichte Hanteln.', 'Nur die Hände heben, etwa zwei Sekunden.', 'In drei bis vier Sekunden langsam senken.'],
    ['Mit 1 bis 2 kg anfangen.', 'Unterarme bleiben liegen.', 'Leichtes Ziehen ist in Ordnung, stechender Schmerz nicht.'],
    ['앉아서 팔뚝을 허벅지에 올리고 손바닥은 아래로, 가벼운 덤벨을 들어요.', '손만 2초 정도 들어 올려요.', '3~4초에 걸쳐 천천히 내려요.'],
    ['1~2 kg부터 시작해요.', '팔뚝은 그대로 둬요.', '가벼운 당김은 괜찮지만 찌르는 통증은 안 돼요.'], { perSide: true }),
  gx('kettlebell_swing', 'KETTLEBELL', 'Kettlebell Swing', '케틀벨 스윙', ['glutes', 'hamstrings'], ['lowerback', 'abs'],
    ['Füsse schulterbreit, Kettlebell zwischen die Beine schwingen, Hüfte nach hinten, Rücken flach.', 'Hüfte kraftvoll strecken, die Kettlebell schwingt bis Brusthöhe.', 'Mit der Hüfte abfangen und wiederholen.'],
    ['Die Arme führen nur, die Kraft kommt aus der Hüfte.', 'Oben gerade stehen, nicht nach hinten lehnen.', 'Erst mit leichtem Gewicht die Technik üben.'],
    ['발은 어깨너비, 케틀벨을 다리 사이로 보내며 엉덩이를 뒤로, 등은 평평하게.', '고관절을 힘차게 펴면 케틀벨이 가슴 높이까지 올라와요.', '엉덩이로 받아 주며 반복해요.'],
    ['팔은 안내만, 힘은 엉덩이에서.', '위에서 곧게 서고 뒤로 젖히지 않아요.', '가벼운 무게로 먼저 연습해요.']),
  gx('calf_raise', 'WADENMASCHINE', 'Wadenheben stehend', '스탠딩 카프 레이즈', ['calves'], [],
    ['Fussballen auf die Kante, Schultern unter die Polster, Fersen frei.', 'Fersen so hoch wie möglich heben, oben kurz halten.', 'Langsam unter die Kante senken.'],
    ['Knie fast gestreckt, nicht einknicken.', 'Ganzer Weg vor viel Gewicht.', 'Unten nicht federn.'],
    ['발 앞부분을 발판 끝에, 어깨는 패드 아래, 뒤꿈치는 공중에.', '뒤꿈치를 최대한 높이 들고 잠깐 멈춰요.', '발판 아래까지 천천히 내려요.'],
    ['무릎은 거의 편 채로.', '무게보다 전체 가동범위가 먼저예요.', '아래에서 튕기지 마세요.'], { plates: 'side' }),
  Object.assign(gx('pullup_station', 'KLIMMZUG- UND DIPSTATION', 'Klimmzug- und Dipstation', '풀업·딥스 스테이션', ['lats'], ['biceps', 'upperback'], [], [], [], []), {
    body: true,
    vars: [
      { id: 'chin', de: { n: 'Klimmzug', i: ['Stange etwas breiter als schulterbreit fassen, Körper hängt ruhig.', 'Schulterblätter nach unten ziehen, dann hochziehen, bis das Kinn über der Stange ist.', 'Langsam bis fast gestreckte Arme senken.'], t: ['Nicht schwingen.', 'Schaffst du weniger als vier saubere, nimm die Maschine mit Unterstützung.', 'Bei Fingerbeschwerden lieber Latzug.'] },
        ko: { n: '풀업', i: ['어깨보다 조금 넓게 바를 잡고 가만히 매달려요.', '견갑골을 내린 뒤 턱이 바 위로 올 때까지 당겨요.', '팔이 거의 펴질 때까지 천천히 내려요.'], t: ['몸을 흔들지 마세요.', '정확하게 4개가 어려우면 보조 머신을 써요.', '손가락이 불편하면 랫 풀다운이 좋아요.'] } },
      { id: 'dip', prim: ['triceps', 'chest'], sec: ['shoulders'], de: { n: 'Dip', i: ['Auf die Holme stützen, Arme gestreckt, Schultern tief.', 'Senken, bis die Ellbogen etwa 90 Grad gebeugt sind.', 'Hochdrücken, ohne zu schwingen.'], t: ['Oberkörper leicht nach vorne.', 'Nicht tiefer als 90 Grad, wenn die Schulter empfindlich ist.', 'Ellbogen zeigen nach hinten.'] },
        ko: { n: '딥스', i: ['바에 팔을 펴고 버티며 어깨는 내려요.', '팔꿈치가 90도가 될 때까지 내려가요.', '흔들지 말고 밀어 올라와요.'], t: ['상체를 살짝 앞으로.', '어깨가 예민하면 90도보다 깊게 내려가지 마세요.', '팔꿈치는 뒤를 향해요.'] } }
    ]
  })
);
/* cable tower: more variants (shoulder care) */
MACHINES.find(m => m.id === 'cable').vars.push({
  id: 'external_rotation', side: true, prim: ['shoulders'], sec: ['upperback'],
  de: { n: 'Aussenrotation', i: ['Rolle auf Ellbogenhöhe, seitlich zum Turm, der äussere Arm arbeitet.', 'Ellbogen 90 Grad gebeugt am Körper, ein kleines Handtuch dazwischen klemmen.', 'Unterarm nach aussen drehen, langsam zurück. Danach Seite wechseln.'], t: ['Sehr leichtes Gewicht, saubere Drehung.', 'Ellbogen bleibt am Handtuch.', 'Gut vor jedem Drücken als Aufwärmsatz.'] },
  ko: { n: '외회전', i: ['도르래를 팔꿈치 높이에 두고 옆으로 서서 바깥쪽 팔로 해요.', '팔꿈치를 90도로 몸에 붙이고 작은 수건을 끼워요.', '팔뚝을 바깥으로 돌리고 천천히 돌아와요. 그다음 반대쪽.'], t: ['아주 가벼운 무게로 정확하게.', '팔꿈치는 수건에서 떨어지지 않게.', '미는 운동 전 준비 세트로 좋아요.'] }
});

/* cardio: one row = minutes + level instead of weight and repetitions */
const cardio = (id, n, nk, sub, subk, i, t, ik, tk, tags) => gx(id, 'AUSDAUER', n, nk, ['cardio'], [], i, t, ik, tk, { cardio: true, tags, useDe: sub, useKo: subk });
MACHINES.push(
  cardio('treadmill', 'Laufband', '트레드밀', 'Gehen bergauf schont die Gelenke', '경사 걷기는 관절에 부담이 적어요', ['Sicherheitsclip anlegen, langsam starten.', 'Zügig gehen mit 4 bis 8 % Steigung oder locker laufen.', 'Die letzten drei Minuten langsam ausgehen.'], ['Nicht am Griff abstützen.', 'Tempo so, dass du noch in ganzen Sätzen sprechen kannst.'], ['안전 클립을 하고 천천히 시작해요.', '4~8% 경사로 빠르게 걷거나 가볍게 달려요.', '마지막 3분은 천천히 걸어요.'], ['손잡이에 기대지 마세요.', '문장으로 말할 수 있는 속도로.'], ['impact']),
  cardio('stairs', 'Treppensteiger', '스텝밀', 'Viel Arbeit für Gesäss und Oberschenkel', '엉덩이와 허벅지를 많이 써요', ['Langsame Stufe wählen, aufrecht stehen.', 'Ganzen Fuss aufsetzen und über die Ferse drücken.', 'Zum Schluss zwei Minuten langsamer.'], ['Hände nur zum Gleichgewicht auflegen.', 'Nicht nach vorne hängen.'], ['느린 단계로 곧게 서요.', '발 전체를 딛고 뒤꿈치로 밀어요.', '마지막 2분은 천천히.'], ['손은 균형용으로만.', '앞으로 기대지 마세요.'], ['deepknee']),
  cardio('bike', 'Fahrrad', '실내 자전거', 'Gelenkschonend, gut nach dem Beintraining', '관절에 부담이 적고 하체 운동 뒤에 좋아요', ['Sattel auf Hüfthöhe, unten bleibt das Knie leicht gebeugt.', 'Gleichmässig treten, 70 bis 90 Umdrehungen pro Minute.', 'Zum Schluss zwei Minuten leicht ausrollen.'], ['Schultern locker.', 'Knie zeigen gerade nach vorne.'], ['안장은 골반 높이, 아래에서 무릎이 살짝 굽게.', '분당 70~90회로 고르게 밟아요.', '마지막 2분은 가볍게.'], ['어깨 힘을 빼요.', '무릎은 똑바로 앞으로.'], []),
  cardio('rower', 'Rudergerät', '로잉 머신', 'Ganzer Körper, viel Rücken und Beine', '전신 운동, 등과 다리를 많이 써요', ['Füsse festschnallen, Griff mit geradem Rücken fassen.', 'Erst die Beine strecken, dann zurücklehnen, dann den Griff zu den Rippen ziehen.', 'In umgekehrter Reihenfolge nach vorne.'], ['Die Kraft kommt aus den Beinen.', '20 bis 26 Züge pro Minute reichen.'], ['발을 고정하고 등을 편 채 손잡이를 잡아요.', '다리를 먼저 펴고, 살짝 뒤로 기대고, 갈비뼈 쪽으로 당겨요.', '반대 순서로 돌아가요.'], ['힘은 다리에서 나와요.', '분당 20~26회면 충분해요.'], ['hinge', 'grip']),
  cardio('ski_erg', 'Skigerät', '스키 에르그', 'Oberkörper und Bauch, Beine helfen', '상체와 복근, 다리는 보조', ['Hüftbreit stehen, Griffe über dem Kopf fassen.', 'Bauch fest, Arme nach unten ziehen und dabei leicht in die Knie gehen.', 'Aufrichten und die Arme wieder nach oben führen.'], ['Aus dem Rumpf arbeiten, nicht nur aus den Armen.', 'Ruhiger Rhythmus.'], ['골반 너비로 서서 머리 위 손잡이를 잡아요.', '배에 힘을 주고 팔을 내리며 무릎을 살짝 굽혀요.', '일어서며 팔을 다시 올려요.'], ['팔만이 아니라 몸통으로.', '차분한 리듬으로.'], ['overhead', 'flex', 'grip']),
  cardio('elliptical', 'Crosstrainer', '일립티컬', 'Ohne Stösse, Arme und Beine zusammen', '충격 없이 팔다리를 함께', ['Füsse ganz auf die Trittflächen.', 'Aufrecht bleiben, Arme und Beine gleichmässig bewegen.', 'Widerstand so, dass es flüssig läuft.'], ['Ferse nicht abheben.', 'Ab und zu rückwärts für Abwechslung.'], ['발 전체를 페달에 올려요.', '곧게 서서 팔다리를 고르게 움직여요.', '부드럽게 돌아가는 저항으로.'], ['뒤꿈치를 떼지 마세요.', '가끔 뒤로 돌려 변화를 줘요.'], [])
);
MUSCLE_AREA.cardio = 'cardio';
MUSCLE_NAMES.de.cardio = 'Herz und Kreislauf'; MUSCLE_NAMES.ko.cardio = '심폐';

/* confirmed 01.01.2027; arm extension is not used, triceps is trained at the cable tower */
['low_row', 'pectoral', 'rear_delt', 'leg_press', 'rotary_torso', 'arm_curl', 'knee_raise', 'cable', 'abdominal_crunch'].forEach(id => { MACHINES.find(m => m.id === id).ok = true; });
MACHINES.find(m => m.id === 'arm_extension').off = true;
Object.assign(MACHINES.find(m => m.id === 'rotary_torso').vars[0], {
  de: { n: 'Drehung im Knien', i: ['Auf das drehbare Polster knien, Startwinkel für eine Seite einstellen.', 'Griffe fassen, Brust ans Polster, der Oberkörper bleibt ruhig.', 'Hüfte und Knie langsam zur anderen Seite drehen und kontrolliert zurück. Danach Seite wechseln.'], t: ['Die Drehung kommt aus der Taille, nicht aus Schwung.', 'Nur so weit drehen, wie es im Rücken angenehm ist.', 'Kleines Gewicht, ruhiges Tempo.'] },
  ko: { n: '무릎 꿇고 회전', i: ['회전 패드에 무릎을 꿇고 한쪽 시작 각도를 맞춰요.', '손잡이를 잡고 가슴은 패드에, 상체는 가만히.', '골반과 무릎을 천천히 반대쪽으로 돌리고 조절하며 돌아와요. 그다음 반대쪽.'], t: ['반동이 아니라 허리 옆 근육으로 돌려요.', '허리가 편한 범위까지만.', '가벼운 무게, 차분한 속도.'] }
});

/* load types. push / pull / iso / free only steer the order, the others are left out with complaints */
const TAGS = {
  shoulder_press: ['overhead'], vertical_traction: ['overheadpull'], chest_press: [], low_row: [], pectoral: ['iso', 'deepshoulder'], rear_delt: ['iso', 'relief'],
  leg_press: [], leg_extension: ['iso', 'kneeiso'], leg_curl: ['iso'], adductor: ['iso'], abductor: ['iso', 'relief'], abdominal_crunch: ['flex'], lower_back: ['iso', 'relief'],
  rotary_torso: ['iso', 'twist'], arm_curl: ['iso', 'elbow'], arm_extension: ['iso', 'elbow'], knee_raise: ['iso', 'hipflex'],
  'cable:pushdown': ['iso', 'elbow'], 'cable:crunch': ['iso', 'flex'], 'cable:woodchop': ['iso', 'twist'], 'cable:facepull': ['iso', 'relief'], 'cable:external_rotation': ['iso', 'relief'],
  lat_machine: ['overheadpull'], 'assisted_dip_chin:chin': ['hang', 'grip'], 'assisted_dip_chin:dip': ['deepshoulder', 'elbow', 'wristload'], ab_crunch: ['iso', 'flex'],
  hack_squat: ['deepknee', 'axial'], pendulum_kickback: ['iso'], hip_thrust: [], hip_thrust_tg: [], multi_abductor: ['iso', 'relief'], incline_bench: ['free', 'deepshoulder', 'grip'], decline_bench: ['free', 'grip'],
  bench_press: ['free', 'deepshoulder', 'grip'], db_bench: ['free', 'grip'], squat: ['free', 'axial', 'deepknee', 'deephip'], goblet_squat: ['free', 'deepknee', 'grip'], romanian_deadlift: ['free', 'hinge', 'grip'],
  smith_squat: ['free', 'axial', 'deepknee'], db_row: ['free', 'grip'], db_shoulder_press: ['free', 'overhead', 'grip'], lateral_raise: ['free', 'iso', 'shrug'], db_curl: ['free', 'iso', 'elbow', 'grip'],
  wrist_extension: ['free', 'iso', 'wristload', 'relief', 'rare'], kettlebell_swing: ['free', 'hinge', 'grip'], calf_raise: ['iso', 'calf', 'rare'], 'pullup_station:chin': ['hang', 'grip'], 'pullup_station:dip': ['deepshoulder', 'elbow', 'wristload']
};
/* same movement pattern: once per whole-body session, at most twice for one area */
const FAM = { hpress: 'chest_press bench_press db_bench incline_bench decline_bench', vpull: 'vertical_traction lat_machine assisted_dip_chin:chin pullup_station:chin', row: 'low_row db_row', vpress: 'shoulder_press db_shoulder_press',
  squat: 'leg_press hack_squat squat goblet_squat smith_squat', thrust: 'hip_thrust hip_thrust_tg pendulum_kickback', abd: 'abductor multi_abductor', curl: 'arm_curl db_curl', dip: 'assisted_dip_chin:dip pullup_station:dip', crunch: 'abdominal_crunch ab_crunch cable:crunch', rear: 'rear_delt cable:facepull' };
for (const f in FAM) FAM[f].split(' ').forEach(k => { const [id, vid] = k.split(':'), m = MACHINES.find(x => x.id === id); if (vid) m.vars.find(v => v.id === vid).fam = f; else m.fam = f; });
MACHINES.forEach(m => { m.tags = m.tags || TAGS[m.id] || []; m.vars.forEach(v => { v.tags = TAGS[m.id + ':' + v.id] || []; }); MACHINE_MAP[m.id] = m; });
