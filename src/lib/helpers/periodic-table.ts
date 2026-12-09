// Complete 118-Element IUPAC Periodic Table with Real Grid Coordinates,
// Electron Configurations, Oxidation States, Electronegativity, State & Thai Names

export type ElementCategory =
  | 'nonmetal'
  | 'noble'
  | 'alkali'
  | 'alkaline'
  | 'metalloid'
  | 'halogen'
  | 'post_transition'
  | 'transition'
  | 'lanthanide'
  | 'actinide';

export interface PeriodicElement {
  z: number;
  symbol: string;
  nameTh: string;
  nameEn: string;
  mass: number;
  period: number;
  /** 1..18 for main table; 0 for f-block Lanthanide/Actinide rows rendered below */
  col: number;
  /** 1..15 index within Lanthanide (57-71) or Actinide (89-103) row */
  fCol?: number;
  block: 's' | 'p' | 'd' | 'f';
  category: ElementCategory;
  state: 'แก๊ส' | 'ของเหลว' | 'ของแข็ง';
  en: number | null;
  ox: string;
  config: string;
}

export const PERIODIC_CATEGORIES: Record<
  ElementCategory,
  { label: string; cellCls: string; dotCls: string }
> = {
  alkali: {
    label: 'โลหะแอลคาไล',
    cellCls: 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/35 text-rose-900 dark:text-rose-200',
    dotCls: 'bg-rose-500',
  },
  alkaline: {
    label: 'แอลคาไลน์เอิร์ท',
    cellCls: 'bg-orange-50 dark:bg-orange-500/15 border-orange-200 dark:border-orange-500/35 text-orange-900 dark:text-orange-200',
    dotCls: 'bg-orange-500',
  },
  transition: {
    label: 'โลหะแทรนซิชัน',
    cellCls: 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/35 text-amber-900 dark:text-amber-200',
    dotCls: 'bg-amber-500',
  },
  post_transition: {
    label: 'โลหะหลังแทรนซิชัน',
    cellCls: 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/35 text-emerald-900 dark:text-emerald-200',
    dotCls: 'bg-emerald-500',
  },
  metalloid: {
    label: 'กึ่งโลหะ',
    cellCls: 'bg-teal-50 dark:bg-teal-500/15 border-teal-200 dark:border-teal-500/35 text-teal-900 dark:text-teal-200',
    dotCls: 'bg-teal-500',
  },
  nonmetal: {
    label: 'อโลหะ',
    cellCls: 'bg-sky-50 dark:bg-sky-500/15 border-sky-200 dark:border-sky-500/35 text-sky-900 dark:text-sky-200',
    dotCls: 'bg-sky-500',
  },
  halogen: {
    label: 'แฮโลเจน',
    cellCls: 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/35 text-indigo-900 dark:text-indigo-200',
    dotCls: 'bg-indigo-500',
  },
  noble: {
    label: 'แก๊สมีสกุล',
    cellCls: 'bg-purple-50 dark:bg-purple-500/15 border-purple-200 dark:border-purple-500/35 text-purple-900 dark:text-purple-200',
    dotCls: 'bg-purple-500',
  },
  lanthanide: {
    label: 'แลนทาไนด์',
    cellCls: 'bg-pink-50 dark:bg-pink-500/15 border-pink-200 dark:border-pink-500/35 text-pink-900 dark:text-pink-200',
    dotCls: 'bg-pink-500',
  },
  actinide: {
    label: 'แอกทิไนด์',
    cellCls: 'bg-fuchsia-50 dark:bg-fuchsia-500/15 border-fuchsia-200 dark:border-fuchsia-500/35 text-fuchsia-900 dark:text-fuchsia-200',
    dotCls: 'bg-fuchsia-500',
  },
};

// Compact tuple: [z, symbol, nameTh, nameEn, mass, period, col, category, state, en, ox]
type RawTuple = [
  number,
  string,
  string,
  string,
  number,
  number,
  number,
  ElementCategory,
  'แก๊ส' | 'ของเหลว' | 'ของแข็ง',
  number | null,
  string,
];

