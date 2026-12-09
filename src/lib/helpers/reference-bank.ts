// Comprehensive All-Subjects Exam Memory & Formula Bank
// Covers: Math, Physics, Chemistry, Biology, English, Thai, Social Studies & General Knowledge
// Every formula and memory point is a clean standalone line item (no pipe separators).

export const MATH_TRIG_TABLE = [
  { deg: '0°', rad: '0', sin: '0', cos: '1', tan: '0' },
  { deg: '30°', rad: 'π/6', sin: '1/2', cos: '√3/2', tan: '1/√3' },
  { deg: '45°', rad: 'π/4', sin: '√2/2', cos: '√2/2', tan: '1' },
  { deg: '60°', rad: 'π/3', sin: '√3/2', cos: '1/2', tan: '√3' },
  { deg: '90°', rad: 'π/2', sin: '1', cos: '0', tan: 'ไม่นิยาม' },
] as const;

export const MATH_FORMULAS: ReadonlyArray<{ topic: string; items: readonly string[] }> = [
  {
    topic: 'พีชคณิต & พหุนาม',
    items: [
      '(a ± b)² = a² ± 2ab + b²',
      'a² − b² = (a − b)(a + b)',
      '(a ± b)³ = a³ ± 3a²b + 3ab² ± b³',
      'a³ ± b³ = (a ± b)(a² ∓ ab + b²)',
      'สมการกำลังสอง: x = [−b ± √(b² − 4ac)] / 2a',
      'ผลบวกราก x₁ + x₂ = −b/a',
      'ผลคูณราก x₁ · x₂ = c/a',
    ],
  },
  {
    topic: 'เลขยกกำลัง & ลอการิทึม',
    items: [
      'aᵐ · aⁿ = aᵐ⁺ⁿ',
      'aᵐ / aⁿ = aᵐ⁻ⁿ',
      '(aᵐ)ⁿ = aᵐⁿ   และ   a⁻ⁿ = 1 / aⁿ',
      'logₐ(xy) = logₐx + logₐy',
      'logₐ(x/y) = logₐx − logₐy',
      'logₐ(xⁿ) = n · logₐx',
      'เปลี่ยนฐาน: logₐb = log b / log a = 1 / log_b(a)',
      'a^(logₐx) = x   และ   logₐ1 = 0, logₐa = 1',
    ],
  },
  {
    topic: 'เอกลักษณ์ตรีโกณมิติ',
    items: [
      'sin²θ + cos²θ = 1',
      '1 + tan²θ = sec²θ   และ   1 + cot²θ = csc²θ',
      'sin(A ± B) = sinA cosB ± cosA sinB',
      'cos(A ± B) = cosA cosB ∓ sinA sinB',
      'tan(A ± B) = (tanA ± tanB) / (1 ∓ tanA tanB)',
      'sin(2A) = 2 sinA cosA',
      'cos(2A) = cos²A − sin²A = 2cos²A − 1 = 1 − 2sin²A',
      'กฎของไซน์: a/sinA = b/sinB = c/sinC = 2R',
      'กฎของโคไซน์: c² = a² + b² − 2ab cosC',
    ],
  },
  {
    topic: 'ลำดับ & อนุกรม',
    items: [
      'เลขคณิต: aₙ = a₁ + (n − 1)d',
      'ผลบวกเลขคณิต: Sₙ = (n/2)(a₁ + aₙ) = (n/2)[2a₁ + (n − 1)d]',
      'เรขาคณิต: aₙ = a₁ · rⁿ⁻¹',
      'ผลบวกเรขาคณิต: Sₙ = a₁(1 − rⁿ) / (1 − r)   (r ≠ 1)',
      'อนุกรมอนันต์: S∞ = a₁ / (1 − r)   เมื่อ |r| < 1',
      'Σ i (1..n) = n(n + 1) / 2',
      'Σ i² (1..n) = n(n + 1)(2n + 1) / 6',
      'Σ i³ (1..n) = [n(n + 1) / 2]²',
    ],
  },
  {
    topic: 'เมทริกซ์ & ดีเทอร์มิแนนต์',
    items: [
      'det 2×2 [[a,b],[c,d]] = ad − bc',
      'A⁻¹ (2×2) = (1 / det A) · [[d, −b], [−c, a]]',
      'det(AB) = det(A) · det(B)',
      'det(Aᵀ) = det(A)   และ   det(A⁻¹) = 1 / det(A)',
      'det(kA) = kⁿ · det(A)   (สำหรับเมทริกซ์ n×n)',
      '(AB)⁻¹ = B⁻¹ A⁻¹   และ   (AB)ᵀ = Bᵀ Aᵀ',
    ],
  },
  {
    topic: 'เวกเตอร์ 2D & 3D',
    items: [
      'ขนาด: |u| = √(x² + y² + z²)',
      'ดอตโปรดักต์: u · v = x₁x₂ + y₁y₂ + z₁z₂ = |u||v| cosθ',
      'ตั้งฉากกัน (u ⊥ v) ก็ต่อเมื่อ u · v = 0',
      'ครอสโปรดักต์: |u × v| = |u||v| sinθ',
      'พื้นที่สี่เหลี่ยมด้านขนาน = |u × v|',
      'พื้นที่สามเหลี่ยม = ½ |u × v|',
    ],
  },
  {
    topic: 'จำนวนเชิงซ้อน',
    items: [
      'z = a + bi   โดยที่ i² = −1',
      'สังยุค: z̄ = a − bi   และ   z · z̄ = a² + b² = |z|²',
      'ขนาด: |z| = √(a² + b²)',
      'รูปเชิงขั้ว: z = r(cosθ + i sinθ) = r cisθ',
      'เดอมัวร์: zⁿ = rⁿ(cos nθ + i sin nθ)',
    ],
  },
  {
    topic: 'ความน่าจะเป็น & การนับ',
    items: [
      'เรียงสับเปลี่ยน: P(n, r) = n! / (n − r)!',
      'จัดหมู่: C(n, r) = n! / [r!(n − r)!]',
      'เรียงวงกลม n สิ่งต่างกัน = (n − 1)!',
      'ทวินาม: (a + b)ⁿ = Σ C(n, r) aⁿ⁻ʳ bʳ',
      'P(A ∪ B) = P(A) + P(B) − P(A ∩ B)',
      'ความน่าจะเป็นมีเงื่อนไข: P(A|B) = P(A ∩ B) / P(B)',
      'เหตุการณ์อิสระ: P(A ∩ B) = P(A) · P(B)',
    ],
  },
  {
    topic: 'สถิติ & การแจกแจงปกติ',
    items: [
      'ค่าเฉลี่ยเลขคณิต: x̄ = (Σ xᵢ) / n',
      'ความแปรปรวนประชากร: σ² = Σ(xᵢ − μ)² / N = (Σ xᵢ² / N) − μ²',
      'ความแปรปรวนตัวอย่าง: s² = Σ(xᵢ − x̄)² / (n − 1)',
      'ค่ามาตรฐาน: z = (x − μ) / σ',
      'สัมประสิทธิ์การแปรผัน: CV = s / x̄',
      'กฎ 68–95–99.7%: อยู่ในช่วง ±1σ (68%), ±2σ (95%), ±3σ (99.7%)',
    ],
  },
  {
    topic: 'เรขาคณิตวิเคราะห์ & ภาคตัดกรวย',
    items: [
      'ระยะห่างสองจุด: d = √[(x₂ − x₁)² + (y₂ − y₁)²]',
      'จุดกึ่งกลาง: ((x₁ + x₂)/2 , (y₁ + y₂)/2)',
      'ความชัน: m = (y₂ − y₁) / (x₂ − x₁)   (ตั้งฉาก: m₁ · m₂ = −1)',
      'ระยะจุด (x₀, y₀) ถึงเส้นตรง Ax + By + C = 0: d = |Ax₀ + By₀ + C| / √(A² + B²)',
      'วงกลม: (x − h)² + (y − k)² = r²',
      'พาราโบลา: (x − h)² = 4c(y − k)   หรือ   (y − k)² = 4c(x − h)',
      'วงรี: (x − h)²/a² + (y − k)²/b² = 1   (c² = a² − b²)',
      'ไฮเพอร์โบลา: (x − h)²/a² − (y − k)²/b² = 1   (c² = a² + b²)',
    ],
  },
  {
    topic: 'แคลคูลัส (อนุพันธ์)',
    items: [
      'd/dx (c) = 0   และ   d/dx (xⁿ) = n xⁿ⁻¹',
      'กฎผลคูณ: (uv)′ = u′v + uv′',
      'กฎผลหาร: (u/v)′ = (u′v − uv′) / v²',
      'กฎลูกโซ่: d/dx f(g(x)) = f′(g(x)) · g′(x)',
      'd/dx (sin x) = cos x   และ   d/dx (cos x) = −sin x',
      'd/dx (tan x) = sec²x',
      'd/dx (eˣ) = eˣ   และ   d/dx (aˣ) = aˣ ln a',
      'd/dx (ln x) = 1/x',
      'จุดวิกฤต: f′(c) = 0 (f″(c) < 0 สูงสุดสัมพัทธ์, f″(c) > 0 ต่ำสุดสัมพัทธ์)',
    ],
  },
  {
    topic: 'แคลคูลัส (ปริพันธ์ / อินทิกรัล)',
    items: [
      '∫ xⁿ dx = xⁿ⁺¹ / (n + 1) + C   (n ≠ −1)',
      '∫ (1/x) dx = ln|x| + C',
      '∫ eˣ dx = eˣ + C',
      '∫ sin x dx = −cos x + C',
      '∫ cos x dx = sin x + C',
      'ปริพันธ์จำกัดเขต: ∫[a→b] f(x) dx = F(b) − F(a)',
    ],
  },
  {
    topic: 'ตรรกศาสตร์ & เซต',
    items: [
      'p → q ≡ ~p ∨ q ≡ ~q → ~p',
      '~(p ∧ q) ≡ ~p ∨ ~q   (กฎเดอมอร์แกน)',
      '~(p ∨ q) ≡ ~p ∧ ~q   (กฎเดอมอร์แกน)',
      '~(p → q) ≡ p ∧ ~q',
      'n(A ∪ B) = n(A) + n(B) − n(A ∩ B)',
      'n(A ∪ B ∪ C) = n(A)+n(B)+n(C) − n(A∩B)−n(B∩C)−n(A∩C) + n(A∩B∩C)',
    ],
  },
  {
    topic: 'พื้นที่ & ปริมาตรเรขาคณิต',
    items: [
      'สามเหลี่ยม = ½ × ฐาน × สูง = ½ ab sinC',
      'สูตรเฮรอน: √[s(s−a)(s−b)(s−c)]   เมื่อ s = (a+b+c)/2',
      'วงกลม: พื้นที่ = πr²   เส้นรอบวง = 2πr',
      'ทรงกระบอก: ปริมาตร = πr²h   พื้นที่ผิวข้าง = 2πrh',
      'กรวย: ปริมาตร = (1/3)πr²h   พื้นที่ผิวข้าง = πrl',
      'ทรงกลม: ปริมาตร = (4/3)πr³   พื้นที่ผิว = 4πr²',
      'พีระมิด: ปริมาตร = (1/3) × พื้นที่ฐาน × สูง',
    ],
  },
];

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

