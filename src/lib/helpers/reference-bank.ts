// Comprehensive All-Subjects Exam Memory & Formula Bank
// Covers: Math (KaTeX), Physics (KaTeX), Chemistry (KaTeX + Memory), Biology, English, Thai, Social Studies & General Knowledge

export interface FormulaItem {
  label?: string;
  tex: string;
  variables?: string;
  usage?: string;
  example?: string;
  tip?: string;
}

export interface FormulaGroup {
  topic: string;
  items: readonly FormulaItem[];
}

export const MATH_TRIG_TABLE = [
  { deg: '0°', rad: '0', sin: '0', cos: '1', tan: '0' },
  { deg: '30°', rad: '\\dfrac{\\pi}{6}', sin: '\\dfrac{1}{2}', cos: '\\dfrac{\\sqrt{3}}{2}', tan: '\\dfrac{1}{\\sqrt{3}}' },
  { deg: '45°', rad: '\\dfrac{\\pi}{4}', sin: '\\dfrac{\\sqrt{2}}{2}', cos: '\\dfrac{\\sqrt{2}}{2}', tan: '1' },
  { deg: '60°', rad: '\\dfrac{\\pi}{3}', sin: '\\dfrac{\\sqrt{3}}{2}', cos: '\\dfrac{1}{2}', tan: '\\sqrt{3}' },
  { deg: '90°', rad: '\\dfrac{\\pi}{2}', sin: '1', cos: '0', tan: '\\text{ไม่นิยาม}' },
] as const;

