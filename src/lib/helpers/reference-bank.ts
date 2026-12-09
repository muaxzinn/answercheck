// Comprehensive All-Subjects Exam Memory & Formula Bank
// Covers: Math, Physics, Chemistry, Biology, English, Thai, Social Studies & General Knowledge

export const MATH_TRIG_TABLE = [
  { deg: '0°', rad: '0', sin: '0', cos: '1', tan: '0' },
  { deg: '30°', rad: 'π/6', sin: '1/2', cos: '√3/2', tan: '1/√3' },
  { deg: '45°', rad: 'π/4', sin: '√2/2', cos: '√2/2', tan: '1' },
  { deg: '60°', rad: 'π/3', sin: '√3/2', cos: '1/2', tan: '√3' },
  { deg: '90°', rad: 'π/2', sin: '1', cos: '0', tan: 'ไม่นิยาม' },
] as const;

export const MATH_FORMULAS = [
  { topic: 'เอกลักษณ์ตรีโกณ', eq: 'sin²θ + cos²θ = 1  |  sin(2A) = 2sinAcosA  |  cos(2A) = cos²A − sin²A' },
  { topic: 'ลอการิทึม & เอกซ์โพฯ', eq: 'log(xy) = logx + logy  |  log(xⁿ) = n·logx  |  logₐb = logb / loga' },
  { topic: 'ลำดับ & อนุกรม', eq: 'aₙ = a₁ + (n−1)d  |  Sₙ = (n/2)(a₁ + aₙ)  |  S∞ = a₁ / (1 − r) เมื่อ |r|<1' },
  { topic: 'แคลคูลัส (อนุพันธ์)', eq: 'd/dx(xⁿ) = nxⁿ⁻¹  |  d/dx(sinx) = cosx  |  d/dx(eˣ) = eˣ  |  d/dx(lnx) = 1/x' },
  { topic: 'แคลคูลัส (ปริพันธ์)', eq: '∫xⁿ dx = xⁿ⁺¹/(n+1) + C  |  ∫1/x dx = ln|x| + C  |  ∫eˣ dx = eˣ + C' },
  { topic: 'เรขาคณิตวิเคราะห์', eq: 'd = √[(x₂−x₁)² + (y₂−y₁)²]  |  m = (y₂−y₁)/(x₂−x₁)  |  วงกลม (x−h)² + (y−k)² = r²' },
  { topic: 'พื้นที่ & ปริมาตร', eq: 'วงกลม πr²  |  ทรงกลม (4/3)πr³  |  กรวย (1/3)πr²h  |  พีระมิด (1/3)Bh' },
] as const;

export const SI_PREFIXES = [
  { name: 'เพตะ (Peta)', sym: 'P', factor: '10¹⁵' },
  { name: 'เทระ (Tera)', sym: 'T', factor: '10¹²' },
  { name: 'จิกะ (Giga)', sym: 'G', factor: '10⁹' },
  { name: 'เมกะ (Mega)', sym: 'M', factor: '10⁶' },
  { name: 'กิโล (Kilo)', sym: 'k', factor: '10³' },
  { name: 'เดซิ (Deci)', sym: 'd', factor: '10⁻¹' },
  { name: 'เซนติ (Centi)', sym: 'c', factor: '10⁻²' },
  { name: 'มิลลิ (Milli)', sym: 'm', factor: '10⁻³' },
  { name: 'ไมโคร (Micro)', sym: 'µ', factor: '10⁻⁶' },
  { name: 'นาโน (Nano)', sym: 'n', factor: '10⁻⁹' },
  { name: 'พิโก (Pico)', sym: 'p', factor: '10⁻¹²' },
  { name: 'เฟมโต (Femto)', sym: 'f', factor: '10⁻¹⁵' },
] as const;