export const CHEM_MEMORY_CARDS: ReadonlyArray<{ title: string; items: readonly string[] }> = [
  {
    title: 'สูตรคำนวณเคมีหลัก (ปริมาณสารฯ • แก๊ส • กรด–เบส)',
    items: [
      'โมล: n = g / MW = N / (6.02 × 10²³) = V(STP) / 22.4',
      'ความเข้มข้น: M = n / V(L) = (10 × %w/w × d) / MW',
      'การเจือจาง: C₁V₁ = C₂V₂   และ   การผสม: CรวมVรวม = C₁V₁ + C₂V₂',
      'แก๊สอุดมคติ: PV = nRT   (R = 0.0821 L·atm/mol·K = 8.314 J/mol·K)',
      'กฎการแพร่เกรแฮม: r₁ / r₂ = √(M₂ / M₁)',
      'สมดุลเคมี: K = [ผลิตภัณฑ์]^สัมประสิทธิ์ / [สารตั้งต้น]^สัมประสิทธิ์',
      'กรด–เบส: pH = −log[H⁺],  pOH = −log[OH⁻],  pH + pOH = 14',
      'กรดอ่อน: [H⁺] = √(Kₐ · C)   และ   เบสอ่อน: [OH⁻] = √(K_b · C)',
      'บัฟเฟอร์: pH = pKₐ + log([เกลือ] / [กรด])',
      'เซลล์ไฟฟ้าเคมี: E°cell = E°cathode (รับ e⁻) − E°anode (ให้ e⁻)',
    ],
  },
  {
    title: 'กรดแก่ 6 ตัว & เบสแก่ (แตกตัว 100%)',
    items: [
      'กรดแก่: HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄ (และ HClO₃)',
      'เบสแก่หมู่ 1A: LiOH, NaOH, KOH, RbOH, CsOH',
      'เบสแก่หมู่ 2A: Ca(OH)₂, Sr(OH)₂, Ba(OH)₂',
    ],
  },
  {
    title: 'หลักการละลายน้ำออกสอบบ่อย',
    items: [
      'หมู่ 1A, NH₄⁺, NO₃⁻, CH₃COO⁻ ละลายน้ำได้เสมอทุกตัว',
      'Cl⁻, Br⁻, I⁻ ละลายได้ดี ยกเว้นจับกับ Ag⁺, Pb²⁺, Hg₂²⁺ (ตกตะกอน)',
      'SO₄²⁻ ละลายได้ดี ยกเว้นจับกับ Ba²⁺, Pb²⁺, Ca²⁺, Sr²⁺',
      'CO₃²⁻, PO₄³⁻, OH⁻, S²⁻ ส่วนใหญ่ไม่ละลาย ยกเว้นหมู่ 1A และ NH₄⁺',
    ],
  },
  {
    title: 'หมู่ฟังก์ชันเคมีอินทรีย์ (Organic)',
    items: [
      '−OH : แอลกอฮอล์ (Alcohol) — เกิดพันธะไฮโดรเจน',
      '−O− : อีเทอร์ (Ether) — ไอโซเมอร์กับแอลกอฮอล์',
      '−CHO : แอลดีไฮด์ (Aldehyde) — ทดสอบด้วย Fehling/Tollens',
      '−CO− : คีโตน (Ketone) — ไอโซเมอร์กับแอลดีไฮด์',
      '−COOH : กรดคาร์บอกซิลิก (Carboxylic acid) — จุดเดือดสูงสุด',
      '−COO− : เอสเทอร์ (Ester) — กลิ่นหอม (กรด + แอลกอฮอล์)',
      '−NH₂ : เอมีน (Amine) — สมบัติเป็นเบสอ่อน',
      '−CONH₂ : เอไมด์ (Amide) — พันธะเพปไทด์ในโปรตีน',
    ],
  },
  {
    title: 'อินดิเคเตอร์กรด–เบส (ช่วงเปลี่ยนสี)',
    items: [
      'เมทิลออเรนจ์: pH 3.1 – 4.4 (แดง → เหลือง)',
      'โบรโมครีซอลกรีน: pH 3.8 – 5.4 (เหลือง → น้ำเงิน)',
      'เมทิลเรด: pH 4.2 – 6.3 (แดง → เหลือง)',
      'บรอมไทมอลบลู: pH 6.0 – 7.6 (เหลือง → น้ำเงิน)',
      'ฟีนอล์ฟทาลีน: pH 8.3 – 10.0 (ไม่มีสี → ชมพูบานเย็น)',
    ],
  },
];