export const MATH_FORMULAS: readonly FormulaGroup[] = [
  {
    topic: 'พีชคณิต & พหุนาม',
    items: [
      { label: 'กำลังสองสมบูรณ์', tex: '(a \\pm b)^2 = a^2 \\pm 2ab + b^2' },
      { label: 'ผลต่างกำลังสอง', tex: 'a^2 - b^2 = (a - b)(a + b)' },
      { label: 'กำลังสามสมบูรณ์', tex: '(a \\pm b)^3 = a^3 \\pm 3a^2b + 3ab^2 \\pm b^3' },
      { label: 'ผลบวก/ผลต่างกำลังสาม', tex: 'a^3 \\pm b^3 = (a \\pm b)(a^2 \\mp ab + b^2)' },
      { label: 'สูตรสมการกำลังสอง', tex: 'x = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}' },
      { label: 'ผลบวก & ผลคูณราก', tex: 'x_1 + x_2 = -\\dfrac{b}{a}, \\quad x_1 x_2 = \\dfrac{c}{a}' },
    ],
  },
  {
    topic: 'เลขยกกำลัง & ลอการิทึม',
    items: [
      { label: 'คูณและหารฐานเท่ากัน', tex: 'a^m \\cdot a^n = a^{m+n}, \\quad \\dfrac{a^m}{a^n} = a^{m-n}' },
      { label: 'ยกกำลังซ้อน & ติดลบ', tex: '(a^m)^n = a^{mn}, \\quad a^{-n} = \\dfrac{1}{a^n}' },
      { label: 'ลอการิทึมผลคูณ', tex: '\\log_a(xy) = \\log_a x + \\log_a y' },
      { label: 'ลอการิทึมผลหาร', tex: '\\log_a\\!\\left(\\dfrac{x}{y}\\right) = \\log_a x - \\log_a y' },
      { label: 'เลขชี้กำลังในลอการิทึม', tex: '\\log_a(x^n) = n\\log_a x, \\quad \\log_{a^k}(x^n) = \\dfrac{n}{k}\\log_a x' },
      { label: 'สูตรเปลี่ยนฐาน', tex: '\\log_a b = \\dfrac{\\log b}{\\log a} = \\dfrac{1}{\\log_b a}' },
      { label: 'สมบัติพื้นฐาน', tex: 'a^{\\log_a x} = x, \\quad \\log_a 1 = 0, \\quad \\log_a a = 1' },
    ],
  },
  {
    topic: 'เอกลักษณ์ตรีโกณมิติ',
    items: [
      { label: 'เอกลักษณ์พีทาโกรัส', tex: '\\sin^2\\theta + \\cos^2\\theta = 1' },
      { label: 'เอกลักษณ์ sec / csc', tex: '1 + \\tan^2\\theta = \\sec^2\\theta, \\quad 1 + \\cot^2\\theta = \\csc^2\\theta' },
      { label: 'ผลบวก–ผลต่าง sin', tex: '\\sin(A \\pm B) = \\sin A\\cos B \\pm \\cos A\\sin B' },
      { label: 'ผลบวก–ผลต่าง cos', tex: '\\cos(A \\pm B) = \\cos A\\cos B \\mp \\sin A\\sin B' },
      { label: 'ผลบวก–ผลต่าง tan', tex: '\\tan(A \\pm B) = \\dfrac{\\tan A \\pm \\tan B}{1 \\mp \\tan A\\tan B}' },
      { label: 'มุมสองเท่า sin & tan', tex: '\\sin(2A) = 2\\sin A\\cos A, \\quad \\tan(2A) = \\dfrac{2\\tan A}{1 - \\tan^2 A}' },
      { label: 'มุมสองเท่า cos', tex: '\\cos(2A) = \\cos^2 A - \\sin^2 A = 2\\cos^2 A - 1 = 1 - 2\\sin^2 A' },
      { label: 'กฎของไซน์', tex: '\\dfrac{a}{\\sin A} = \\dfrac{b}{\\sin B} = \\dfrac{c}{\\sin C} = 2R' },
      { label: 'กฎของโคไซน์', tex: 'c^2 = a^2 + b^2 - 2ab\\cos C' },
    ],
  },
  {
    topic: 'ลำดับ & อนุกรม',
    items: [
      { label: 'พจน์ทั่วไปเลขคณิต', tex: 'a_n = a_1 + (n - 1)d' },
      { label: 'ผลบวกอนุกรมเลขคณิต', tex: 'S_n = \\dfrac{n}{2}(a_1 + a_n) = \\dfrac{n}{2}\\bigl[2a_1 + (n - 1)d\\bigr]' },
      { label: 'พจน์ทั่วไปเรขาคณิต', tex: 'a_n = a_1 r^{n-1}' },
      { label: 'ผลบวกอนุกรมเรขาคณิต', tex: 'S_n = \\dfrac{a_1(1 - r^n)}{1 - r} \\quad (r \\neq 1)' },
      { label: 'อนุกรมเรขาคณิตอนันต์', tex: 'S_\\infty = \\dfrac{a_1}{1 - r} \\quad (|r| < 1)' },
      { label: 'ซิกมากำลังหนึ่ง', tex: '\\sum_{i=1}^{n} i = \\dfrac{n(n + 1)}{2}' },
      { label: 'ซิกมากำลังสอง', tex: '\\sum_{i=1}^{n} i^2 = \\dfrac{n(n + 1)(2n + 1)}{6}' },
      { label: 'ซิกมากำลังสาม', tex: '\\sum_{i=1}^{n} i^3 = \\left[\\dfrac{n(n + 1)}{2}\\right]^2' },
    ],
  },
  {
    topic: 'เมทริกซ์ & ดีเทอร์มิแนนต์',
    items: [
      { label: 'ดีเทอร์มิแนนต์ 2×2', tex: '\\det\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc' },
      { label: 'อินเวอร์ส 2×2', tex: 'A^{-1} = \\dfrac{1}{ad - bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}' },
      { label: 'สมบัติ det ผลคูณ & อินเวอร์ส', tex: '\\det(AB) = \\det(A)\\det(B), \\quad \\det(A^{-1}) = \\dfrac{1}{\\det(A)}' },
      { label: 'สมบัติ det ค่าคงที่ (n×n)', tex: '\\det(kA) = k^n\\det(A), \\quad \\det(A^T) = \\det(A)' },
      { label: 'อินเวอร์ส & ทรานสโพสผลคูณ', tex: '(AB)^{-1} = B^{-1}A^{-1}, \\quad (AB)^T = B^T A^T' },
    ],
  },
  {
    topic: 'เวกเตอร์ 2D & 3D',
    items: [
      { label: 'ขนาดเวกเตอร์', tex: '|\\vec{u}| = \\sqrt{x^2 + y^2 + z^2}' },
      { label: 'ดอตโปรดักต์ & มุม', tex: '\\vec{u}\\cdot\\vec{v} = x_1x_2 + y_1y_2 + z_1z_2 = |\\vec{u}||\\vec{v}|\\cos\\theta' },
      { label: 'เวกเตอร์ตั้งฉาก', tex: '\\vec{u} \\perp \\vec{v} \\iff \\vec{u}\\cdot\\vec{v} = 0' },
      { label: 'ครอสโปรดักต์', tex: '|\\vec{u} \\times \\vec{v}| = |\\vec{u}||\\vec{v}|\\sin\\theta' },
      { label: 'พื้นที่สี่เหลี่ยมด้านขนาน / สามเหลี่ยม', tex: 'A_{\\square} = |\\vec{u}\\times\\vec{v}|, \\quad A_{\\triangle} = \\dfrac{1}{2}|\\vec{u}\\times\\vec{v}|' },
    ],
  },
  {
    topic: 'จำนวนเชิงซ้อน',
    items: [
      { label: 'รูปพิกัดฉาก & สังยุค', tex: 'z = a + bi, \\quad \\bar{z} = a - bi, \\quad z\\bar{z} = a^2 + b^2 = |z|^2' },
      { label: 'ขนาด (โมดูลัส)', tex: '|z| = \\sqrt{a^2 + b^2}' },
      { label: 'รูปเชิงขั้ว', tex: 'z = r(\\cos\\theta + i\\sin\\theta) = r\\,\\text{cis}\\,\\theta' },
      { label: 'ทฤษฎีบทเดอมัวร์', tex: 'z^n = r^n(\\cos n\\theta + i\\sin n\\theta)' },
    ],
  },
  {
    topic: 'ความน่าจะเป็น & การนับ',
    items: [
      { label: 'เรียงสับเปลี่ยน (Permutation)', tex: 'P_{n,r} = \\dfrac{n!}{(n - r)!}' },
      { label: 'จัดหมู่ (Combination)', tex: 'C_{n,r} = \\binom{n}{r} = \\dfrac{n!}{r!(n - r)!}' },
      { label: 'ทฤษฎีบททวินาม', tex: '(a + b)^n = \\sum_{r=0}^{n} \\binom{n}{r} a^{n-r} b^r' },
      { label: 'กฎการบวกความน่าจะเป็น', tex: 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)' },
      { label: 'ความน่าจะเป็นมีเงื่อนไข', tex: 'P(A \\mid B) = \\dfrac{P(A \\cap B)}{P(B)}' },
      { label: 'เหตุการณ์อิสระต่อกัน', tex: 'P(A \\cap B) = P(A) \\cdot P(B)' },
    ],
  },
  {
    topic: 'สถิติ & การแจกแจงปกติ',
    items: [
      { label: 'ค่าเฉลี่ยเลขคณิต', tex: '\\bar{x} = \\dfrac{\\sum_{i=1}^{n} x_i}{n}' },
      { label: 'ความแปรปรวนประชากร', tex: '\\sigma^2 = \\dfrac{\\sum (x_i - \\mu)^2}{N} = \\dfrac{\\sum x_i^2}{N} - \\mu^2' },
      { label: 'ความแปรปรวนตัวอย่าง', tex: 's^2 = \\dfrac{\\sum (x_i - \\bar{x})^2}{n - 1}' },
      { label: 'ค่ามาตรฐาน (z-score)', tex: 'z = \\dfrac{x - \\mu}{\\sigma}' },
      { label: 'สัมประสิทธิ์การแปรผัน', tex: '\\text{CV} = \\dfrac{s}{\\bar{x}}' },
      { label: 'กฎ 68–95–99.7%', tex: '\\mu \\pm 1\\sigma\\;(68\\%), \\quad \\mu \\pm 2\\sigma\\;(95\\%), \\quad \\mu \\pm 3\\sigma\\;(99.7\\%)' },
    ],
  },
  {
    topic: 'เรขาคณิตวิเคราะห์ & ภาคตัดกรวย',
    items: [
      { label: 'ระยะห่างสองจุด', tex: 'd = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}' },
      { label: 'จุดกึ่งกลาง', tex: 'M = \\left(\\dfrac{x_1 + x_2}{2},\\; \\dfrac{y_1 + y_2}{2}\\right)' },
      { label: 'ความชัน & เส้นตั้งฉาก', tex: 'm = \\dfrac{y_2 - y_1}{x_2 - x_1}, \\quad m_1 m_2 = -1' },
      { label: 'ระยะจุดถึงเส้นตรง', tex: 'd = \\dfrac{|Ax_0 + By_0 + C|}{\\sqrt{A^2 + B^2}}' },
      { label: 'สมการวงกลม', tex: '(x - h)^2 + (y - k)^2 = r^2' },
      { label: 'สมการพาราโบลา', tex: '(x - h)^2 = 4c(y - k) \\quad \\text{หรือ} \\quad (y - k)^2 = 4c(x - h)' },
      { label: 'สมการวงรี', tex: '\\dfrac{(x - h)^2}{a^2} + \\dfrac{(y - k)^2}{b^2} = 1 \\quad (c^2 = a^2 - b^2)' },
      { label: 'สมการไฮเพอร์โบลา', tex: '\\dfrac{(x - h)^2}{a^2} - \\dfrac{(y - k)^2}{b^2} = 1 \\quad (c^2 = a^2 + b^2)' },
    ],
  },
  {
    topic: 'ความสัมพันธ์ & ฟังก์ชัน',
    items: [
      { label: 'ฟังก์ชันประกอบ (Composite)', tex: '(f \\circ g)(x) = f(g(x))' },
      { label: 'ฟังก์ชันผกผัน (Inverse)', tex: 'f(f^{-1}(x)) = x, \\quad (f \\circ g)^{-1} = g^{-1} \\circ f^{-1}' },
      { label: 'โดเมนของเศษส่วน & รูท', tex: '\\dfrac{1}{g(x)} \\Rightarrow g(x) \\neq 0, \\quad \\sqrt{h(x)} \\Rightarrow h(x) \\ge 0' },
    ],
  },
  {
    topic: 'ลิมิตและความต่อเนื่อง',
    items: [
      { label: 'ลิมิตตรีโกณพื้นฐาน', tex: '\\lim_{x \\to 0} \\dfrac{\\sin x}{x} = 1, \\quad \\lim_{x \\to 0} \\dfrac{1 - \\cos x}{x} = 0' },
      { label: 'ลิมิตค่าคงที่ออยเลอร์ e', tex: '\\lim_{x \\to \\infty} \\left(1 + \\dfrac{1}{x}\\right)^x = e \\approx 2.71828' },
      { label: 'กฎของโลปิตาล (รูปแบบ 0/0 หรือ ∞/∞)', tex: '\\lim_{x \\to c} \\dfrac{f(x)}{g(x)} = \\lim_{x \\to c} \\dfrac{f\'(x)}{g\'(x)}' },
      { label: 'ความต่อเนื่องที่ x = c', tex: '\\lim_{x \\to c^-} f(x) = \\lim_{x \\to c^+} f(x) = f(c)' },
    ],
  },
  {
    topic: 'แคลคูลัส (อนุพันธ์)',
    items: [
      { label: 'อนุพันธ์พหุนาม', tex: '\\dfrac{d}{dx}(x^n) = n x^{n-1}, \\quad \\dfrac{d}{dx}(c) = 0' },
      { label: 'กฎผลคูณ', tex: '(uv)\' = u\'v + uv\'' },
      { label: 'กฎผลหาร', tex: '\\left(\\dfrac{u}{v}\\right)\' = \\dfrac{u\'v - uv\'}{v^2}' },
      { label: 'กฎลูกโซ่', tex: '\\dfrac{d}{dx}f(g(x)) = f\'(g(x)) \\cdot g\'(x)' },
      { label: 'อนุพันธ์ตรีโกณมิติ', tex: '\\dfrac{d}{dx}(\\sin x) = \\cos x, \\quad \\dfrac{d}{dx}(\\cos x) = -\\sin x, \\quad \\dfrac{d}{dx}(\\tan x) = \\sec^2 x' },
      { label: 'อนุพันธ์เอกซ์โพฯ & ลอการิทึม', tex: '\\dfrac{d}{dx}(e^x) = e^x, \\quad \\dfrac{d}{dx}(a^x) = a^x \\ln a, \\quad \\dfrac{d}{dx}(\\ln x) = \\dfrac{1}{x}' },
    ],
  },
  {
    topic: 'แคลคูลัส (ปริพันธ์ / อินทิกรัล)',
    items: [
      { label: 'ปริพันธ์พหุนาม', tex: '\\int x^n\\,dx = \\dfrac{x^{n+1}}{n + 1} + C \\quad (n \\neq -1)' },
      { label: 'ปริพันธ์ 1/x & เอกซ์โพฯ', tex: '\\int \\dfrac{1}{x}\\,dx = \\ln|x| + C, \\quad \\int e^x\\,dx = e^x + C' },
      { label: 'ปริพันธ์ตรีโกณมิติ', tex: '\\int \\sin x\\,dx = -\\cos x + C, \\quad \\int \\cos x\\,dx = \\sin x + C' },
      { label: 'ปริพันธ์จำกัดเขต', tex: '\\int_{a}^{b} f(x)\\,dx = F(b) - F(a)' },
    ],
  },
  {
    topic: 'ตรรกศาสตร์ & เซต',
    items: [
      { label: 'สมมูลถ้า...แล้ว', tex: 'p \\to q \\equiv \\sim p \\lor q \\equiv \\sim q \\to \\sim p' },
      { label: 'กฎเดอมอร์แกน', tex: '\\sim(p \\land q) \\equiv \\sim p \\lor \\sim q, \\quad \\sim(p \\lor q) \\equiv \\sim p \\land \\sim q' },
      { label: 'นิเสธถ้า...แล้ว', tex: '\\sim(p \\to q) \\equiv p \\land \\sim q' },
      { label: 'จำนวนสมาชิก 2 เซต', tex: 'n(A \\cup B) = n(A) + n(B) - n(A \\cap B)' },
      { label: 'จำนวนสมาชิก 3 เซต', tex: 'n(A \\cup B \\cup C) = n(A)+n(B)+n(C) - n(A\\cap B) - n(B\\cap C) - n(A\\cap C) + n(A\\cap B\\cap C)' },
    ],
  },
  {
    topic: 'พื้นที่ & ปริมาตรเรขาคณิต',
    items: [
      { label: 'พื้นที่สามเหลี่ยม', tex: 'A = \\dfrac{1}{2}bh = \\dfrac{1}{2}ab\\sin C' },
      { label: 'สูตรเฮรอน', tex: 'A = \\sqrt{s(s - a)(s - b)(s - c)}, \\quad s = \\dfrac{a + b + c}{2}' },
      { label: 'วงกลม', tex: 'A = \\pi r^2, \\quad C = 2\\pi r' },
      { label: 'ทรงกระบอก', tex: 'V = \\pi r^2 h, \\quad A_{\\text{ข้าง}} = 2\\pi r h' },
      { label: 'กรวย', tex: 'V = \\dfrac{1}{3}\\pi r^2 h, \\quad A_{\\text{ข้าง}} = \\pi r l' },
      { label: 'ทรงกลม', tex: 'V = \\dfrac{4}{3}\\pi r^3, \\quad A = 4\\pi r^2' },
      { label: 'พีระมิด', tex: 'V = \\dfrac{1}{3}Bh' },
    ],
  },
];

