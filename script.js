/* ============================================================
   FitTrack — script.js
   
   JavaScript = ภาษาที่ทำให้หน้าเว็บ "ทำงาน" ได้
   HTML = โครงสร้าง (กระดูก)
   CSS  = หน้าตา (เสื้อผ้า)
   JS   = การทำงาน (สมองและกล้ามเนื้อ)
   
   วิธีอ่าน JS:
   - บรรทัดที่ขึ้นต้นด้วย // คือ comment (คอมพิวเตอร์ข้ามบรรทัดนี้ไป)
   - แต่ละ "function" คือกลุ่มคำสั่งที่ทำงานร่วมกัน
   - เรียก function ด้วยการพิมพ์ชื่อ() เช่น saveWeight()
============================================================ */


/* ============================================================
   ส่วนที่ 1: ค่าคงที่และข้อมูลเริ่มต้น (CONSTANTS)
   
   const = ตัวแปรที่ตั้งค่าแล้วเปลี่ยนไม่ได้
   ใช้ตัวพิมพ์ใหญ่ทั้งหมดเพื่อบอกว่าเป็น constant
============================================================ */

const PROFILE_DEFAULT = {
  /* Object = กลุ่มข้อมูลที่เกี่ยวกัน เก็บในรูป key: value
     เช่น currentWeight: null หมายถึง "ชื่อ currentWeight มีค่าเป็น null (ว่าง)"
     ใช้เป็นค่าเริ่มต้นถ้ายังไม่มีข้อมูลใน localStorage */
  currentWeight: null, /* ยังไม่รู้น้ำหนักปัจจุบัน */
  height: 178,         /* ส่วนสูง 178 cm (ค่า default) */
  goalWeight: 90,      /* เป้าหมาย 90 kg */
  startWeight: 114     /* น้ำหนักเริ่มต้น 114 kg */
};


const EXERCISES = {
  /* Object ที่เก็บ array (รายการ) ของท่าออกกำลังกายแต่ละ muscle group
     key = ชื่อ muscle group, value = array ของท่า
     [] = array คือรายการที่มีลำดับ เช่น ['Push Up', 'Dumbbell Press'] */
  Chest:    ['Push Up', 'Dumbbell Press', 'Chest Fly', 'Diamond Push Up'],
  Back:     ['Row', 'Resistance Band Row', 'Superman', 'Lat Pulldown'],
  Shoulder: ['Shoulder Press', 'Lateral Raise', 'Front Raise', 'Arnold Press'],
  Arm:      ['Bicep Curl', 'Tricep Extension', 'Hammer Curl', 'Skull Crusher'],
  Leg:      ['Squat', 'Lunges', 'Glute Bridge', 'Calf Raise', 'Step Up'],
  Core:     ['Plank', 'Crunch', 'Leg Raise', 'Mountain Climber', 'Russian Twist']
};


const FATIGUE_LABELS = {
  /* แปลงตัวเลข 1-5 เป็นคำภาษาไทย
     FATIGUE_LABELS[3] จะได้ 'เริ่มล้า' */
  1: 'สดมาก',
  2: 'ปกติ',
  3: 'เริ่มล้า',
  4: 'ล้ามาก',
  5: 'ควรพัก'
};


const FATIGUE_COLORS = {
  /* แปลงตัวเลข 1-5 เป็นรหัสสี
     เขียว = สดชื่น, เหลือง = ระวัง, แดง = ต้องพัก */
  1: '#39FF14', /* เขียวสด */
  2: '#8BFF14', /* เขียวอ่อน */
  3: '#FFB800', /* เหลืองส้ม */
  4: '#FF8800', /* ส้ม */
  5: '#FF4444'  /* แดง */
};


/* ============================================================
   ส่วนที่ 2: ฟังก์ชันจัดการ localStorage
   
   localStorage = พื้นที่เก็บข้อมูลใน browser
   ข้อมูลยังอยู่แม้ปิด tab หรือปิด browser
   เก็บได้แค่ข้อความ (string) ดังนั้นต้องแปลง object → string ก่อนบันทึก
   และแปลง string → object เมื่อดึงออกมา
   
   JSON.stringify() = แปลง object/array → string
   JSON.parse()     = แปลง string → object/array
============================================================ */