export const BIO_MEMORY_CARDS: ReadonlyArray<{ title: string; items: readonly string[] }> = [
  {
    title: 'ออร์แกเนลล์สำคัญของเซลล์',
    items: [
      'ไมโทคอนเดรีย (เยื่อ 2 ชั้น): สร้าง ATP จากการหายใจระดับเซลล์',
      'คลอโรพลาสต์ (เยื่อ 2 ชั้น): สังเคราะห์ด้วยแสงในพืช/สาหร่าย',
      'ไรโบโซม (ไม่มีเยื่อหุ้ม): สังเคราะห์โปรตีน (70S โปรแคริโอต, 80S ยูแคริโอต)',
      'RER: มีไรโบโซมเกาะ สร้างโปรตีนส่งออกนอกเซลล์',
      'SER: สร้างลิพิด สเตียรอยด์ และกำจัดสารพิษในตับ',
      'กอลจิบอดี: ตกแต่งและบรรจุสารใส่เวสิเคิลส่งออก',
      'ไลโซโซม: มีเอนไซม์ย่อยสลายสิ่งแปลกปลอม/ออร์แกเนลล์เก่า',
    ],
  },
  {
    title: 'การแบ่งเซลล์ Mitosis vs Meiosis',
    items: [
      'Mitosis: เซลล์ร่างกาย ได้ 2 เซลล์เหมือนเดิม (2n → 2n) ไม่เกิด Crossing Over',
      'Meiosis: เซลล์สืบพันธุ์ ได้ 4 เซลล์ โครโมโซมลดครึ่ง (2n → n)',
      'Crossing Over: เกิดในระยะ Prophase I ของ Meiosis เพื่อเพิ่มความหลากหลายทางพันธุกรรม',
      'ลำดับระยะ: Interphase (G1–S–G2) → Prophase → Metaphase → Anaphase → Telophase',
    ],
  },
  {
    title: 'การหายใจระดับเซลล์ (ได้ 30–32 ATP)',
    items: [
      '1. Glycolysis (ไซโทพลาสซึม): กลูโคส → 2 Pyruvate + 2 ATP + 2 NADH',
      '2. Pyruvate Oxidation (แมทริกซ์): → 2 Acetyl-CoA + 2 CO₂ + 2 NADH',
      '3. Krebs Cycle (แมทริกซ์): → 4 CO₂ + 2 ATP + 6 NADH + 2 FADH₂',
      '4. Electron Transport Chain (เยื่อหุ้มชั้นใน): สร้าง ~26–28 ATP (O₂ เป็นตัวรับ e⁻ ตัวสุดท้าย)',
    ],
  },
  {
    title: 'การสังเคราะห์ด้วยแสง (Photosynthesis)',
    items: [
      'สมการรวม: 6CO₂ + 6H₂O + แสง → C₆H₁₂O₆ + 6O₂',
      'ปฏิกิริยาแสง (ไทลาคอยด์): แตกตัวน้ำได้ O₂, ATP, NADPH',
      'วัฏจักรคัลวิน (สโตรมา): ตรึง CO₂ ด้วยเอนไซม์ RuBisCO สร้างน้ำตาล G3P',
      'พืช C4 (ข้าวโพด/อ้อย): ตรึง CO₂ รอบแรกด้วย PEP carboxylase ลด Photorespiration',
    ],
  },
  {
    title: 'ต่อมไร้ท่อ & ฮอร์โมนออกสอบบ่อย',
    items: [
      'ตับอ่อน: อินซูลิน (ลดน้ำตาลในเลือด) / กลูคากอน (เพิ่มน้ำตาลในเลือด)',
      'ต่อมใต้สมองส่วนหน้า: GH, TSH, ACTH, FSH, LH, Prolactin',
      'ต่อมใต้สมองส่วนหลัง (สร้างจากไฮโปทาลามัส): ADH (ดูดน้ำกลับที่ไต), Oxytocin',
      'ไทรอยด์: Thyroxine (ควบคุมเมแทบอลิซึม), Calcitonin (ลดแคลเซียมในเลือด)',
      'พาราไทรอยด์: PTH (เพิ่มแคลเซียมในเลือด — ทำงานตรงข้าม Calcitonin)',
      'หมวกไตชั้นใน: Adrenaline / Noradrenaline (สู้หรือหนี)',
    ],
  },
  {
    title: 'หมู่เลือด ABO & พันธุศาสตร์เมนเดล',
    items: [
      'หมู่ O (ii): ไม่มีแอนติเจน A/B — ผู้ให้สากล (รับได้เฉพาะ O)',
      'หมู่ AB (IᴬIᴮ): ไม่มีแอนติบอดี — ผู้รับสากล (Co-dominance)',
      'หมู่ A (IᴬIᴬ, Iᴬi): รับได้จาก A, O',
      'หมู่ B (IᴮIᴮ, Iᴮi): รับได้จาก B, O',
      'อัตราส่วน Monohybrid (Aa × Aa): จีโนไทป์ 1:2:1, ฟีโนไทป์ 3:1',
      'อัตราส่วน Dihybrid (AaBb × AaBb): ฟีโนไทป์ 9:3:3:1',
    ],
  },
  {
    title: 'ลำดับอนุกรมวิธาน (Taxonomy)',
    items: [
      'Domain → Kingdom → Phylum → Class → Order → Family → Genus → Species',
      'ทริกจำ: Dear King Philip Came Over For Good Soup',
      'ชื่อวิทยาศาสตร์ (Binomial): Genus (ตัวใหญ่) + species (ตัวเล็ก) พิมพ์เอนหรือขีดเส้นใต้แยกคำ',
    ],
  },
];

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