export const CHEM_POLYATOMIC_IONS = [
  { formula: 'NH₄⁺', name: 'แอมโมเนียม (Ammonium)', charge: '+1' },
  { formula: 'OH⁻', name: 'ไฮดรอกไซด์ (Hydroxide)', charge: '-1' },
  { formula: 'NO₃⁻', name: 'ไนเตรต (Nitrate)', charge: '-1' },
  { formula: 'NO₂⁻', name: 'ไนไตรต์ (Nitrite)', charge: '-1' },
  { formula: 'HCO₃⁻', name: 'ไฮโดรเจนคาร์บอเนต', charge: '-1' },
  { formula: 'CN⁻', name: 'ไซยาไนด์ (Cyanide)', charge: '-1' },
  { formula: 'MnO₄⁻', name: 'เปอร์แมงกาเนต (Permanganate)', charge: '-1' },
  { formula: 'CH₃COO⁻', name: 'อะซิเตต (Acetate)', charge: '-1' },
  { formula: 'CO₃²⁻', name: 'คาร์บอเนต (Carbonate)', charge: '-2' },
  { formula: 'SO₄²⁻', name: 'ซัลเฟต (Sulfate)', charge: '-2' },
  { formula: 'SO₃²⁻', name: 'ซัลไฟต์ (Sulfite)', charge: '-2' },
  { formula: 'CrO₄²⁻', name: 'โครเมต (Chromate)', charge: '-2' },
  { formula: 'Cr₂O₇²⁻', name: 'ไดโครเมต (Dichromate)', charge: '-2' },
  { formula: 'PO₄³⁻', name: 'ฟอสเฟต (Phosphate)', charge: '-3' },
] as const;

export const CHEM_MEMORY_CARDS = [
  {
    title: 'กรดแก่ 6 ตัว (แตกตัว 100%)',
    body: 'HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄ (และ HClO₃)',
  },
  {
    title: 'เบสแก่ (หมู่ 1A & 2A ล่าง)',
    body: 'LiOH, NaOH, KOH, RbOH, CsOH, Ca(OH)₂, Sr(OH)₂, Ba(OH)₂',
  },
  {
    title: 'หลักการละลายน้ำออกสอบบ่อย',
    body: 'หมู่ 1A, NH₄⁺, NO₃⁻, CH₃COO⁻ ละลายน้ำได้เสมอ | Cl⁻, Br⁻, I⁻ ไม่ละลายกับ Ag⁺, Pb²⁺, Hg₂²⁺ | SO₄²⁻ ไม่ละลายกับ Ba²⁺, Pb²⁺, Ca²⁺',
  },
  {
    title: 'หมู่ฟังก์ชันเคมีอินทรีย์ (Organic)',
    body: '-OH แอลกอฮอล์ | -O- อีเทอร์ | -CHO แอลดีไฮด์ | -CO- คีโตน | -COOH กรดคาร์บอกซิลิก | -COO- เอสเทอร์ | -NH₂ เอมีน | -CONH₂ เอไมด์',
  },
  {
    title: 'อินดิเคเตอร์กรด–เบส',
    body: 'เมทิลออเรนจ์ (3.1–4.4 แดง→เหลือง) | บรอมไทมอลบลู (6.0–7.6 เหลือง→น้ำเงิน) | ฟีนอล์ฟทาลีน (8.3–10.0 ไม่มีสี→ชมพู)',
  },
] as const;

export const BIO_MEMORY_CARDS = [
  {
    title: 'ออร์แกเนลล์สำคัญของเซลล์',
    body: 'ไมโทคอนเดรีย (สร้าง ATP) • คลอโรพลาสต์ (สังเคราะห์แสง) • ไรโบโซม (สังเคราะห์โปรตีน) • RER (ส่งโปรตีนออกนอกเซลล์) • SER (สร้างลิพิด/กำจัดสารพิษ) • กอลจิบอดี (บรรจุสาร) • ไลโซโซม (ย่อยสลาย)',
  },
  {
    title: 'การแบ่งเซลล์ Mitosis vs Meiosis',
    body: 'Mitosis: เซลล์ร่างกาย ได้ 2 เซลล์เหมือนเดิม (2n→2n) | Meiosis: เซลล์สืบพันธุ์ เกิด Crossing Over ใน Prophase I ได้ 4 เซลล์โครโมโซมลดครึ่ง (2n→n)',
  },
  {
    title: 'การหายใจระดับเซลล์ (ATP รวม 30–32 ATP)',
    body: 'Glycolysis (ไซโทพลาสซึม, 2 ATP) → Pyruvate Oxidation → Krebs Cycle (แมทริกซ์, 2 ATP) → Electron Transport Chain (เยื่อหุ้มชั้นใน, ~26–28 ATP)',
  },
  {
    title: 'ต่อมไร้ท่อ & ฮอร์โมนออกสอบบ่อย',
    body: 'ตับอ่อน: อินซูลิน (ลดน้ำตาล) / กลูคากอน (เพิ่มน้ำตาล) | ต่อมใต้สมองหน้า: GH, TSH, ACTH, FSH, LH | ใต้สมองหลัง: ADH (ดูดน้ำกลับที่ไต), Oxytocin | ไทรอยด์: Thyroxine (เมแทบอลิซึม), Calcitonin',
  },
  {
    title: 'หมู่เลือด ABO (การให้–รับเลือด)',
    body: 'หมู่ O (ไม่มีแอนติเจน A/B — ผู้ให้สากล) • หมู่ AB (ไม่มีแอนติบอดี — ผู้รับสากล) • หมู่ A รับ A,O • หมู่ B รับ B,O',
  },
  {
    title: 'ลำดับอนุกรมวิธาน (Taxonomy)',
    body: 'Domain → Kingdom → Phylum → Class → Order → Family → Genus → Species (จำ: Dear King Philip Came Over For Good Soup)',
  },
] as const;