function loadArray(key) {
  /* ดึง array จาก localStorage
     key = ชื่อที่ใช้เก็บ เช่น 'weightRecords'
     
     try-catch = ลองทำ (try) ถ้าเกิด error ให้ทำอีกทาง (catch) แทนที่จะ crash */
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
    /* localStorage.getItem(key) = ดึงข้อมูล string จาก localStorage
       JSON.parse(...) = แปลง string กลับเป็น array
       || [] = ถ้าผลลัพธ์เป็น null (ยังไม่มีข้อมูล) ให้คืนค่า array ว่างแทน */
  } catch {
    return []; /* ถ้า parse ไม่ได้ (ข้อมูลเสีย) ให้คืน array ว่าง */
  }
}


function loadObject(key, fallback) {
  /* ดึง object จาก localStorage
     fallback = ค่าเริ่มต้นถ้ายังไม่มีข้อมูล เช่น PROFILE_DEFAULT */
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}


function save(key, value) {
  /* บันทึกข้อมูลลง localStorage
     key   = ชื่อ เช่น 'weightRecords'
     value = ข้อมูล (object หรือ array)
     JSON.stringify แปลงให้เป็น string ก่อนบันทึก */
  localStorage.setItem(key, JSON.stringify(value));
}


/* ============================================================
   ส่วนที่ 3: ฟังก์ชันเกี่ยวกับวันที่
============================================================ */

function todayString() {
  /* คืนวันที่วันนี้ในรูปแบบ YYYY-MM-DD
     เช่น "2024-03-15"
     
     new Date() = สร้าง object วันที่ปัจจุบัน
     .toISOString() = แปลงเป็น string รูปแบบมาตรฐาน "2024-03-15T10:30:00.000Z"
     .slice(0, 10) = ตัดเอาแค่ 10 ตัวแรก = "2024-03-15" */
  return new Date().toISOString().slice(0, 10);
}


function formatDate(str) {
  /* แปลงรูปแบบวันที่ YYYY-MM-DD → DD/MM/YY
     เช่น "2024-03-15" → "15/03/24"
     เพื่อแสดงให้อ่านง่ายขึ้นบนหน้าจอ
     
     str = string วันที่ที่รับเข้ามา */
  if (!str) return '—'; /* ถ้าไม่มีค่า คืน —  */

  const [y, m, d] = str.split('-');
  /* .split('-') = แยก string ที่ตำแหน่ง '-'
     "2024-03-15".split('-') = ['2024', '03', '15']
     const [y, m, d] = [...] = destructuring assignment
     y = '2024', m = '03', d = '15' */

  return `${d}/${m}/${y.slice(2)}`;
  /* template literal = ใช้ backtick (`) และ ${} ใส่ variable ในข้อความ
     y.slice(2) = ตัด 2 ตัวแรกออก '2024' → '24' */
}


function daysAgo(dateStr) {
  /* คำนวณว่า dateStr นั้นผ่านมากี่วันแล้ว
     คืนค่า 0 = วันนี้, 1 = เมื่อวาน, 3 = 3 วันที่แล้ว */
  const then = new Date(dateStr + 'T00:00:00');
  /* สร้าง Date object จาก string เพิ่ม T00:00:00 เพื่อกำหนดเวลาเป็นเที่ยงคืน */

  const now = new Date();
  now.setHours(0, 0, 0, 0); /* ตั้งเวลาเป็นเที่ยงคืนของวันนี้ด้วย เพื่อเปรียบเทียบแค่วัน */

  return Math.round((now - then) / 86400000);
  /* now - then = ผลต่างเป็น milliseconds
     86400000 = จำนวน milliseconds ใน 1 วัน (1000ms × 60s × 60min × 24hr)
     Math.round = ปัดเศษเป็นจำนวนเต็ม */
}


/* ============================================================
   ส่วนที่ 4: การสลับ Tab
============================================================ */

document.querySelectorAll('.tab-btn').forEach(btn => {
  /* document.querySelectorAll('.tab-btn') = ค้นหาทุก element ที่มี class "tab-btn"
     .forEach(btn => { ... }) = วนลูปทีละปุ่ม
     btn = ตัวแปรชั่วคราวที่เก็บปุ่มแต่ละอัน */

  btn.addEventListener('click', () => {
    /* .addEventListener('click', ...) = "รอฟัง" เหตุการณ์ click
       เมื่อปุ่มนี้ถูกกด ให้รันโค้ดข้างใน () => { ... } */

    /* ขั้นที่ 1: ลบ active ออกจากทุกปุ่มก่อน */
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

    /* ขั้นที่ 2: เพิ่ม active ให้ปุ่มที่เพิ่งกด */
    btn.classList.add('active');

    /* ขั้นที่ 3: ซ่อนทุกหน้า */
    const tab = btn.dataset.tab;
    /* dataset.tab = ดึงค่าจาก data-tab="..." ที่กำหนดใน HTML
       เช่น ปุ่ม Dashboard จะได้ tab = "dashboard" */

    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

    /* ขั้นที่ 4: แสดงเฉพาะหน้าที่ต้องการ */
    document.getElementById(`page-${tab}`).classList.add('active');
    /* getElementById = ค้นหา element ด้วย id
       `page-${tab}` = สร้าง string เช่น "page-dashboard" หรือ "page-activity" */

    /* ขั้นที่ 5: รีเฟรช dashboard ทุกครั้งที่เปิด */
    if (tab === 'dashboard') refreshDashboard();
    /* if = ถ้าเงื่อนไขเป็นจริง ให้ทำ
       === = เปรียบเทียบ "เท่ากันทุกประการ" */
  });
});