const RAW_118: RawTuple[] = [
  [1, 'H', 'ไฮโดรเจน', 'Hydrogen', 1.008, 1, 1, 'nonmetal', 'แก๊ส', 2.2, '+1, -1'],
  [2, 'He', 'ฮีเลียม', 'Helium', 4.0026, 1, 18, 'noble', 'แก๊ส', null, '0'],
  [3, 'Li', 'ลิเทียม', 'Lithium', 6.94, 2, 1, 'alkali', 'ของแข็ง', 0.98, '+1'],
  [4, 'Be', 'เบริลเลียม', 'Beryllium', 9.0122, 2, 2, 'alkaline', 'ของแข็ง', 1.57, '+2'],
  [5, 'B', 'โบรอน', 'Boron', 10.81, 2, 13, 'metalloid', 'ของแข็ง', 2.04, '+3'],
  [6, 'C', 'คาร์บอน', 'Carbon', 12.011, 2, 14, 'nonmetal', 'ของแข็ง', 2.55, '+4, +2, -4'],
  [7, 'N', 'ไนโตรเจน', 'Nitrogen', 14.007, 2, 15, 'nonmetal', 'แก๊ส', 3.04, '-3, +3, +5'],
  [8, 'O', 'ออกซิเจน', 'Oxygen', 15.999, 2, 16, 'nonmetal', 'แก๊ส', 3.44, '-2, -1'],
  [9, 'F', 'ฟลูออรีน', 'Fluorine', 18.998, 2, 17, 'halogen', 'แก๊ส', 3.98, '-1'],
  [10, 'Ne', 'นีออน', 'Neon', 20.18, 2, 18, 'noble', 'แก๊ส', null, '0'],
  [11, 'Na', 'โซเดียม', 'Sodium', 22.99, 3, 1, 'alkali', 'ของแข็ง', 0.93, '+1'],
  [12, 'Mg', 'แมกนีเซียม', 'Magnesium', 24.305, 3, 2, 'alkaline', 'ของแข็ง', 1.31, '+2'],
  [13, 'Al', 'อะลูมิเนียม', 'Aluminium', 26.982, 3, 13, 'post_transition', 'ของแข็ง', 1.61, '+3'],
  [14, 'Si', 'ซิลิคอน', 'Silicon', 28.085, 3, 14, 'metalloid', 'ของแข็ง', 1.9, '+4, -4'],
  [15, 'P', 'ฟอสฟอรัส', 'Phosphorus', 30.974, 3, 15, 'nonmetal', 'ของแข็ง', 2.19, '-3, +3, +5'],
  [16, 'S', 'กำมะถัน', 'Sulfur', 32.06, 3, 16, 'nonmetal', 'ของแข็ง', 2.58, '-2, +4, +6'],
  [17, 'Cl', 'คลอรีน', 'Chlorine', 35.45, 3, 17, 'halogen', 'แก๊ส', 3.16, '-1, +1, +5, +7'],
  [18, 'Ar', 'อาร์กอน', 'Argon', 39.948, 3, 18, 'noble', 'แก๊ส', null, '0'],
  [19, 'K', 'โพแทสเซียม', 'Potassium', 39.098, 4, 1, 'alkali', 'ของแข็ง', 0.82, '+1'],
  [20, 'Ca', 'แคลเซียม', 'Calcium', 40.078, 4, 2, 'alkaline', 'ของแข็ง', 1.0, '+2'],
  [21, 'Sc', 'สแกนเดียม', 'Scandium', 44.956, 4, 3, 'transition', 'ของแข็ง', 1.36, '+3'],
  [22, 'Ti', 'ไทเทเนียม', 'Titanium', 47.867, 4, 4, 'transition', 'ของแข็ง', 1.54, '+4, +3'],
  [23, 'V', 'วาเนเดียม', 'Vanadium', 50.942, 4, 5, 'transition', 'ของแข็ง', 1.63, '+5, +4, +3'],
  [24, 'Cr', 'โครเมียม', 'Chromium', 51.996, 4, 6, 'transition', 'ของแข็ง', 1.66, '+6, +3, +2'],
  [25, 'Mn', 'แมงกานีส', 'Manganese', 54.938, 4, 7, 'transition', 'ของแข็ง', 1.55, '+7, +4, +2'],
  [26, 'Fe', 'เหล็ก', 'Iron', 55.845, 4, 8, 'transition', 'ของแข็ง', 1.83, '+3, +2'],
  [27, 'Co', 'โคบอลต์', 'Cobalt', 58.933, 4, 9, 'transition', 'ของแข็ง', 1.88, '+3, +2'],
  [28, 'Ni', 'นิกเกิล', 'Nickel', 58.693, 4, 10, 'transition', 'ของแข็ง', 1.91, '+2, +3'],
  [29, 'Cu', 'ทองแดง', 'Copper', 63.546, 4, 11, 'transition', 'ของแข็ง', 1.9, '+2, +1'],
  [30, 'Zn', 'สังกะสี', 'Zinc', 65.38, 4, 12, 'transition', 'ของแข็ง', 1.65, '+2'],
  [31, 'Ga', 'แกลเลียม', 'Gallium', 69.723, 4, 13, 'post_transition', 'ของแข็ง', 1.81, '+3'],
  [32, 'Ge', 'เจอร์เมเนียม', 'Germanium', 72.63, 4, 14, 'metalloid', 'ของแข็ง', 2.01, '+4, +2'],
  [33, 'As', 'สารหนู', 'Arsenic', 74.922, 4, 15, 'metalloid', 'ของแข็ง', 2.18, '-3, +3, +5'],
  [34, 'Se', 'ซีลีเนียม', 'Selenium', 78.971, 4, 16, 'nonmetal', 'ของแข็ง', 2.55, '-2, +4, +6'],
  [35, 'Br', 'โบรมีน', 'Bromine', 79.904, 4, 17, 'halogen', 'ของเหลว', 2.96, '-1, +1, +5'],
  [36, 'Kr', 'คริปทอน', 'Krypton', 83.798, 4, 18, 'noble', 'แก๊ส', 3.0, '0, +2'],
  [37, 'Rb', 'รูบิเดียม', 'Rubidium', 85.468, 5, 1, 'alkali', 'ของแข็ง', 0.82, '+1'],
  [38, 'Sr', 'สตรอนเทียม', 'Strontium', 87.62, 5, 2, 'alkaline', 'ของแข็ง', 0.95, '+2'],
  [39, 'Y', 'อิตเทรียม', 'Yttrium', 88.906, 5, 3, 'transition', 'ของแข็ง', 1.22, '+3'],
  [40, 'Zr', 'เซอร์โคเนียม', 'Zirconium', 91.224, 5, 4, 'transition', 'ของแข็ง', 1.33, '+4'],
  [41, 'Nb', 'ไนโอเบียม', 'Niobium', 92.906, 5, 5, 'transition', 'ของแข็ง', 1.6, '+5, +3'],
  [42, 'Mo', 'โมลิบดีนัม', 'Molybdenum', 95.95, 5, 6, 'transition', 'ของแข็ง', 2.16, '+6, +4'],
  [43, 'Tc', 'เทคนีเชียม', 'Technetium', 98.0, 5, 7, 'transition', 'ของแข็ง', 1.9, '+7, +4'],
  [44, 'Ru', 'รูทีเนียม', 'Ruthenium', 101.07, 5, 8, 'transition', 'ของแข็ง', 2.2, '+4, +3'],
  [45, 'Rh', 'โรเดียม', 'Rhodium', 102.906, 5, 9, 'transition', 'ของแข็ง', 2.28, '+3'],
  [46, 'Pd', 'แพลเลเดียม', 'Palladium', 106.42, 5, 10, 'transition', 'ของแข็ง', 2.2, '+2, +4'],
  [47, 'Ag', 'เงิน', 'Silver', 107.868, 5, 11, 'transition', 'ของแข็ง', 1.93, '+1'],
  [48, 'Cd', 'แคดเมียม', 'Cadmium', 112.414, 5, 12, 'transition', 'ของแข็ง', 1.69, '+2'],
  [49, 'In', 'อินเดียม', 'Indium', 114.818, 5, 13, 'post_transition', 'ของแข็ง', 1.78, '+3'],
  [50, 'Sn', 'ดีบุก', 'Tin', 118.71, 5, 14, 'post_transition', 'ของแข็ง', 1.96, '+4, +2'],
  [51, 'Sb', 'พลวง', 'Antimony', 121.76, 5, 15, 'metalloid', 'ของแข็ง', 2.05, '-3, +3, +5'],
  [52, 'Te', 'เทลลูเรียม', 'Tellurium', 127.6, 5, 16, 'metalloid', 'ของแข็ง', 2.1, '-2, +4, +6'],
  [53, 'I', 'ไอโอดีน', 'Iodine', 126.904, 5, 17, 'halogen', 'ของแข็ง', 2.66, '-1, +1, +5, +7'],
  [54, 'Xe', 'ซีนอน', 'Xenon', 131.293, 5, 18, 'noble', 'แก๊ส', 2.6, '0, +2, +4, +6'],
  [55, 'Cs', 'ซีเซียม', 'Cesium', 132.905, 6, 1, 'alkali', 'ของแข็ง', 0.79, '+1'],
  [56, 'Ba', 'แบเรียม', 'Barium', 137.327, 6, 2, 'alkaline', 'ของแข็ง', 0.89, '+2'],
  [57, 'La', 'แลนทานัม', 'Lanthanum', 138.905, 6, 0, 'lanthanide', 'ของแข็ง', 1.1, '+3'],
  [58, 'Ce', 'ซีเรียม', 'Cerium', 140.116, 6, 0, 'lanthanide', 'ของแข็ง', 1.12, '+3, +4'],
  [59, 'Pr', 'เพรซีโอดิเมียม', 'Praseodymium', 140.908, 6, 0, 'lanthanide', 'ของแข็ง', 1.13, '+3'],
  [60, 'Nd', 'นีโอดิเมียม', 'Neodymium', 144.242, 6, 0, 'lanthanide', 'ของแข็ง', 1.14, '+3'],
  [61, 'Pm', 'โพรมีเทียม', 'Promethium', 145.0, 6, 0, 'lanthanide', 'ของแข็ง', 1.13, '+3'],
  [62, 'Sm', 'ซาแมเรียม', 'Samarium', 150.36, 6, 0, 'lanthanide', 'ของแข็ง', 1.17, '+3, +2'],
  [63, 'Eu', 'ยูโรเพียม', 'Europium', 151.964, 6, 0, 'lanthanide', 'ของแข็ง', 1.2, '+3, +2'],
  [64, 'Gd', 'แกโดลิเนียม', 'Gadolinium', 157.25, 6, 0, 'lanthanide', 'ของแข็ง', 1.2, '+3'],
  [65, 'Tb', 'เทอร์เบียม', 'Terbium', 158.925, 6, 0, 'lanthanide', 'ของแข็ง', 1.2, '+3'],
  [66, 'Dy', 'ดิสโพรเซียม', 'Dysprosium', 162.5, 6, 0, 'lanthanide', 'ของแข็ง', 1.22, '+3'],
  [67, 'Ho', 'โฮลเมียม', 'Holmium', 164.93, 6, 0, 'lanthanide', 'ของแข็ง', 1.23, '+3'],
  [68, 'Er', 'เออร์เบียม', 'Erbium', 167.259, 6, 0, 'lanthanide', 'ของแข็ง', 1.24, '+3'],
  [69, 'Tm', 'ทูเลียม', 'Thulium', 168.934, 6, 0, 'lanthanide', 'ของแข็ง', 1.25, '+3'],
  [70, 'Yb', 'อิตเทอร์เบียม', 'Ytterbium', 173.045, 6, 0, 'lanthanide', 'ของแข็ง', 1.1, '+3, +2'],
  [71, 'Lu', 'ลูทีเชียม', 'Lutetium', 174.967, 6, 0, 'lanthanide', 'ของแข็ง', 1.27, '+3'],
  [72, 'Hf', 'แฮฟเนียม', 'Hafnium', 178.49, 6, 4, 'transition', 'ของแข็ง', 1.3, '+4'],
  [73, 'Ta', 'แทนทาลัม', 'Tantalum', 180.948, 6, 5, 'transition', 'ของแข็ง', 1.5, '+5'],
  [74, 'W', 'ทังสเตน', 'Tungsten', 183.84, 6, 6, 'transition', 'ของแข็ง', 2.36, '+6, +4'],
  [75, 'Re', 'รีเนียม', 'Rhenium', 186.207, 6, 7, 'transition', 'ของแข็ง', 1.9, '+7, +4'],
  [76, 'Os', 'ออสเมียม', 'Osmium', 190.23, 6, 8, 'transition', 'ของแข็ง', 2.2, '+8, +4'],
  [77, 'Ir', 'อิริเดียม', 'Iridium', 192.217, 6, 9, 'transition', 'ของแข็ง', 2.2, '+4, +3'],
  [78, 'Pt', 'แพลทินัม', 'Platinum', 195.084, 6, 10, 'transition', 'ของแข็ง', 2.28, '+4, +2'],
  [79, 'Au', 'ทองคำ', 'Gold', 196.967, 6, 11, 'transition', 'ของแข็ง', 2.54, '+3, +1'],
  [80, 'Hg', 'ปรอท', 'Mercury', 200.592, 6, 12, 'transition', 'ของเหลว', 2.0, '+2, +1'],
  [81, 'Tl', 'แทลเลียม', 'Thallium', 204.38, 6, 13, 'post_transition', 'ของแข็ง', 1.62, '+3, +1'],
  [82, 'Pb', 'ตะกั่ว', 'Lead', 207.2, 6, 14, 'post_transition', 'ของแข็ง', 2.33, '+4, +2'],
  [83, 'Bi', 'บิสมัท', 'Bismuth', 208.98, 6, 15, 'post_transition', 'ของแข็ง', 2.02, '+3, +5'],
  [84, 'Po', 'พอโลเนียม', 'Polonium', 209.0, 6, 16, 'post_transition', 'ของแข็ง', 2.0, '+4, +2'],
  [85, 'At', 'แอสทาทีน', 'Astatine', 210.0, 6, 17, 'halogen', 'ของแข็ง', 2.2, '-1, +1'],
  [86, 'Rn', 'เรดอน', 'Radon', 222.0, 6, 18, 'noble', 'แก๊ส', 2.2, '0'],
  [87, 'Fr', 'แฟรนเซียม', 'Francium', 223.0, 7, 1, 'alkali', 'ของแข็ง', 0.7, '+1'],
  [88, 'Ra', 'เรเดียม', 'Radium', 226.0, 7, 2, 'alkaline', 'ของแข็ง', 0.9, '+2'],
  [89, 'Ac', 'แอกทิเนียม', 'Actinium', 227.0, 7, 0, 'actinide', 'ของแข็ง', 1.1, '+3'],
  [90, 'Th', 'ทอเรียม', 'Thorium', 232.038, 7, 0, 'actinide', 'ของแข็ง', 1.3, '+4'],
  [91, 'Pa', 'โพรแทกทิเนียม', 'Protactinium', 231.036, 7, 0, 'actinide', 'ของแข็ง', 1.5, '+5, +4'],
  [92, 'U', 'ยูเรเนียม', 'Uranium', 238.029, 7, 0, 'actinide', 'ของแข็ง', 1.38, '+6, +4'],
  [93, 'Np', 'เนปทูเนียม', 'Neptunium', 237.0, 7, 0, 'actinide', 'ของแข็ง', 1.36, '+5, +4'],
  [94, 'Pu', 'พลูโทเนียม', 'Plutonium', 244.0, 7, 0, 'actinide', 'ของแข็ง', 1.28, '+4, +3'],
  [95, 'Am', 'อะเมริเซียม', 'Americium', 243.0, 7, 0, 'actinide', 'ของแข็ง', 1.3, '+3'],
  [96, 'Cm', 'คูเรียม', 'Curium', 247.0, 7, 0, 'actinide', 'ของแข็ง', 1.3, '+3'],
  [97, 'Bk', 'เบอร์คีเลียม', 'Berkelium', 247.0, 7, 0, 'actinide', 'ของแข็ง', 1.3, '+3, +4'],
  [98, 'Cf', 'แคลิฟอร์เนียม', 'Californium', 251.0, 7, 0, 'actinide', 'ของแข็ง', 1.3, '+3'],
  [99, 'Es', 'ไอน์สไตเนียม', 'Einsteinium', 252.0, 7, 0, 'actinide', 'ของแข็ง', 1.3, '+3'],
  [100, 'Fm', 'เฟอร์เมียม', 'Fermium', 257.0, 7, 0, 'actinide', 'ของแข็ง', 1.3, '+3'],
  [101, 'Md', 'เมนเดลีเวียม', 'Mendelevium', 258.0, 7, 0, 'actinide', 'ของแข็ง', 1.3, '+3, +2'],
  [102, 'No', 'โนเบเลียม', 'Nobelium', 259.0, 7, 0, 'actinide', 'ของแข็ง', 1.3, '+2, +3'],
  [103, 'Lr', 'ลอว์เรนเซียม', 'Lawrencium', 266.0, 7, 0, 'actinide', 'ของแข็ง', 1.3, '+3'],
  [104, 'Rf', 'รัทเทอร์ฟอร์เดียม', 'Rutherfordium', 267.0, 7, 4, 'transition', 'ของแข็ง', null, '+4'],
  [105, 'Db', 'ดุบเนียม', 'Dubnium', 268.0, 7, 5, 'transition', 'ของแข็ง', null, '+5'],
  [106, 'Sg', 'ซีบอร์เกียม', 'Seaborgium', 269.0, 7, 6, 'transition', 'ของแข็ง', null, '+6'],
  [107, 'Bh', 'โบห์เรียม', 'Bohrium', 270.0, 7, 7, 'transition', 'ของแข็ง', null, '+7'],
  [108, 'Hs', 'ฮัสเซียม', 'Hassium', 277.0, 7, 8, 'transition', 'ของแข็ง', null, '+8'],
  [109, 'Mt', 'ไมต์เนเรียม', 'Meitnerium', 278.0, 7, 9, 'transition', 'ของแข็ง', null, '+3'],
  [110, 'Ds', 'ดาร์มสตัดเทียม', 'Darmstadtium', 281.0, 7, 10, 'transition', 'ของแข็ง', null, '+2'],
  [111, 'Rg', 'เรินต์เกเนียม', 'Roentgenium', 282.0, 7, 11, 'transition', 'ของแข็ง', null, '+3'],
  [112, 'Cn', 'โคเปอร์นิเซียม', 'Copernicium', 285.0, 7, 12, 'transition', 'ของแข็ง', null, '+2'],
  [113, 'Nh', 'นิโฮเนียม', 'Nihonium', 286.0, 7, 13, 'post_transition', 'ของแข็ง', null, '+1'],
  [114, 'Fl', 'ฟลีโรเวียม', 'Flerovium', 289.0, 7, 14, 'post_transition', 'ของแข็ง', null, '+2'],
  [115, 'Mc', 'มอสโกเวียม', 'Moscovium', 290.0, 7, 15, 'post_transition', 'ของแข็ง', null, '+1, +3'],
  [116, 'Lv', 'ลิเวอร์มอเรียม', 'Livermorium', 293.0, 7, 16, 'post_transition', 'ของแข็ง', null, '+2'],
  [117, 'Ts', 'เทนเนสซีน', 'Tennessine', 294.0, 7, 17, 'halogen', 'ของแข็ง', null, '-1, +1'],
  [118, 'Og', 'โอกาเนสซอน', 'Oganesson', 294.0, 7, 18, 'noble', 'ของแข็ง', null, '0'],
];