export const ENGLISH_12_TENSES = [
  { name: 'Present Simple', form: 'S + V.1 (s/es)', use: 'ข้อเท็จจริง กิจวัตร (always, usually, every day)' },
  { name: 'Present Continuous', form: 'S + is/am/are + V.ing', use: 'กำลังเกิดขึ้นตอนนี้ (now, at the moment)' },
  { name: 'Present Perfect', form: 'S + have/has + V.3', use: 'เริ่มในอดีตถึงปัจจุบัน (since, for, already, yet)' },
  { name: 'Present Perfect Cont.', form: 'S + have/has + been + V.ing', use: 'ทำต่อเนื่องจากอดีตจนถึงตอนนี้' },
  { name: 'Past Simple', form: 'S + V.2', use: 'จบไปแล้วในอดีต (yesterday, ago, last...)' },
  { name: 'Past Continuous', form: 'S + was/were + V.ing', use: 'กำลังทำอยู่ในอดีตตอนอีกเหตุการณ์แทรก (while/when)' },
  { name: 'Past Perfect', form: 'S + had + V.3', use: 'เกิดก่อนอีกเหตุการณ์ในอดีต (before, after, by the time)' },
  { name: 'Past Perfect Cont.', form: 'S + had + been + V.ing', use: 'ทำต่อเนื่องมาก่อนอีกเหตุการณ์ในอดีต' },
  { name: 'Future Simple', form: 'S + will + V.inf', use: 'อนาคต การตัดสินใจทันที (tomorrow, next...)' },
  { name: 'Future Continuous', form: 'S + will be + V.ing', use: 'กำลังทำอยู่ ณ เวลาหนึ่งในอนาคต' },
  { name: 'Future Perfect', form: 'S + will have + V.3', use: 'จะทำเสร็จสมบูรณ์ก่อนเวลาในอนาคต (by + เวลาอนาคต)' },
  { name: 'Future Perfect Cont.', form: 'S + will have been + V.ing', use: 'จะทำต่อเนื่องครบระยะเวลาในอนาคต' },
] as const;