/* ============================================================
   ส่วนที่ 5: ตั้งค่าวันที่เริ่มต้นในทุก date input
============================================================ */

function setDefaultDates() {
  const today = todayString(); /* เรียก function ด้านบนเพื่อได้วันที่วันนี้ */

  ['w-date', 'c-date', 's-date'].forEach(id => {
    /* array ของ id ทั้ง 3 date input
       .forEach = วนลูปทีละ id */

    const el = document.getElementById(id);
    /* ค้นหา element ด้วย id */

    if (el && !el.value) el.value = today;
    /* el && = ต้องแน่ใจว่า element เจอก่อน
       !el.value = ถ้ายังไม่มีค่า (ว่างอยู่)
       el.value = today → ใส่วันที่วันนี้เป็นค่าเริ่มต้น */
  });
}


/* ============================================================
   ส่วนที่ 6: บันทึกน้ำหนัก
============================================================ */

function saveWeight() {
  /* ดึงค่าจาก input ทั้งสอง */
  const date   = document.getElementById('w-date').value;
  /* .value = ค่าที่ผู้ใช้กรอกลงในช่อง input */

  const weight = parseFloat(document.getElementById('w-weight').value);
  /* parseFloat = แปลง string "112.5" เป็นตัวเลข 112.5
     input.value จะเป็น string เสมอ ต้องแปลงก่อนคำนวณ */

  /* ตรวจสอบว่ากรอกครบและถูกต้อง */
  if (!date || isNaN(weight) || weight <= 0) {
    /* !date = ถ้าวันที่ว่าง
       isNaN(weight) = ถ้า weight ไม่ใช่ตัวเลข (NaN = Not a Number)
       weight <= 0 = ถ้าน้ำหนักเป็น 0 หรือติดลบ */
    showFeedback('w-feedback', '⚠️ กรุณากรอกข้อมูลให้ครบ', 'error');
    return; /* หยุดทำงาน ไม่บันทึก */
  }

  /* อัปเดตน้ำหนักปัจจุบันใน profile */
  const profile = loadObject('profile', PROFILE_DEFAULT);
  /* ดึง profile จาก localStorage ถ้าไม่มีใช้ PROFILE_DEFAULT */

  profile.currentWeight = weight; /* อัปเดตค่า */
  save('profile', profile);       /* บันทึกกลับ */

  /* เพิ่มรายการใหม่เข้า array */
  const records = loadArray('weightRecords');
  records.push({ date, weight });
  /* .push() = เพิ่มข้อมูลใหม่เข้าท้าย array
     { date, weight } = shorthand สำหรับ { date: date, weight: weight } */

  /* เรียงจากใหม่ไปเก่า */
  records.sort((a, b) => b.date.localeCompare(a.date));
  /* .sort() = เรียงลำดับ
     (a, b) => ... = กำหนดวิธีเปรียบเทียบ
     b.date.localeCompare(a.date) = ถ้า b มาทีหลัง a → บวก (เรียง b ก่อน = ใหม่ก่อน) */

  save('weightRecords', records); /* บันทึกลง localStorage */

  showFeedback('w-feedback', `✓ บันทึก ${weight} kg เรียบร้อย`);
  document.getElementById('w-weight').value = ''; /* เคลียร์ช่องกรอก */
}


/* ============================================================
   ส่วนที่ 7: บันทึก Cardio (วิ่ง)
============================================================ */