const CONFIG_EXCEPTIONS: Record<number, string> = {
  24: '[Ar] 3d⁵ 4s¹',
  29: '[Ar] 3d¹⁰ 4s¹',
  41: '[Kr] 4d⁴ 5s¹',
  42: '[Kr] 4d⁵ 5s¹',
  44: '[Kr] 4d⁷ 5s¹',
  45: '[Kr] 4d⁸ 5s¹',
  46: '[Kr] 4d¹⁰',
  47: '[Kr] 4d¹⁰ 5s¹',
  57: '[Xe] 5d¹ 6s²',
  58: '[Xe] 4f¹ 5d¹ 6s²',
  64: '[Xe] 4f⁷ 5d¹ 6s²',
  78: '[Xe] 4f¹⁴ 5d⁹ 6s¹',
  79: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹',
  89: '[Rn] 6d¹ 7s²',
  90: '[Rn] 6d² 7s²',
  91: '[Rn] 5f² 6d¹ 7s²',
  92: '[Rn] 5f³ 6d¹ 7s²',
  93: '[Rn] 5f⁴ 6d¹ 7s²',
  96: '[Rn] 5f⁷ 6d¹ 7s²',
};

const SUBSHELLS: Array<[string, number]> = [
  ['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6],
  ['4s', 2], ['3d', 10], ['4p', 6], ['5s', 2], ['4d', 10], ['5p', 6],
  ['6s', 2], ['4f', 14], ['5d', 10], ['6p', 6], ['7s', 2], ['5f', 14], ['6d', 10], ['7p', 6],
];

const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
function toSup(n: number): string {
  return String(n).split('').map((d) => SUP[Number(d)] || d).join('');
}

function computeElectronConfig(z: number): string {
  if (CONFIG_EXCEPTIONS[z]) return CONFIG_EXCEPTIONS[z];
  const cores: Array<[number, string, number]> = [
    [86, '[Rn]', 15],
    [54, '[Xe]', 11],
    [36, '[Kr]', 8],
    [18, '[Ar]', 5],
    [10, '[Ne]', 3],
    [2, '[He]', 1],
  ];
  let rem = z;
  let startIdx = 0;
  const parts: string[] = [];
  for (const [cz, label, idx] of cores) {
    if (z > cz) {
      rem = z - cz;
      startIdx = idx;
      parts.push(label);
      break;
    }
  }
  for (let i = startIdx; i < SUBSHELLS.length && rem > 0; i++) {
    const [orb, cap] = SUBSHELLS[i];
    const fill = Math.min(rem, cap);
    parts.push(`${orb}${toSup(fill)}`);
    rem -= fill;
  }
  return parts.join(' ');
}

function getBlock(z: number, col: number): 's' | 'p' | 'd' | 'f' {
  if ((z >= 57 && z <= 71) || (z >= 89 && z <= 103)) return 'f';
  if (z === 2 || col === 1 || col === 2) return 's';
  if (col >= 13 && col <= 18) return 'p';
  return 'd';
}

export const PERIODIC_ELEMENTS: PeriodicElement[] = RAW_118.map(
  ([z, symbol, nameTh, nameEn, mass, period, col, category, state, en, ox]) => ({
    z,
    symbol,
    nameTh,
    nameEn,
    mass,
    period,
    col,
    fCol: z >= 57 && z <= 71 ? z - 56 : z >= 89 && z <= 103 ? z - 88 : undefined,
    block: getBlock(z, col),
    category,
    state,
    en,
    ox,
    config: computeElectronConfig(z),
  })
);

export const MASS_BY_SYMBOL = new Map<string, number>(
  PERIODIC_ELEMENTS.map((e) => [e.symbol, e.mass])
);

export function searchElements(query: string): PeriodicElement[] {
  const q = query.trim().toLowerCase();
  if (!q) return PERIODIC_ELEMENTS;
  return PERIODIC_ELEMENTS.filter(
    (e) =>
      e.symbol.toLowerCase() === q ||
      String(e.z) === q ||
      e.symbol.toLowerCase().includes(q) ||
      e.nameTh.toLowerCase().includes(q) ||
      e.nameEn.toLowerCase().includes(q)
  ).sort((a, b) => {
    const aExact = a.symbol.toLowerCase() === q || String(a.z) === q ? 0 : 1;
    const bExact = b.symbol.toLowerCase() === q || String(b.z) === q ? 0 : 1;
    return aExact - bExact || a.z - b.z;
  });
}