export const ENGLISH_IRREGULAR_VERBS: Array<[string, string, string, string]> = [
  ['arise', 'arose', 'arisen', 'เกิดขึ้น'],
  ['bear', 'bore', 'borne', 'ทน / ให้กำเนิด'],
  ['begin', 'began', 'begun', 'เริ่มต้น'],
  ['bite', 'bit', 'bitten', 'กัด'],
  ['blow', 'blew', 'blown', 'พัด / เป่า'],
  ['break', 'broke', 'broken', 'แตก / หัก'],
  ['bring', 'brought', 'brought', 'นำมา'],
  ['build', 'built', 'built', 'สร้าง'],
  ['buy', 'bought', 'bought', 'ซื้อ'],
  ['catch', 'caught', 'caught', 'จับ'],
  ['choose', 'chose', 'chosen', 'เลือก'],
  ['come', 'came', 'come', 'มา'],
  ['cost', 'cost', 'cost', 'มีราคา'],
  ['deal', 'dealt', 'dealt', 'จัดการ / ค้าขาย'],
  ['draw', 'drew', 'drawn', 'วาด / ดึง'],
  ['drink', 'drank', 'drunk', 'ดื่ม'],
  ['drive', 'drove', 'driven', 'ขับรถ'],
  ['fall', 'fell', 'fallen', 'ตก / ล้ม'],
  ['feel', 'felt', 'felt', 'รู้สึก'],
  ['find', 'found', 'found', 'ค้นพบ'],
  ['fly', 'flew', 'flown', 'บิน'],
  ['forbid', 'forbade', 'forbidden', 'ห้าม'],
  ['forget', 'forgot', 'forgotten', 'ลืม'],
  ['forgive', 'forgave', 'forgiven', 'ให้อภัย'],
  ['freeze', 'froze', 'frozen', 'แช่แข็ง'],
  ['give', 'gave', 'given', 'ให้'],
  ['grow', 'grew', 'grown', 'เติบโต / ปลูก'],
  ['hide', 'hid', 'hidden', 'ซ่อน'],
  ['hold', 'held', 'held', 'ถือ / จัดงาน'],
  ['keep', 'kept', 'kept', 'เก็บรักษา'],
  ['know', 'knew', 'known', 'รู้'],
  ['lay', 'laid', 'laid', 'วาง (มีกรรม)'],
  ['lead', 'led', 'led', 'นำทาง'],
  ['leave', 'left', 'left', 'ออกจาก / ทิ้งไว้'],
  ['lend', 'lent', 'lent', 'ให้ยืม'],
  ['lie', 'lay', 'lain', 'นอนราบ / ตั้งอยู่'],
  ['lose', 'lost', 'lost', 'สูญเสีย / แพ้'],
  ['mean', 'meant', 'meant', 'หมายความว่า'],
  ['pay', 'paid', 'paid', 'จ่ายเงิน'],
  ['ride', 'rode', 'ridden', 'ขี่'],
  ['ring', 'rang', 'rung', 'สั่นกระดิ่ง / โทร'],
  ['rise', 'rose', 'risen', 'ขึ้น / สูงขึ้น'],
  ['seek', 'sought', 'sought', 'แสวงหา'],
  ['shake', 'shook', 'shaken', 'เขย่า'],
  ['shine', 'shone', 'shone', 'ส่องแสง'],
  ['shrink', 'shrank', 'shrunk', 'หดตัว'],
  ['sing', 'sang', 'sung', 'ร้องเพลง'],
  ['sink', 'sank', 'sunk', 'จม'],
  ['speak', 'spoke', 'spoken', 'พูด'],
  ['spend', 'spent', 'spent', 'ใช้จ่าย / ใช้เวลา'],
  ['steal', 'stole', 'stolen', 'ขโมย'],
  ['strike', 'struck', 'struck', 'ตี / ประท้วง'],
  ['swear', 'swore', 'sworn', 'สาบาน'],
  ['swim', 'swam', 'swum', 'ว่ายน้ำ'],
  ['take', 'took', 'taken', 'เอา / พาไป'],
  ['teach', 'taught', 'taught', 'สอน'],
  ['tear', 'tore', 'torn', 'ฉีก'],
  ['throw', 'threw', 'thrown', 'ขว้าง'],
  ['understand', 'understood', 'understood', 'เข้าใจ'],
  ['wear', 'wore', 'worn', 'สวมใส่'],
  ['write', 'wrote', 'written', 'เขียน'],
];

export const ENGLISH_GRAMMAR_CARDS = [
  {
    title: 'If-Clause (Conditionals 0–3)',
    body: 'Type 0 (จริงเสมอ): If + V.1, V.1 | Type 1 (เป็นไปได้): If + V.1, will + V.inf | Type 2 (ตรงข้ามปัจจุบัน): If + V.2 (were), would + V.inf | Type 3 (ตรงข้ามอดีต): If + had V.3, would have V.3',
  },
  {
    title: 'คำเชื่อมออกสอบบ่อย (Connectors)',
    body: 'ขัดแย้ง: However, Nevertheless, Although (+S+V), Despite / In spite of (+N/V.ing) | เหตุผล: Because (+S+V), Because of / Due to (+N) | ผลลัพธ์: Therefore, Consequently, Thus',
  },
  {
    title: 'Suffix บอกชนิดคำ (Parts of Speech)',
    body: 'Noun: -tion, -ment, -ness, -ity, -ance | Verb: -ize, -ify, -ate, -en | Adj: -al, -ful, -ous, -ive, -able, -ic | Adv: -ly',
  },
] as const;