export const ENGLISH_GRAMMAR_CARDS: ReadonlyArray<{ title: string; items: readonly string[] }> = [
  {
    title: 'If-Clause (Conditionals 0–3 & Inversion)',
    items: [
      'Type 0 (จริงเสมอ): If + S + V.1, S + V.1',
      'Type 1 (เป็นไปได้ในอนาคต): If + S + V.1, S + will + V.inf',
      'Type 2 (ตรงข้ามปัจจุบัน): If + S + V.2 (ใช้ were ทุกประธาน), S + would + V.inf',
      'Type 3 (ตรงข้ามอดีต): If + S + had + V.3, S + would have + V.3',
      'Inversion (ละ If): Should + S + V.inf / Were + S + ... / Had + S + V.3',
    ],
  },
  {
    title: 'คำเชื่อมออกสอบบ่อย (Connectors)',
    items: [
      'ขัดแย้ง (+ประโยค): Although, Though, Even though, Whereas, While',
      'ขัดแย้ง (+คำนาม / V.ing): Despite, In spite of',
      'ขัดแย้ง (ขึ้นประโยคใหม่): However, Nevertheless, Nonetheless',
      'เหตุผล (+ประโยค): Because, Since, As, Now that',
      'เหตุผล (+คำนาม): Because of, Due to, Owing to, Thanks to',
      'ผลลัพธ์: Therefore, Consequently, Thus, Hence, As a result',
    ],
  },
  {
    title: 'Passive Voice & Relative Pronouns',
    items: [
      'โครงสร้าง Passive: S + Verb to be (ผันตาม Tense) + V.3 (+ by ...)',
      'who (คน — ประธาน) / whom (คน — กรรม) / whose (+คำนาม แสดงความเป็นเจ้าของ)',
      'which (สิ่งของ/สัตว์) / that (ใช้แทน who/which ในประโยคไม่มีคอมมา)',
      'where (= in/at which สถานที่) / when (= on/in which เวลา)',
    ],
  },
  {
    title: 'Suffix บอกชนิดคำ (Parts of Speech)',
    items: [
      'Noun (คำนาม): -tion, -sion, -ment, -ness, -ity, -ance, -ence, -ship',
      'Verb (คำกริยา): -ize, -ise, -ify, -ate, -en',
      'Adjective (คุณศัพท์): -al, -ful, -less, -ous, -ive, -able, -ible, -ic',
      'Adverb (กริยาวิเศษณ์): -ly, -ward(s), -wise',
    ],
  },
];

