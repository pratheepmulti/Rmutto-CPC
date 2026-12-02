export type CampusZone = 'front' | 'left' | 'center' | 'right';

export interface CampusLocation {
  id: string;
  code: string;
  shortName: string;
  fullName: string;
  zone: CampusZone;
  zoneLabel: string;
  accentColor: string;
  description: string;
  highlights: string[];
  /** Real campus reference photo */
  referenceImage?: string;
  /** Anchor position in 3D world space for the floating label */
  labelPosition: [number, number, number];
  /** Target point the camera orbits around when focused */
  cameraTarget: [number, number, number];
  /** Ideal camera position when zoomed into this location */
  cameraPosition: [number, number, number];
}

export const ZONE_LABELS: Record<CampusZone, string> = {
  front: 'ด้านหน้า & ทางออกทิศเหนือ',
  left: 'โซนซ้าย',
  center: 'โซนกลาง',
  right: 'โซนขวา',
};

export const OVERVIEW_CAMERA = {
  position: [4, 54, 76] as [number, number, number],
  target: [2, 2, 2] as [number, number, number],
};

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  // Front (West - Vibhavadi Rangsit Road) & North Exit
  {
    id: 'front-gate',
    code: 'GATE 1',
    shortName: 'ป้ายมหาวิทยาลัย · ศาลเจ้าที่ · ป้อม รปภ.',
    fullName: 'ป้ายชื่อมหาวิทยาลัย ประตูทางเข้า ศาลเจ้าที่ และป้อม รปภ.',
    zone: 'front',
    zoneLabel: ZONE_LABELS.front,
    accentColor: '#f59e0b',
    description:
      'ทางเข้าหลักฝั่งถนนวิภาวดีรังสิต โดดเด่นด้วยป้ายหินแกรนิตสีดำตัวอักษรสีทองและเสาหินอ่อนคู่ ด้านหลังป้ายเป็นที่ตั้งศาลเจ้าที่ ส่วนป้อม รปภ. ตั้งอยู่ทางซ้ายของประตูทางเข้าหลัก พร้อมแนวชุดโต๊ะม้าหินอ่อนริมรั้ว',
    highlights: [
      'ติดถนนวิภาวดีรังสิต',
      'ป้ายแกรนิตดำอักษรทองและศาลเจ้าที่ด้านหลังป้าย',
      'ป้อม รปภ. ตั้งอยู่ทางซ้ายของประตูหน้า',
    ],
    referenceImage: '/assets/aistudio/w1200_c985e48d.jfif',
    labelPosition: [16.5, 6.4, 24.8],
    cameraTarget: [15.5, 2.2, 23.8],
    cameraPosition: [14, 14, 44],
  },
  {
    id: 'north-exit',
    code: 'NORTH EXIT',
    shortName: 'ประตูทางออก (ทิศเหนือ)',
    fullName: 'ประตูทางออกด้านข้างฝั่งทิศเหนือ และถนนด้านนอกรั้ว',
    zone: 'front',
    zoneLabel: ZONE_LABELS.front,
    accentColor: '#ef4444',
    description:
      'ประตูทางออกด้านข้างฝั่งทิศเหนือตั้งอยู่ติดกับอาคาร 8 เชื่อมต่อตรงจากถนนภายในมหาวิทยาลัยตั้งแต่ด้านข้างอาคาร 7 ทอดยาวออกไปสู่ถนนด้านนอกรั้วฝั่งทิศเหนือ',
    highlights: [
      'ถนนตรงจากด้านข้างอาคาร 7 สู่ประตูทางออก',
      'อยู่ติดอาคาร 8 และแนวรั้วทิศเหนือ',
      'เชื่อมต่อถนนด้านนอกรั้ว',
    ],
    labelPosition: [-41.8, 6.2, 20.5],
    cameraTarget: [-41.5, 2.0, 20.5],
    cameraPosition: [-58, 16, 36],
  },

  // Left Zone
  {
    id: 'bldg-08',
    code: 'BLDG 08',
    shortName: 'อาคาร 8 (8 ชั้น)',
    fullName: 'อาคาร 8 สูง 8 ชั้น (ติดรั้วและประตูทางออกทิศเหนือ)',
    zone: 'left',
    zoneLabel: ZONE_LABELS.left,
    accentColor: '#3b82f6',
    description:
      'อาคารเรียนสูง 8 ชั้นทรงสี่เหลี่ยมสีขาว-ครีม โดดเด่นด้วยช่องระเบียงแนวนอนยาวด้านหน้า แถวหน้าต่างโถงบันไดแนวตั้งด้านข้าง เสาอากาศบนดาดฟ้า ตั้งติดรั้วและประตูทางออกทิศเหนือ',
    highlights: [
      'อาคารสูง 8 ชั้น ช่องระเบียงยาวและหน้าต่างแนวตั้ง',
      'ติดรั้วด้านข้างและประตูทางออกทิศเหนือ',
      'มีถนนด้านนอกรั้วขนานข้างอาคาร',
    ],
    referenceImage: '/assets/aistudio/b612_ad3cd479.PNG',
    labelPosition: [-33.0, 19.6, 10.0],
    cameraTarget: [-33.0, 7.8, 10.0],
    cameraPosition: [-52, 24, 30],
  },
  {
    id: 'bldg-06',
    code: 'BLDG 06',
    shortName: 'อาคาร 6 อเนกประสงค์ (8 ชั้น ตัว L)',
    fullName: 'อาคาร 6 อาคารอเนกประสงค์ 8 ชั้น ทรงตัว L (ชั้น 1 โถงโล่ง 9 ที่นั่ง · ครีบสีม่วง · โซล่าเซลล์)',
    zone: 'left',
    zoneLabel: ZONE_LABELS.left,
    accentColor: '#6d28d9',
    description:
      'อาคารอเนกประสงค์สูง 8 ชั้น รูปทรงตัว L ชั้น 1 เป็นพื้นที่ใต้ถุนเปิดโล่งโปร่งสบาย จัดวางชุดโต๊ะที่นั่ง 9 ชุดให้นักศึกษานั่งทำงานและเดินสัญจรไปมาใต้อาคาร ส่วนชั้นบนโดดเด่นด้วยโครงครีบเสาแนวตั้งสีม่วงเข้มและแผงโซล่าเซลล์เต็มพื้นที่หลังคา',
    highlights: [
      'ชั้น 1 พื้นที่โล่งพร้อมที่นั่ง 9 ชุดและนักศึกษานั่งทำงาน',
      'อาคารสูง 8 ชั้น ทรงตัว L โครงครีบเสาสีม่วงเข้ม',
      'แผงโซล่าเซลล์เต็มพื้นที่หลังคา',
    ],
    referenceImage: '/assets/aistudio/b61_cc5e61dd.jpg',
    labelPosition: [-24.0, 19.4, -14.5],
    cameraTarget: [-23.5, 5.2, -13.5],
    cameraPosition: [-6.5, 14.5, 4.5],
  },
  {
    id: 'bldg-09',
    code: 'BLDG 09',
    shortName: 'อาคาร 9 (9 ชั้น)',
    fullName: 'อาคาร 9 เฉลิมพระเกียรติฯ 9 ชั้น (ชั้น 1 โถงโล่ง 7 ที่นั่ง · แถบสีม่วง · ฟาซาดตาราง)',
    zone: 'left',
    zoneLabel: ZONE_LABELS.left,
    accentColor: '#ea580c',
    description:
      'อาคารเรียนสูง 9 ชั้นริมสนามหญ้า ชั้น 1 เป็นโถงใต้ถุนเปิดโล่งพร้อมชุดโต๊ะที่นั่ง 7 ชุดให้นักศึกษานั่งทำงานและเดินสัญจรใต้อาคาร ส่วนชั้น 2–9 เป็นฟาซาดช่องระเบียงตารางพร้อมแถบสีม่วงและป้ายประชาสัมพันธ์ด้านหน้าอาคาร',
    highlights: [
      'อาคารสูง 9 ชั้น ฟาซาดตารางติดสนามหญ้า',
      'ชั้น 1 พื้นที่โล่งพร้อมที่นั่ง 7 ชุดและนักศึกษานั่งทำงาน',
      'แถบสีม่วงชั้นล่างและร้านกาแฟด้านหน้าอาคาร',
    ],
    referenceImage: '/assets/aistudio/b9_999b7e22.jfif',
    labelPosition: [-19.0, 19.6, 5.5],
    cameraTarget: [-19.0, 7.6, 7.0],
    cameraPosition: [-7.5, 14.5, 29.5],
  },
  {
    id: 'coffee-shop',
    code: 'CAFE',
    shortName: 'ร้านกาแฟ (หน้าอาคาร 9)',
    fullName: 'ร้านกาแฟและมุมพักผ่อน ด้านหน้าอาคาร 9',
    zone: 'left',
    zoneLabel: ZONE_LABELS.left,
    accentColor: '#b45309',
    description:
      'ร้านกาแฟสไตล์อบอุ่นตกแต่งด้วยงานไม้และกระจกใส พร้อมกันสาดและชุดโต๊ะนั่งกลางแจ้งใต้ร่มเงา ตั้งอยู่ติดด้านหน้าอาคาร 9 ริมถนนเชื่อมสู่ประตูทางออกทิศเหนือ',
    highlights: [
      'ตั้งติดด้านหน้าอาคาร 9',
      'ที่นั่งพักผ่อนและร่มสนามกลางแจ้ง',
      'แสงไฟอบอุ่นยามค่ำคืน',
    ],
    labelPosition: [-19.0, 6.2, 16.5],
    cameraTarget: [-19.0, 1.8, 16.5],
    cameraPosition: [-22, 12, 31],
  },
  {
    id: 'lawn',
    code: 'LAWN',
    shortName: 'สนามหญ้ากลาง & ที่จอดรถหน้าสนาม',
    fullName: 'สนามหญ้าสีเขียว และลานจอดรถ 2 ฝั่งถนนด้านหน้าสนามหญ้า',
    zone: 'left',
    zoneLabel: ZONE_LABELS.left,
    accentColor: '#16a34a',
    description:
      'ลานสนามหญ้าสีเขียวขจีเปิดโล่งใจกลางมหาวิทยาลัย ไม่มีลู่วิ่งหรือประตูฟุตบอล โอบล้อมด้วยอาคาร 9 ทางซ้าย อาคาร 4 ทางขวา อาคาร 5 ด้านหลัง และมีที่จอดรถทั้ง 2 ฝั่งถนนด้านหน้าสนามหญ้า (ฝั่งติดสนามหญ้าและฝั่งติดรั้วด้านหน้า)',
    highlights: [
      'สนามหญ้าสีเขียวเปิดโล่งร่มรื่น ติดอาคาร 9 และอาคาร 4',
      'ที่จอดรถ 2 ฝั่งถนนด้านหน้า (ติดสนามหญ้าและติดรั้ว)',
      'ทางเดินหินและพุ่มไม้ตกแต่ง',
    ],
    labelPosition: [-4.5, 4.8, 7.2],
    cameraTarget: [-4.5, 0.8, 12.5],
    cameraPosition: [-4.5, 22, 34],
  },

  // Center Zone
  {
    id: 'bldg-04',
    code: 'BLDG 04',
    shortName: 'อาคาร 4 (4 ชั้น)',
    fullName: 'อาคาร 4 สูง 4 ชั้น (ด้านข้างมีต้นไม้และโต๊ะนั่ง ขวาสนามหญ้า)',
    zone: 'center',
    zoneLabel: ZONE_LABELS.center,
    accentColor: '#0d9488',
    description:
      'อาคารเรียนสูง 4 ชั้นโทนสีครีมอบอุ่น มีผนังหอข้างหัว-ท้าย ระเบียงทางเดินแนวนอน 4 ชั้น และอัฒจันทร์โครงเหล็กริมสนามหญ้า ด้านข้างรายล้อมด้วยต้นไม้ร่มรื่นและชุดโต๊ะนั่งพักผ่อน',
    highlights: [
      'อาคารเรียน 4 ชั้น หอข้างหัว-ท้ายติดสนามหญ้า',
      'ด้านข้างมีต้นไม้ร่มรื่นและชุดโต๊ะนั่ง',
      'อยู่ด้านขวาของสนามหญ้า',
    ],
    referenceImage: '/assets/aistudio/b4_6977a1a4.jfif',
    labelPosition: [7.5, 12.2, 9.0],
    cameraTarget: [7.5, 5.0, 11.2],
    cameraPosition: [1.5, 12.0, 28.5],
  },
  {
    id: 'bldg-05',
    code: 'BLDG 05',
    shortName: 'อาคาร 5 จักรพงษ์ (10 ชั้น)',
    fullName: 'อาคาร 5 อาคารจักรพงษ์ 10 ชั้น (หลังคาแผงโซล่าเซลล์)',
    zone: 'center',
    zoneLabel: ZONE_LABELS.center,
    accentColor: '#7e22ce',
    description:
      'อาคารสูง 10 ชั้นอันเป็นแลนด์มาร์กสำคัญของมหาวิทยาลัย ตั้งอยู่ด้านหลังสนามหญ้า โดดเด่นด้วยโถงเสากลมและกันสาดสีม่วงชั้นล่าง ฟาซาดช่องตารางสีขาว หอบันไดด้านข้าง และหลังคาติดตั้งแผงโซล่าเซลล์',
    highlights: [
      'อาคารสูง 10 ชั้น โถงเสากลมและแถบสีม่วง',
      'ฟาซาดตารางสีขาวพร้อมหอบันไดด้านข้าง',
      'หลังคาติดแผงโซล่าเซลล์ด้านหลังสนามหญ้า',
    ],
    referenceImage: '/assets/aistudio/______________aca19f75.PNG',
    labelPosition: [1.5, 26.0, -12.5],
    cameraTarget: [1.5, 10.8, -12.5],
    cameraPosition: [-13, 28, 17],
  },

  // Right Zone
  {
    id: 'flagpole',
    code: 'FLAG',
    shortName: 'เสาธงชาติ',
    fullName: 'เสาธงชาติ (ติดรั้วด้านหน้า ตรงแนวเดียวกับพระอนุสาวรีย์เจ้าฟ้าจักรพงษ์)',
    zone: 'right',
    zoneLabel: ZONE_LABELS.right,
    accentColor: '#dc2626',
    description:
      'ลานเสาธงชาติประจำมหาวิทยาลัยตั้งติดแนวรั้วด้านหน้าฝั่งถนนวิภาวดีรังสิต ตรงแนวกลางเดียวกับองค์พระอนุสาวรีย์เจ้าฟ้าจักรพงษ์และโรงอาหาร SCD เบื้องหลัง พร้อมธงชาติไทยโบกสะบัด',
    highlights: [
      'ตั้งติดแนวรั้วด้านหน้า',
      'ตรงแนวเดียวกับพระอนุสาวรีย์เจ้าฟ้าฯ',
      'ธงชาติไทยโบกสะบัดตลอดวัน',
    ],
    labelPosition: [30.4, 13.5, 23.75],
    cameraTarget: [30.4, 5.2, 23.75],
    cameraPosition: [30.4, 14, 39],
  },
  {
    id: 'bldg-01',
    code: 'BLDG 01',
    shortName: 'อาคาร 1',
    fullName: 'อาคาร 1 (ด้านซ้ายติดถนน · ด้านหลังชนติดอาคาร 3)',
    zone: 'right',
    zoneLabel: ZONE_LABELS.right,
    accentColor: '#2563eb',
    description:
      'อาคารเรียน 4 ชั้นสีขาวทรงคลาสสิกพร้อมระเบียงทางเดินยาว แผงระแนงกันแดด บันไดซิกแซกนอกอาคาร และหอหลังคาติดตราสัญลักษณ์ ด้านซ้ายติดถนนสายหลักและด้านหลังเชื่อมต่อชนกับอาคาร 3 เป็นรูปตัวยู',
    highlights: [
      'ด้านหลังเชื่อมต่อชนกับอาคาร 3',
      'ด้านซ้ายอาคารติดถนนหลัก',
      'บันไดซิกแซกนอกอาคารและระแนงกันแดด',
    ],
    referenceImage: '/assets/aistudio/___________5f2d96f9.jfif',
    labelPosition: [21.8, 13.0, 2.5],
    cameraTarget: [21.8, 4.8, 2.5],
    cameraPosition: [33, 15, 22],
  },
  {
    id: 'monument',
    code: 'MONUMENT',
    shortName: 'พระอนุสาวรีย์เจ้าฟ้าจักรพงษ์',
    fullName: 'ลานพระอนุสาวรีย์ สมเด็จพระเจ้าบรมวงศ์เธอ เจ้าฟ้าจักรพงษ์ภูวนารถ',
    zone: 'right',
    zoneLabel: ZONE_LABELS.right,
    accentColor: '#d97706',
    description:
      'องค์พระรูปสัมฤทธิ์ดำในฉลองพระองค์เครื่องแบบทหาร พระหัตถ์ขวาถือพระมาลา พระหัตถ์ซ้ายเท้าสะเอว ประดิษฐานกลางลานหญ้าแปดเหลี่ยมประดับดอกไม้และโคมไฟสนาม ระหว่างอาคาร 1 และอาคาร 2',
    highlights: [
      'อยู่ระหว่างอาคาร 1 และอาคาร 2 ตรงแนวเสาธง',
      'พระรูปสัมฤทธิ์ดำพร้อมโคมไฟสนามสี่ช่อ',
      'โอบล้อมด้วยอาคาร 1, 2, 3 และโรงอาหาร SCD',
    ],
    referenceImage: '/assets/aistudio/_______1_23b2d177.PNG',
    labelPosition: [30.4, 8.6, 8.2],
    cameraTarget: [30.4, 2.8, 8.2],
    cameraPosition: [30.4, 10.5, 22.5],
  },
  {
    id: 'scd',
    code: 'SCD',
    shortName: 'SCD โรงอาหาร',
    fullName: 'SCD ศูนย์อาหารและโรงอาหารกลาง (ติดอาคาร 3 และหลังพระอนุสาวรีย์)',
    zone: 'right',
    zoneLabel: ZONE_LABELS.right,
    accentColor: '#f97316',
    description:
      'ศูนย์อาหารกลางเชื่อมต่อแนบชิดกับด้านหน้าอาคาร 3 และอยู่ด้านหลังพระอนุสาวรีย์เจ้าฟ้าจักรพงษ์ โดดเด่นด้วยหลังคาสีแดงอิฐพร้อมลูกหมุนระบายอากาศ 3 ตัว และผนังลอนแนวนอนด้านขวา',
    highlights: [
      'อยู่ด้านหลังพระอนุสาวรีย์ฯ และติดกับอาคาร 3',
      'หลังคาสีแดงอิฐพร้อมลูกหมุนระบายอากาศ 3 ตัว',
      'เชื่อมต่อลานกิจกรรมโซนขวา',
    ],
    referenceImage: '/assets/aistudio/NEWS-R-39_74378632.jpg',
    labelPosition: [30.4, 7.6, -5.8],
    cameraTarget: [30.4, 2.5, -5.8],
    cameraPosition: [30.4, 14, 14],
  },
  {
    id: 'bldg-03',
    code: 'BLDG 03',
    shortName: 'อาคาร 3',
    fullName: 'อาคาร 3 (เชื่อมติดอาคาร 1, 2 และโรงอาหาร · ด้านหลังมีโต๊ะอาหาร 5 จุด)',
    zone: 'right',
    zoneLabel: ZONE_LABELS.right,
    accentColor: '#7c3aed',
    description:
      'อาคารเรียน 4 ชั้นทอดยาวด้านหลังโรงอาหาร SCD เชื่อมต่อชนติดกับอาคาร 1 ทางซ้ายและอาคาร 2 ทางขวา บนดาดฟ้ามีจานดาวเทียมสีขาว ด้านหลังอาคารมีถนนและชุดโต๊ะสำหรับทานอาหาร 5 จุด',
    highlights: [
      'เชื่อมต่อติดกับอาคาร 1, อาคาร 2 และโรงอาหาร SCD',
      'มีจานดาวเทียมและป้ายชื่อมหาวิทยาลัยบนยอดอาคาร',
      'ด้านหลังมีถนนและโต๊ะทานอาหาร 5 จุด',
    ],
    referenceImage: '/assets/aistudio/NEWS-R-39_74378632.jpg',
    labelPosition: [30.4, 13.0, -14.2],
    cameraTarget: [30.4, 4.5, -14.2],
    cameraPosition: [30.4, 22, 6],
  },
  {
    id: 'bldg-02',
    code: 'BLDG 02',
    shortName: 'อาคาร 2 (ติดรั้ว)',
    fullName: 'อาคาร 2 (ติดรั้วด้านขวา · ด้านหลังเชื่อมติดอาคาร 3)',
    zone: 'right',
    zoneLabel: ZONE_LABELS.right,
    accentColor: '#0891b2',
    description:
      'อาคารเรียนแนวยาว 4 ชั้น ตั้งชิดแนวรั้วด้านขวาของมหาวิทยาลัยและเชื่อมต่อด้านหลังเข้ากับอาคาร 3 โอบล้อมลานพระอนุสาวรีย์เจ้าฟ้าจักรพงษ์และโรงอาหาร SCD',
    highlights: [
      'ตั้งติดแนวรั้วด้านขวาและเชื่อมติดอาคาร 3',
      'โอบล้อมลานพระอนุสาวรีย์เจ้าฟ้าฯ',
      'ระเบียงทางเดินกลมกลืนกับอาคาร 1 และ 3',
    ],
    referenceImage: '/assets/aistudio/NEWS-R-39_74378632.jpg',
    labelPosition: [39.0, 12.2, 1.5],
    cameraTarget: [39.0, 4.5, 1.5],
    cameraPosition: [54, 21, 18],
  },
  {
    id: 'bus-parking',
    code: 'PARKING',
    shortName: 'โต๊ะอาหารหลังอาคาร 3 & ลานจอดรถบัส-รถตู้',
    fullName: 'โซนโต๊ะทานอาหาร 5 จุดหลังอาคาร 3 และลานจอดรถบัส-รถตู้มุมขวาสุด',
    zone: 'right',
    zoneLabel: ZONE_LABELS.right,
    accentColor: '#0ea5e9',
    description:
      'พื้นที่ด้านหลังอาคาร 3 ประกอบด้วยถนนภายในและชุดโต๊ะสำหรับทานอาหาร 5 จุด ส่วนมุมขวาสุดชิดแนวรั้วด้านหลังและรั้วด้านข้างขวาเป็นลานจอดรถบัสและรถตู้ของมหาวิทยาลัย',
    highlights: [
      'โต๊ะสำหรับทานอาหาร 5 จุดด้านหลังอาคาร 3',
      'ถนนด้านหลังอาคาร 3 เชื่อมต่อสะดวก',
      'ลานจอดรถบัสและรถตู้มุมขวาสุดติดรั้ว',
    ],
    labelPosition: [37.5, 5.8, -21.2],
    cameraTarget: [34.0, 1.8, -20.8],
    cameraPosition: [46, 17, -36],
  },
  {
    id: 'bldg-07',
    code: 'BLDG 07',
    shortName: 'อาคาร 7',
    fullName: 'อาคาร 7 (ติดถนนด้านหน้า ข้างติดรั้ว)',
    zone: 'right',
    zoneLabel: ZONE_LABELS.right,
    accentColor: '#e11d48',
    description:
      'อาคารทรงปั้นหยาหลังคาสีแดงอิฐตั้งอยู่มุมหน้าขวาของมหาวิทยาลัย ด้านหน้าติดถนนวิภาวดีรังสิต ด้านข้างติดรั้ว และเป็นจุดเริ่มต้นของถนนตรงยาวไปถึงประตูทางออกทิศเหนือ พร้อมชุดโต๊ะม้าหินอ่อนริมรั้ว',
    highlights: [
      'ด้านหน้าติดถนนวิภาวดี ด้านข้างติดรั้ว',
      'ถนนจากข้างอาคาร 7 ตรงสู่ประตูทางออกทิศเหนือ',
      'ชุดโต๊ะม้าหินอ่อนริมรั้วด้านติดถนน',
    ],
    labelPosition: [39.2, 9.8, 18.2],
    cameraTarget: [39.2, 3.5, 18.2],
    cameraPosition: [52, 16, 36],
  },
];