function saveCardio() {
  const date     = document.getElementById('c-date').value;
  const distance = parseFloat(document.getElementById('c-distance').value);
  const duration = parseFloat(document.getElementById('c-duration').value);
  let   pace     = document.getElementById('c-pace').value.trim();
  /* let = ตัวแปรที่เปลี่ยนค่าได้ (ต่างจาก const)
     .trim() = ลบ space หัวท้าย */

  if (!date || isNaN(distance) || isNaN(duration)) {
    showFeedback('c-feedback', '⚠️ กรุณากรอก Date, Distance และ Duration', 'error');
    return;
  }

  /* คำนวณ Pace อัตโนมัติถ้าไม่ได้กรอก */
  if (!pace && distance > 0 && duration > 0) {
    /* !pace = ถ้า pace ว่างเปล่า */
    const paceMin = duration / distance;
    /* pace = เวลาต่อ 1 km เช่น 38 min ÷ 5 km = 7.6 min/km */

    const paceM = Math.floor(paceMin);
    /* Math.floor = ปัดลง 7.6 → 7 (นาที) */

    const paceS = Math.round((paceMin - paceM) * 60);
    /* (7.6 - 7) × 60 = 0.6 × 60 = 36 วินาที */

    pace = `${paceM}:${paceS.toString().padStart(2, '0')}`;
    /* .padStart(2, '0') = ถ้าน้อยกว่า 2 หลัก เติม 0 ข้างหน้า
       เช่น "6" → "06" ทำให้ได้ "7:06" ไม่ใช่ "7:6" */
  }

  const records = loadArray('cardioRecords');
  records.push({ date, distance, duration, pace });
  records.sort((a, b) => b.date.localeCompare(a.date));
  save('cardioRecords', records);

  showFeedback('c-feedback', `✓ บันทึก ${distance} km ใน ${duration} นาที — Pace ${pace}`);

  /* เคลียร์ทุกช่อง */
  ['c-distance', 'c-duration', 'c-pace'].forEach(id => {
    document.getElementById(id).value = '';
  });
}


/* ============================================================
   ส่วนที่ 8: บันทึก Strength (เล่นเวท)
============================================================ */