export const THAI_SOCIAL_GENERAL_CARDS = [
  {
    category: 'ภาษาไทย',
    title: 'หลักสังเกตคำไทยแท้ • บาลี • สันสกฤต • เขมร',
    body: 'ไทยแท้: พยางค์เดียว สะกดตรงมาตรา ไม่มี ฆ ณ ญ ฎ ฏ ศ ษ ฬ | บาลี: สระ 8 ตัว (อะ อา อิ อี อุ อู เอ โอ), ใช้ ฬ, กฎตัวสะกดตัวตาม | สันสกฤต: มี ฤ ฤๅ ศ ษ รร ควบกล้ำ | เขมร: สะกด จ ญ ร ล ส, อักษรนำ/คำแผลง (บัง บำ บรร)',
  },
  {
    category: 'ภาษาไทย',
    title: 'โวหารภาพพจน์ออกสอบบ่อย',
    body: 'อุปมา (เปรียบเหมือน ดุจ ราว) • อุปลักษณ์ (เปรียบเป็นคือ) • บุคคลวัต/บุคลาธิษฐาน (ให้สิ่งไม่มีชีวิตทำกิริยาคน) • อติพจน์ (กล่าวเกินจริง) • สัญลักษณ์ (แทนความหมายลึกซึ้ง) • ปฏิพากย์ (คำขัดแย้งกันเอง)',
  },
  {
    category: 'ภาษาไทย',
    title: 'ฉันทลักษณ์คำประพันธ์หลัก',
    body: 'กลอนสุภาพ: วรรคละ 7–9 คำ, 4 วรรค/บท | กาพย์ยานี 11: หน้า 5 หลัง 6 คำ | โคลงสี่สุภาพ: 4 บาท เอก 7 โท 4 (คำสร้อยท้ายบาท 1, 3)',
  },
  {
    category: 'สังคม & ประวัติศาสตร์',
    title: 'ไทม์ไลน์ประวัติศาสตร์ไทย & โลก',
    body: 'สุโขทัย (พ.ศ. 1792–1981) → อยุธยา (พ.ศ. 1893–2310, 417 ปี) → ธนบุรี (พ.ศ. 2310–2325, 15 ปี) → รัตนโกสินทร์ (พ.ศ. 2325–ปัจจุบัน) | โลก: WWI (1914–1918), WWII (1939–1945), ก่อตั้ง UN (24 ต.ค. 1945)',
  },
  {
    category: 'สังคม & เศรษฐศาสตร์',
    title: 'เศรษฐศาสตร์มหภาคออกสอบบ่อย',
    body: 'GDP = มูลค่าสินค้าในประเทศ (ยึดพื้นที่) | GNP = มูลค่าของคนชาติเรา (ยึดสัญชาติ) | เงินเฟ้อ (ของแพง เงินด้อยค่า) → แก้ด้วยนโยบายการเงินตึงตัว (ขึ้นดอกเบี้ย) / การคลังเกินดุล (ลดจ่าย เพิ่มภาษี) | เงินฝืดทำตรงข้าม',
  },
  {
    category: 'ความรู้ทั่วไป',
    title: 'อาเซียน 10 ประเทศ (เมืองหลวง • สกุลเงิน)',
    body: 'ไทย (กรุงเทพฯ • บาท) • ลาว (เวียงจันทน์ • กีบ) • กัมพูชา (พนมเปญ • เรียล) • เวียดนาม (ฮานอย • ดอง) • เมียนมา (เนปิดอว์ • จ๊าด) • มาเลเซีย (กัวลาลัมเปอร์ • ริงกิต) • สิงคโปร์ (สิงคโปร์ • ดอลลาร์สิงคโปร์) • อินโดนีเซีย (จาการ์ตา • รูเปียห์) • ฟิลิปปินส์ (มะนิลา • เปโซ) • บรูไน (บันดาร์เสรีเบกาวัน • ดอลลาร์บรูไน)',
  },
  {
    category: 'ความรู้ทั่วไป',
    title: 'ระบบสุริยะ 8 ดาวเคราะห์ (เรียงจากดวงอาทิตย์)',
    body: 'พุธ (Mercury) → ศุกร์ (Venus, ร้อนสุด) → โลก (Earth) → อังคาร (Mars) → พฤหัสบดี (Jupiter, ใหญ่สุด) → เสาร์ (Saturn, วงแหวนเด่น) → ยูเรนัส (Uranus) → เนปจูน (Neptune)',
  },
] as const;