export const THAI_SOCIAL_GENERAL_CARDS: ReadonlyArray<{
  category: string;
  title: string;
  items: readonly string[];
}> = [
  {
    category: 'ภาษาไทย',
    title: 'หลักสังเกตคำไทยแท้ • บาลี • สันสกฤต • เขมร',
    items: [
      'ไทยแท้: มักพยางค์เดียว สะกดตรงมาตรา ไม่มี ฆ ณ ญ ฎ ฏ ศ ษ ฬ (ยกเว้น ฆ่า เฆี่ยน ศอก ศึก ฯลฯ)',
      'บาลี: สระ 8 ตัว (อะ อา อิ อี อุ อู เอ โอ), ใช้ ฬ, ยึดกฎตัวสะกด–ตัวตามในวรรคเดียวกัน',
      'สันสกฤต: มี ฤ ฤๅ ฦ ฦๅ, มี ศ ษ, นิยมคำควบกล้ำและ รร (เช่น ธรรม, กรรม, ศึกษา)',
      'เขมร: สะกดด้วย จ ญ ร ล ส, มักมีอักษรนำและคำแผลงขึ้นต้น บัง บำ บรร กำ คำ ดำ ตำ',
    ],
  },
  {
    category: 'ภาษาไทย',
    title: 'โวหารภาพพจน์ออกสอบบ่อย',
    items: [
      'อุปมา: เปรียบเทียบมีคำเชื่อม (เหมือน, ดุจ, ดั่ง, ราว, ประหนึ่ง)',
      'อุปลักษณ์: เปรียบสิ่งหนึ่ง "เป็น / คือ" อีกสิ่งหนึ่งโดยตรง',
      'บุคคลวัต (บุคลาธิษฐาน): สมมติสิ่งไม่มีชีวิตให้มีกิริยาอารมณ์เหมือนคน',
      'อติพจน์: กล่าวเกินจริงเพื่อเน้นอารมณ์ความรู้สึก',
      'สัญลักษณ์: ใช้สิ่งหนึ่งแทนความหมายลึกซึ้ง (เช่น สีขาว = บริสุทธิ์)',
      'ปฏิพากย์: ใช้คำที่ความหมายขัดแย้งกันมาวางคู่กัน (เช่น เลวบริสุทธิ์, แพ้เป็นพระ)',
    ],
  },
  {
    category: 'ภาษาไทย',
    title: 'ฉันทลักษณ์คำประพันธ์หลัก',
    items: [
      'กลอนสุภาพ (กลอนแปด): วรรคละ 7–9 คำ, 4 วรรค = 1 บท (สดับ รับ รอง ส่ง)',
      'กาพย์ยานี 11: วรรคหน้า 5 คำ + วรรคหลัง 6 คำ รวม 11 คำ/บาท',
      'โคลงสี่สุภาพ: 4 บาท บังคับเอก 7 ตำแหน่ง โท 4 ตำแหน่ง (มีคำสร้อยท้ายบาท 1 และ 3)',
    ],
  },
  {
    category: 'สังคม & ประวัติศาสตร์',
    title: 'ไทม์ไลน์ประวัติศาสตร์ไทย & โลก',
    items: [
      'สุโขทัย: พ.ศ. 1792 – 1981 (พ่อขุนศรีอินทราทิตย์ → พ่อขุนรามคำแหง)',
      'อยุธยา: พ.ศ. 1893 – 2310 (รวม 417 ปี, พระเจ้าอู่ทองสถาปนา)',
      'ธนบุรี: พ.ศ. 2310 – 2325 (รวม 15 ปี, สมเด็จพระเจ้าตากสินมหาราช)',
      'รัตนโกสินทร์: พ.ศ. 2325 – ปัจจุบัน (เปลี่ยนแปลงการปกครอง 24 มิ.ย. 2475)',
      'สงครามโลกครั้งที่ 1: ค.ศ. 1914 – 1918',
      'สงครามโลกครั้งที่ 2: ค.ศ. 1939 – 1945 (ก่อตั้ง UN วันที่ 24 ต.ค. 1945)',
    ],
  },
  {
    category: 'สังคม & เศรษฐศาสตร์',
    title: 'เศรษฐศาสตร์มหภาค & กฎหมายออกสอบบ่อย',
    items: [
      'GDP: มูลค่าสินค้า/บริการที่ผลิต "ในประเทศ" (ยึดพื้นที่เป็นหลัก)',
      'GNP: มูลค่าที่ผลิตโดย "คนสัญชาติเรา" ทั้งในและต่างประเทศ (ยึดสัญชาติ)',
      'เงินเฟ้อ (ของแพง เงินด้อยค่า): แก้ด้วยขึ้นดอกเบี้ย (การเงินตึงตัว) / ลดรายจ่าย เพิ่มภาษี (การคลังเกินดุล)',
      'เงินฝืด (ของขายไม่ออก เศรษฐกิจซบเซา): แก้ด้วยลดดอกเบี้ย / เพิ่มรายจ่าย ลดภาษี (การคลังขาดดุล)',
      'บรรลุนิติภาวะ: อายุครบ 20 ปีบริบูรณ์ หรือจดทะเบียนสมรสเมื่ออายุ 18 ปีบริบูรณ์',
    ],
  },
  {
    category: 'ความรู้ทั่วไป',
    title: 'อาเซียน 10 ประเทศ (เมืองหลวง • สกุลเงิน)',
    items: [
      'ไทย — กรุงเทพมหานคร (บาท)',
      'ลาว — เวียงจันทน์ (กีบ)',
      'กัมพูชา — พนมเปญ (เรียล)',
      'เวียดนาม — ฮานอย (ดอง)',
      'เมียนมา — เนปิดอว์ (จ๊าด)',
      'มาเลเซีย — กัวลาลัมเปอร์ (ริงกิต)',
      'สิงคโปร์ — สิงคโปร์ (ดอลลาร์สิงคโปร์)',
      'อินโดนีเซีย — จาการ์ตา (รูเปียห์)',
      'ฟิลิปปินส์ — มะนิลา (เปโซ)',
      'บรูไน — บันดาร์เสรีเบกาวัน (ดอลลาร์บรูไน)',
    ],
  },
  {
    category: 'ความรู้ทั่วไป',
    title: 'ระบบสุริยะ 8 ดาวเคราะห์ (เรียงจากดวงอาทิตย์)',
    items: [
      '1. พุธ (Mercury) — ใกล้ดวงอาทิตย์ที่สุด ไม่มีดวงจันทร์บริวาร',
      '2. ศุกร์ (Venus) — ร้อนที่สุด (เรือนกระจกหนาแน่น) หมุนตามเข็มนาฬิกา',
      '3. โลก (Earth) — ดาวเคราะห์สีน้ำเงิน มีน้ำในสถานะของเหลว',
      '4. อังคาร (Mars) — ดาวเคราะห์สีแดง (เหล็กออกไซด์)',
      '5. พฤหัสบดี (Jupiter) — ใหญ่ที่สุดในระบบสุริยะ มีจุดแดงใหญ่',
      '6. เสาร์ (Saturn) — วงแหวนน้ำแข็งชัดเจนที่สุด หนาแน่นน้อยกว่าน้ำ',
      '7. ยูเรนัส (Uranus) — แกนเอียงเกือบ 98° เหมือนกลิ้งไปตามวงโคจร',
      '8. เนปจูน (Neptune) — ไกลที่สุด ลมพายุรุนแรงที่สุด',
    ],
  },
];