function saveStrength() {
  const date      = document.getElementById('s-date').value;
  const equipment = document.getElementById('s-equipment').value;
  const muscle    = document.getElementById('s-muscle').value;
  const exercise  = document.getElementById('s-exercise').value.trim();
  const sets      = parseInt(document.getElementById('s-sets').value);
  /* parseInt = แปลง string เป็นตัวเลขจำนวนเต็ม (ไม่มีทศนิยม) */
  const reps      = parseInt(document.getElementById('s-reps').value);

  /* ตรวจสอบทุกช่อง */
  if (!date || !equipment || !muscle || !exercise || isNaN(sets) || isNaN(reps)) {
    showFeedback('s-feedback', '⚠️ กรุณากรอกข้อมูลให้ครบทุกช่อง', 'error');
    return;
  }

  const records = loadArray('strengthRecords');
  records.push({ date, equipment, muscleGroup: muscle, exercise, sets, reps });
  /* muscleGroup: muscle = ใช้ชื่อ key ต่างจากตัวแปร (muscle) */
  records.sort((a, b) => b.date.localeCompare(a.date));
  save('strengthRecords', records);

  showFeedback('s-feedback', `✓ บันทึก ${exercise} — ${sets}x${reps} เรียบร้อย`);

  /* รีเซ็ตฟอร์ม */
  ['s-exercise', 's-sets', 's-reps'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('s-equipment').value = '';
  document.getElementById('s-muscle').value = '';
  document.getElementById('s-exercise-suggestions').innerHTML = '';
  /* .innerHTML = '' = ลบ HTML ทั้งหมดด้านใน (ลบปุ่มท่าออกกำลังกาย) */
}


/* ============================================================
   ส่วนที่ 9: แสดงปุ่มท่าออกกำลังกาย
   เรียกอัตโนมัติเมื่อเลือก Muscle Group
============================================================ */

function updateExercises() {
  const muscle    = document.getElementById('s-muscle').value;
  const container = document.getElementById('s-exercise-suggestions');

  container.innerHTML = ''; /* ลบปุ่มเก่าออกก่อน */

  if (!muscle || !EXERCISES[muscle]) return;
  /* ถ้าไม่ได้เลือก หรือ muscle group นั้นไม่มีในรายการ → ไม่ทำอะไร */

  EXERCISES[muscle].forEach(ex => {
    /* วนลูปทุกท่าของ muscle group ที่เลือก */

    const chip = document.createElement('button');
    /* createElement = สร้าง element ใหม่ใน JavaScript (ยังไม่แสดงบนหน้า) */

    chip.className = 'exercise-chip'; /* ใส่ class สำหรับ CSS */
    chip.textContent = ex;            /* ใส่ชื่อท่า */
    chip.type = 'button';
    /* type="button" สำคัญมาก ป้องกันไม่ให้ปุ่มใน form ส่งข้อมูล (submit) โดยไม่ตั้งใจ */

    chip.onclick = () => {
      /* เมื่อกดปุ่มท่านี้ → */
      document.getElementById('s-exercise').value = ex;
      /* ใส่ชื่อท่าลงในช่อง exercise */

      container.querySelectorAll('.exercise-chip').forEach(c => c.classList.remove('selected'));
      /* ลบ selected จากทุกปุ่มก่อน */

      chip.classList.add('selected');
      /* เพิ่ม selected ให้ปุ่มที่เพิ่งกด (CSS จะเปลี่ยนสีเป็นเขียว) */
    };

    container.appendChild(chip);
    /* appendChild = เพิ่ม element เข้าไปใน container (แสดงบนหน้าจริง ๆ) */
  });
}


/* ============================================================
   ส่วนที่ 10: บันทึกระดับความล้า
============================================================ */

let selectedFatigueLevel = null;
/* let = ตัวแปรที่เปลี่ยนค่าได้
   เก็บระดับที่ผู้ใช้เลือก ตอนแรกยังไม่เลือก = null */


function selectFatigue(level) {
  /* เรียกเมื่อกดปุ่มความล้า level = ตัวเลข 1-5 */
  selectedFatigueLevel = level;

  document.querySelectorAll('.fatigue-btn').forEach(btn => {
    btn.classList.toggle('selected', parseInt(btn.dataset.level) === level);
    /* .classList.toggle(class, condition) =
       ถ้า condition = true → เพิ่ม class
       ถ้า condition = false → ลบ class
       parseInt(btn.dataset.level) = แปลง "3" → 3 แล้วเปรียบเทียบกับ level ที่กด */
  });
}


function saveFatigue() {
  if (!selectedFatigueLevel) {
    /* ถ้ายังไม่ได้กดเลือก */
    showFeedback('f-feedback', '⚠️ กรุณาเลือกระดับความล้า', 'error');
    return;
  }

  const records = loadArray('fatigueRecords');
  records.push({ date: todayString(), level: selectedFatigueLevel });
  /* บันทึกวันที่วันนี้และระดับที่เลือก */
  records.sort((a, b) => b.date.localeCompare(a.date));
  save('fatigueRecords', records);

  showFeedback('f-feedback', `✓ บันทึกความล้าระดับ ${selectedFatigueLevel} — ${FATIGUE_LABELS[selectedFatigueLevel]}`);
  /* FATIGUE_LABELS[selectedFatigueLevel] = ดึงคำจาก object เช่น FATIGUE_LABELS[3] = 'เริ่มล้า' */

  /* รีเซ็ตการเลือก */
  document.querySelectorAll('.fatigue-btn').forEach(btn => btn.classList.remove('selected'));
  selectedFatigueLevel = null;
}


/* ============================================================
   ส่วนที่ 11: แสดงข้อความ feedback (ยืนยัน/แจ้งเตือน)
============================================================ */

function showFeedback(elementId, message, type = 'success') {
  /* elementId = id ของกล่อง feedback
     message   = ข้อความที่จะแสดง
     type      = 'success' (เขียว) หรือ 'error' (แดง)
     = 'success' คือ default value ถ้าไม่ส่งค่ามา จะใช้ 'success' */

  const el = document.getElementById(elementId);
  if (!el) return; /* ป้องกันกรณีหา element ไม่เจอ */

  el.textContent = message; /* ใส่ข้อความ */
  el.style.color = type === 'error' ? '#FF4444' : '#39FF14';
  /* ternary operator: เงื่อนไข ? ถ้าจริง : ถ้าเท็จ
     ถ้า type === 'error' → สีแดง, ไม่งั้น → สีเขียว */

  clearTimeout(el._timer);
  /* ล้าง timer เก่าก่อน (ป้องกันการซ้อน) */

  el._timer = setTimeout(() => { el.textContent = ''; }, 3500);
  /* setTimeout = ทำงานหลังจากผ่านไป X milliseconds
     3500ms = 3.5 วินาที
     หลัง 3.5 วินาที ล้างข้อความ feedback
     el._timer = เก็บ reference ของ timer เพื่อ clearTimeout ได้ */
}


/* ============================================================
   ส่วนที่ 12: รีเฟรชข้อมูลบน Dashboard
   เรียกทุกครั้งที่เปิดหน้า Dashboard
============================================================ */

function refreshDashboard() {
  /* โหลดข้อมูลทั้งหมดจาก localStorage */
  const profile         = loadObject('profile', PROFILE_DEFAULT);
  const weightRecords   = loadArray('weightRecords');
  const cardioRecords   = loadArray('cardioRecords');
  const strengthRecords = loadArray('strengthRecords');
  const fatigueRecords  = loadArray('fatigueRecords');


  /* ---- อัปเดต Profile Card ---- */

  const currentWeight = profile.currentWeight
    || (weightRecords.length ? weightRecords[0].weight : null);
  /* || = "หรือ" ถ้าไม่มีใน profile → ดูจาก weightRecords อันล่าสุด
     weightRecords.length ? ... : null = ถ้ามีข้อมูลอย่างน้อย 1 รายการ */

  const height = profile.height || 178;
  const goal   = profile.goalWeight || 90;
  const start  = profile.startWeight || 114;

  document.getElementById('d-weight').textContent = currentWeight ?? '—';
  /* ?? = nullish coalescing: ถ้าค่าซ้ายเป็น null หรือ undefined → ใช้ค่าขวา
     currentWeight ?? '—' = ถ้ายังไม่มีน้ำหนัก แสดง '—' */

  document.getElementById('d-height').textContent = height;

  if (currentWeight) {
    /* คำนวณ BMI = น้ำหนัก(kg) ÷ ส่วนสูง(m)² */
    const bmi = (currentWeight / ((height / 100) ** 2)).toFixed(1);
    /* height / 100 = แปลง cm → m
       ** 2 = ยกกำลัง 2 (squared)
       .toFixed(1) = แสดงทศนิยม 1 ตำแหน่ง */

    document.getElementById('d-bmi').textContent       = bmi;

    const remaining = Math.max(0, (currentWeight - goal)).toFixed(1);
    /* Math.max(0, ...) = ป้องกันค่าติดลบ ถ้าน้ำหนักต่ำกว่าเป้าแล้ว แสดง 0 */

    document.getElementById('d-remaining').textContent = remaining;

    /* คำนวณ % ความคืบหน้าของ progress bar */
    const totalToLose = start - goal;        /* 114 - 90 = 24 kg */
    const lost        = start - currentWeight; /* 114 - 112 = 2 kg (ลดไปแล้ว) */
    const pct         = Math.min(100, Math.max(0, (lost / totalToLose) * 100));
    /* Math.min(100, ...) = ไม่เกิน 100%
       Math.max(0, ...)   = ไม่ต่ำกว่า 0%
       (2 / 24) × 100 = 8.3% */

    document.getElementById('d-progress-fill').style.width = pct.toFixed(1) + '%';
    /* เปลี่ยน CSS width ของ progress bar โดยตรงจาก JavaScript */

  } else {
    /* ยังไม่มีข้อมูลน้ำหนัก */
    document.getElementById('d-bmi').textContent       = '—';
    document.getElementById('d-remaining').textContent = '—';
    document.getElementById('d-progress-fill').style.width = '0%';
  }

  document.getElementById('d-goal-label').textContent  = `Goal: ${goal} kg`;
  document.getElementById('d-start-label').textContent = `Start: ${start} kg`;


  /* ---- อัปเดต Fatigue Card ---- */

  const latestFatigue = fatigueRecords[0] ?? null;
  /* [0] = element แรก (ข้อมูลใหม่ที่สุด เพราะเรียงใหม่ก่อน)
     ?? null = ถ้าไม่มีข้อมูลเลย ให้เป็น null */

  const fatigueNum  = document.getElementById('d-fatigue-num');
  const fatigueDesc = document.getElementById('d-fatigue-desc');
  const dots        = document.querySelectorAll('#d-fatigue-dots .dot');
  /* querySelectorAll('#d-fatigue-dots .dot') = ค้นหาทุก .dot ที่อยู่ใน #d-fatigue-dots */

  if (latestFatigue && daysAgo(latestFatigue.date) <= 1) {
    /* ถ้ามีข้อมูล และบันทึกวันนี้หรือเมื่อวาน */
    const lvl = latestFatigue.level;

    fatigueNum.textContent  = lvl;
    fatigueNum.style.color  = FATIGUE_COLORS[lvl]; /* เปลี่ยนสีตามระดับ */
    fatigueDesc.textContent = FATIGUE_LABELS[lvl];

    dots.forEach((dot, i) => {
      /* i = index (0, 1, 2, 3, 4) */
      dot.className = 'dot'; /* รีเซ็ต class ก่อน */
      if (i < lvl) dot.classList.add(`active-${lvl}`);
      /* ถ้า index น้อยกว่า level → เพิ่ม active class
         เช่น level 3: i=0,1,2 (น้อยกว่า 3) → เพิ่ม active-3
         i=3,4 (ไม่น้อยกว่า 3) → ไม่เพิ่ม → จุดสีเทา */
    });

  } else {
    /* ไม่มีข้อมูลหรือข้อมูลเก่าเกิน */
    fatigueNum.textContent  = '—';
    fatigueNum.style.color  = '';
    fatigueDesc.textContent = 'ยังไม่บันทึกวันนี้';
    dots.forEach(dot => { dot.className = 'dot'; }); /* รีเซ็ตทุกจุด */
  }


  /* ---- อัปเดต Recommendation Card ---- */
  document.getElementById('d-recommendation').textContent = generateRecommendation(
    latestFatigue, cardioRecords, strengthRecords
  );
  /* ส่งข้อมูลให้ function generateRecommendation() คำนวณ แล้วเอาผลลัพธ์ไปใส่ */


  /* ---- อัปเดต Recent Activity ---- */
  const recentEl      = document.getElementById('d-recent-activity');
  const allActivities = buildActivityFeed(cardioRecords, strengthRecords);
  /* รวม cardio + strength เข้าด้วยกัน เรียงตามวันที่ */

  if (allActivities.length === 0) {
    recentEl.innerHTML = '<div class="empty-state">ยังไม่มีกิจกรรม — ไปบันทึกกันเลย!</div>';
  } else {
    recentEl.innerHTML = allActivities.slice(0, 3).map(a => `
      <div class="activity-row">
        <div>
          <div class="act-type">${a.type}</div>
          <div class="act-detail">${a.detail}</div>
        </div>
        <div class="act-date">${formatDate(a.date)}</div>
      </div>
    `).join('');
    /* .slice(0, 3) = เอาแค่ 3 รายการแรก (ล่าสุด)
       .map(a => `...`) = แปลงแต่ละ item เป็น HTML string
       .join('') = รวม array ของ string เป็น string เดียว (ไม่มี separator)
       recentEl.innerHTML = ... = ใส่ HTML ที่สร้างลงไปในหน้า */
  }


  /* ---- ประวัติน้ำหนัก ---- */
  const wHistEl = document.getElementById('d-weight-history');
  if (weightRecords.length === 0) {
    wHistEl.innerHTML = '<div class="empty-state">ยังไม่มีข้อมูลน้ำหนัก</div>';
  } else {
    wHistEl.innerHTML = weightRecords.map(r => `
      <div class="history-row">
        <span class="h-main">${r.weight} kg</span>
        <span class="h-date">${formatDate(r.date)}</span>
      </div>
    `).join('');
  }


  /* ---- ประวัติ Cardio ---- */
  const cHistEl = document.getElementById('d-cardio-history');
  if (cardioRecords.length === 0) {
    cHistEl.innerHTML = '<div class="empty-state">ยังไม่มีข้อมูล Cardio</div>';
  } else {
    cHistEl.innerHTML = cardioRecords.map(r => `
      <div class="history-row">
        <div>
          <div class="h-main">${r.distance} km · ${r.duration} min</div>
          <div style="font-size:12px;color:var(--text-secondary)">Pace ${r.pace || '—'}</div>
        </div>
        <span class="h-date">${formatDate(r.date)}</span>
      </div>
    `).join('');
  }


  /* ---- ประวัติ Strength ---- */
  const sHistEl = document.getElementById('d-strength-history');
  if (strengthRecords.length === 0) {
    sHistEl.innerHTML = '<div class="empty-state">ยังไม่มีข้อมูล Strength</div>';
  } else {
    sHistEl.innerHTML = strengthRecords.map(r => `
      <div class="history-row">
        <div>
          <div class="h-main">${r.exercise}</div>
          <div style="font-size:12px;color:var(--text-secondary)">${r.muscleGroup} · ${r.equipment} · ${r.sets}x${r.reps}</div>
        </div>
        <span class="h-date">${formatDate(r.date)}</span>
      </div>
    `).join('');
  }
}


/* ============================================================
   ส่วนที่ 13: รวม Cardio + Strength เป็น Feed เดียว
============================================================ */

function buildActivityFeed(cardioRecords, strengthRecords) {
  /* รับ 2 array คืน array รวมที่เรียงตามวันที่ */

  const feed = []; /* array ว่างเปล่า */

  cardioRecords.forEach(r => {
    feed.push({
      date:   r.date,
      type:   'Running',
      detail: `${r.distance} km · ${r.duration} min · Pace ${r.pace || '—'}`
    });
    /* ดึงข้อมูลจาก cardio แล้ว push รูปแบบใหม่เข้า feed */
  });

  strengthRecords.forEach(r => {
    feed.push({
      date:   r.date,
      type:   'Strength',
      detail: `${r.exercise} · ${r.muscleGroup} · ${r.sets}x${r.reps}`
    });
  });

  feed.sort((a, b) => b.date.localeCompare(a.date)); /* เรียงใหม่ก่อน */
  return feed; /* คืน feed กลับไปให้ caller */
}


/* ============================================================
   ส่วนที่ 14: Rule-Based Recommendation
   ตรวจสอบข้อมูลและสร้างคำแนะนำที่เหมาะสม
============================================================ */

function generateRecommendation(latestFatigue, cardioRecords, strengthRecords) {

  /* รวบรวมวันที่ของทุกกิจกรรม */
  const allDates = [
    ...cardioRecords.map(r => r.date),
    ...strengthRecords.map(r => r.date)
  ].sort().reverse();
  /* ... (spread operator) = กระจาย array เข้าไปรวมกัน
     .map(r => r.date) = ดึงแค่ field date จากทุก record
     .sort() = เรียง, .reverse() = กลับด้าน (ใหม่ก่อน) */

  const daysSinceActivity = allDates.length > 0 ? daysAgo(allDates[0]) : 999;
  /* ถ้ามีกิจกรรม → นับวันตั้งแต่ล่าสุด
     ถ้าไม่มีเลย → 999 (นานมาก) */

  const fatigue = (latestFatigue && daysAgo(latestFatigue.date) <= 1)
    ? latestFatigue.level
    : null;
  /* ถ้ามีข้อมูล fatigue และบันทึกภายใน 1 วัน → ใช้ level
     ไม่งั้น → null (ไม่ทราบ) */


  /* กฎที่ 1: ความล้าสูง (4-5) → พัก */
  if (fatigue !== null && fatigue >= 4) {
    return '🛑 ความล้าสูง — วันนี้ควรพักหรือเดินเบา ๆ เพื่อฟื้นร่างกาย';
  }

  /* กฎที่ 2: สดชื่น (1-2) → ออกกำลังกายได้เลย */
  if (fatigue !== null && fatigue <= 2) {
    return '⚡ ร่างกายพร้อม — เหมาะสำหรับ Cardio หรือ Strength วันนี้ ไปเลย!';
  }

  /* กฎที่ 3: เริ่มล้า (3) → เบาหน่อย */
  if (fatigue === 3) {
    return '😐 เริ่มล้าบ้าง — ลองออกกำลังกายเบา ๆ หรือยืดกล้ามเนื้อ';
  }

  /* กฎที่ 4: ไม่ได้ออกกำลังกาย 3+ วัน */
  if (daysSinceActivity >= 3) {
    return `📅 ไม่ได้ออกกำลังกาย ${daysSinceActivity} วันแล้ว — ลองเริ่มด้วยการเดินเร็วหรือ Bodyweight สัก 20 นาทีนะ`;
  }

  /* กฎที่ 5: ออกกำลังกายไปแล้ววันนี้ */
  if (daysSinceActivity === 0) {
    return '✅ ออกกำลังกายไปแล้ววันนี้ — เยี่ยมมาก! อย่าลืมดื่มน้ำและพักผ่อนด้วย';
  }

  /* กฎที่ 6: ออกเมื่อวาน */
  if (daysSinceActivity === 1) {
    return '💪 ออกกำลังกายไปเมื่อวาน — วันนี้จะพักหรือสู้ต่อก็ได้ ฟังร่างกายตัวเองด้วย';
  }

  /* default: ยังไม่มีข้อมูลพอ */
  return '🎯 บันทึกความล้าและกิจกรรมเพื่อรับคำแนะนำที่แม่นยำขึ้น';
  /* ถ้าผ่านทุกกฎมาโดยไม่ return → ใช้บรรทัดนี้ */
}


/* ============================================================
   ส่วนที่ 15: เริ่มต้นโปรแกรม (INIT)
   รันเมื่อ JavaScript โหลดครั้งแรก
============================================================ */

function init() {
  setDefaultDates();     /* ตั้งวันที่วันนี้ใน input ทุกช่อง */
  refreshDashboard();    /* โหลดและแสดงข้อมูลบน Dashboard */
}

init(); /* เรียก function init() เลย ไม่ต้องรอเหตุการณ์ใด ๆ */