export const CHEM_FORMULAS: readonly FormulaGroup[] = [
  {
    topic: 'สูตรคำนวณเคมีหลัก (โมล • แก๊ส • สารละลาย • กรด–เบส)',
    items: [
      { label: 'ปริมาณสารสัมพันธ์ (โมล)', tex: 'n = \\dfrac{g}{MW} = \\dfrac{N}{6.02 \\times 10^{23}} = \\dfrac{V_{\\text{STP}}}{22.4}' },
      { label: 'ความเข้มข้นโมลาร์', tex: 'M = \\dfrac{n}{V(\\text{L})} = \\dfrac{10 \\times \\%w/w \\times d}{MW}' },
      { label: 'การเจือจาง & การผสม', tex: 'C_1 V_1 = C_2 V_2, \\quad C_{\\text{รวม}}V_{\\text{รวม}} = C_1V_1 + C_2V_2' },
      { label: 'แก๊สอุดมคติ & การแพร่เกรแฮม', tex: 'PV = nRT, \\quad \\dfrac{r_1}{r_2} = \\sqrt{\\dfrac{M_2}{M_1}}' },
      { label: 'ค่าคงที่สมดุลเคมี', tex: 'K = \\dfrac{[C]^c[D]^d}{[A]^a[B]^b}' },
      { label: 'กรด–เบส & กรดอ่อน/เบสอ่อน', tex: '\\text{pH} = -\\log[\\text{H}^+], \\quad [\\text{H}^+] = \\sqrt{K_a C}, \\quad \\text{pH} + \\text{pOH} = 14' },
      { label: 'สารละลายบัฟเฟอร์', tex: '\\text{pH} = \\text{p}K_a + \\log\\dfrac{[\\text{เกลือ}]}{[\\text{กรด}]}' },
      { label: 'เซลล์ไฟฟ้าเคมี', tex: 'E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}' },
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
  {
    title: 'Subject–Verb Agreement กฎทองออกสอบทุกปี',
    items: [
      'Each / Every / Everyone / Nobody / Something ใช้กริยาเอกพจน์เสมอ',
      'A number of + N.พหูพจน์ ใช้กริยาพหูพจน์ — แต่ The number of + N.พหูพจน์ ใช้กริยาเอกพจน์',
      'ประธานเชื่อมด้วย as well as, along with, together with ยึดประธานตัวหน้า',
      'Either...or / Neither...nor / Not only...but also ยึดประธานตัวที่ใกล้กริยาที่สุด',
    ],
  },
  {
    title: 'Phrasal Verbs ออกสอบบ่อย TGAT • A-Level • TOEIC',
    items: [
      'put off = เลื่อนออกไป • call off = ยกเลิก • carry out = ดำเนินการ',
      'come up with = คิดไอเดียออก • figure out = คิดหาคำตอบ • look into = สืบสวนตรวจสอบ',
      'run out of = หมด • turn down = ปฏิเสธ/ลดเสียง • take over = เข้าควบคุมกิจการ',
      'bring about = ก่อให้เกิด • cut down on = ลดปริมาณ • get over = ทำใจ/หายจากอาการ',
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
  {
    category: 'ภาษาไทย',
    title: 'คำที่มักเขียนผิด & หลักคำราชาศัพท์ออกสอบบ่อย',
    items: [
      'คำมักเขียนผิด: อนุญาต ไม่มีสระอิ • สังเกต ไม่มีสระอุ • กะเพรา ไม่มี ร หลัง ก • คลินิก ไม่มี ต์',
      'คำมักเขียนผิด: เจตนารมณ์ • อเนกประสงค์ • บิณฑบาต ไม่มี ร • รสชาติ มี สระอิ',
      'ห้ามใช้ "ทรง" นำหน้าคำกริยาราชาศัพท์อยู่แล้ว เช่น เสวย เสด็จ บรรทม ประชวร ตรัส',
      'ใช้ "ทรง" นำหน้าคำนามสามัญหรือกริยาสามัญได้ เช่น ทรงม้า ทรงดนตรี ทรงอ่าน',
    ],
  },
  {
    category: 'สังคม & กฎหมาย ก.พ.',
    title: 'กฎหมาย ก.พ. ภาค ก. และองค์กรอิสระตามรัฐธรรมนูญ',
    items: [
      'การบริหารราชการแผ่นดิน 3 ระดับ: ส่วนกลาง กระทรวง/ทบวง/กรม • ส่วนภูมิภาค จังหวัด/อำเภอ • ส่วนท้องถิ่น อบจ./เทศบาล/อบต./กทม./พัทยา',
      'ความรับผิดทางละเมิดของเจ้าหน้าที่: ทำในหน้าที่ให้ฟ้องหน่วยงานรัฐ รัฐไล่เบี้ยคืนได้เฉพาะกรณีจงใจหรือประมาทเลินเล่ออย่างร้ายแรง',
      'องค์กรอิสระ 5 องค์กร: กกต. • ผู้ตรวจการแผ่นดิน • ป.ป.ช. • สตง. • กสม.',
    ],
  },
];
