/* Dar Al Omran · Rasem Badran · site app */
gsap.registerPlugin(ScrollTrigger, Flip);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const isTouch = matchMedia('(hover:none)').matches;
/* ---- language: English / Arabic (home page) ---- */
const AR = !!window.__AR, T = (e, a) => AR ? a : e;
if (AR) { $$('[data-ar]').forEach(e => e.innerHTML = e.dataset.ar); $$('[data-ar-ph]').forEach(e => { e.placeholder = e.dataset.arPh; e.setAttribute('aria-label', e.dataset.arPh); }); $$('[data-ar-src]').forEach(e => e.src = e.dataset.arSrc); document.title = 'دار العمران · راسم بدران'; }
{ const lt = $('#langT'); if (lt) { lt.textContent = AR ? 'EN' : 'ع'; lt.title = AR ? 'English' : 'العربية'; lt.href = AR ? location.pathname + '#home' : '?lang=ar#home';
  lt.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); try { sessionStorage.setItem('daoLang', AR ? 'en' : 'ar'); } catch (x) { } location.href = location.pathname + (AR ? '?lang=en' : '?lang=ar') + (location.hash || '#home'); }); } }

/* ================= DATA ================= */
const P = [
  ['royal-art-museum', 'Royal Art Museum', 'Riyadh, KSA', 'Cultural', 'Museum', 'Architecture · Interiors', 6, 1, 'A museum shaped like a landform of carved stone, galleries gathered around shaded courts, daylight drawn in through deep, angled apertures.'],
  ['al-rajhi-mosque', 'Al Rajhi Mosque', 'Saudi Arabia', 'Religious', 'Mosque', 'Architecture · Interiors · Landscape', 7, 1, 'A sculpted minaret and a calm, light-filled prayer hall set within shaded gardens, a contemporary mosque speaking the region’s language of stone and shadow.'],
  ['al-khandaq', 'Al Khandaq', 'Saudi Arabia', 'Religious', 'Mosque & landscape', 'Masterplan · Architecture · Landscape', 4, 1, 'A mosque and its gardens set into a mountain valley, where paths, terraces and light follow the lines of the land.'],
  ['quba', 'Quba', 'Madinah, KSA', 'Urban', 'Public realm', 'Urban design · Landscape', 4, 1, 'A shaded public realm for one of Islam’s most visited places, umbrellas, palms and arcades that welcome visitors through the heat of the day.'],
  ['durrakah', 'Durrakah', 'Saudi Arabia', 'Hospitality', 'Coastal resort', 'Masterplan · Architecture', 4, 1, 'A coastal resort of white-washed pavilions, pools and gardens, woven into the shoreline.', [2]],
  ['movenpick-petra', 'Mövenpick Petra', 'Petra, Jordan', 'Hospitality', 'Hotel', 'Architecture · Interiors', 4, 1, 'A hotel at the gateway to Petra, its stone terraces and lantern-lit courts drawing on the architecture of the region.'],
  ['al-waha', 'Al Waha & Salah Eldeen', 'Saudi Arabia', 'Urban', 'Mixed-use district', 'Masterplan · Architecture', 4, 1, 'A walkable mixed-use district of shaded streets, fountains and courtyard buildings.'],
  ['sudais-villa', 'Sudais Villa', 'Saudi Arabia', 'Residential', 'Private residence', 'Architecture · Interiors', 4, 1, 'A private residence of layered stone volumes and quiet courtyards, its interiors warm with timber, textile and light.'],
  ['jubbah', 'Jubbah', 'Ha’il Region, KSA', 'Urban', 'Heritage destination', 'Planning · Landscape · Architecture', 5, 1, 'Visitor routes, gardens and buildings at the foot of Jubbah’s rock-art cliffs, a destination shaped around one of Arabia’s great heritage landscapes.'],
  ['ad-dabab-street', 'Ad Dabab Street', 'Riyadh, KSA', 'Urban', 'Streetscape', 'Urban design · Landscape', 5, 1, 'A green, walkable street, tree-lined promenades, crossings and public spaces that give a major avenue back to people.'],
  ['jeddah-visitor-center', 'Jeddah Visitor Experience Center', 'Jeddah, KSA', 'Cultural', 'Visitor centre', 'Interiors · Exhibition', 5, 3, 'An experience centre whose rooms, screens and timber details introduce visitors to the city and its stories.'],
  ['rcjy', 'Royal Commission for Jubail & Yanbu', 'Saudi Arabia', 'Cultural', 'Civic', 'Architecture · Landscape', 3, 1, 'A civic complex of warm stone volumes and water-lit plazas, designed for gathering in the shade.'],
  ['az-zal-market', 'Souq Az-Zal', 'Riyadh, KSA', 'Urban', 'Historic market', 'Regeneration · Architecture', 4, 1, 'Riyadh’s historic souq in Ad Dirah, shaded lanes, courtyards and shopfronts renewed around their traditional trades.'],
  ['cultural-walk', 'The Cultural Walk', 'Riyadh, KSA', 'Cultural', 'Cultural promenade', 'Architecture · Landscape', 4, 1, 'A cultural promenade of arcades, workshops and cafés, celebrating craft and gathering.', [2]],
  ['topgolf', 'Topgolf', 'Saudi Arabia', 'Residential', 'Leisure interiors', 'Interior design', 4, 3, 'Reception, café and VIP bays designed as one warm, crafted interior for a new kind of leisure venue.']
].map(a => ({ s: a[0], n: a[1], loc: a[2], f: a[3], type: a[4], scope: a[5], cnt: a[6], cov: a[7], d: a[8], skip: a[9] || [] }));
P.forEach(p => { p.img = i => `img/${p.s}-${i}.webp`; p.cover = p.img(p.cov); p.gal = Array.from({ length: p.cnt }, (_, i) => i + 1).filter(i => i !== p.cov && !p.skip.includes(i)).map(p.img); });
const PAR = { 'royal-art-museum': ['متحف الفنون الملكي', 'الرياض', 'متحف'], 'al-rajhi-mosque': ['جامع الراجحي', 'السعودية', 'مسجد'], 'al-khandaq': ['الخندق', 'السعودية', 'مسجد وتنسيق مواقع'],
  quba: ['قباء', 'المدينة المنورة', 'فضاء عام'], durrakah: ['درّاكة', 'السعودية', 'منتجع ساحلي'], 'movenpick-petra': ['موفنبيك البتراء', 'البتراء، الأردن', 'فندق'], 'al-waha': ['الواحة وصلاح الدين', 'السعودية', 'حي متعدد الاستخدامات'],
  'sudais-villa': ['فيلا السديس', 'السعودية', 'سكن خاص'], jubbah: ['جبة', 'منطقة حائل', 'وجهة تراثية'], 'ad-dabab-street': ['شارع الضباب', 'الرياض', 'شارع حضري'], 'jeddah-visitor-center': ['مركز تجربة زوار جدة', 'جدة', 'مركز زوار'],
  rcjy: ['الهيئة الملكية للجبيل وينبع', 'السعودية', 'مبنى مدني'], 'az-zal-market': ['سوق الزل', 'الرياض', 'سوق تاريخي'], 'cultural-walk': ['الممشى الثقافي', 'الرياض', 'ممشى ثقافي'], topgolf: ['توب غولف', 'السعودية', 'تصميم داخلي ترفيهي'] };
P.forEach(p => { const x = PAR[p.s]; if (x) { p.an = x[0]; p.al = x[1]; p.at = x[2]; } });
const pN = p => AR && p.an ? p.an : p.n, pL = p => AR && p.al ? p.al : p.loc, pT = p => AR && p.at ? p.at : p.type;
const PS = Object.fromEntries(P.map(p => [p.s, p]));
const FILTERS = [['all', 'All'], ['Religious', 'Religious'], ['Cultural', 'Cultural & civic'], ['Urban', 'Urban & public realm'], ['Hospitality', 'Hospitality'], ['Residential', 'Residential & interiors']];
const SELECT = ['al-rajhi-mosque', 'royal-art-museum', 'al-khandaq', 'quba', 'jubbah'];

const DX = [
  ['Urban Design & Master Planning', 'التصميم والتخطيط العمراني', 'Regional and urban planning, regeneration and urban design, from first surveys and analysis to masterplans built on a deep reading of place.', 'التخطيط الإقليمي والحضري وتجديد المناطق والتصميم العمراني، من المسوحات والتحليل الأولي إلى مخططات رئيسية تنطلق من فهم عميق للمكان.', 'img/w/damac-diriyah-gate-2.webp', ['Damac Diriyah Gate', 'Diriyah'], ['بوابة الدرعية · داماك', 'الدرعية']],
  ['Architectural Design', 'التصميم المعماري', 'Buildings shaped by local life, culture and climate, following Dr. Rasem Badran’s vision, from concept to construction.', 'مبانٍ تشكّلها أنماط الحياة والثقافة والمناخ المحلي، وفق رؤية الدكتور راسم بدران، من الفكرة حتى التنفيذ.', 'img/w/dirriyah-governorate-3.webp', ['Diriyah Governorate', 'Diriyah'], ['محافظة الدرعية', 'الدرعية']],
  ['Landscape Design', 'تصميم المناظر الطبيعية', 'Courtyards, gardens and public space designed for shade, water and the way people gather.', 'أفنية وحدائق وفضاءات عامة مصممة للظل والماء وطريقة اجتماع الناس.', 'img/w/al-jurf-1.webp', ['Al Jurf', ''], ['الجرف', '']],
  ['Interior Design', 'التصميم الداخلي', 'Creative ideas and precise technical solutions for interior space of the highest quality, original in every detail.', 'أفكار خلاقة وحلول تقنية دقيقة لفراغات داخلية عالية الجودة، بأصالة في كل تفصيل.', 'img/w/king-abdul-aziz-mosque-3.webp', ['King Abdul Aziz Mosque', 'Riyadh'], ['جامع الملك عبدالعزيز', 'الرياض']],
  ['Engineering Design', 'التصميم الهندسي', 'Structural, mechanical and electrical engineering, coordinated across disciplines to international and local codes.', 'هندسة إنشائية وميكانيكية وكهربائية منسّقة بين التخصصات وفق المعايير الدولية والمحلية.', 'img/w/oud-sqaure-3.webp', ['Oud Square', 'Riyadh'], ['ساحة العود', 'الرياض']],
  ['Contract Documents', 'وثائق العقد', 'Specifications to CSI and NBS, conditions of contract under FIDIC and World Bank forms, and bills of quantities to international methods.', 'مواصفات وفق CSI وNBS، وشروط العقد وفق FIDIC والبنك الدولي، وجداول الكميات وفق طرق القياس الدولية.', 'sketch', ['The Grand Mosque · plan', 'Riyadh'], ['الجامع الكبير · المخطط', 'الرياض']],
  ['Value Engineering & BIM Applications', 'هندسة القيمة وتطبيقات BIM', 'The best balance of cost, reliability and performance through SAVE value methodology, and BIM from design to coordination.', 'أفضل توازن بين التكلفة والموثوقية والأداء وفق منهجية SAVE, ونمذجة معلومات البناء BIM من التصميم إلى التنسيق.', 'img/w/feheheel-waterfront-development-1.webp', ['Fahaheel Waterfront', 'Kuwait'], ['واجهة الفحيحيل البحرية', 'الكويت']]];
const D = [
  { n: 'Architecture', img: 'royal-art-museum-1', cap: 'Royal Art Museum', d: 'Civic, cultural, religious and residential buildings rooted in their context, from concept design to construction supervision.', s: ['Concept & schematic design', 'Design development', 'Construction documents', 'Interior architecture', 'Heritage-sensitive design', 'Construction supervision'], rel: ['royal-art-museum', 'al-rajhi-mosque', 'sudais-villa', 'movenpick-petra'] },
  { n: 'Engineering', img: 'al-rajhi-mosque-4', cap: 'Al Rajhi Mosque', d: 'Structural, MEP and infrastructure engineering that turns ambitious design into buildings that perform for generations.', s: ['Structural engineering', 'Mechanical & HVAC', 'Electrical & low current', 'Plumbing & fire protection', 'Infrastructure & utilities', 'BIM coordination'], rel: ['rcjy', 'jeddah-visitor-center', 'topgolf'] },
  { n: 'Urban Planning', img: 'ad-dabab-street-3', cap: 'Ad Dabab Street', d: 'Masterplans for districts and cities that balance growth, heritage and the daily life of their communities.', s: ['Masterplanning', 'Urban design', 'Historic district regeneration', 'Streetscape & mobility', 'Development guidelines', 'Feasibility studies'], rel: ['quba', 'ad-dabab-street', 'az-zal-market', 'al-waha'] },
  { n: 'Landscape', img: 'jubbah-1', cap: 'Jubbah', d: 'Courtyards, wadis and public realm shaped by climate, water and shade, landscapes that make cities liveable.', s: ['Public realm & plazas', 'Parks & wadis', 'Shade & microclimate', 'Planting design', 'Hardscape & lighting', 'Irrigation'], rel: ['jubbah', 'al-khandaq', 'durrakah', 'cultural-walk'] },
  { n: 'Cultural Consultancy', img: 'cultural-walk-1', cap: 'The Cultural Walk', d: 'Research-led guidance on heritage, identity and meaning, helping clients build places with cultural depth.', s: ['Heritage research', 'Identity & narrative', 'Visitor experience', 'Museum & exhibition planning', 'Design guidelines', 'Community engagement'], rel: ['jeddah-visitor-center', 'cultural-walk', 'az-zal-market', 'jubbah'] }
];
const DAR = [['العمارة', 'مبانٍ مدنية وثقافية ودينية وسكنية متجذّرة في سياقها، من التصميم المفاهيمي حتى الإشراف على التنفيذ.'],
  ['الهندسة', 'هندسة إنشائية وكهروميكانيكية وبنية تحتية تحوّل التصاميم الطموحة إلى مبانٍ تؤدي دورها لأجيال.'],
  ['التخطيط العمراني', 'مخططات رئيسية للأحياء والمدن توازن بين النمو والتراث والحياة اليومية لمجتمعاتها.'],
  ['عمارة البيئة', 'أفنية وأودية وفضاءات عامة يشكّلها المناخ والماء والظل، بيئات تجعل المدن صالحة للعيش.'],
  ['الاستشارات الثقافية', 'توجيه قائم على البحث في التراث والهوية والمعنى، يساعد العملاء على بناء أماكن ذات عمق ثقافي.']];
D.forEach((d, i) => { d.an = DAR[i][0]; d.ad = DAR[i][1]; });
const AW = [
  ['1990', 'Arab Architect Award', 'Rasem Badran', 'Regional recognition of an architecture rooted in Arab culture.', 'img/badran-52.webp', 1],
  ['1995', 'Aga Khan Award for Architecture', 'Grand Mosque, Riyadh', 'Great Mosque & Old City Centre redevelopment, Riyadh.', 'img/gm-hq.webp', 0],
  ['2001', 'Arab Architect Award', 'Rasem Badran', 'Honoured a second time for his contribution to the region’s architecture.', 'img/badran-53.webp', 1],
  ['2017', 'Abdullatif Al Fozan Award', 'Rasem Badran', 'For mosque architecture.', 'img/al-rajhi-mosque-6.webp', 1],
  ['2019', 'Tamayouz Lifetime Achievement Award', 'Rasem Badran', 'Recognising a lifetime shaping architecture across the Arab world.', 'img/badran-53.webp', 1],
  ['2019', 'Nile Award', 'Rasem Badran', 'One of the region’s highest honours in the arts.', 'img/badran-52.webp', 1],
  ['2023', 'MEED Award · Innovative Design', 'Wadi Safar Experience Center', 'Recognised for innovative design.', '', 0],
  ['2026', 'ENR Top 225 International Design Firms', 'Dar Al Omran · ranked #149', 'Among the world’s leading international design firms.', 'img/royal-art-museum-1.webp', 0]
];
const HON = [   /* year, honour, recipient, note, image, credit [name, city], Arabic [honour, recipient, note, credit name, credit city] */
  ['1990', 'Arab Architect Award', 'Rasem Badran', 'From the Arab Towns Organization, in its 3rd cycle.', 'img/w/the-justice-palace-1.webp', ['Justice Palace', 'Riyadh'], ['جائزة المعماري العربي', 'راسم بدران', 'من منظمة المدن العربية في دورتها الثالثة.', 'قصر العدل', 'الرياض']],
  ['1995', 'Aga Khan Award for Architecture', 'The Grand Mosque, Riyadh', 'For the Great Mosque and the redevelopment of Riyadh’s Old City Centre.', 'img/gm-hq2.webp', ['The Grand Mosque', 'Riyadh'], ['جائزة الآغا خان للعمارة', 'الجامع الكبير، الرياض', 'عن الجامع الكبير وإعادة تطوير مركز المدينة القديمة بالرياض.', 'الجامع الكبير', 'الرياض']],
  ['1997', 'Arab Architect Award', 'Rasem Badran', 'From the Council of Arab Ministers of Housing, League of Arab States, Cairo.', 'img/w/amman-city-hall-1.webp', ['Amman City Hall', 'Amman'], ['جائزة المعماري العربي', 'راسم بدران', 'من مجلس وزراء الإسكان العرب برعاية جامعة الدول العربية، القاهرة.', 'مبنى أمانة عمّان', 'عمّان']],
  ['2002', 'Arab Architect Award', 'Rasem Badran', 'From the Arab Towns Organization, in its 7th cycle.', 'img/w/king-abdulaziz-historical-center-1.webp', ['King Abdulaziz Historical Center', 'Riyadh'], ['جائزة المعماري العربي', 'راسم بدران', 'من منظمة المدن العربية في دورتها السابعة.', 'مركز الملك عبدالعزيز التاريخي', 'الرياض']],
  ['2019', 'Al Fozan Lifetime Achievement', 'Rasem Badran', 'From the Abdullatif Al Fozan Award for Mosque Architecture.', 'img/w/king-abdul-aziz-mosque-1.webp', ['King Abdul Aziz Mosque', 'Riyadh'], ['جائزة الإنجاز مدى الحياة', 'راسم بدران', 'من جائزة عبداللطيف الفوزان لعمارة المساجد.', 'جامع الملك عبدالعزيز', 'الرياض']],
  ['2019', 'Tamayouz Lifetime Achievement', 'Rasem Badran', 'For a lifetime shaping architecture across the Arab world.', 'img/quba-1-hq.webp', ['Quba', 'Madinah'], ['جائزة تميّز للإنجاز مدى الحياة', 'راسم بدران', 'تقديراً لمسيرة كاملة في عمارة العالم العربي.', 'قباء', 'المدينة المنورة']],
  ['2021', 'MEED Projects Award', 'UNWTO Regional Office', 'Socio-cultural heritage project of the year.', 'img/w/united-nations-world-tourism-office-unwto-1.webp', ['UNWTO Regional Office', 'Riyadh'], ['جوائز مشاريع ميد', 'المكتب الإقليمي لمنظمة السياحة العالمية', 'مشروع التراث الثقافي الاجتماعي.', 'المكتب الإقليمي لمنظمة السياحة العالمية', 'الرياض']],
  ['2023', 'MEED Award · Innovative Design', 'Wadi Safar Experience Center', 'Recognised for innovative design.', 'img/w/wadi-safar-experience-center-1.webp', ['Wadi Safar Experience Center', ''], ['جائزة ميد · التصميم المبتكر', 'مركز تجربة وادي صفار', 'تقديراً للتصميم المبتكر.', 'مركز تجربة وادي صفار', '']],
  ['2025', 'IAA Career Prize', 'Dr. Rasem Badran', 'The International Academy of Architecture honours a lifetime of work.', 'img/royal-art-museum-3-hq.webp', ['Royal Art Museum', 'Riyadh'], ['جائزة مسيرة الأكاديمية الدولية للعمارة', 'د. راسم بدران', 'الأكاديمية الدولية للعمارة تكرّم مسيرة حافلة.', 'متحف الفنون الملكي', 'الرياض']],
  ['2026', 'ENR Top 225 · #149', 'Dar Al Omran', 'Our highest place yet among international design firms.', 'img/jubbah-1-hq.webp', ['Jubbah', 'Ha’il'], ['قائمة ENR لأكبر 225 شركة · المرتبة 149', 'دار العمران', 'أعلى مرتبة نبلغها بين شركات التصميم الدولية.', 'جبة', 'حائل']]
];
const TL = [
  ['1979', 'The studio is founded', 'Rasem Badran establishes Dar Al Omran, architecture that grows from its place.', 'img/badran-52.webp'],
  ['1984', 'Qasr Al Hokm', 'Invited to the competition for the historic heart of Riyadh.', 'sketch'],
  ['1992', 'The Grand Mosque', 'The Imam Turki bin Abdullah Mosque and the Justice Palace are completed.', 'img/gm-hq.webp'],
  ['1995', 'Aga Khan Award', 'The Great Mosque & Old City Centre receives the Aga Khan Award for Architecture.', 'q'],
  ['2019', 'A lifetime honoured', 'Rasem Badran receives the Tamayouz Lifetime Achievement Award and the Nile Award.', 'img/badran-53.webp'],
  ['2023', 'MEED Award', 'Wadi Safar Experience Center is recognised for innovative design.', 'q'],
  ['2026', 'ENR Top 225', 'Dar Al Omran is ranked #149 among international design firms.', 'img/royal-art-museum-1.webp']
];
const OF = [
  ['Riyadh', 'الرياض', 'Asia/Riyadh', 'Engineering Consultancy', 'dao-saudia@daralomran.com.sa'],
  ['Amman', 'عمّان', 'Asia/Amman', 'Planning, Architecture & Engineering', 'dao-amman@dao-badran.com'],
  ['Baghdad', 'بغداد', 'Asia/Baghdad', 'Planning, Architecture & Engineering', 'dao-iraq@dao-badran.com'],
  ['Beirut', 'بيروت', 'Asia/Beirut', 'Engineering Consultancy', 'dao-lebanon@daralomran.com.sa']
];
const JR = [
  ['Sep 2026', 'Advancing to #149 in ENR’s 2026 Top 225 International Design Firms', 'Our highest place yet among the world’s leading international design firms.', 'img/royal-art-museum-1.webp'],
  ['Jun 2026', 'Architectural Sketching Workshop', 'Hand drawing back at the centre of how our teams think and design.', 'img/gm-hq.webp'],
  ['May 2026', 'Design Middle East Awards KSA 2026', 'Dar Al Omran at this year’s Design Middle East Awards in Saudi Arabia.', ''],
  ['Feb 2026', 'Recognised in the World Architecture 100 (WA100)', 'Named among the world’s largest architecture practices.', 'img/al-rajhi-mosque-1.webp'],
  ['Oct 2025', 'Dr. Rasem Badran honoured with the IAA Career Prize', 'The International Academy of Architecture recognises a lifetime of work.', 'img/people/rasem-badran.webp'],
  ['Oct 2025', 'Golden Sponsor of the Desert Architecture Forum 2025', 'Supporting the conversation on building for desert climates.', 'img/jubbah-2.webp'],
  ['Sep 2025', 'Wadi Safar Experience Center shortlisted for a RIBA Award', '', ''],
  ['Aug 2025', 'Seventh consecutive year in ENR’s Top 225', '', ''],
  ['Jul 2024', 'Certified a Great Place To Work', '', 'img/royal-art-museum-3.webp'],
  ['Oct 2023', 'Wadi Safar Experience Center wins the MEED Award for Innovative Design', '', '']
];
/* order and Riyadh titles from the DAO organization chart (v10, Nov 2026): founders, Nour Abdelkarim, directors, heads of department, team; Riyadh before Amman */
const PEOPLE_RAW = `Nour Abdelkarim|Partner · Head of Architectural Department|A|L
Omar Al Sabbagh|Deputy GM, Business Control · Marketing Director · Head of Interior Architecture|R|L
Salwa Al Sabbagh|Deputy GM, Operations & Project Delivery · Head of Urban Planning & Landscape|R|L
Hamza Al Sabbagh|Director, Business Control & IT · QA / ISO Manager|R|L
Abdullah Abu Hableh|Director, Risk Management · Head of Design Projects Management|R|L
Odeh Khateeb|Director, Quality Control · Design & Technical Coordination Manager|R|L
Hossam Salameh|Director, MEP · Head of Electrical Department|R|L
Hussam Al Sayed|Director & Head, Structural Department|R|L
Chadi Chehadi|Director & Head, Infrastructure|R|L
Nashat Abdulhadi|Director, Projects Supervision|R|L
Mohammad Hweel|Director, Business Development & Proposals|R|L
Tony Daoud|Director & Head, CRM|R|L
Fawaz Shamma|Director, Visual Communication|R|L
Ragheb Malhas|Head of Architectural & Drawings Production|R|H
Ahmad Al Sharif|Head of AI Transformation & Visualization|R|H
Abdullah Zoubi|Head of BIM Department|R|H
Tariq Al Khateeb|Head of Mechanical Department|R|H
Mai Ignaim|Head of Quantity Surveying|R|H
Nouf Dossary|Head of Human Resources|R|H
Omar Sawalha|Head of Finance & Accounting|R|H
Mohammad El Hariry|Head of Legal & Compliance|R|H
Mohammad Al Waqad|Head of Planning & Scheduling|R|H
Hasan Biary|Deputy Head, Architectural & Drawings Production|R|T
Ghaith Awad|Selective Projects Design Manager|R|T
Bashar Jadallah|Senior Project Manager|R|T
Karim Abdelaal|Project Manager|R|T
Rana Tanbour|Project Manager · Company Development Lead|R|T
Alaa Bialy|Project Manager|R|T
Ammar Hassan|Film Making Manager|R|T
Hisham Awaji|Reality Capture Section Officer|R|T
Raed Allam|Assistant Project Manager|R|T
Hosam Qara|Assistant Project Manager|R|T
Osama Al Bustanji|Head of Structural Section|A|H
Ehab Nabulsi|Head of Mechanical Section|A|H
Ismail Dawood|Head of Electrical Section|A|H
Jumana Al Baik|Head of QS & Contracts Section|A|H
Rami Ghannam|Projects Manager · Acting Supervision Department Manager|A|H
Ghandi Qutait|Design Projects Manager|A|T
Samira Al Ghazzawi|Lead Architect|A|T
Shatha Abu-Alzait|Senior Architect|A|T
Linda Jaidy|Lead Electrical Engineer|A|T
Waleed Abdallah|Senior Mechanical Engineer|A|T
Hamam Shelbayeh|Senior Structural Engineer|A|T
Lamees Ahmad|Business Development Coordinator|A|T
Obada Issa|Senior Human Resources Officer|A|T`;
const GRP = AR ? { F: 'المؤسسون', L: 'الشركاء والمدراء', H: 'رؤساء الأقسام', T: 'الفريق' } : { F: 'Founders', L: 'Partners & Directors', H: 'Heads of Department', T: 'Team' };
/* Arabic names as on ar.dao-badran.com; titles follow the organisation chart, translated */
const PEAR = { 'Dr. Rasem Badran': ['الدكتور راسم بدران', 'المؤسس ورئيس المعماريين'], 'Dr. Sami Al Sabbagh': ['الدكتور سامي الصباغ', 'مؤسس دار العمران السعودية · شريك · المدير العام'],
  'Nour Abdelkarim': ['نور عبدالكريم', 'شريك · رئيس القسم المعماري'], 'Omar Al Sabbagh': ['عمر الصباغ', 'نائب المدير العام لضبط الأعمال · مدير التسويق · رئيس قسم العمارة الداخلية'],
  'Salwa Al Sabbagh': ['سلوى الصباغ', 'نائبة المدير العام للعمليات وتسليم المشاريع · رئيسة قسم التخطيط الحضري والمناظر الطبيعية'], 'Hamza Al Sabbagh': ['حمزة الصباغ', 'مدير ضبط الأعمال وتقنية المعلومات · مدير الجودة والأيزو'],
  'Abdullah Abu Hableh': ['عبدالله أبو حبلة', 'مدير إدارة المخاطر · رئيس قسم إدارة مشاريع التصميم'], 'Odeh Khateeb': ['عودة الخطيب', 'مدير ضبط الجودة · مدير التنسيق التصميمي والفني'],
  'Hossam Salameh': ['حسام سلامة', 'مدير الأعمال الكهروميكانيكية · رئيس قسم الكهرباء'], 'Hussam Al Sayed': ['حسام السيد', 'مدير ورئيس قسم الإنشاءات'], 'Chadi Chehadi': ['شادي شحادة', 'مدير ورئيس قسم البنية التحتية'],
  'Nashat Abdulhadi': ['نشأت عبد الهادي', 'مدير الإشراف على المشاريع'], 'Mohammad Hweel': ['محمد حويل', 'مدير تطوير الأعمال والعروض'], 'Tony Daoud': ['طوني داوود', 'مدير ورئيس قسم إدارة علاقات العملاء'],
  'Fawaz Shamma': ['فواز شما', 'مدير الاتصال البصري'], 'Ragheb Malhas': ['راغب ملحص', 'رئيس قسم العمارة وإنتاج المخططات'], 'Ahmad Al Sharif': ['أحمد الشريف', 'رئيس قسم التحول بالذكاء الاصطناعي والتصور'],
  'Abdullah Zoubi': ['عبدالله الزعبي', 'رئيس قسم نمذجة معلومات البناء'], 'Tariq Al Khateeb': ['طارق الخطيب', 'رئيس قسم الميكانيك'], 'Mai Ignaim': ['ماي اغنيم', 'رئيسة قسم حساب الكميات'],
  'Nouf Dossary': ['نوف الدوسري', 'رئيسة قسم الموارد البشرية'], 'Omar Sawalha': ['عمر صوالحة', 'رئيس قسم المالية والمحاسبة'], 'Mohammad El Hariry': ['محمد الحريري', 'رئيس قسم الشؤون القانونية والامتثال'],
  'Mohammad Al Waqad': ['محمد الوقاد', 'رئيس قسم التخطيط والجدولة'], 'Hasan Biary': ['حسن بياري', 'نائب رئيس قسم العمارة وإنتاج المخططات'], 'Ghaith Awad': ['غيث عوض', 'مدير تصميم المشاريع المختارة'],
  'Bashar Jadallah': ['بشار جادالله', 'مدير مشاريع أول'], 'Karim Abdelaal': ['كريم عبد العال', 'مدير مشروع'], 'Rana Tanbour': ['رنا طنبور', 'مديرة مشروع · قائدة فريق تطوير الشركة'], 'Alaa Bialy': ['آلاء البيالي', 'مديرة مشروع'],
  'Ammar Hassan': ['عمار حسن', 'مدير صناعة الأفلام'], 'Hisham Awaji': ['هشام عواجي', 'مسؤول قسم التقاط الواقع'], 'Raed Allam': ['رائد علام', 'مساعد مدير مشروع'], 'Hosam Qara': ['حسام قرة', 'مساعد مدير مشروع'],
  'Osama Al Bustanji': ['أسامة البستنجي', 'رئيس قسم الإنشاءات'], 'Ehab Nabulsi': ['إيهاب النابلسي', 'رئيس قسم الميكانيك'], 'Ismail Dawood': ['إسماعيل داوود', 'رئيس قسم الكهرباء'], 'Jumana Al Baik': ['جمانة البيك', 'رئيسة قسم حساب الكميات والعقود'],
  'Rami Ghannam': ['رامي غنام', 'مدير المشاريع · القائم بأعمال مدير قسم الإشراف'], 'Ghandi Qutait': ['غاندي قطيط', 'مدير مشاريع التصميم'], 'Samira Al Ghazzawi': ['سميرة الغزاوي', 'مهندسة معمارية رائدة'],
  'Shatha Abu-Alzait': ['شذى أبو الزيت', 'مهندسة معمارية أولى'], 'Linda Jaidy': ['ليندا الجعيدي', 'مهندسة كهرباء رائدة'], 'Waleed Abdallah': ['وليد عبدالله', 'مهندس ميكانيك أول'], 'Hamam Shelbayeh': ['همام شلباية', 'مهندس إنشائي أول'],
  'Lamees Ahmad': ['لميس أحمد', 'منسقة تطوير الأعمال'], 'Obada Issa': ['عبادة عيسى', 'مسؤول أول للموارد البشرية'] };
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const PEOPLE = [['Dr. Rasem Badran', 'Founder & Principal Architect', 'Amman · Riyadh', 'F', 'rasem-badran'], ['Dr. Sami Al Sabbagh', 'Founder of DAO KSA · Partner · General Manager', 'Riyadh', 'F', 'sami-al-sabbagh']]
  .concat(PEOPLE_RAW.split('\n').map(l => { const [n, t, s, g] = l.split('|'); return [n, t, s === 'R' ? 'Riyadh' : 'Amman', g, slugify(n)]; }))
  .map(p => ({ n: AR && PEAR[p[0]] ? PEAR[p[0]][0] : p[0], t: AR && PEAR[p[0]] ? PEAR[p[0]][1] : p[1], s: p[2], sl: AR ? p[2].replace('Riyadh', 'الرياض').replace('Amman', 'عمّان') : p[2], g: p[3], img: `img/people/${p[4]}.webp`, ph: p[4] === 'nour-abdelkarim' }));
const ST = [['Cultural connection', 'Design as an ongoing exchange between people, place and time, reviving heritage and local identity rather than imitating it.', 'gm-hq2'],
  ['Human-centred innovation', 'People first, technology in service: design that improves how spaces are lived in and answers the challenges of today.', 'jeddah-visitor-center-3'],
  ['Sustainability with purpose', 'Heritage and environmental care held together, climate-wise forms, shade, water and materials that last.', 'jubbah-1'],
  ['Collaborative impact', 'Working with clients and communities toward solutions that serve a shared future.', 'ad-dabab-street-1']];
const BLOGS = [['Oct 2026', 'Rasem Badran’s Architecture of People and Place', 'img/badran-53.webp'], ['Jul 2026', 'The Museum of Islamic Art in Doha: A Chapter in Rasem Badran’s Architectural Journey', 'img/badran-52.webp'],
  ['Feb 2026', 'How does space express human behavior and values?', 'img/royal-art-museum-3.webp'], ['Oct 2025', 'Human Alienation within Modern Architecture', 'img/rcjy-2.webp'],
  ['Aug 2025', 'Harmony between Architecture and Music: When a space turns into a feeling', 'img/al-rajhi-mosque-5.webp'], ['Apr 2025', 'Who Placed the Souk in the Mall?', 'img/az-zal-market-1.webp'],
  ['Feb 2025', 'Cultural Heritage and The Economy', 'img/cultural-walk-2.webp'], ['Aug 2024', 'The House is The City', 'img/al-waha-1.webp']];
const PUBS = [['The Architecture of Rasem Badran', 'Narrative on People and Places', 'Dr. Rasem Badran', 'A survey of Badran’s human-scaled, culturally rooted work, drawings, photographs and a chronology of projects.', 'img/gm-hq2.webp'],
  ['Discourse Between Heritage and Contemporary Architectural Movements in Cities', 'The Case of Riyadh', 'Dr. Sami Al Sabbagh', 'How Riyadh and other Arab cities balance heritage-inspired design with contemporary movements and rapid urban growth.', 'img/al-rajhi-mosque-2.webp']];
const GROUPS = { about: { label: 'About', tabs: [['studio', 'Who we are'], ['expertise', 'Expertise'], ['rasem-badran', 'Leadership'], ['school-of-thought', 'School of Thought'], ['people', 'People']] },
  work: { label: 'Work', tabs: [['projects', 'Projects']] },
  insights: { label: 'Insights', tabs: [['journal', 'News'], ['blogs', 'Blogs'], ['publications', 'Publications']] } };
const gOf = v => v === 'project' ? 'work' : v === 'post' ? 'insights' : Object.keys(GROUPS).find(g => GROUPS[g].tabs.some(t => t[0] === v));
const CAR = ['Architecture', 'Structural Engineering', 'MEP Engineering', 'Urban Planning', 'Landscape Architecture', 'Interior Design', 'BIM & Visualization'];
const MENU = [['home', T('Home', 'الرئيسية'), 'img/e-ram-hero.webp'], ['studio', T('About', 'من نحن'), 'img/royal-art-museum-2.webp', 'about'], ['projects', T('Work', 'أعمالنا'), 'img/al-khandaq-1.webp', 'work'], ['journal', T('Insights', 'رؤى'), 'img/cultural-walk-3.webp', 'insights'], ['careers', T('Careers', 'الوظائف'), 'img/royal-art-museum-3.webp'], ['contact', T('Contact', 'تواصل معنا'), 'img/quba-1.webp']];
if (AR) { const GA = { studio: 'من نحن', expertise: 'الخبرات', 'rasem-badran': 'القيادة', 'school-of-thought': 'مدرستنا الفكرية', people: 'فريقنا', projects: 'المشاريع', awards: 'الجوائز', studios: 'المكاتب', journal: 'الأخبار', blogs: 'المدونة', publications: 'المنشورات' };
  Object.assign(GROUPS.about, { label: 'من نحن' }); Object.assign(GROUPS.work, { label: 'أعمالنا' }); Object.assign(GROUPS.insights, { label: 'رؤى' }); Object.values(GROUPS).forEach(g => g.tabs.forEach(t => t[1] = GA[t[0]] || t[1])); }
const TITLES = { home: 'Home', careers: 'Careers', contact: 'Contact', studio: 'Who we are' }; Object.values(GROUPS).forEach(g => g.tabs.forEach(t => TITLES[t[0]] = t[1]));
const FOOT = { home: ['img/al-rajhi-mosque-1.webp', 'Al Rajhi Mosque'], studio: ['img/quba-1.webp', 'Quba, Madinah'], 'rasem-badran': ['img/al-rajhi-mosque-6.webp', 'Al Rajhi Mosque'], expertise: ['img/royal-art-museum-4.webp', 'Royal Art Museum'], projects: ['img/sudais-villa-1.webp', 'Sudais Villa'], awards: ['img/al-rajhi-mosque-1.webp', 'Al Rajhi Mosque'], studios: ['img/az-zal-market-1.webp', 'Souq Az-Zal'], journal: ['img/movenpick-petra-3.webp', 'Mövenpick Petra'], people: ['img/al-rajhi-mosque-6.webp', 'Al Rajhi Mosque'], 'school-of-thought': ['img/quba-1.webp', 'Quba, Madinah'], blogs: ['img/durrakah-3.webp', 'Durrakah'], publications: ['img/royal-art-museum-4.webp', 'Royal Art Museum'], careers: ['img/durrakah-1.webp', 'Durrakah'], contact: ['img/durrakah-3.webp', 'Durrakah'] };

/* ================= RENDER STATIC ================= */
const arrowLnk = (href, t, st = '') => `<a class="lnk" href="${href}" ${st}>${t} <i></i></a>`;
$('#mnav').innerHTML = MENU.map((m, i) => `<span class="mn"><a href="#${m[0]}" data-k="${m[3] || m[0]}"><small>${pad(i + 1)}</small>${m[1]}</a>${m[3] && GROUPS[m[3]].tabs.length > 1 ? `<span class="sub">${GROUPS[m[3]].tabs.map(t => `<a href="#${t[0]}">${t[1]}</a>`).join('')}</span>` : ''}</span>`).join('');
$('#mpv').innerHTML = MENU.map(m => `<img src="${m[2]}" alt="" loading="lazy">`).join('');
const DXI = [ /* photograph and credit for each discipline */
  ['img/al-khandaq-2.webp', '50% 50%', ['Al Khandaq', 'Madinah'], ['الخندق', 'المدينة المنورة']],
  ['img/royal-art-museum-1.webp', '50% 55%', ['Royal Art Museum', 'Riyadh'], ['متحف الفنون الملكي', 'الرياض']],
  ['img/al-khandaq-3.webp', '50% 55%', ['Al Khandaq', 'Madinah'], ['الخندق', 'المدينة المنورة']],
  ['img/dx/interior.webp', '50% 45%', ['Royal Art Museum', 'Riyadh'], ['متحف الفنون الملكي', 'الرياض']],
  ['img/dx/arch.webp', '50% 45%', ['The Justice Palace', 'Riyadh'], ['قصر العدل', 'الرياض']],
  ['img/feat/amman-city-hall.webp', '50% 40%', ['Amman City Hall', 'Amman'], ['مبنى أمانة عمّان', 'عمّان']],
  ['img/dx/bim.webp', '50% 50%', ['The Grand Mosque', 'Building model'], ['الجامع الكبير', 'نموذج المبنى']]];
if ($('#dx2St')) {
  $('#dx2St').innerHTML = DXI.map((x, i) => `<img src="${x[0]}" alt="${T(x[2][0], x[3][0])}"${i ? ' loading="lazy"' : ' class="on"'}>`).join('');
  $('#dx2Tx').innerHTML = DX.map((d, i) => `<div${i ? '' : ' class="on"'}><div class="no">${pad(i + 1)} / ${pad(DX.length)}</div><h3>${T(d[0], d[1])}</h3><p>${T(d[2], d[3])}</p></div>`).join('');
  $('#dx2Cap').innerHTML = DXI.map((x, i) => `<span${i ? '' : ' class="on"'}><b>${T(x[2][0], x[3][0])}</b>${T(x[2][1], x[3][1])}</span>`).join('');
  $('#dx2Nav').innerHTML = DX.map((d, i) => `<button type="button" data-i="${i}"${i ? '' : ' class="on"'}><i></i><b>${pad(i + 1)}</b>${T(d[0], d[1])}</button>`).join('');
}
if (0) $('#exList').innerHTML = D.map((d, i) => `<li class="${i ? '' : 'on'}"><span>${pad(i + 1)}</span>${T(d.n, d.an)}</li>`).join('');
if (0) $('#exDet').innerHTML = D.map((d, i) => `<div class="${i ? '' : 'on'}"><p>${T(d.d, d.ad)}</p><small>${d.rel.slice(0, 3).map(s => pN(PS[s])).join(' · ')}</small></div>`).join('');
if (0) $('#exMedia').innerHTML = D.map((d, i) => { const pr = P.find(p => p.n === d.cap || p.n.startsWith(d.cap)); return `<div class="ex-img"><img src="img/${d.img}.webp" alt="${d.cap}"><span class="cap"><small>${T(d.n, d.an)} · ${pr ? pL(pr) : ''}</small>${pr ? pN(pr) : d.cap}</span></div>`; }).join('') + '<div class="cnt" id="exCnt">01 / 05</div>';
const SELH = [ /* the featured projects on the dao-badran.com homepage, same order: slug, name, Arabic name, place, Arabic place, years,
     and a line about each from its project page on the same site (English and Arabic) */
  ['ministry-of-culture', 'Ministry of Culture', 'وزارة الثقافة', 'Diriyah, Riyadh', 'الدرعية، الرياض', '2013 · 2019',
    'A cultural and government building that bridges the historic At-Turaif district and its mosque with the present.', 'انطوى المشروع على إنشاء مبنى وزارة الثقافة في الرياض، مع التحدي المتمثل في الحفاظ على التناغم بين الماضي والمستقبل.'],
  ['dirriyah-governorate', 'Dirriyah Governorate', 'محافظة الدرعية', 'Diriyah, Riyadh', 'الدرعية، الرياض', '2010–2013',
    'A civic landmark set beside the At-Turaif World Heritage district, joining Najdi tradition to modern form.', 'يهدف المشروع إلى تصميم والإشراف على بناء معلم معماري معاصر في الدرعية يحترم ويدمج التراث الثقافي والتاريخي الغني للمنطقة.'],
  ['king-abdulaziz-historical-center', 'King Abdulaziz Historical Center', 'مركز الملك عبدالعزيز التاريخي', 'Al Murabba, Riyadh', 'المربع، الرياض', '1999',
    'A cultural landmark honouring King Abdulaziz that brings new life to old Riyadh.', 'كان مركز الملك عبد العزيز التاريخي يهدف إلى أن يكون معلمًا ثقافيًا وتاريخيًا يكرم إرث الملك عبد العزيز، وفي نفس الوقت يعيد إحياء النسيج الحضري التقليدي لمدينة الرياض.'],
  ['the-justice-palace', 'The Justice Palace', 'قصر العدل', 'Qasr Al Hokm, Riyadh', 'قصر الحكم، الرياض', '1984–92',
    'The Justice Palace, or Qasr Al Hokm, stands as a monumental reflection of Riyadh’s rich architectural heritage while embracing modern design principles.', 'يقف قصر العدالة، أو قصر الحكم، كأيقونة معمارية تعكس التراث الغني لمدينة الرياض، في حين يحتضن مبادئ التصميم الحديث.'],
  ['amman-city-hall', 'Amman City Hall', 'مبنى أمانة عمّان', 'Amman, Jordan', 'عمّان، الأردن', '1994–96',
    'Amman’s civic centre, joining Jordanian heritage to the work of a modern city government.', 'تمحور تصميم قاعة مدينة عمان حول إنشاء مركز مدني حديث يعكس في الوقت ذاته التراث الثقافي الأردني.'],
  ['the-grand-mosque-riyadh', 'The Grand Mosque Riyadh', 'جامع الإمام تركي بن عبدالله', 'Qasr Al Hokm, Riyadh', 'قصر الحكم، الرياض', '1984–92',
    'The prayer hall was designed to accommodate 20,000 worshippers, making it one of the largest mosques in the region.', 'تم تصميم قاعة الصلاة لاستيعاب 20,000 مصلٍّ، مما جعلها واحدة من أكبر المساجد في المنطقة.']];
$('#sdM').innerHTML = SELH.map(x => `<a class="sd-pj" href="#p-${x[0]}" tabindex="-1"><img src="img/feat/${x[0]}.webp" alt="${T(x[1], x[2])}"></a>`).join('');
$('#sdTx').innerHTML = SELH.map((x, i) => `<a href="#p-${x[0]}"${i ? '' : ' class="on"'}><span class="sd-no">${pad(i + 1)}</span><span class="sd-pl">${T(x[3], x[4])} · ${x[5]}</span><h3>${T(x[1], x[2])}</h3><p>${T(x[6], x[7])}</p><span class="sd-v">${T('View project', 'عرض المشروع')}</span></a>`).join('');
$('#sdT').textContent = pad(SELH.length);
/* certification and recognition badges: the same six images, and the same links, as the footer of dao-badran.com */
const ISO = [
  ['img/badges/great-place-to-work.png', 'https://www.greatplacetowork.me/', 'Great Place To Work®', 'Certified, Jun 2024 to Jun 2025, KSA'],
  ['img/badges/sgs-system-certification.webp', 'https://www.sgs.com/en/certified-clients-and-products/certified-client-directory', 'ISO 9001', 'System certification · SGS'],
  ['img/badges/sgs-information-security.webp', 'https://www.sgs.com/en/certified-clients-and-products/certified-client-directory', 'ISO 27001', 'Information security · SGS'],
  ['img/badges/enr.webp', 'https://www.enr.com/toplists/2024-Top-225-International-Design-Firms-1', 'ENR Top 225', 'International Design Firms, 2024'],
  ['img/badges/wa100-2026.png', 'https://www.bdonline.co.uk/wa100', 'WA 100', '2026'],
  ['img/badges/tqcsi-iso-45001.webp', 'https://www.tqcsi.com/certified-organisations/20-year-club', 'ISO 45001', 'Safety certified · TQCSI']];
$('#isoG').innerHTML = ISO.map(x => { const inner = `<img src="${x[0]}" alt="${x[2]}, ${x[3]}" loading="lazy">`; return x[1] ? `<a class="bg6" href="${x[1]}" target="_blank" rel="noopener" title="${x[2]} · ${x[3]}">${inner}</a>` : `<span class="bg6" title="${x[2]} · ${x[3]}">${inner}</span>`; }).join('');
/* the certificates are sized so their row starts at the first letter of the title and ends at its last */
/* every photograph keeps its subject in view whatever the shape of the screen: where a picture has to be cropped to fill its
   space, the crop is moved toward the part of the picture that matters (worked out once per image and kept in img/focus.json) */
let FOCUS = null; const FKEY = src => { try { const u = new URL(src, location.href).pathname; const i = u.indexOf('img/'); return i < 0 ? '' : decodeURIComponent(u.slice(i)); } catch (e) { return ''; } };
function fitImg(im) {
  if (!FOCUS || !im.naturalWidth || im.closest('#hero') || (im.style.objectPosition && !im.dataset.fit)) return;
  const f = FOCUS[FKEY(im.currentSrc || im.src)]; if (!f) return;
  const cs = getComputedStyle(im); if (cs.objectFit !== 'cover') return;
  const W = im.clientWidth, H = im.clientHeight; if (W < 80 || H < 80) return;
  const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s, dx = w - W, dy = h - H;
  const px = dx > 1 ? Math.min(1, Math.max(0, (f[0] * w - W / 2) / dx)) * 100 : 50;
  let py = dy > 1 ? Math.min(1, Math.max(0, (f[1] * h - H / 2) / dy)) * 100 : 50;
  /* never crop a roofline: where open sky sits above the building, keep its top edge in frame */
  if (f[2] && dy > 1) py = Math.min(py, f[2] * .6 * h / dy * 100);
  im.dataset.fit = 1; im.style.objectPosition = px.toFixed(1) + '% ' + py.toFixed(1) + '%';
}
function fitAll() { if (FOCUS) $$('img').forEach(fitImg); }
fetch('img/focus.json').then(r => r.json()).then(j => { FOCUS = j; fitAll(); }).catch(() => {});
{ let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fitAll, 120); });
  document.addEventListener('load', e => { if (e.target && e.target.tagName === 'IMG') fitImg(e.target); }, true);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'attributes') { m.target.tagName === 'IMG' && fitImg(m.target); continue; }
      m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.tagName === 'IMG') fitImg(n); else n.querySelectorAll && n.querySelectorAll('img').forEach(fitImg); }); } })
    .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] }); }
function fitIso() { const w = $('.iso-wrap'), h = $('.iso-h h2'), g = $('#isoG'); if (!w || !h || !g) return;
  if (innerWidth <= 900) { w.style.width = ''; $$('img', g).forEach(m => m.style.height = ''); return; }
  const r = document.createRange(); r.selectNodeContents(h); const tw = Math.ceil(r.getBoundingClientRect().width);
  const ims = $$('img', g); if (ims.some(m => !m.naturalWidth)) return setTimeout(fitIso, 200);
  const gap = Math.max(18, Math.min(40, innerWidth * .024)), ar = ims.reduce((s, m) => s + m.naturalWidth / m.naturalHeight, 0);
  const bh = Math.max(48, Math.min(104, (tw - gap * (ims.length - 1)) / ar));
  ims.forEach(m => m.style.height = bh.toFixed(1) + 'px'); w.style.width = tw + 'px'; }
addEventListener('resize', () => fitIso()); (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(fitIso, 50));
/* recognition logos on Who We Are: the same ten as dao-badran.com/who-we-are, in their own colours, each linking to the body behind it */
const AWL = [['akaa', 'The Aga Khan Award for Architecture', 'https://the.akdn/en/how-we-work/our-agencies/aga-khan-trust-culture/aga-khan-award-architecture'],
  ['jea', 'Jordan Engineers Association', 'https://www.jea.org.jo/'], ['otherways', 'OtherWays Association', 'https://otherways.org/'],
  ['zak', 'ZAK World of Façades', 'https://zakworldoffacades.com/'], ['fae', 'Federation of Arab Engineers', 'https://arabfedeng.org/'],
  ['ipa', 'International Property Awards', 'https://propertyawards.net/'], ['icsc', 'International Council of Shopping Centers', 'https://www.icsc.com/'],
  ['aaa', 'Arab Architects Awards', 'https://www.archdaily.com/tag/arab-architects-awards'], ['retailme', 'Images RetailME', 'https://www.imagesretailme.com/'],
  ['enr2023', 'ENR Top 225 International Design Firms, 2023', 'https://www.enr.com/toplists/2023-Top-225-International-Design-Firms-1']];
if ($('#wbAw')) $('#wbAw').innerHTML = AWL.map(x => `<a href="${x[2]}" target="_blank" rel="noopener" title="${x[1]}"><img src="img/aw/${x[0]}.webp" alt="${x[1]}" loading="lazy"></a>`).join('');
const DKB = { 'img/badges/enr.webp': 'img/badges/enr-dk.webp', 'img/badges/wa100-2026.png': 'img/badges/wa100-2026-dk.webp', 'img/badges/tqcsi-iso-45001.webp': 'img/badges/tqcsi-iso-45001-dk.webp', 'img/badges/sgs-system-certification.webp': 'img/badges/sgs-system-certification-dk.webp' };
if ($('#wbIso')) $('#wbIso').innerHTML = ISO.map(x => `<a href="${x[1]}" target="_blank" rel="noopener" title="${x[2]} · ${x[3]}"><img src="${DKB[x[0]] || x[0]}" alt="${x[2]}, ${x[3]}" loading="lazy"></a>`).join('');
const RBW = [['the-grand-mosque-riyadh', 'img/gm-hq2.webp', 'The Grand Mosque', 'الجامع الكبير'], ['the-justice-palace', 'img/w/the-justice-palace-1.webp', 'Justice Palace', 'قصر العدل'], ['king-abdulaziz-historical-center', 'img/w/king-abdulaziz-historical-center-1.webp', 'King Abdulaziz Historical Center', 'مركز الملك عبدالعزيز التاريخي'], ['amman-city-hall', 'img/w/amman-city-hall-1.webp', 'Amman City Hall', 'مبنى أمانة عمّان']];
const PPJ = [['royal-art-museum', 'img/royal-art-museum-4.webp'], ['jubbah', 'img/jubbah-2.webp'], ['al-rajhi-mosque', 'img/al-rajhi-mosque-3.webp'], ['quba', 'img/quba-2.webp'], ['movenpick-petra', 'img/movenpick-petra-1.webp'], ['az-zal-market', 'img/az-zal-market-3.webp'], ['jeddah-visitor-center', 'img/jeddah-visitor-center-2.webp'], ['durrakah', 'img/durrakah-2.webp']];
const pjcard = x => { const p = PS[x[0]]; return `<a class="pc pj" href="#p-${x[0]}"><img src="${x[1]}" alt="${p.n}" loading="lazy"><span class="t"><b>${pN(p)}</b><span>${pL(p)}</span></span></a>`; };
const mixPJ = (ps, o) => ps.reduce((r, p, i) => (r.push(pcard(p)), i % 3 === 2 && r.push(pjcard(PPJ[(o + i / 3 | 0) % PPJ.length])), r), []).join('');
const hlRow = a => `<li data-img="${a[4]}"><span class="y">${a[0]}</span><h4>${a[1]}</h4><span class="w">${a[2]}</span><span class="ar"></span></li>`;

if ($('#hlRB')) $('#hlRB').innerHTML = AW.filter(a => a[5] || a[0] === '1995').map(hlRow).join('');
const clockRow = o => `<li><span class="c">${o[0]}</span><span class="t"><b data-tz="${o[2]}">--:--</b>${o[3]}</span></li>`;
$$('[data-clocks]').forEach(u => u.innerHTML = OF.map(clockRow).join(''));
const OFAR = { 'Engineering Consultancy': 'استشارات هندسية', 'Planning, Architecture & Engineering': 'تخطيط وعمارة وهندسة' };
const OFP = { Riyadh: ['Royal Art Museum', 'متحف الفنون الملكي'], Amman: ['Amman City Hall', 'مبنى أمانة عمّان'], Baghdad: ['State Grand Mosque', 'جامع الدولة الكبير'], Beirut: ['Beirut Arab University', 'جامعة بيروت العربية'] };
/* offices on the map (Beirut removed), details open in place, the city opens into its key projects */
const OFH = OF.filter(o => o[0] !== 'Beirut');
const OFD = { Riyadh: { a: ['6925 Abu Bakr Al Razi St., P.O. Box 8187, Riyadh 11482, Saudi Arabia', '6925 شارع أبو بكر الرازي، ص.ب 8187، الرياض 11482، المملكة العربية السعودية'], tel: '+966 11 465 2189', fax: '+966 11 464 0081', e: 'dao-saudia@daralomran.com.sa' },
  Amman: { a: ['Amman, Jordan', 'عمّان، الأردن'], e: 'dao-amman@dao-badran.com' }, Baghdad: { a: ['Baghdad, Iraq', 'بغداد، العراق'], e: 'dao-iraq@dao-badran.com' } };
/* key projects per city, [slug, name, Arabic name, longitude, latitude] (approximate positions) */
const CITYP = { Riyadh: { c: [46.655, 24.69], p: [['the-grand-mosque-riyadh', 'Qasr Al Hokm District', 'منطقة قصر الحكم', 46.7134, 24.6312], ['king-abdulaziz-historical-center', 'King Abdulaziz Historical Center', 'مركز الملك عبدالعزيز التاريخي', 46.7109, 24.6478],
    ['royal-art-museum', 'Royal Art Museum', 'متحف الفنون الملكي', 46.728, 24.727], ['bujairi-heritage-quarter', 'Bujairi Heritage Quarter', 'حي البجيري', 46.5752, 24.7346], ['united-nations-world-tourism-office-unwto', 'UNWTO Regional Office', 'مكتب منظمة السياحة العالمية', 46.625, 24.684],
    ['ardara', 'Ardara · KAFD', 'أردارا · المركز المالي', 46.6405, 24.763], ['wadi-hanifa', 'Wadi Hanifa', 'وادي حنيفة', 46.598, 24.648]] },
  Amman: { c: [35.885, 31.962], p: [['amman-city-hall', 'Amman City Hall', 'مبنى أمانة عمّان', 35.9262, 31.9466], ['king-hussein-business-park', 'King Hussein Business Park', 'مجمع الملك الحسين للأعمال', 35.8636, 31.9807],
    ['damac-tower', 'Damac Tower · Abdali', 'برج داماك · العبدلي', 35.912, 31.962], ['al-bashir-hospital', 'Al Bashir Hospital', 'مستشفى البشير', 35.944, 31.938], ['king-hussien-medical-city', 'King Hussein Medical City', 'مدينة الحسين الطبية', 35.836, 31.979]] },
  Baghdad: { c: [44.3661, 33.3152], p: [] } };
const ofDet = o => { const d = OFD[o[0]] || {}, np = (CITYP[o[0]] || { p: [] }).p.length;
  return `<div class="dt"><dl><dt>${T('Services', 'الخدمات')}</dt><dd>${T(o[3], OFAR[o[3]])}</dd>${d.a ? `<dt>${T('Address', 'العنوان')}</dt><dd>${T(d.a[0], d.a[1])}</dd>` : ''}${d.tel ? `<dt>${T('Phone', 'الهاتف')}</dt><dd dir="ltr">${d.tel}</dd>` : ''}${d.fax ? `<dt>${T('Fax', 'الفاكس')}</dt><dd dir="ltr">${d.fax}</dd>` : ''}<dt>${T('Email', 'البريد')}</dt><dd><a href="mailto:${d.e || o[4]}">${d.e || o[4]}</a></dd></dl></div>`; };
$$('[data-cities]').forEach(u => u.innerHTML = OFH.map(o => `<li data-c="${o[0]}"><span class="c">${T(o[0], o[1])}<span class="pjx">${T(...OFP[o[0]])}</span></span><span class="t">${T(o[3], OFAR[o[3]])}</span>${ofDet(o)}</li>`).join(''));
if ($('#tlTr')) $('#tlTr').innerHTML = TL.map(t => `<div class="tl-it"><div class="im rv-img">${t[3] === 'sketch' ? '<div data-sketch style="background:#efe7da;height:100%;padding:16px"></div>' : t[3] === 'q' ? `<div style="height:100%;display:grid;place-items:center;border:1px solid rgba(233,135,0,.4);font-family:var(--serif);font-style:italic;font-size:2.2rem;color:var(--gold);text-align:center;padding:20px">${t[1]}</div>` : `<img src="${t[3]}" alt="" loading="lazy">`}</div><div class="y">${t[0]}</div><h4>${t[1]}</h4><p>${t[2]}</p></div>`).join('');
if ($('#dpW')) $('#dpW').innerHTML = D.map((d, i) => `<section class="dp"><div><div class="no">${pad(i + 1)}</div><h2 data-r="lines">${d.n}</h2><p data-r="fade">${d.d}</p><ul data-r="fade">${d.s.map(x => `<li>${x}</li>`).join('')}</ul><div class="lbl" style="margin-bottom:12px">Related work</div><div class="rel">${d.rel.map(s => arrowLnk('#p-' + s, PS[s].n)).join('')}</div></div><div class="im rv-img" data-r="img"><img src="img/${d.img}.webp" alt="${d.cap}" loading="lazy"></div></section>`).join('');
$('#plates').innerHTML = AW.map(a => `<div class="pl" data-r="fade"><div><div class="y">${a[0]}</div><h3>${a[1]}</h3><p>${a[3]}</p></div><div class="w">${a[2]}</div></div>`).join('');
$('#ofW').innerHTML = OF.map(o => `<div class="of"><h2 data-r="lines">${o[0]}<span class="ar">${o[1]}</span></h2><p>${o[3]}</p><p><a href="mailto:${o[4]}" style="color:var(--bronze)">${o[4]}</a></p><div class="tm"><small>Local time</small><span data-tz="${o[2]}">--:--</span></div></div>`).join('');
const pcard = p => `<a class="pc" href="#people"><img src="${p.img}" alt="${p.n}" loading="lazy"><span class="t"><b>${p.n}</b><span>${p.t.split(' · ')[0]}</span></span></a>`;
if ($('#stW')) $('#stW').innerHTML = ST.map((s, i) => `<section class="stp" data-navw><div class="bg"><img src="img/${s[2]}.webp" alt="" loading="lazy"></div><div class="in"><span class="k">Principle ${['one', 'two', 'three', 'four'][i]}</span><h2>${s[0]}</h2><p>${s[1]}</p></div><span class="ct">${i + 1} / 4</span></section>`).join('');
$('#h3Bg').innerHTML = HON.map(x => `<div>${x[4] ? `<img src="${x[4]}" alt="" loading="lazy">` : ''}</div>`).join('');
$('#h3Aw').innerHTML = HON.map(x => `<div><span class="k"><span class="ln"><span>${T(x[2], x[6][1])}</span></span></span><h3>${T(x[1], x[6][0]).split(' ').reduce((r, w, i, s) => { if (!r.length || r[r.length - 1].length > 14) r.push(w); else r[r.length - 1] += ' ' + w; return r; }, []).map(l => `<span class="ln"><span>${l}</span></span>`).join('')}</h3><p>${T(x[3], x[6][2])}</p></div>`).join('');
$('#h3Tk').innerHTML = HON.map((x, i) => `<span data-i="${i}">${x[0]}</span>`).join('');
$('#h3Yr').innerHTML = [0, 1, 2, 3].map(() => `<span class="dg"><span>${'01234567890'.split('').map(d => `<b>${d}</b>`).join('')}</span></span>`).join('');
const DDIMG = { studio: 'dao-leadership', expertise: 'al-rajhi-mosque-4', 'rasem-badran': 'people/rasem-badran', 'school-of-thought': 'gm-hq2', people: 'people/sami-al-sabbagh', projects: 'al-khandaq-1', awards: 'gm-hq', studios: 'jubbah-1', journal: 'cultural-walk-3', blogs: 'az-zal-market-1', publications: 'royal-art-museum-5' };
$$('#nav .nd').forEach(nd => { const g = GROUPS[nd.dataset.g]; if (g.tabs.length < 2) { nd.classList.add('solo'); return; }
  nd.insertAdjacentHTML('beforeend', `<div class="dd"><div class="dd-in"><div class="dd-l"><small>${g.label}</small>${g.tabs.map(t => `<a href="#${t[0]}" data-t="${t[0]}">${t[1]}</a>`).join('')}</div><div class="dd-p">${g.tabs.map((t, i) => `<img class="${i ? '' : 'on'}" src="img/${DDIMG[t[0]]}.webp" alt="" loading="lazy">`).join('')}</div></div></div>`);
  const ims = $$('.dd-p img', nd); $$('.dd-l a', nd).forEach((a, i) => a.addEventListener('mouseenter', () => ims.forEach((m, k) => m.classList.toggle('on', k === i))));
  $$('.dd a', nd).forEach(a => a.addEventListener('click', () => { nd.classList.add('shut'); a.blur(); })); nd.addEventListener('mouseleave', () => nd.classList.remove('shut')); nd.addEventListener('focusout', () => setTimeout(() => { if (!nd.matches(':hover')) nd.classList.remove('shut'); }, 50)); });
$('#ppTot').textContent = PEOPLE.length;

/* ---------- map ---------- */
let WORK = null, WCAT = {}, WS = {};
const FACTS = {
  'al-rajhi-mosque': { Location: 'Riyadh, Saudi Arabia', Client: 'Confidential', Services: 'Architectural Review · Engineering Design', Area: '8,000 m² built-up', Year: '2025', d: 'A contemporary mosque, designed with Yalin Architects, that re-imagines the dome as a hidden system of interlocking volumes.', d2: 'Its 30 × 30 m main dome rests on four great pillars and concrete cassettes, mass, texture and filtered light take the place of ornament.' },
  'movenpick-petra': { Location: 'Petra, Jordan', Client: 'Levant Hotels & Tourism Company', Services: 'Architectural Design · Engineering Design · Supervision', Area: '16,700 m²', Year: 'Design 1993 · Supervision 1993–95', d: 'A hotel at the gateway to Petra, built in regional stone with timber screens, metalwork and marble.', d2: 'A central atrium ties seven floors of rooms to dining, retail and gathering spaces, local character with contemporary comfort.' },
  'rcjy': { Location: 'Riyadh, Saudi Arabia', Client: 'Royal Commission for Jubail & Yanbu', Services: 'Architectural Design · Engineering Design · Landscape', d: 'A renewal of the grounds around the RCJY facility in Riyadh that respects the heritage of the site.', d2: 'Façades, service buildings, gates and landscape are redesigned with sustainability in mind, and the site is stitched back into the city around it.' },
  'jubba-heritage-site': { Location: 'Jubbah, Ha’il, Saudi Arabia', Client: 'Ha’il Region Development Authority', Services: 'Architecture · Engineering · Infrastructure · Interiors · Landscape · Planning', Area: '17,000 m² built-up', Status: 'On-going', d: 'A tourism destination at the foot of Jubbah’s rock-art cliffs, opening one of Arabia’s great heritage landscapes to visitors.', d2: 'Local materials, guided routes, shaded gathering places and learning spaces protect the terrain and the archaeology.' },
  'azzal-market-2': { Location: 'Riyadh, Saudi Arabia', Client: 'Riyadh Municipality', Services: 'Landscape Architecture · Planning & Urban Design', Area: '38,000 m² built-up', d: 'Riyadh’s historic Az-Zal market reborn as a lively cultural destination that keeps its traditional character.', d2: 'Shaped through workshops with artisans and local stakeholders, with new infrastructure, surroundings and access.' },
  'dabbab-street': { Location: 'Riyadh, Saudi Arabia', Client: 'Riyadh Region Municipality', Services: 'Landscape Architecture', Area: '3 km', Status: 'Under construction', d: 'A busy, car-dominated avenue turned into a green street for people.', d2: 'Trees, seating, cycle lanes and accessible pavements make it welcoming for every age and ability.' },
  'dq-cultural-walk': { Location: 'Diplomatic Quarter, Riyadh', Client: 'DQDA', Services: 'Landscape Architecture · Planning & Urban Design', Area: '2 km', Year: '2019–2021', Status: 'On-going', d: 'The central boulevards of Riyadh’s Diplomatic Quarter re-imagined as a walkable, mixed-use cultural spine.', d2: 'Landscape, façade guidelines and wayfinding bring markets, shops and social spaces to residents and visitors.' },
  'the-grand-mosque-riyadh': { Location: 'Riyadh, Saudi Arabia', Client: 'Riyadh Development Authority', Services: 'Architectural Design · Engineering Design · Supervision', Area: '30,000 m²', Year: 'Design 1984–85 · Supervision 1988–92', Award: 'Aga Khan Award for Architecture, 1995', d: 'The Imam Turki bin Abdullah Grand Mosque, designed to revive the historic heart of Riyadh in the spirit of Najdi architecture.', d2: 'Its prayer hall holds 20,000 worshippers; the complex adds a Quran school, offices, shops and housing.' },
  'the-justice-palace': { Location: 'Riyadh, Saudi Arabia', Client: 'Royal Commission for Riyadh City', Services: 'Architectural Design · Engineering Design · Supervision', Area: '44,000 m² built-up', Year: 'Design 1984–85 · Supervision 1988–92', Award: 'Aga Khan Award for Architecture, 1995', d: 'Qasr Al Hokm, a Riyadh landmark joining the city’s Najdi heritage with modern design.', d2: 'Winner of the 1988 international competition, it set out to revitalise central Riyadh and link its past with its growth.' },
  'wadi-safar-experience-center': { Location: 'Wadi Safar, Diriyah', Client: 'The Diriyah Company', Area: '1,000 m² within an 8,000 m² green core', Award: 'MEED Award · Innovative Design', d: 'A pavilion in a desert oasis that draws on Najdi architecture with a contemporary hand.', d2: 'It introduces the wider Wadi Safar development, golf, equestrian club and hotels, in a single visit.' }
};
const CATAR = { religious: 'المساجد والمشاريع الدينية', culture: 'المشاريع الثقافية', civil: 'المشاريع الحكومية والمدنية', 'urban-planning': 'التخطيط الحضري وتنسيق المواقع', hospitality: 'الفنادق والضيافة', commercial: 'المشاريع التجارية', educational: 'المشاريع التعليمية', healthcare: 'المستشفيات والرعاية الصحية', offices: 'مشاريع المكاتب', 'residential-villas': 'الفلل والقصور', 'residential-housing': 'المجمعات السكنية', 'interior-design': 'التصميم الداخلي', 'city-district-planning': 'تخطيط المدن والأحياء', 'sports-entertainment-sector': 'الرياضة والترفيه' };
const wkP = fetch('img/work.json').then(r => r.json()).then(d => { WORK = d; d.cats.forEach(c => { if (AR && CATAR[c[0]]) c[1] = CATAR[c[0]]; WCAT[c[0]] = c[1]; }); d.p.forEach(p => WS[p.s] = p); }).catch(() => { });
/* project story text lives in its own files: English always, Arabic only in Arabic mode; fetched the first time a project page opens */
let TXP = null; const txLoad = () => TXP || (TXP = wkP.then(() => Promise.all([fetch('img/work-tx.json').then(r => r.json()).catch(() => ({})), AR ? fetch('img/work-ar.json').then(r => r.json()).catch(() => ({})) : {}]))
  .then(([tx, ar]) => { WORK.p.forEach(p => { if (tx[p.s]) p.x = tx[p.s]; if (AR && PAR[p.s] && !p.an) p.an = PAR[p.s][0]; if (ar[p.s]) { p.xa = ar[p.s]; if (!p.an) p.an = ar[p.s].t; } }); }));
const AR_VIEWS = ['home', 'studio', 'expertise', 'rasem-badran', 'school-of-thought', 'people', 'projects', 'project', 'journal', 'blogs', 'publications', 'post', 'contact', 'careers', 'job'];
const ALIAS = { jubbah: 'jubba-heritage-site', 'az-zal-market': 'azzal-market-2', 'ad-dabab-street': 'dabbab-street', 'cultural-walk': 'dq-cultural-walk' };
const wget = s => WS[s] || WS[ALIAS[s]];
let MAPD = null; const mapP = fetch('img/map.json').then(r => r.json()).then(d => MAPD = d).catch(() => { });
const PROJ_PTS = [['Jeddah'], ['Madinah'], ['Doha'], ['Kuwait'], ['Sharjah'], ['Petra'], ['Jubail'], ['Aqaba'], ['Hail'], ['AlUla'], ['Hudaidah'], ['Dammam']];
const LBL = AR ? { Palestine: 'فلسطين', 'Saudi Arabia': 'السعودية', Jordan: 'الأردن', Iraq: 'العراق', Egypt: 'مصر', Syria: 'سوريا', Yemen: 'اليمن', Oman: 'عُمان', Iran: 'إيران', Turkey: 'تركيا', 'United Arab Emirates': 'الإمارات' } : { Palestine: 'Palestine', 'Saudi Arabia': 'Saudi Arabia', Jordan: 'Jordan', Iraq: 'Iraq', Egypt: 'Egypt', Syria: 'Syria', Yemen: 'Yemen', Oman: 'Oman', Iran: 'Iran', Turkey: 'Türkiye', 'United Arab Emirates': 'UAE' };
const PLAR = { Jeddah: 'جدة', Madinah: 'المدينة المنورة', Doha: 'الدوحة', Kuwait: 'الكويت', Sharjah: 'الشارقة', Petra: 'البتراء', Jubail: 'الجبيل', Aqaba: 'العقبة', Hail: 'حائل', AlUla: 'العلا', Hudaidah: 'الحديدة', Dammam: 'الدمام' };
function buildMap(sec) {
  const svg = $('.mapsvg', sec), D = MAPD; if (!D || svg.dataset.ok) return; svg.dataset.ok = 1;
  const NS = 'http://www.w3.org/2000/svg', el = (t, at, p = svg) => { const e = document.createElementNS(NS, t); for (const k in at) e.setAttribute(k, at[k]); p.append(e); return e; };
  const WG = el('g', { class: 'wg' }), gC = el('g', {}, WG), gT = el('g', { class: 'tiles' }, WG), gL = el('g', {}, WG), gA = el('g', {}, WG), gP = el('g', {}, WG), gS = el('g', {}, WG);
  D.c.forEach(c => { el('path', { d: c.d, class: 'ct' + (c.h ? ' h' : ''), 'data-cn': c.n }, gC); if (LBL[c.n]) el('text', { x: c.c[0], y: c.c[1], class: 'cn' }, gL).textContent = LBL[c.n]; });
  const R0 = D.s.Riyadh, A0 = D.s.Amman;
  const arc = (a, b) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], k = .22; return `M${a[0]} ${a[1]} Q${mx - dy * k} ${my + dx * k} ${b[0]} ${b[1]}`; };
  Object.entries(D.p).forEach(([n, q]) => { const from = ['Petra', 'Aqaba'].includes(n) ? A0 : R0; el('path', { d: arc(from, q), class: 'arc', pathLength: 1, style: 'opacity:.55' }, gA); el('circle', { cx: q[0], cy: q[1], r: 9, class: 'pdr' }, gP); el('circle', { cx: q[0], cy: q[1], r: 3.2, class: 'pd' }, gP); el('text', { x: q[0] + 8, y: q[1] + 3, class: 'pn' }, gP).textContent = AR ? (PLAR[n] || n) : n; });
  ['Amman', 'Baghdad'].forEach(n => el('path', { d: arc(R0, D.s[n]), class: 'arc', pathLength: 1, style: 'stroke:#e98700;stroke-width:1.6' }, gA));
  OFH.forEach(o => { const q = D.s[o[0]], g = el('g', { class: 'st', 'data-c': o[0] }, gS); el('circle', { cx: q[0], cy: q[1], r: 7, class: 'r' }, g); el('circle', { cx: q[0], cy: q[1], r: 6, class: 'c' }, g);
    const left = o[0] === 'Beirut' || o[0] === 'Amman'; el('text', { x: q[0] + (left ? -14 : 14), y: q[1] - 4, 'text-anchor': left ? 'end' : 'start' }, g).textContent = T(o[0], o[1]);
    });
  tick();
  /* the map is Web Mercator (fitted to the office positions): a city click zooms the real map in, with street tiles and our projects on it */
  const PK = 34.0925169, PB = -982.36473, PY0 = 1345.1704, PKY = PK * 180 / Math.PI;
  const prj = (lo, la) => [PK * lo + PB, PY0 - PKY * Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360))];
  const unx = x => (x - PB) / PK, uny = y => (PY0 - y) / PKY;
  const cam = { x: 0, y: 0, s: 1 }; let CP = [];
  const apply = () => { WG.setAttribute('transform', `translate(${cam.x.toFixed(2)} ${cam.y.toFixed(2)}) scale(${cam.s.toFixed(4)})`); CP.forEach(f => f()); };
  let foc = null; const LX = 600, LY = 380, OCN = { Riyadh: 'Saudi Arabia', Amman: 'Jordan', Baghdad: 'Iraq', Beirut: 'Lebanon' };
  const CNAR = { 'Saudi Arabia': 'المملكة العربية السعودية', Jordan: 'الأردن', Iraq: 'العراق', Lebanon: 'لبنان' };
  /* blur for the other countries, glow for the chosen one */
  const defs = el('defs', {}); const fk = 'mp' + Math.random().toString(36).slice(2, 7); defs.innerHTML = '<filter id="' + fk + 'b" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3"/></filter><filter id="' + fk + 'g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b"/><feFlood flood-color="#e98700" flood-opacity=".55"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  svg.prepend(defs);
  const CITY = el('g', { class: 'city' });
  const drawCity = n => { CP = []; gsap.killTweensOf(CITY); CITY.innerHTML = ''; if (!n) { gsap.set(CITY, { opacity: 0 }); return; }
    const q = D.s[n], sc = () => [cam.x + q[0] * cam.s, cam.y + q[1] * cam.s], o = OF.find(x => x[0] === n) || [], cn = OCN[n];
    const ring = el('circle', { r: 16, class: 'cr' }, CITY), dot = el('circle', { r: 6, class: 'cd' }, CITY);
    const word = el('text', { class: 'cw', 'text-anchor': 'middle' }, CITY); word.textContent = T(n, o[1] || n);
    const sub = el('text', { class: 'cs', 'text-anchor': 'middle' }, CITY); sub.textContent = T(cn, CNAR[cn]);
    CP.push(() => { const p = sc(); [ring, dot].forEach(k => { k.setAttribute('cx', p[0]); k.setAttribute('cy', p[1]); }); word.setAttribute('x', p[0]); word.setAttribute('y', p[1] - 30); sub.setAttribute('x', p[0]); sub.setAttribute('y', p[1] + 40); });
    CP.forEach(f => f());
    gsap.timeline({ delay: .9 }).fromTo(CITY, { opacity: 0 }, { opacity: 1, duration: .7 }).fromTo([word, sub], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .8, stagger: .1, ease: 'expo.out' }, 0)
      .fromTo(ring, { attr: { r: 6 }, opacity: 1 }, { attr: { r: 30 }, opacity: 0, duration: 1.8, repeat: -1, ease: 'power2.out' }, 0); };
  gsap.set(CITY, { opacity: 0 });
  const focus = n => { foc = n; svg.classList.toggle('foc', !!n); $$('[data-cities]', sec).forEach(u => u.classList.toggle('has-on', !!n)); $$('.st', svg).forEach(s => s.classList.toggle('on', s.dataset.c === n)); $$('[data-cities] li', sec).forEach(l => l.classList.toggle('on', l.dataset.c === n));
    const cp = n && $(`.ct[data-cn="${OCN[n]}"]`, svg); $$('.ct', svg).forEach(p => { p.classList.toggle('lit', p === cp); if (n) p.setAttribute('filter', `url(#${fk}${p === cp ? 'g' : 'b'})`); else p.removeAttribute('filter'); });
    let to = { s: 1, x: 0, y: 0 };
    const bb = cp && cp.getBBox(); if (bb && bb.width) { s = Math.min(2.6, 520 / bb.width, 460 / bb.height); to = { s, x: LX - (bb.x + bb.width / 2) * s, y: LY - (bb.y + bb.height / 2) * s }; }
    drawCity(n);
    gsap.to(cam, { ...to, duration: 1.5, ease: 'expo.inOut', overwrite: true, onUpdate: apply }); };
  sec._focus = focus; sec._cam = cam; sec._apply = apply; sec._foc = () => foc;
  $$('[data-cities] li', sec).forEach(l => l.onclick = e => { if (e.target.closest('a')) return; focus(foc === l.dataset.c ? null : l.dataset.c); });
  $$('.st', svg).forEach(s => s.onclick = () => focus(foc === s.dataset.c ? null : s.dataset.c));
  const tl = gsap.timeline({ paused: !!sec.dataset.pin, scrollTrigger: sec.dataset.pin ? undefined : { trigger: sec, start: 'top 70%' } });
  tl.fromTo($$('.ct', svg), { opacity: 0 }, { opacity: 1, duration: 1.4, stagger: .02, ease: 'power2.out' })
    .fromTo($$('.cn', svg), { opacity: 0 }, { opacity: 1, duration: 1 }, .4)
    .fromTo($$('.st', svg), { opacity: 0 }, { opacity: 1, duration: .9, stagger: .12, ease: 'power2.out' }, .5)
    .to($$('.arc', svg), { strokeDashoffset: 0, duration: 1.6, stagger: .05, ease: 'power2.inOut' }, .8)
    .fromTo($$('.pd,.pdr,.pn', svg), { opacity: 0 }, { opacity: 1, duration: .6, stagger: .02 }, 1.2)
    .fromTo($$('[data-cities] li', sec), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: .8, stagger: .08, ease: 'expo.out' }, .3);
  sec._tl = tl;
  const fit = () => svg.setAttribute('preserveAspectRatio', 'xMidYMid meet'); fit(); addEventListener('resize', fit);
}
function tick() { $$('[data-tz]').forEach(el => { try { el.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: el.dataset.tz }).format(new Date()); } catch (e) { } }); }
tick(); setInterval(tick, 20000);

/* ================= SMOOTH SCROLL ================= */
const lenis = new Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: .9 });
window.__lenis = lenis;
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
lenis.stop();

/* ================= HELPERS ================= */
let SKT = '<svg></svg>';
const sktP = fetch('img/gm-hq.svg').then(r => r.text()).then(t => SKT = t).catch(() => { });
function sketchIn(el) { if (!el.firstElementChild) el.innerHTML = SKT; const p = $$('path', el); p.forEach(x => { x.setAttribute('pathLength', '1'); x.style.strokeDasharray = 1; x.style.strokeDashoffset = 1; }); return p; }
function drawSketch(el, trig, dur = 2.6) { const p = sketchIn(el); gsap.to(p, { strokeDashoffset: 0, duration: 1, ease: 'power1.inOut', stagger: { amount: dur }, scrollTrigger: { trigger: trig || el, start: 'top 85%', toggleActions: 'play none none none' } }); }
function words(el) {
  if (el._w) return el._w;
  const walk = n => [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) return f.append(' '); const m = document.createElement('span'); m.className = 'wm'; m.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.12em;margin-bottom:-.12em'; const s = document.createElement('span'); s.style.display = 'inline-block'; s.textContent = w; m.append(s); f.append(m); }); c.replaceWith(f); }
    else if (c.nodeType === 1) walk(c);
  });
  walk(el); return el._w = $$('.wm>span', el);
}
function chars(el) { const t = el.textContent; if (/[\u0600-\u06FF]/.test(t)) { el.innerHTML = t.split(' ').map(w => `<span class="ch">${w}</span>`).join(' '); return $$('.ch', el); } el.innerHTML = [...t].map(c => c === ' ' ? ' ' : `<span class="ch">${c}</span>`).join(''); return $$('.ch', el); }
function lineDelays(ws) { const tops = [], d = ws.map(w => { const t = Math.round(w.parentNode.offsetTop); let i = tops.indexOf(t); if (i < 0) { tops.push(t); i = tops.length - 1; } return i; }); return i => d[i] * .1 + (i % 7) * .006; }

function reveals(root) {
  $$('[data-r="lines"]', root).forEach(el => { const ws = words(el); gsap.from(ws, { yPercent: 115, duration: 1.5, ease: 'expo.out', delay: lineDelays(ws), scrollTrigger: { trigger: el, start: 'top 90%' } }); });
  $$('[data-r="fade"]', root).forEach(el => gsap.from(el, { y: 40, opacity: 0, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } }));
  $$('[data-r="img"]', root).forEach(el => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%' } });
    tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' });
    const im = el.querySelector('img'); if (im) tl.fromTo(im, { scale: 1.35 }, { scale: el.closest('.bleed,.gal') ? 1.12 : 1, duration: 2.2, ease: 'expo.out' }, .25);
  });
  $$('.ovbg:not(.np)', root).forEach(b => gsap.fromTo(b, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: b.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.ph.ov .ovbg img', root).forEach(im => gsap.fromTo(im, { scale: 1.25 }, { scale: 1, duration: 2.6, ease: 'expo.out' }));
  $$('.selF .im img', root).forEach(im => gsap.fromTo(im, { scale: 1.2, yPercent: -6 }, { scale: 1.02, yPercent: 6, ease: 'none', scrollTrigger: { trigger: im.closest('.selF'), start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.bleed img,.gal .im img', root).forEach(im => gsap.fromTo(im, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('[data-n]', root).forEach(el => { const n = +el.dataset.n, o = { v: 0 }; ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(o, { v: n, duration: 2.2, ease: 'power3.out', onUpdate: () => el.textContent = Math.round(o.v).toLocaleString('en') }) }); el.textContent = '0'; });
  $$('[data-sketch]', root).forEach(el => drawSketch(el, el, 3));
  $$('.lc', root).forEach(buildMap);
}
/* section-to-section: each full-bleed section opens out of a rounded window as it arrives, and the one it covers sinks back */
function sectionFx(root) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const S = $$(':scope > section, :scope > div > section.stp, :scope > div > section.dp', root).filter(s => !s.matches('#hero,.ph,.stp') && s.offsetHeight > innerHeight * .6);
  const app = $('#app'), bgOf = el => { let c = el ? getComputedStyle(el).backgroundColor : ''; return !c || c === 'rgba(0, 0, 0, 0)' || c === 'transparent' ? '#f5f0e9' : c; };
  S.forEach(s => {
    let prev = s.previousElementSibling; while (prev && prev.classList.contains('pin-spacer') === false && prev.offsetHeight === 0) prev = prev.previousElementSibling;
    if (prev && prev.classList.contains('pin-spacer')) prev = prev.firstElementChild;
    const pc = bgOf(prev);
    ScrollTrigger.create({ trigger: s, start: 'top bottom', end: 'top top', onToggle: st => { if (st.isActive) app.style.background = pc; } });
    gsap.fromTo(s, { clipPath: 'inset(9% 6% 0% 6% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.out', immediateRender: false,
      scrollTrigger: { trigger: s, start: 'top 98%', end: 'top 12%', scrub: .6, onLeaveBack: () => gsap.set(s, { clipPath: 'inset(9% 6% 0% 6% round 28px)' }) } });
    const kids = $$(':scope img, :scope canvas', s).slice(0, 1);
    if (kids[0] && !s.matches('#aga,#hon3,#rb,#gmi')) gsap.fromTo(kids[0], { scale: 1.18 }, { scale: 1, ease: 'none', immediateRender: false, scrollTrigger: { trigger: s, start: 'top bottom', end: 'top top', scrub: true } });
  });
  gsap.set(S, { clipPath: 'inset(9% 6% 0% 6% round 28px)' });
}
/* sections: the one being covered dims and drifts back as the next slides over it */
function stackFx(root) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (['studio', 'expertise', 'rasem-badran', 'school-of-thought', 'people', 'journal', 'blogs', 'publications', 'post', 'contact', 'careers', 'job'].includes(root.dataset.v))) return;
  const tops = [...root.children].map(c => c.classList.contains('pin-spacer') ? c.firstElementChild : c).filter(s => s && s.tagName === 'SECTION');
  tops.concat([...$$('.pin-spacer>section', root)]).filter((s, i, arr) => arr.indexOf(s) === i).forEach(s => {
    if (s.offsetHeight < innerHeight * .6 || s.id === 'hero' || s.id === 'rb' || s.id === 'gmi' || s.id === 'exp' || s.id === 'sel' || s.id === 'hon3' || s.id === 'iso' || s.id === 'aga' || s.classList.contains('lc')) return;   /* the hero already fades itself into the next section's colour */
    const pinned = s.parentNode.classList.contains('pin-spacer'), tr = pinned ? s.parentNode : s;
    s.classList.add('vx');
    gsap.fromTo(s, { '--dim': 0 }, { '--dim': .72, ease: 'none', immediateRender: false, scrollTrigger: { trigger: tr, start: 'bottom bottom', end: 'bottom top', scrub: true } });
    if (!pinned) gsap.fromTo(s, { yPercent: 0 }, { yPercent: 30, ease: 'none', immediateRender: false, scrollTrigger: { trigger: s, start: 'bottom bottom', end: 'bottom top', scrub: true } });
  });
}
/* holds: if scrolling stops while a section is mid-animation, ease to the finished (or start) state */
const HOLDS = [], AUTOS = [];
/* auto-play: a pinned section keeps moving forward slowly on its own; scrolling just takes over and goes faster */
function auto(st, secs, o) { const a = Object.assign({ st, secs }, o); AUTOS.push(a); return a; }
let lastIn = 0, autoBack = 0, lastWheel = 0;
['wheel', 'touchmove', 'keydown'].forEach(e => addEventListener(e, () => { lastWheel = performance.now(); }, { passive: true }));
['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, ev => { lastIn = performance.now(); if (e === 'wheel' && ev.deltaY < 0) autoBack = lastIn; }, { passive: true }));
gsap.ticker.add((t, dt) => {
  if (window.__noAuto || menuOpen || busy) return; const now = performance.now(); if (now - lastIn < 1500 || now - autoBack < 4000) return;
  for (const a of AUTOS) { const st = a.st; if (a.off || !st.isActive) continue; const room = st.end - 2 - lenis.scroll; if (room <= 0) { if (a.then) { a.off = 1; a.then(); } continue; }
    const step = Math.min(room, (st.end - st.start) / a.secs * Math.min(dt, 50) / 1000); lenis.scrollTo(lenis.scroll + step, { immediate: true, force: true }); return; }
});
function hold(st, bands) { HOLDS.push({ st, bands }); }
let holdT = 0, holdBusy = false;
function settle() {
  if (holdBusy || menuOpen || window.__noSettle) return;
  if (Math.abs(lenis.velocity || 0) > .25 || performance.now() - lastIn < 380) { clearTimeout(holdT); holdT = setTimeout(settle, 220); return; }
  if (AUTOS.some(a => a.st.isActive)) return;
  for (const h of HOLDS) { const st = h.st; if (!st.isActive || !st.scroller || (h.when && !h.when())) continue; const p = st.progress;
    for (const [a, b] of h.bands) if (p > a + .004 && p < b - .004) { const to = (lenis.direction || 1) > 0 ? b : a, y = st.start + to * (st.end - st.start);
      holdBusy = true; lenis.scrollTo(y, { duration: 1.1, easing: t => 1 - Math.pow(1 - t, 3), onComplete: () => setTimeout(() => holdBusy = false, 120) }); setTimeout(() => holdBusy = false, 1500); return; } }
}
function footerFx() {
  if (document.body.classList.contains('is-home')) return;
  gsap.fromTo('#ft .bg img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#ft', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  gsap.from('#ft .big', { y: 80, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '#ft', start: 'top 55%' } });
}

/* honours hover image */
const hfl = $('#hfl'), hx = gsap.quickTo(hfl, 'x', { duration: .7, ease: 'power3' }), hy = gsap.quickTo(hfl, 'y', { duration: .7, ease: 'power3' });
addEventListener('mousemove', e => { hx(e.clientX + 30); hy(e.clientY - 110); });
document.addEventListener('mouseover', e => { const li = e.target.closest('.hl li,.bl a'); if (li && li.dataset.img) { $('img', hfl).src = li.dataset.img; hfl.style.opacity = 1; hfl.style.transform = 'scale(1)'; } else if (!li) { hfl.style.opacity = 0; hfl.style.transform = 'scale(.85)'; } });

/* ================= VIEW INITS ================= */
let heroPlayed = false, placeWord = () => { };
const V = {};
/* ---------- birds over the home picture: now and then a small flock crosses the sky, passing behind the trees ---------- */
function heroBirds() {
  /* a few birds now and then, drifting slowly across the sky: real wing shapes, unhurried wingbeats and long glides */
  const cv = $('#heroBirds'); if (!cv || cv._on || matchMedia('(prefers-reduced-motion: reduce)').matches) return; cv._on = 1;
  const cx = cv.getContext('2d'); let W = 0, H = 0, R = 1, flocks = [], next = 3, last = 0, vis = true, raf = 0;
  const size = () => { R = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * R; cv.height = H * R; };
  size(); addEventListener('resize', size);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const spawn = () => { const dir = Math.random() < .5 ? 1 : -1, n = Math.round(rnd(1, 4.4)), y0 = rnd(.08, .3) * H, sc = Math.max(.7, Math.min(1.3, W / 1440)), v = rnd(26, 42) * sc;
    const b = []; for (let i = 0; i < n; i++) b.push({ dx: -dir * i * rnd(30, 70) * sc, dy: rnd(-26, 26) * sc, s: rnd(7, 11) * sc * (1 - i * .06), ph: rnd(0, 6.3), f: rnd(4.2, 5.6), glide: rnd(0, 1.5), drift: rnd(0, 6.3) });
    flocks.push({ x: dir > 0 ? -80 : W + 80, y: y0, dir, v, b, t: 0, rise: rnd(-4, 4) }); };
  /* side view of a bird: small body and head, two tapered wings that bend at the wrist */
  const bird = (x, y, s, a, dir) => {
    const up = Math.sin(a), wr = -up * s * .38 - s * .06, tip = -up * s * .95 + s * .1, back = s * .16;
    cx.save(); cx.translate(x, y); cx.scale(dir, 1); cx.beginPath();
    cx.moveTo(-s * .1, 0);
    cx.quadraticCurveTo(-s * .32, wr - s * .04, -s * .52, wr);
    cx.quadraticCurveTo(-s * .8, wr + (tip - wr) * .55 - s * .05, -s * 1.02, tip);
    cx.quadraticCurveTo(-s * .72, wr + (tip - wr) * .35 + back, -s * .48, wr + back * .9);
    cx.quadraticCurveTo(-s * .28, back * .8, -s * .02, back * .55);
    cx.lineTo(s * .02, back * .55);
    cx.quadraticCurveTo(s * .28, back * .8, s * .48, wr + back * .9);
    cx.quadraticCurveTo(s * .72, wr + (tip - wr) * .35 + back, s * 1.02, tip);
    cx.quadraticCurveTo(s * .8, wr + (tip - wr) * .55 - s * .05, s * .52, wr);
    cx.quadraticCurveTo(s * .32, wr - s * .04, s * .1, 0);
    cx.closePath(); cx.fill();
    cx.beginPath(); cx.ellipse(s * .05, s * .07, s * .3, s * .075, 0, 0, Math.PI * 2); cx.fill();
    cx.beginPath(); cx.arc(s * .33, s * .03, s * .065, 0, Math.PI * 2); cx.fill();
    cx.beginPath(); cx.moveTo(-s * .22, s * .06); cx.lineTo(-s * .42, s * .02); cx.lineTo(-s * .42, s * .13); cx.closePath(); cx.fill();
    cx.restore(); };
  const loop = t => { raf = requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (!vis || document.hidden) return; if (!W || cv.clientWidth !== W) size();
    next -= dt; if (next <= 0) { spawn(); next = rnd(14, 26); }
    cx.setTransform(R, 0, 0, R, 0, 0); cx.clearRect(0, 0, W, H); cx.fillStyle = 'rgba(34,29,25,.72)';
    flocks = flocks.filter(F => { F.t += dt; F.x += F.dir * F.v * dt;
      F.b.forEach(B => { B.drift += dt * .5;
        if (B.glide > 0) B.glide -= dt;
        else { B.ph += B.f * dt; if (Math.random() < .006) B.glide = rnd(1.2, 3.2); }
        const a = B.glide > 0 ? .28 + Math.sin(F.t * .8 + B.drift) * .05 : B.ph, bob = B.glide > 0 ? 0 : -Math.cos(B.ph) * B.s * .06;
        bird(F.x + B.dx, F.y + B.dy + F.rise * F.t + Math.sin(F.t * .35 + B.drift) * 6 + bob, B.s, a, F.dir); });
      return F.dir > 0 ? F.x - 400 < W : F.x + 400 > 0; }); };
  new IntersectionObserver(e => vis = e[0].isIntersecting).observe(cv); cv._spawn = spawn;
  raf = requestAnimationFrame(loop);
}
V.home = (el, first) => {
  heroBirds();
  const clamp01 = gsap.utils.clamp(0, 1), seg = (p, a, b) => clamp01((p - a) / (b - a)), eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  /* ---------- 1. hero: intro, then a camera push into the museum's portal, opening onto the statement ---------- */
  const wb = $('#heroWordIn'); if (!wb._c) { wb.innerHTML = [...wb.textContent].map(c => c === ' ' ? ' ' : `<span class="ch">${c}</span>`).join(''); wb._c = $$('.ch', wb); } const ch = wb._c;
  placeWord = () => { };
  placeWord(); document.fonts && document.fonts.ready.then(() => placeWord());
  if (!$('#heroMediaR')) {
    const mr = document.createElement('div'); mr.className = 'hero-media hero-r'; mr.id = 'heroMediaR'; mr.innerHTML = $('#heroMedia img').outerHTML.replace('class="hb"', 'class="hb"');
    const fr = document.createElement('div'); fr.className = 'hero-fgw hero-r'; fr.id = 'heroFgWR'; fr.innerHTML = $('#heroFg').outerHTML.replace('id="heroFg"', 'id="heroFgR"');
    $('#heroFgW').after(mr); mr.after(fr);
  }
  /* frame the photo for each screen: it always fills the screen, and the crop is chosen so the whole building
     (roughly x 7-81%, y 40-97% of the photo) stays in view, with the sky above it for the title */
  const heroFit = () => {
    const W = $('#hero').clientWidth || innerWidth, H = $('#hero').clientHeight || innerHeight, s = Math.max(W / 2400, H / 1350), iw = 2400 * s, ih = 1350 * s, ox = iw - W, oy = ih - H;
    /* always show the base of the building, the walkway and the people; then lift (and if needed shrink) the title so it sits in the sky above the building */
    const ty = oy > 0 ? Math.min(oy, Math.max(0, .985 * ih - H)) / oy * 100 : 50;
    const sig = $('#heroWordB'); if (sig) { const t0 = oy > 0 ? ty / 100 * oy : 0, btop = .40 * ih - t0 - 18, h0 = sig.offsetHeight, top = Math.max(86, Math.min(H * .14, btop - h0));
      sig.style.top = top + 'px'; gsap.set(sig, { transformOrigin: '50% 0%', scale: Math.max(.62, Math.min(1, (btop - top) / h0)) }); }
    const sub = (.81 - .07) * iw, tx = ox > 0 ? (sub <= W ? Math.min(ox, Math.max(0, .44 * iw - W / 2)) : Math.min(ox, Math.max(0, .55 * iw - W / 2))) / ox * 100 : 50;
    $$('#heroMedia img,#heroFg').forEach(im => im.style.objectPosition = `${tx.toFixed(1)}% ${ty.toFixed(1)}%`);
  };
  heroFit(); addEventListener('resize', heroFit); document.fonts && document.fonts.ready.then(heroFit);
  const intro = gsap.timeline({ paused: true });
  intro.fromTo('#heroMedia img,#heroMediaR img', { scale: 1.25 }, { scale: 1, duration: 2.6, ease: 'expo.out' }, 0)
    .fromTo('#heroFg,#heroFgR', { scale: 1.25 }, { scale: 1, duration: 2.6, ease: 'expo.out' }, 0)
    .fromTo('.hero-sig .sa', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.4, ease: 'expo.out' }, .3)
    .fromTo('.hero-sig .sg-rule', { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'expo.inOut' }, .45)
    .fromTo(ch, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.5, stagger: .045, ease: 'expo.out' }, .65)
    .fromTo('.hero-sig .sr', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1.4, ease: 'expo.out' }, 1.1)
    .fromTo('#heroH .ln>span', { yPercent: 110 }, { yPercent: 0, duration: 1.5, stagger: .12, ease: 'expo.out' }, .7)
    .fromTo('#heroR', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.4, ease: 'expo.out' }, 1);
  el._intro = intro;
  const sw = $('#stmt')._s || ($('#stmt')._s = (() => { const t = $('#stmt').textContent; $('#stmt').innerHTML = t.split(' ').map(w => `<span class="w">${w}</span>`).join(' '); return $$('#stmt .w'); })());
  /* the building parts: the image splits along the gap between the two stone blocks and the halves slide away like doors,
     opening onto the interior behind */
  const scr = (u, v) => { const W = $('#hero').clientWidth || innerWidth, H = innerHeight, s = Math.max(W / 2400, H / 1350), w = 2400 * s, h = 1350 * s; return [(W - w) / 2 + u * w, (H - h) * .28 + v * h]; };
  const L = ['#heroMedia', '#heroFgW'], R = ['#heroMediaR', '#heroFgWR'];
  const HK = 2.1 / 1.7;
  const heroUp = p => {
    /* the building softly fades away and the interior appears in its place */
    const z = eio(seg(p, .14, .46)), push = 1 + .1 * eio(seg(p, 0, .46));
    L.forEach(s => gsap.set(s, { clipPath: 'none', x: 0, filter: 'none', transformOrigin: '50% 60%', scale: push }));
    gsap.set('#heroMedia', { opacity: 1 - z }); gsap.set('#heroFgW', { opacity: p > .14 ? 0 : 1 });
    R.forEach(s => gsap.set(s, { opacity: 0 }));
    gsap.set('#heroNext', { opacity: z });
    gsap.set('#heroNext img', { transformOrigin: '50% 55%', scale: 1.1 - .1 * z });
    gsap.set('#heroWordB', { y: -innerHeight * .08 * seg(p, 0, .16), opacity: 1 - seg(p, .02, .14) });
    gsap.set('#heroTxt,.hero-scroll', { opacity: 1 - seg(p, 0, .08), y: -40 * seg(p, 0, .08) });
    const ti = seg(p, .44, .52); $('#heroIn').style.visibility = p > .43 ? 'visible' : 'hidden';
    gsap.set('#heroIn .hi-card', { opacity: ti, y: 24 * (1 - ti) }); gsap.set('#heroVeil', { opacity: seg(p, .36, .5) });
    const f = seg(p, .48, .8) * sw.length; sw.forEach((w, k) => w.style.opacity = .18 + .82 * clamp01(f - k));
    /* hand-over to Rasem Badran: the words drift up and away, the room softly dims into the warm brown of the next section,
       so when it scrolls in there is no edge between the two */
    const o = eio(seg(p, .98, HK));
    gsap.set('#heroIn .hi-card', { opacity: ti * (1 - seg(p, .98, 1.1)), y: 24 * (1 - ti) - 50 * o });
    gsap.set('#heroNext img', { scale: 1.1 - .1 * z + .06 * o, filter: `blur(${(6 * o).toFixed(2)}px)` });
    gsap.set('#heroOut', { opacity: o });
  };
  const heroST = ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: '+=210%', pin: true, scrub: true, onUpdate: s => heroUp(s.progress * HK), onRefresh: s => heroUp(s.progress * HK) });
  heroUp(0); hold(heroST, [[.02 / HK, .52 / HK], [.52 / HK, .8 / HK], [.98 / HK, 1]]);
  /* ---------- 2. Rasem Badran: the portrait and the words arrive together as the section comes in, nothing waits on an empty screen ---------- */
  { const sk = $('#rb [data-skg]'); if (!sk.firstElementChild) sk.innerHTML = SKT; const ps = $$('path', sk); ps.forEach(x => { x.setAttribute('pathLength', '1'); x.style.strokeDasharray = 1; x.style.strokeDashoffset = 1; });
    gsap.timeline({ scrollTrigger: { trigger: '#rb', start: 'top 85%' } })
      .fromTo('.rb-ph', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.6, ease: 'expo.out' }, 0)
      .fromTo('.rb-name .ln>span', { yPercent: 110 }, { yPercent: 0, stagger: .1, duration: 1.2, ease: 'expo.out' }, .1)
      .fromTo('.rb-l,.rb-st,.rb-p,.rb-c li,.rb-a', { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: .06, duration: 1, ease: 'expo.out' }, .3);
    /* the building behind him draws itself with the scroll: it starts as the section comes in and finishes while the page rests on him */
    const order = ps.map(p => { let b; try { b = p.getBBox(); } catch (e) { b = { x: 0, y: 0, height: 0 }; } return [p, b.y + b.height + b.x * .35]; }).sort((p, q) => q[1] - p[1]).map(x => x[0]);   /* ground first, then up the building */
    gsap.timeline({ scrollTrigger: { trigger: '#rb', start: 'top 20%', end: 'top -55%', scrub: .8 } })
      .fromTo(order, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', stagger: { amount: .85 }, duration: .15 }, 0);
    /* Rasem's page rests, then fades away while the winning project comes up in its place, the same hand-over as the first two screens;
       the page then rests on the winning project before anything moves on */
    const rbPin = ScrollTrigger.create({ trigger: '#rb', start: 'top top', end: '+=245%', pin: true }); el._rbPin = rbPin;
    gsap.timeline({ scrollTrigger: { start: () => rbPin.start + innerHeight * .55, end: () => rbPin.start + innerHeight * 1.65, scrub: .6 } })
      .fromTo('#rb .rb-dk', { opacity: 0 }, { opacity: 1, duration: .6, ease: 'power1.in' }, 0)
      .fromTo('#rb .rb-in, #rb .rb-ph', { y: 0 }, { y: -40, duration: .6, ease: 'power1.in' }, 0)
      .fromTo('#gmi', { opacity: 0 }, { opacity: 1, duration: .55, ease: 'power1.out' }, .4)
      .fromTo('#gmi .gmi-ph img', { scale: 1.1 }, { scale: 1, duration: .6, ease: 'power2.out' }, .4)
      .fromTo('#gmi .gmi-t > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .04, ease: 'power2.out' }, .52)
      .fromTo('#gmi .gmi-f > div', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .3, stagger: .03, ease: 'power2.out' }, .66)
      .fromTo('#gmi figcaption', { opacity: 0 }, { opacity: 1, duration: .3 }, .7);

    gsap.fromTo('.rb-ph img', { yPercent: 4 }, { yPercent: -3, ease: 'none', scrollTrigger: { trigger: '#rb', start: 'top bottom', end: 'bottom top', scrub: true } }); }
  /* ---------- 3. Qasr Al Hokm: model → walkthrough → aerial → dive into the riwaq → arch + award ---------- */
  const caps = $$('#agCap>div'), stg = $$('#agStage>div'), bars = $$('#agStage i'), subs = $$('#agSub>div');
  let cur = -1, sc = -1;
  const edges = [0, .07, .17, .3, .41, .78];
  /* pacing: each phase gets its own share of the scroll (weights), so the model, the whole building in its city
     and the aerial over old Riyadh can be taken in. agMap turns scroll progress into story progress; agInv goes back. */
  const PH = [[0, 0], [.07, 1.1], [.17, 1.1], [.3, 1.3], [.37, 1.3], [.4, 1.7], [.416, .35], [.55, 1.6], [.642, 1.9], [.685, 1.0], [.78, 1.9], [.86, .9], [1, .5]];
  const KN = (() => { const tot = PH.reduce((a, p) => a + p[1], 0); let acc = 0; return PH.map(([p, w]) => (acc += w, [acc / tot, p])); })(); KN[0] = [0, 0];
  const pw = (x, i, o) => { for (let k = 1; k < KN.length; k++) if (x <= KN[k][i] || k === KN.length - 1) { const a = KN[k - 1], b = KN[k]; return a[o] + (b[o] - a[o]) * clamp01((x - a[i]) / (b[i] - a[i] || 1)); } return x; };
  const agMap = s => pw(s, 0, 1), agInv = p => pw(p, 1, 0);
  const agTl = gsap.timeline({ scrollTrigger: { trigger: '#aga', start: 'top top', end: '+=1400%', pin: true, scrub: true,
    onUpdate: s => {
      const p = agMap(s.progress), k = p < .07 ? 0 : p < .17 ? 1 : p < .3 ? 2 : p < .41 ? 3 : 4;
      if (k !== cur) { cur = k; caps.forEach((c, i) => c.classList.toggle('on', i === k)); stg.forEach((c, i) => c.classList.toggle('on', i === k)); }
      bars.forEach((b, i) => b.style.transform = `scaleX(${clamp01((p - edges[i]) / (edges[i + 1] - edges[i]))})`);
      $('#agLegend').style.opacity = clamp01((p - .2) / .03) * (1 - clamp01((p - .32) / .04));
      $('.ag-coord').style.opacity = 1 - clamp01((p - .18) / .04);
      const u = (p - .416) / .364, j = p < .425 || p > .775 ? -1 : u < .37 ? 0 : u < .63 ? 1 : u < .75 ? 2 : 3;
      if (j !== sc) { sc = j; subs.forEach((d, i) => d.classList.toggle('on', i === j)); }
      $('#agLScrim').style.opacity = clamp01((p - .335) / .03) * (1 - clamp01((p - .396) / .006));
      $('#agScrim').style.opacity = clamp01((p - .42) / .01) * (1 - clamp01((p - .77) / .01));
    } } });
  const TA = p => agInv(p);
  agTl.to({}, { duration: 1 })
    .to('#agL', { opacity: 0, y: -20, duration: TA(.403) - TA(.398) }, TA(.398))
    .to('#agStage', { opacity: .35, duration: TA(.403) - TA(.398) }, TA(.398))
    .to('#agStage', { opacity: 0, duration: TA(.79) - TA(.77) }, TA(.77))
    .fromTo('#aga .ag-dk', { opacity: 0 }, { opacity: 1, duration: TA(1) - TA(.9), ease: 'power1.inOut' }, TA(.9));
  const st = agTl.scrollTrigger; el._agST = st;
  /* ---------- the winning project: the walkthrough sits in the page all the time. Taking it glides calmly down into it and it starts
     playing at once; not taking it, the page dissolves into the warm ground and comes back up on the disciplines ---------- */
  { const ag = $('#aga'), sk = $('#agSkip'), pp = $('#agPP'), ctl = $('#agCtl'), veil = $('#veil');
    let chosen = false; const setChosen = v => { chosen = v; el._agChosen = v; ag.classList.toggle('ag-hush', !v); }; setChosen(false);
    const sp = e => e.parentNode.classList.contains('pin-spacer') ? e.parentNode : e, topOf = e => sp(e).getBoundingClientRect().top + lenis.scroll;
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const dissolve = (y, din = .6) => { if (veil._busy) return; veil._busy = 1; holdBusy = true; lenis.stop();
      gsap.to(veil, { opacity: 1, duration: din, ease: 'power2.in', onComplete: () => { lenis.start(); lenis.scrollTo(y, { immediate: true, force: true }); ScrollTrigger.update();
        gsap.to(veil, { opacity: 0, duration: .9, delay: .1, ease: 'power2.out', onComplete: () => { veil._busy = 0; holdBusy = false; } }); } }); };
    const skipToExp = () => { setChosen(false); A.off = 1; setPP(); dissolve(topOf($('#exp'))); };
    /* after the tour: the last view has already settled into the warm ground; the page glides on to the disciplines */
    const glideToExp = () => { holdBusy = true; lenis.scrollTo(topOf($('#exp')), { duration: 2.2, easing: ease, onComplete: () => { holdBusy = false; } }); };
    const A = auto(st, 39, { off: 1, then: () => { pp.classList.add('idle'); glideToExp(); setTimeout(() => setChosen(false), 2400); } });
    const setPP = () => { pp.classList.toggle('off', !!A.off); pp.setAttribute('aria-label', A.off ? T('Play the walkthrough', 'تشغيل الجولة') : T('Pause the walkthrough', 'إيقاف الجولة مؤقتاً')); };
    const play = () => { pp.classList.remove('idle'); A.off = 0; A.then && (A.done = 0); setPP(); };
    const go = () => { setChosen(true); A.off = 1; holdBusy = true; lenis.start();
      lenis.scrollTo(st.start + 2, { duration: 2.4, easing: ease, onComplete: () => { holdBusy = false; lastIn = 0; play(); } }); };
    el._agGo = go; el._agOn = () => {};
    pp.onclick = () => { if (A.off) { lastIn = 0; play(); } else { A.off = 1; setPP(); } };
    $('#gmiGo').onclick = go;
    $('#gmiSkip').onclick = skipToExp; sk.onclick = skipToExp;
    ScrollTrigger.create({ trigger: ag, start: 'top top', end: () => '+=' + (st.end - st.start), onToggle: s => ctl.classList.toggle('on', s.isActive),
      onEnter: () => { if (chosen && A.off && !pp.classList.contains('off')) play(); } });
    /* a wall around the walkthrough: unless it was chosen, the page is never allowed to rest inside it. Whatever moves the page there
       (wheel, trackpad glide, keys, the scroll bar), the page dissolves past it in the direction of travel. Only menu links and the
       page's own glides pass through. */
    let lastY = lenis.scroll; const tok = el._wallTok = {};
    const wall = () => { if (tok !== el._wallTok || !document.body.contains(ag)) return; if (!ag.closest('.view').classList.contains('on')) { lastY = lenis.scroll; return; }
      const y = lenis.scroll, dir = y > lastY ? 1 : y < lastY ? -1 : (lenis.direction || 1); lastY = y;
      if (chosen || holdBusy || veil._busy || performance.now() < (window.__navT || 0)) return;
      const a0 = el._rbPin.end + 4, a1 = st.end + innerHeight * .95;
      if (y > a0 && y < a1) dissolve(dir > 0 ? topOf($('#exp')) : el._rbPin.end - 2, .3); };
    lenis.on('scroll', wall);
    /* this pin sits above the walkthrough but is made after it, so put the triggers back in page order before measuring */
    { const idx = new Map(ScrollTrigger.getAll().map((s, i) => [s, i]));
      ScrollTrigger.sort((x, y) => { const a = x.trigger, b = y.trigger; if (!a || !b || a === b || !a.compareDocumentPosition) return idx.get(x) - idx.get(y);
        const c = a.compareDocumentPosition(b); return c & 16 || (c & 4 && !(c & 8)) ? -1 : c & 8 || c & 2 ? 1 : idx.get(x) - idx.get(y); }); }
    ScrollTrigger.refresh(); }
  /* the cut into the hall and the dive into the riwaq play through on one gesture; everything else follows the scroll */
  HOLDS.push({ st, bands: [[TA(.395), TA(.418)], [TA(.775), 1]], when: () => el._agChosen });   /* only when the walkthrough was chosen */
  const att = () => { if (!window.AGA) return; AGA.map = agMap; window.__agInv = agInv; if (!AGA.ok) $('#agFallback').style.display = 'block'; AGA.attach(st); };
  window.AGA ? att() : addEventListener('aga:ready', att, { once: true });
  /* ---------- 4. seven disciplines: pinned; each scroll step moves to the next discipline and the page rests on it ---------- */
  { const N = DX.length, st0 = $$('#dx2St img'), tx = $$('#dx2Tx>div'), cp = $$('#dx2Cap span'), nb = $$('#dx2Nav button'); let k0 = -1;
    const show = k => { if (k === k0) return; k0 = k; [st0, tx, cp].forEach(g => g.forEach((e, i) => e.classList.toggle('on', i === k))); nb.forEach((b, i) => { b.classList.toggle('on', i === k); b.classList.toggle('past', i < k); b.style.setProperty('--dur', '900ms'); }); };
    const pin = ScrollTrigger.create({ trigger: '#exp', start: 'top top', end: () => '+=' + innerHeight * .75 * (N - 1), pin: true, anticipatePin: 1,
      onUpdate: s => show(Math.round(s.progress * (N - 1))) });
    nb.forEach((b, i) => b.addEventListener('click', () => { const y = pin.start + (pin.end - pin.start) * i / (N - 1); window.__lenis ? __lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: 'smooth' }); }));
    show(0);
    { const ep = $('#exp').parentNode.classList.contains('pin-spacer') ? $('#exp').parentNode : $('#exp');
      gsap.fromTo('#exp .ex-tp', { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: { trigger: ep, start: 'top 35%', end: 'top top', scrub: true } }); }
    gsap.fromTo('.dx2-top>*,.dx2-nav', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '#exp', start: 'top 70%' } }); }
  /* ---------- 5. places that endure: each project is first drawn in pen on the warm ground, then the built place comes up
     through the drawing from one side; one unit of scroll per project, and the page rests on each finished one ---------- */
  { const pj = $$('#sdM .sd-pj'), N = pj.length, im = pj.map(p => $('img', p)), tx = $$('#sdTx > a'), SK = [], drawn = [];
    const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, sg = (v, a, b) => clamp((v - a) / (b - a)), ez = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    let cur = -1, P = 0;
    /* the first drawing is made while the section is still arriving, so the page never waits on an empty ground */
    const PRE = .48, draw = p => drawX(PRE + p * (N - PRE));
    const drawX = x => { P = (x - PRE) / (N - PRE);
      for (let i = 0; i < N; i++) { const u = x - i, vis = u < -.02 ? 0 : u < 1 ? 1 : (i === N - 1 ? 1 : 1 - sg(u, 1, 1.14));
        pj[i].style.opacity = vis.toFixed(3); if (vis <= 0) continue;
        const d = ez(sg(u, .02, .48)), ph = ez(sg(u, .45, .82));
        if (SK[i] && Math.abs(drawn[i] - d) > .0015) { drawn[i] = d; for (const e of SK[i]) { const v = Math.round((1 - clamp((d - e.__s) / .22)) * 400) / 400; if (v !== e.__v) { e.__v = v; e.style.strokeDashoffset = v; } } }
        const av = (ph * 122 - 22).toFixed(1); if (im[i].__a !== av) { im[i].__a = av; im[i].style.setProperty('--a', av + '%'); im[i].style.transform = `scale(${(1.06 - .06 * ph).toFixed(3)})`; }
        const sv = pj[i].querySelector('svg'); if (sv) sv.style.opacity = (1 - .65 * sg(u, .7, .95)).toFixed(3); }
      const c = Math.min(N - 1, Math.max(0, Math.floor(x + .02)));
      if (c !== cur) { cur = c; tx.forEach((t, k) => t.classList.toggle('on', k === c)); $('#sdN').textContent = pad(c + 1); }
      const u = x - c; $('#sdA').classList.toggle('on', u < .5); $('#sdB').classList.toggle('on', u >= .5);
      $('#sdBar').style.transform = `scaleX(${(Math.max(0, x) / N).toFixed(4)})`; };
    /* the pen sketches: setting-out lines go down first, then the building, then the shading */
    SELH.forEach((x, i) => fetch(`img/sk/sel-${x[0]}.svg`).then(r => r.text()).then(t => { if (!document.body.contains(pj[i])) return;
      pj[i].insertAdjacentHTML('afterbegin', t); const sv = pj[i].querySelector('svg'); sv.setAttribute('preserveAspectRatio', 'xMidYMid slice'); sv.setAttribute('aria-hidden', 'true');
      const ps = [...sv.querySelectorAll('path')], n = ps.length;
      ps.forEach((e, k) => { e.setAttribute('pathLength', '1'); e.style.strokeDasharray = '1'; e.style.strokeDashoffset = '1'; e.__s = k / n * .78; });
      SK[i] = ps; drawn[i] = -1; draw(P); }).catch(() => {}));
    const st = ScrollTrigger.create({ trigger: '#sel', start: 'top top', end: () => '+=' + innerHeight * .9 * N, pin: true, scrub: .4,
      onUpdate: s => draw(s.progress), onRefresh: s => draw(s.progress) });
    { const sp3 = $('#sel').parentNode.classList.contains('pin-spacer') ? $('#sel').parentNode : $('#sel');
      ScrollTrigger.create({ trigger: sp3, start: 'top 55%', end: 'top top', onUpdate: s => { if (st.progress <= 0) drawX(s.progress * PRE); } }); }
    drawX(0);
    /* rest on each finished project: stopping between two lets the page finish the drawing and the photograph */
    gsap.fromTo('#sel .sd-hd>*, #sel .sd-wk, #sel .sd-st', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '#sel', start: 'top 70%' } });
    /* in: the disciplines melt into the warm ground as Selected work rises over them, so the two meet without an edge */
    { const sp2 = $('#sel').parentNode.classList.contains('pin-spacer') ? $('#sel').parentNode : $('#sel');
      gsap.fromTo('#exp .ex-dk', { opacity: 0 }, { opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: sp2, start: 'top bottom', end: 'top 50%', scrub: true } });
      gsap.fromTo('#exp > *:not(.ex-dk):not(.ex-tp)', { y: 0 }, { y: () => -innerHeight * .1, ease: 'none', immediateRender: false, scrollTrigger: { trigger: sp2, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true } }); }
  }
  /* ---------- 6. five decades: the year counts up continuously, then holds on each honour ---------- */
  { const N = HON.length, bgs = $$('#h3Bg>div'), aws = $$('#h3Aw>div'), tks = $$('#h3Tk span'), dg = $$('#h3Yr .dg>span'); let ci = -1;
    const yrs = HON.map(x => +x[0]);
    const lastD = [-1, -1, -1, -1]; const setV = v => { const n = Math.round(v); for (let k = 0; k < 4; k++) { const d = Math.floor(n / 10 ** (3 - k)) % 10; if (d === lastD[k]) continue; const wrap = lastD[k] === 9 && d === 0; lastD[k] = d;
      gsap.to(dg[k], { yPercent: -(wrap ? 10 : d) * (100 / 11), duration: .45, ease: 'power3.out', overwrite: true, onComplete: wrap ? () => gsap.set(dg[k], { yPercent: 0 }) : null }); } };
    function show(i) { if (i === ci) return; const prev = ci; ci = i; const dir = i > prev ? 1 : -1;
      bgs.forEach((b, k) => gsap.to(b, { opacity: k === i ? 1 : 0, scale: k === i ? 1 : 1.08, duration: 1.4, ease: 'power2.out', overwrite: true }));
      if (prev >= 0) gsap.to($$('.ln>span', aws[prev]), { yPercent: -110 * dir, duration: .45, ease: 'power3.in', stagger: .03, overwrite: true }), gsap.to($('p', aws[prev]), { opacity: 0, duration: .3, overwrite: true });
      if (prev >= 0) gsap.to(aws[prev], { autoAlpha: 0, duration: .22, ease: 'power1.in', overwrite: true }); gsap.set(aws[i], { autoAlpha: 1, overwrite: true });
      gsap.fromTo($$('.ln>span', aws[i]), { yPercent: 110 * dir }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: .05, delay: prev >= 0 ? .28 : .15, overwrite: true });
      gsap.fromTo($('p', aws[i]), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, delay: .35, overwrite: true });
      { const c = HON[i], cn = T(c[5][0], c[6][3]), cc = T(c[5][1], c[6][4]), cr = $('#h3Cr'); cr.innerHTML = `<span class="cr"><b>${cn}</b>${cc ? `<span>${cc}</span>` : ''}</span>`; gsap.fromTo(cr, { opacity: 0 }, { opacity: 1, duration: .8, delay: .3, overwrite: true }); }
      tks.forEach((t, k) => t.classList.toggle('on', k === i)); $('#h3Ix').textContent = `${pad(i + 1)} / ${pad(N)}`; }
    aws.forEach(w => gsap.set($$('.ln>span', w), { yPercent: 110 })); gsap.set($$('#h3Aw p'), { opacity: 0 }); gsap.set(aws, { autoAlpha: 0 });
    const upd = p => { const t = p * N, i = Math.min(N - 1, Math.floor(t)), f = eio(clamp01((t - i) / .4)), from = i ? yrs[i - 1] : 1979;
      setV(from + (yrs[i] - from) * f); $('#h3Pr').style.transform = `scaleX(${p})`; show(f > .7 || i === 0 ? i : Math.max(0, i - 1)); };
    const st = ScrollTrigger.create({ trigger: '#hon3', start: 'top top', end: '+=' + N * 30 + '%', pin: true, scrub: true, onUpdate: s => upd(s.progress) });
    upd(0);
    tks.forEach((t, k) => t.onclick = () => lenis.scrollTo(st.start + (k + .6) / N * (st.end - st.start), { duration: 1.6 }));
    gsap.fromTo('.h3-top>*', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '#hon3', start: 'top 60%' } }); }
  /* ---------- 7. ISO certificates ---------- */
  gsap.fromTo('.iso-h>*,.iso .is', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.iso', start: 'top 65%' } });
  { const st = ScrollTrigger.create({ trigger: '.iso', start: 'top top', end: '+=60%', pin: true });
  }
  gsap.fromTo('.iso-bg img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.iso', start: 'top bottom', end: 'bottom top', scrub: true } });
  /* ---------- 8. studios map: draws while you're there, pauses, then dives into Riyadh and opens the final image ---------- */
  { const lc = $('.view[data-v=home] .lc'); lc.dataset.pin = 1; { const sv = $('.mapsvg', lc); sv.innerHTML = ''; delete sv.dataset.ok; } buildMap(lc);
    const ft = $('#ft'), gate = $('#lcGate'), ring = $('#lcRing'); $('#lcGateImg').src = $('#ftImg').src; ft.classList.add('hid');
    const dot = () => { const c = $('.st[data-c="Riyadh"] circle.c', lc); if (!c) return [innerWidth / 2, innerHeight / 2]; const b = c.getBoundingClientRect(), r = lc.getBoundingClientRect(); return [b.left + b.width / 2 - r.left, b.top + b.height / 2 - r.top]; };
    let zoomed = false;
    /* the map draws itself while the section is still rising into view, so it is whole the moment it arrives; the pin is only the dive into Riyadh */
    const upd = p => {
      const z = seg(p, .12, 1); if (z > 0 && lc._foc && lc._foc()) lc._focus(null); if (z > 0 || zoomed) { zoomed = z > 0; const q = MAPD.s.Riyadh, s = 1 + 5 * eio(z); Object.assign(lc._cam, { s, x: q[0] * (1 - s), y: q[1] * (1 - s) }); lc._apply(); }
      const [x, y] = dot(), R = Math.hypot(innerWidth, innerHeight), g = eio(seg(p, .3, 1));
      gate.style.clipPath = `circle(${(g * R).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
      gsap.set(ring, { left: x, top: y, opacity: seg(p, .14, .2) * (1 - seg(p, .3, .4)), scale: 1 + 40 * eio(seg(p, .18, .6)) });
      gsap.set('.lc-in,.lc-key', { opacity: 1 - seg(p, .12, .3) }); };
    const st = ScrollTrigger.create({ trigger: lc, start: 'top top', end: '+=70%', pin: true, scrub: true, onUpdate: s => upd(s.progress),
      /* the footer sits exactly over the opened picture only once the pin has ended, so it is shown then and not before */
      onLeave: () => { upd(1); ft.classList.remove('hid'); gsap.set('#ft .big,#ft .g,#ft .bot', { clearProps: 'transform,opacity' }); },
      onEnterBack: () => ft.classList.add('hid') });
    ScrollTrigger.create({ trigger: lc, start: () => st.start - innerHeight * .9, end: () => st.start - innerHeight * .15, scrub: true, onUpdate: s => lc._tl.progress(s.progress),
      onLeave: () => lc._tl.progress(1), onLeaveBack: () => lc._tl.progress(0) });
    lc._tl.progress(0);
    upd(0); }
  /* ---------- passages: as each section arrives, the one before goes quietly into the warm ground, the page rests on that ground for a
     moment, and the new section comes up out of it. Every section stands on the same colour, so there is never an edge to see ---------- */
  { const sp = e => e && (e.parentNode.classList.contains('pin-spacer') ? e.parentNode : e);
    const pass = (outDk, nextEl, inEls, r) => { const n = sp(nextEl); if (!n) return; r = r || ['top 45%', 'top 50%', 'top 2%'];
      if (outDk) gsap.fromTo(outDk, { opacity: 0 }, { opacity: 1, ease: 'power1.in', immediateRender: false, scrollTrigger: { trigger: n, start: 'top bottom', end: r[0], scrub: true } });
      if (inEls) gsap.fromTo(inEls, { opacity: 0, y: 36 }, { opacity: 1, y: 0, ease: 'power2.out', scrollTrigger: { trigger: n, start: r[1], end: r[2], scrub: true } }); };
    pass('#gmi .gmi-dk', $('#aga'), null);
    pass(null, $('#sel'), ['#sel .sd-hd', '#sel .sd-g']);
    pass('#sel .sd-pp', $('#hon3'), ['#hon3 .h3-ph', '#hon3 .h3-pn']);
    pass('#hon3 .h3-dk', $('#iso'), ['#iso .iso-bg', '#iso .iso-wrap', '#iso .iso-cr']);
    pass('#iso .iso-dk', $('.view[data-v=home] .lc'), ['.view[data-v=home] .lc-map', '.view[data-v=home] .lc-in'], ['top 30%', 'top 98%', 'top 40%']); }
};
V.people = el => {
  /* header in the About pages' manner: title rises, a small wall of the team fills in, then one face changes now and then */
  { const h1 = $('.pe-h1', el), wr = w => `<span style="display:inline-block;white-space:nowrap">${(AR ? [w] : [...w]).map(c => `<span class="ch" style="display:inline-block">${c}</span>`).join('')}</span>`;
    h1.innerHTML = h1.innerHTML.replace(/>([^<]+)</g, (m, t) => '>' + wr(t) + '<').replace(/^People of /, () => wr('People') + ' ' + wr('of') + ' ');
    gsap.timeline({ delay: .25 }).from($$('.pe-h1 .ch', el), { yPercent: 60, opacity: 0, duration: 1.3, stagger: .035, ease: 'expo.out' })
      .from('.pe-hero .wb-lbl,.pe-hero .ex-k', { opacity: 0, y: 14, duration: 1, ease: 'expo.out' }, .1)
      .from('.pe-hero .so-intro,.pe-join', { opacity: 0, y: 24, duration: 1.2, stagger: .1, ease: 'expo.out' }, .5);
    const pool = PEOPLE.filter(p => p.g !== 'F' && !p.ph).sort(() => Math.random() - .5), N = 12, M = $('#peMos');
    M.innerHTML = pool.slice(0, N).map((p, i) => `<span class="t"><img src="${p.img}" alt=""></span>`).join('');
    const ts = $$('.t', M); let nx = N;
    gsap.from(ts, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.2, ease: 'expo.out', stagger: { each: .06, from: 'random' }, delay: .6 });
    gsap.from('.pe-mos figcaption', { opacity: 0, y: 10, duration: 1, delay: 1.6, ease: 'expo.out' });
    const swap = () => { if (!M.isConnected || pool.length <= N) return; const t = ts[Math.floor(Math.random() * N)], old = $('img', t), p = pool[nx++ % pool.length];
      const im = new Image(); im.src = p.img; im.alt = ''; im.style.clipPath = 'inset(0 0 100% 0)'; t.appendChild(im);
      gsap.to(im, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'expo.inOut', onComplete: () => old.remove() }); };
    gsap.delayedCall(3.5, function loop() { swap(); gsap.delayedCall(2.6, loop); }); }
  let fs = 'all', fg = 'all', vis = [], at = 0;
  $('#ppChips').innerHTML = [['all', 'All teams']].concat(Object.entries(GRP)).map(([k, v], i) => `<button data-g="${k}" class="${i ? '' : 'on'}">${v}</button>`).join('');
  const segI = $('#ppSeg i'), moveSeg = b => gsap.to(segI, { x: b.offsetLeft - 4, width: b.offsetWidth, duration: .7, ease: 'expo.out' });
  function render(anim) {
    vis = PEOPLE.map((p, i) => i).filter(i => { const p = PEOPLE[i]; return (fs === 'all' || p.s.includes(fs)) && (fg === 'all' || p.g === fg); });
    { /* founders, then the Riyadh team, then Amman: open labels inside one continuous wall */
      const card = i => { const p = PEOPLE[i]; return `<button class="pk" data-i="${i}"><span class="im"><img src="${p.img}" alt="${p.n}" loading="lazy"></span><b>${p.n}</b><small>${p.t}</small><span class="s">${p.sl}</span></button>`; };
      const fo = vis.filter(i => PEOPLE[i].g === 'F'), rest = vis.filter(i => PEOPLE[i].g !== 'F');
      const city = (en, ar, list) => list.length ? `<div class="pw-city"><span>${T(en, ar)}</span><small>${AR ? `${list.length} شخصًا` : `${list.length} people`}</small></div><div class="pw">${list.map(card).join('')}</div>` : '';
      $('#ppWall').innerHTML = (fo.length ? `<div class="pw-city"><span>${T('Founders', 'المؤسسون')}</span></div><div class="pw f">${fo.map(card).join('')}</div>` : '')
        + city('Riyadh', 'الرياض', rest.filter(i => PEOPLE[i].s === 'Riyadh')) + city('Amman', 'عمّان', rest.filter(i => PEOPLE[i].s === 'Amman')); }
    vis = $$('#ppWall .pk').map(b => +b.dataset.i);
    $('#ppN').textContent = AR ? `${vis.length} شخصًا` : `${vis.length} ${vis.length === 1 ? 'person' : 'people'}`;
    $$('#ppWall .pk').forEach(b => b.onclick = () => open(+b.dataset.i));
    const cards = $$('#ppWall .pk .im');
    if (anim) gsap.from(cards, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.1, stagger: .025, ease: 'expo.out' });
    else cards.forEach((c, k) => gsap.from(c, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, delay: (k % 5) * .07, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 95%' } }));
    $$('#ppWall .pw-h').forEach(x => gsap.from(x, { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: x, start: 'top 92%' } }));
    ScrollTrigger.refresh();
  }
  const OV = $('#pvOv');
  function fill(i) { const p = PEOPLE[i]; at = vis.indexOf(i); $('#pvImg').src = p.img; $('#pvImg').alt = p.n; $('#pvNm').textContent = p.n; $('#pvTt').textContent = p.t; $('#pvSt').textContent = p.sl; $('#pvGrp').textContent = GRP[p.g]; $('#pvIdx').textContent = `${pad(at + 1)} / ${pad(vis.length)}`; }
  function open(i) { fill(i); lenis.stop(); gsap.timeline().set(OV, { visibility: 'visible' }).fromTo(OV, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' })
    .fromTo('#pvImg', { scale: 1.25 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, .3).fromTo('.pv-tx>*', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .06, ease: 'expo.out' }, .45); OV._on = true; }
  function close() { if (!OV._on) return; OV._on = false; gsap.timeline().to(OV, { clipPath: 'inset(0% 0% 100% 0%)', duration: .9, ease: 'expo.inOut' }).set(OV, { visibility: 'hidden' }); lenis.start(); }
  function step(d) { if (!vis.length) return; const i = vis[(at + d + vis.length) % vis.length];
    gsap.timeline().to('#pvImg,.pv-tx>*', { opacity: 0, x: -d * 30, duration: .3, ease: 'power2.in' }).add(() => fill(i)).fromTo('#pvImg,.pv-tx>*', { opacity: 0, x: d * 30 }, { opacity: 1, x: 0, duration: .7, stagger: .04, ease: 'expo.out' }); }
  $('#pvX').onclick = close; $('#pvPrev').onclick = () => step(-1); $('#pvNext').onclick = () => step(1);
  const key = e => { if (!OV._on) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
  addEventListener('keydown', key);
  $$('#ppSeg button').forEach(b => b.onclick = () => { $$('#ppSeg button').forEach(x => x.classList.toggle('on', x === b)); moveSeg(b); fs = b.dataset.s; render(true); });
  $$('#ppChips button').forEach(b => b.onclick = () => { $$('#ppChips button').forEach(x => x.classList.toggle('on', x === b)); fg = b.dataset.g; render(true); });
  requestAnimationFrame(() => moveSeg($('#ppSeg .on'))); render(false);
  return () => { removeEventListener('keydown', key); close(); };
};
V['school-of-thought'] = el => {
  /* quiet: the title rises once; each divider draws and its photo opens as the principle arrives */
  const h1 = $('.so-h1', el), wr = w => `<span style="display:inline-block;white-space:nowrap">${(AR ? [w] : [...w]).map(c => `<span class="ch" style="display:inline-block">${c}</span>`).join('')}</span>`;
  h1.innerHTML = h1.innerHTML.replace(/>([^<]+)</g, (m, t) => '>' + wr(t) + '<').replace(/^School of /, () => wr('School') + ' ' + wr('of') + ' ');
  gsap.timeline({ delay: .25 }).from($$('.so-h1 .ch', el), { yPercent: 60, opacity: 0, duration: 1.3, stagger: .035, ease: 'expo.out' })
    .from('.so-hero .wb-lbl,.so-hero .ex-k', { opacity: 0, y: 14, duration: 1, ease: 'expo.out' }, .1)
    .from('.so-intro', { opacity: 0, y: 24, duration: 1.2, ease: 'expo.out' }, .5);
  /* the header is a loose sketch of the Grand Mosque courtyard: construction lines first, then ink, then shading */
  const sk = $('.so-hp .sk', el);
  fetch(sk.dataset.src).then(r => r.text()).then(t => { if (!sk.isConnected) return; sk.innerHTML = t; const ps = $$('path', sk);
    ps.forEach(p => p.setAttribute('pathLength', '1')); gsap.set(ps, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.to(ps, { strokeDashoffset: 0, duration: .55, ease: 'power1.out', stagger: { amount: 3.4 }, delay: .5 }); }).catch(() => { });
  $$('.so-l li', el).forEach(li => { const st = { trigger: li, start: 'top 80%' };
    gsap.from($('i', li), { scaleX: 0, duration: 1.4, ease: 'expo.inOut', scrollTrigger: st });
    gsap.fromTo($('.so-im .im', li), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: st });
    gsap.fromTo($('.so-im img', li), { scale: 1.2 }, { scale: 1, duration: 2.2, ease: 'expo.out', scrollTrigger: st }); });
};
/* the sixteen services, in dao-badran.com's order, with DAO's icons and a project that shows each one */
/* ---------- Expertise: every service has a small drawing that builds itself out of its icon ---------- */
const SVC = [
  ['Architecture Design', 'architecture', 'From the first sketch to a building rooted in its place.'],
  ['Planning & Urban Design', 'planning', 'Streets, blocks and open space arranged as one living city.'],
  ['Landscape Design', 'landscape', 'Planting, paths and water shaped for shade and gathering.'],
  ['Interior Design', 'interior', 'Spaces furnished, lit and detailed from the inside out.'],
  ['Engineering Design', 'engineering', 'Structure and building systems calculated to carry the design.'],
  ['Project Management', 'pm', 'Scope, schedule and teams steered from brief to handover.'],
  ['Construction Management & Supervision', 'construction', 'On site, checking every floor is built as drawn.'],
  ['Building Information Modeling', 'bim', 'One shared 3D model where every discipline fits together.'],
  ['Quantity Surveying & Cost Management', 'qs', 'Quantities measured and costs tracked at every stage.'],
  ['Technical Assistance', 'technical', 'Clear answers for clients and contractors when questions arise.'],
  ['Design Review & Verification', 'review', 'Drawings checked against codes and intent before they are built.'],
  ['Value Engineering', 'value', 'The same quality and function, achieved for less.'],
  ['Sustainability & Green Design', 'sustainability', 'Working with sun, wind and shade to use less energy.'],
  ['3D Laser Scanning', 'laser', 'Millions of measured points capturing a building exactly.'],
  ['Drone Surveying', 'drone', 'Aerial surveys that map a whole site quickly and precisely.'],
  ['Infrastructure Design', 'infrastructure', 'Roads, utilities and drainage that keep a place running.']];
/* Arabic: the fourteen names on ar.dao-badran.com/expertise, plus laser scanning and drone surveying; one-line explanations translated */
if (AR) [['التصميم المعماري', 'من الرسم الأول حتى مبنى متجذّر في مكانه.'], ['التخطيط والتصميم الحضري', 'شوارع وكتل وفراغات مفتوحة تُنظَّم كمدينة واحدة نابضة بالحياة.'], ['هندسة المشاهد الطبيعية وتنسيق الموقع', 'نباتات وممرات ومياه تُشكَّل للظل واللقاء.'], ['التصميم الداخلي', 'فراغات تُؤثَّث وتُضاء وتُفصَّل من الداخل إلى الخارج.'],
  ['التصميم الهندسي', 'إنشاءات وأنظمة مبانٍ محسوبة لتحمل التصميم.'], ['إدارة المشاريع', 'النطاق والجدول الزمني والفرق تُدار من الفكرة حتى التسليم.'], ['إدارة البناء والإشراف', 'في الموقع، نتحقق أن كل طابق يُبنى كما رُسم.'], ['نمذجة معلومات البناء', 'نموذج ثلاثي الأبعاد مشترك تتكامل فيه جميع التخصصات.'],
  ['حساب الكميات وإدارة التكاليف', 'كميات تُقاس وتكاليف تُتابَع في كل مرحلة.'], ['المساعدة الفنية', 'إجابات واضحة للعملاء والمقاولين عند ظهور الأسئلة.'], ['مراجعة التصميم', 'مخططات تُراجَع وفق الأنظمة ونيّة التصميم قبل تنفيذها.'], ['هندسة القيمة', 'الجودة والوظيفة نفسها بتكلفة أقل.'],
  ['الاستدامة والتصميم الأخضر', 'العمل مع الشمس والرياح والظل لاستهلاك طاقة أقل.'], ['المسح ثلاثي الأبعاد بالليزر', 'ملايين النقاط المقاسة توثّق المبنى بدقة.'], ['المسح الجوي بالطائرات المسيّرة', 'مسوحات جوية ترسم الموقع كاملًا بسرعة ودقة.'], ['تصميم البنية التحتية', 'طرق ومرافق وتصريف تُبقي المكان يعمل.']]
  .forEach(([n, d], i) => { SVC[i][0] = n; SVC[i][2] = d; });
const OR = '#E98700', OL = '#84945a', SG = '#b9c5b5', INK = '#2b2b2b';
const SP = (d, c = '') => `<path class="ln ${c}" d="${d}"/>`;
const SC = (x, y, r, c = '') => `<circle class="ln ${c}" cx="${x}" cy="${y}" r="${r}"/>`;
const STX = (x, y, s, a = 'start', k = '') => `<text class="tx" x="${x}" y="${y}" text-anchor="${a}"${k ? ` data-k="${k}"` : ''}>${s}</text>`;
const qb = (t, a, b, c) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
const SCN = {
  architecture: {
    svg: `<rect class="f" x="40" y="58" width="160" height="60" fill="${OR}" fill-opacity=".16"/><path class="f" d="M92 58Q120 14 148 58Z" fill="${OL}" fill-opacity=".4"/>
      ${[52, 84, 140, 172].map(x => `<path class="f" d="M${x} 118V98Q${x + 11} 82 ${x + 22} 98V118Z" fill="${INK}" fill-opacity=".14"/>`).join('')}
      ${SP('M8 118H232')}${SP('M40 118V58H200V118')}${SP('M34 58H206')}${SP('M92 58Q120 14 148 58')}${SP('M120 30V20')}
      ${[52, 84, 140, 172].map(x => SP(`M${x} 118V98Q${x + 11} 82 ${x + 22} 98V118`)).join('')}${SP('M108 118V92Q120 74 132 92V118', 'o')}
      ${SP('M40 125H200', 'o th')}${SP('M40 122V128M200 122V128', 'o th')}<circle class="mv" data-k="sun" cx="20" cy="36" r="6" fill="${OR}"/>`,
    loop: s => { const o = { p: 0 }, sun = $('[data-k=sun]', s);
      return gsap.to(o, { p: 1, duration: 4, ease: 'sine.inOut', repeat: -1, yoyo: true, onUpdate: () => { sun.setAttribute('cx', 20 + 200 * o.p); sun.setAttribute('cy', 36 - 22 * Math.sin(Math.PI * o.p)); } }); } },
  planning: {
    svg: (() => { const xs = [[14, 56], [64, 116], [124, 176], [184, 226]], ys = [[14, 40], [48, 84], [92, 118]]; let b = '';
      ys.forEach((y, r) => xs.forEach((x, c) => { const park = r === 1 && c === 1, plaza = r === 1 && c === 2;
        b += `<rect class="pop" x="${x[0]}" y="${y[0]}" width="${x[1] - x[0]}" height="${y[1] - y[0]}" rx="2" fill="${park ? OL : plaza ? OR : INK}" fill-opacity="${park ? .5 : plaza ? .3 : (r + c) % 2 ? .1 : .18}"/>`; }));
      return b + [[76, 60], [92, 72], [104, 58], [82, 78]].map(([x, y]) => `<circle class="pop" cx="${x}" cy="${y}" r="5" fill="${OL}"/>`).join('') + `<circle class="pop" cx="150" cy="66" r="9" fill="none" stroke="${OR}" stroke-width="1.4"/>`
        + SP('M10 10H230V122H10Z', 'th') + SP('M60 10V122') + SP('M120 10V122') + SP('M180 10V122') + SP('M10 44H230') + SP('M10 88H230')
        + `<circle class="mv" data-k="car" cx="60" cy="44" r="3.6" fill="${OR}" stroke="#fff" stroke-width="1"/>`; })(),
    loop: s => gsap.set($('[data-k=car]', s), { attr: { cx: 60, cy: 44 } }) && gsap.to($('[data-k=car]', s), { keyframes: [{ attr: { cx: 180, cy: 44 } }, { attr: { cx: 180, cy: 88 } }, { attr: { cx: 60, cy: 88 } }, { attr: { cx: 60, cy: 44 } }], duration: 6, ease: 'none', repeat: -1 }) },
  landscape: {
    svg: `<path class="f" d="M112 116Q140 128 168 116Z" fill="${SG}" fill-opacity=".9"/>
      ${[[48, 78, 15], [98, 70, 20], [160, 80, 14], [204, 88, 10]].map(([x, y, r]) => `<circle class="pop" data-k="cn" cx="${x}" cy="${y}" r="${r}" fill="${OL}" fill-opacity=".55"/>`).join('')}
      ${[[70, 110, 6], [134, 108, 0], [222, 110, 6], [28, 111, 5]].filter(a => a[2]).map(([x, y, r]) => `<circle class="pop" cx="${x}" cy="${y}" r="${r}" fill="${SG}"/>`).join('')}
      ${SP('M8 116C50 112 80 118 112 116M168 116C190 114 210 112 232 116')}${SP('M48 116V92')}${SP('M98 116V90')}${SP('M160 116V94')}${SP('M204 116V98')}
      ${SP('M174 108H192M176 108V116M190 108V116')}${SP('M8 125Q120 112 232 125', 'o')}
      <path class="mv" data-k="wv" d="M118 119Q126 117 134 119T150 119T166 119" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`,
    loop: s => { const tl = gsap.timeline();
      tl.to($$('[data-k=cn]', s), { x: 2.5, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: .3 }, 0)
        .to($('[data-k=wv]', s), { x: 4, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 0); return tl; } },
  interior: {
    svg: `<circle class="mv" data-k="gl" cx="60" cy="56" r="24" fill="${OR}" fill-opacity=".18"/>
      <ellipse class="pop" cx="122" cy="110" rx="46" ry="9" fill="${OR}" fill-opacity=".3"/>
      <rect class="pop" x="132" y="72" width="44" height="9" rx="3" fill="${OL}"/><rect class="pop" x="130" y="80" width="48" height="14" rx="3" fill="${OL}" fill-opacity=".7"/>
      <rect class="pop" x="92" y="96" width="30" height="4" fill="${INK}" fill-opacity=".75"/><path class="pop" d="M50 60L56 48H64L70 60Z" fill="${OR}"/>
      <rect class="pop" x="100" y="48" width="24" height="24" fill="${SG}" fill-opacity=".6"/>
      ${SP('M80 34H160V92H80Z')}${SP('M80 34L20 8')}${SP('M160 34L220 8')}${SP('M80 92L20 124')}${SP('M160 92L220 124')}${SP('M100 48H124V72H100ZM112 48V72', 'th')}
      ${SP('M140 42H154V58H140Z', 'o')}${SP('M60 60V100M52 100H68')}${SP('M95 100V108M119 100V108', 'th')}`,
    loop: s => gsap.to($('[data-k=gl]', s), { scale: 1.3, opacity: .45, transformOrigin: '50% 50%', duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }) },
  engineering: {
    svg: `${[30, 90, 150, 210].map(x => `<rect class="f" x="${x - 7}" y="118" width="14" height="6" fill="${INK}" fill-opacity=".5"/>`).join('')}
      ${SP('M14 118H226')}${[30, 90, 150, 210].map(x => SP(`M${x} 118V40`)).join('')}${SP('M30 40H210')}${SP('M30 79H210')}${SP('M30 118L90 79', 'th')}${SP('M150 79L210 40', 'th')}
      ${SP('M30 70H210', 'o')}${SP('M30 49H210', 'g')}${SP('M30 112H210', 'g th')}
      <g class="mv" data-k="ar" stroke="${OR}" stroke-width="1.5" fill="none" stroke-linecap="round">${[60, 120, 180].map(x => `<path d="M${x} 10V30M${x - 5} 25L${x} 31L${x + 5} 25"/>`).join('')}</g>`,
    loop: s => gsap.fromTo($('[data-k=ar]', s), { y: -6, opacity: 0 }, { y: 2, opacity: 1, duration: 1, ease: 'bounce.out', repeat: -1, repeatDelay: .7 }) },
  pm: {
    svg: `${[[36, 50, OR], [70, 60, OL], [112, 48, INK], [140, 60, OR], [186, 40, OL]].map(([x, w, c], i) => `<rect class="fx" x="${x}" y="${19 + i * 18}" width="${w}" height="10" rx="2" fill="${c}" fill-opacity="${c === INK ? .6 : .8}"/>`).join('')}
      ${[[86, 24], [130, 42], [160, 60], [200, 78], [226, 96]].map(([x, y]) => `<path class="pop" d="M${x} ${y - 5}L${x + 5} ${y}L${x} ${y + 5}L${x - 5} ${y}Z" fill="${INK}"/>`).join('')}
      ${SP('M30 12V110')}${SP('M30 110H232')}${[0, 1, 2, 3, 4].map(i => SP(`M12 ${24 + i * 18}H24`, 'th')).join('')}
      ${['Q1', 'Q2', 'Q3', 'Q4'].map((q, i) => STX(55 + i * 50, 123, q, 'middle')).join('')}
      <path class="mv" data-k="td" d="M36 8V112" stroke="${OR}" stroke-width="1.3"/>`,
    loop: s => gsap.fromTo($('[data-k=td]', s), { x: 0 }, { x: 190, duration: 5, ease: 'none', repeat: -1 }) },
  construction: {
    svg: `${[102, 86, 70, 54].map((y, i) => `<rect class="f" x="122" y="${y}" width="80" height="16" fill="${i % 2 ? OR : '#efe4d3'}" fill-opacity="${i % 2 ? .35 : 1}" stroke="${INK}" stroke-width="1.2"/>`).join('')}
      <rect class="pop" x="22" y="20" width="14" height="9" fill="${INK}"/>
      ${SP('M8 118H232')}${SP('M54 118V20M66 118V20')}${SP('M54 112L66 98L54 84L66 70L54 56L66 42L54 28', 'th')}${SP('M22 20H206')}${SP('M54 20L60 6L66 20M60 6L22 20M60 6L206 20', 'th')}
      <g class="mv" data-k="hk"><path d="M150 20V38" stroke="${INK}" stroke-width="1"/><rect x="144" y="38" width="12" height="9" fill="${OR}"/></g>`,
    loop: s => gsap.fromTo($('[data-k=hk]', s), { x: -36 }, { x: 40, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }) },
  bim: {
    svg: (() => { const rh = cy => `M120 ${cy - 18}L178 ${cy}L120 ${cy + 18}L62 ${cy}Z`;
      return SP('M62 98V46', 'th') + SP('M178 98V46', 'th') + SP('M120 116V64', 'th')
        + `<g class="ly" data-k="l0"><path d="${rh(98)}" fill="#e3dccf" stroke="${INK}" stroke-width="1.3"/>${[[92, 98], [120, 89], [148, 98], [120, 107]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${INK}"/>`).join('')}${STX(186, 101, T('STRUCTURE', 'الإنشاءات'))}</g>`
        + `<g class="ly" data-k="l1"><path d="${rh(72)}" fill="${OR}" fill-opacity=".28" stroke="${INK}" stroke-width="1.3"/><path d="M84 72L120 61L156 72" fill="none" stroke="${OR}" stroke-width="2"/><path d="M98 78L134 67" fill="none" stroke="${OL}" stroke-width="2"/>${STX(186, 75, T('MEP', 'الكهروميكانيك'))}</g>`
        + `<g class="ly" data-k="l2"><path d="${rh(46)}" fill="${OL}" fill-opacity=".5" stroke="${INK}" stroke-width="1.3"/><path d="M90 46L120 37M120 55L150 46M105 41L135 51" fill="none" stroke="${INK}" stroke-width="1.6"/>${STX(186, 49, T('ARCHITECTURE', 'العمارة'))}</g>`; })(),
    loop: s => { const [a, b, c] = ['l0', 'l1', 'l2'].map(k => $(`[data-k=${k}]`, s)), lb = $$('.ly text', s); gsap.set(lb, { opacity: 0 }); const tl = gsap.timeline({ repeat: -1, repeatDelay: .4 });
      gsap.set([a, b, c], { opacity: 0 }); gsap.set(a, { y: 0 }); gsap.set(b, { y: 22 }); gsap.set(c, { y: 44 });
      tl.fromTo([a, b, c], { opacity: 0, y: (i) => [0, 22, 44][i] - 26 }, { opacity: 1, y: i => [0, 22, 44][i], duration: .5, stagger: .18, ease: 'back.out(1.6)' })
        .to(b, { y: 0, duration: .9, ease: 'expo.inOut' }, '+=.5').to(c, { y: 0, duration: .9, ease: 'expo.inOut' }, '<').to(lb, { opacity: 1, duration: .4, stagger: .1 }, '-=.3')
        .to(lb, { opacity: 0, duration: .3 }, '+=1.4').to([b, c], { y: i => [22, 44][i], duration: .9, ease: 'expo.inOut' }, '<').to([a, b, c], { opacity: 0, duration: .3 }, '+=.6');
      return tl; } },
  qs: {
    svg: `<rect class="f" x="20" y="50" width="60" height="68" fill="${OR}" fill-opacity=".12"/>
      ${[30, 48, 22, 40].map((w, i) => `<rect class="fx" x="162" y="${26 + i * 20}" width="${w}" height="8" rx="2" fill="${i % 2 ? OL : OR}"/>`).join('')}
      <rect class="mv" data-k="hl" x="100" y="20" width="126" height="20" fill="${OR}" fill-opacity=".12"/>
      ${SP('M20 118V50L50 30L80 50V118Z')}${SP('M20 74H80M20 96H80', 'th')}${SP('M12 50V118', 'o')}${SP('M8 50H16M8 118H16', 'o')}
      ${SP('M100 20H226M100 118H226')}${[40, 60, 80, 100].map(y => SP(`M100 ${y}H226`, 'th')).join('')}${[30, 50, 70, 90].map((y, i) => SP(`M106 ${y}H${136 + i * 4}`, 'th')).join('')}
      ${STX(104, 112, T('TOTAL', 'الإجمالي'))}${STX(222, 112, '0 m²', 'end', 'ct')}`,
    loop: s => { const ct = $('[data-k=ct]', s), o = { v: 0 }, tl = gsap.timeline();
      tl.to(o, { v: 12480, duration: 1.6, ease: 'power2.out', onUpdate: () => ct.textContent = Math.round(o.v).toLocaleString('en') + ' m²' }, 0)
        .fromTo($('[data-k=hl]', s), { y: 0 }, { y: 60, duration: 2.4, ease: 'steps(3)', repeat: -1, yoyo: true }, 0); return tl; } },
  technical: {
    svg: `<rect class="pop" x="104" y="10" width="32" height="10" rx="2" fill="${INK}"/><path class="f" d="M176 20H226V50H196L186 60V50H176Z" fill="${OR}" fill-opacity=".2"/>
      ${SP('M70 16H170V122H70Z')}${[36, 62, 88].map(y => SP(`M84 ${y}h10v10h-10z`)).join('')}${[36, 62, 88].map((y, i) => SP(`M104 ${y + 5}H${150 - i * 8}`, 'th')).join('')}
      ${SP('M176 20H226V50H196L186 60V50H176Z')}
      ${[36, 62, 88].map(y => `<path class="tk" d="M85 ${y + 5}l3.5 3.5l7-8" fill="none" stroke="${OR}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>`).join('')}
      <text class="tx big" x="201" y="41" text-anchor="middle" data-k="q">?</text><text class="tx big" x="201" y="41" text-anchor="middle" data-k="a" style="opacity:0">!</text>`,
    loop: s => { const tk = $$('.tk', s), q = $('[data-k=q]', s), a = $('[data-k=a]', s), tl = gsap.timeline({ repeat: -1, repeatDelay: .8 });
      tl.set(tk, { strokeDasharray: 1, strokeDashoffset: 1 }).set(q, { opacity: 1 }).set(a, { opacity: 0 })
        .to(tk, { strokeDashoffset: 0, duration: .35, stagger: .45, ease: 'power2.out' }, .3).to(q, { opacity: 0, duration: .2 }, '-=.1').to(a, { opacity: 1, duration: .2 }, '<').to({}, { duration: 1.2 }); return tl; } },
  review: {
    svg: `<rect class="f" x="40" y="30" width="110" height="65" fill="${INK}" fill-opacity=".06"/>
      ${SP('M20 12H220V122H20Z')}${SP('M170 100H220M170 100V122', 'th')}${SP('M40 30H150V95H40Z')}${SP('M95 30V70M40 62H95')}${SP('M95 70Q110 72 112 86', 'th')}
      ${SP('M80 62a15 11 0 1 0 30 0a15 11 0 1 0 -30 0', 'o')}${SP('M138 30a14 10 0 1 0 28 0a14 10 0 1 0 -28 0', 'o')}${SP('M110 62L128 74H160', 'o th')}
      <g class="mv" data-k="st" transform="rotate(-10 190 64)"><rect x="160" y="52" width="60" height="22" rx="3" fill="none" stroke="${OR}" stroke-width="2"/><text x="190" y="66.5" text-anchor="middle" class="stp">${T('VERIFIED', 'مُعتمد')}</text></g>`,
    loop: s => gsap.fromTo($('[data-k=st]', s), { scale: 1.8, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: .45, ease: 'back.out(2.4)', repeat: -1, repeatDelay: 2.4, delay: .2 }) },
  value: {
    svg: `<rect class="f" x="50" y="32" width="44" height="86" fill="${INK}" fill-opacity=".16" stroke="${INK}" stroke-width="1.2"/>
      <rect class="f" data-k="bb" x="140" y="32" width="44" height="86" fill="${OR}" fill-opacity=".85"/>
      ${SP('M30 118H210')}${SP('M40 22H200', 'g')}${STX(204, 25, T('QUALITY', 'الجودة'), 'end')}${STX(72, 128, T('BEFORE', 'قبل'), 'middle')}${STX(162, 128, T('AFTER', 'بعد'), 'middle')}
      <path class="mv" data-k="aw" d="M162 14V26M157 21L162 27L167 21" fill="none" stroke="${OR}" stroke-width="1.6" stroke-linecap="round"/>`,
    loop: s => { gsap.set($('[data-k=aw]', s), { y: 0 }); const tl = gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: 1 });
      tl.to($('[data-k=bb]', s), { scaleY: .64, transformOrigin: '50% 100%', duration: 1.4, ease: 'expo.inOut' }, .4).to($('[data-k=aw]', s), { y: 31, duration: 1.4, ease: 'expo.inOut' }, .4); return tl; } },
  sustainability: {
    svg: `<rect class="f" x="70" y="60" width="100" height="58" fill="#efe4d3"/><path class="pop" d="M80 56L94 48H150L136 56Z" fill="${OL}" stroke="${INK}" stroke-width="1"/>
      <circle class="pop" cx="206" cy="94" r="14" fill="${OL}" fill-opacity=".6"/>
      ${SP('M20 110Q120 -40 220 110', 'g th')}${SP('M8 118H232')}${SP('M70 118V60H170V118')}${SP('M60 60H180')}${[86, 102, 118, 134, 150].map(x => SP(`M${x} 68V110`, 'th')).join('')}${SP('M206 118V100')}
      <circle class="mv" data-k="sun" cx="20" cy="110" r="7" fill="${OR}"/>
      <g class="mv" data-k="wd" fill="none" stroke="${OL}" stroke-width="1.4" stroke-linecap="round"><path d="M6 84Q22 78 38 84"/><path d="M14 96Q28 90 44 96"/></g>`,
    loop: s => { const sun = $('[data-k=sun]', s), o = { t: 0 }, tl = gsap.timeline();
      tl.to(o, { t: 1, duration: 5, ease: 'sine.inOut', repeat: -1, yoyo: true, onUpdate: () => { sun.setAttribute('cx', qb(o.t, 20, 120, 220)); sun.setAttribute('cy', qb(o.t, 110, -40, 110)); } }, 0)
        .fromTo($('[data-k=wd]', s), { x: -10, opacity: 0 }, { x: 14, opacity: 1, duration: 1.6, ease: 'sine.out', repeat: -1 }, 0); return tl; } },
  laser: {
    svg: (() => { const pts = [], seg = (a, b, n) => { for (let i = 0; i < n; i++) pts.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); };
      seg([118, 118], [118, 72], 9); seg([118, 72], [140, 72], 4); for (let i = 0; i < 16; i++) { const t = i / 16; pts.push([qb(t, 140, 172, 204), qb(t, 72, 20, 72)]); }
      seg([204, 72], [226, 72], 4); seg([226, 72], [226, 118], 9); [138, 162, 186].forEach(x => { for (let i = 0; i <= 6; i++) { const a = Math.PI * i / 6; pts.push([x + 10 - 10 * Math.cos(a), 104 - 10 * Math.sin(a)]); } pts.push([x, 112], [x + 20, 112]); });
      pts.sort((p, q) => Math.atan2(p[1] - 84, p[0] - 50) - Math.atan2(q[1] - 84, q[0] - 50));
      return `<rect class="pop" x="44" y="78" width="13" height="12" rx="2" fill="${OR}"/>${SP('M8 118H232')}${SP('M38 118L50 90M62 118L50 90M50 118V90')}
        <line class="mv" data-k="bm" x1="56" y1="84" x2="56" y2="84" stroke="${OR}" stroke-width="1" stroke-opacity=".8"/>
        ${pts.map(([x, y]) => `<circle class="dp" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5" fill="${INK}" style="opacity:0"/>`).join('')}`; })(),
    loop: s => { const dp = $$('.dp', s), bm = $('[data-k=bm]', s), o = { p: 0 }, tl = gsap.timeline({ repeat: -1, repeatDelay: .5 });
      tl.set(dp, { opacity: 0, attr: { fill: INK } }).to(o, { p: 1, duration: 2.6, ease: 'none', onStart: () => o.p = 0, onUpdate: () => { const k = Math.floor(o.p * (dp.length - 1)); const d = dp[k];
        bm.setAttribute('x2', d.getAttribute('cx')); bm.setAttribute('y2', d.getAttribute('cy')); for (let i = 0; i <= k; i++) { dp[i].style.opacity = 1; dp[i].setAttribute('fill', i > k - 4 ? OR : INK); } } })
        .to(bm, { attr: { x2: 56, y2: 84 }, duration: .25 }).to(dp, { opacity: .25, duration: .8 }, '+=1'); return tl; } },
  drone: {
    svg: `${[0, 1].map(r => [0, 1, 2, 3, 4, 5, 6, 7].map(c => `<rect class="dt" x="${20 + c * 25}" y="${70 + r * 26}" width="25" height="26" fill="${(r + c) % 2 ? OL : OR}" fill-opacity=".28" style="opacity:0"/>`).join('')).join('')}
      ${SP('M20 70H220V122H20Z')}${SP('M40 80H80V112H40ZM110 78H160V100H110ZM180 84H205V114H180Z', 'th')}${SP('M20 104H110M160 104H220', 'o th')}
      <g class="mv" data-k="dr"><path d="M-4 3L-12 44H12L4 3Z" fill="${OR}" fill-opacity=".14"/><path d="M-14 -4L14 4M-14 4L14 -4" stroke="${INK}" stroke-width="1.4"/><rect x="-6" y="-3.5" width="12" height="7" rx="2" fill="${OR}"/>
        ${[[-14, -4], [14, -4], [-14, 4], [14, 4]].map(([x, y]) => `<ellipse class="rt" cx="${x}" cy="${y - 2}" rx="7" ry="1.6" fill="${INK}" fill-opacity=".55"/>`).join('')}</g>`,
    loop: s => { const dt = $$('.dt', s), dr = $('[data-k=dr]', s), tl = gsap.timeline({ repeat: -1 }), order = [];
      for (let c = 0; c < 8; c++) order.push(c); for (let c = 7; c >= 0; c--) order.push(8 + c);
      gsap.to($$('.rt', s), { scaleX: .3, transformOrigin: '50% 50%', duration: .08, yoyo: true, repeat: -1 });
      tl.set(dt, { opacity: 0 }).set(dr, { x: 12, y: 28 });
      order.forEach(i => { const c = i % 8, r = i > 7 ? 1 : 0; tl.to(dr, { x: 32 + c * 25, y: 34 + r * 26, duration: .22, ease: 'sine.inOut' }).to(dt[i], { opacity: 1, duration: .15 }); });
      tl.to(dr, { x: 228, y: 26, duration: .5, ease: 'sine.in' }).to(dt, { opacity: 0, duration: .5, stagger: .02 }, '+=.6'); return tl; } },
  infrastructure: {
    svg: `<rect class="f" x="8" y="54" width="224" height="68" fill="#d9cfbf" fill-opacity=".45"/><rect class="f" x="8" y="48" width="224" height="6" fill="${INK}" fill-opacity=".8"/>
      ${SP('M8 54H232')}${[24, 64, 104, 144, 184].map(x => SP(`M${x} 51H${x + 14}`, 'o')).join('')}
      ${SC(70, 84, 8, 'g')}${SC(120, 98, 11)}${SC(172, 80, 6, 'o')}${SP('M56 70V122M84 70V122M106 82V122M134 82V122', 'th')}
      ${SP('M222 48V18H210')}<circle class="pop" cx="210" cy="20" r="4" fill="${OR}"/>${STX(70, 106, T('WATER', 'المياه'), 'middle')}${STX(172, 96, T('POWER', 'الكهرباء'), 'middle')}
      <circle class="mv" data-k="fl" cx="120" cy="98" r="4" fill="${OL}" fill-opacity=".7"/>
      <g class="mv" data-k="car"><rect x="-12" y="-9" width="24" height="7" rx="2" fill="${OR}"/><path d="M-7 -9L-4 -14H5L8 -9Z" fill="${OR}" fill-opacity=".75"/><circle cx="-6" cy="-1.5" r="2.6" fill="${INK}"/><circle cx="6" cy="-1.5" r="2.6" fill="${INK}"/></g>`,
    loop: s => { const tl = gsap.timeline(); tl.fromTo($('[data-k=car]', s), { x: -20, y: 48 }, { x: 262, y: 48, duration: 3.4, ease: 'none', repeat: -1 }, 0)
      .to($('[data-k=fl]', s), { scale: 2.2, opacity: 0, transformOrigin: '50% 50%', duration: 1.4, repeat: -1, ease: 'power1.out' }, 0); return tl; } }
};
V['rasem-badran'] = el => {
  /* hero: title letters rise */
  const h1 = $('.lp-h1', el), wr = w => `<span style="display:inline-block;white-space:nowrap">${(AR ? [w] : [...w]).map(c => `<span class="ch" style="display:inline-block">${c}</span>`).join('')}</span>`; h1.innerHTML = h1.innerHTML.replace(/>([^<]+)</g, (m, t) => '>' + wr(t) + '<').replace(/^Our /, () => wr('Our') + ' ');
  gsap.timeline({ delay: .25 })
    .from($$('.lp-h1 .ch', el), { yPercent: 60, opacity: 0, duration: 1.3, stagger: .04, ease: 'expo.out' })
    .from('.lp-hero .wb-lbl,.lp-hero .ex-k', { opacity: 0, y: 14, duration: 1, ease: 'expo.out' }, .1);
  /* a small loose sketch of the Justice Palace draws itself beside the title: guide lines, ink, then shading */
  const sk = $('.lp-sk .sk', el);
  fetch(sk.dataset.src).then(r => r.text()).then(t => { if (!sk.isConnected) return; sk.innerHTML = t; const ps = $$('path', sk);
    ps.forEach(p => p.setAttribute('pathLength', '1')); gsap.set(ps, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.to(ps, { strokeDashoffset: 0, duration: .55, ease: 'power1.out', stagger: { amount: 3.2 }, delay: .5 }); }).catch(() => { });
  gsap.from('.lp-sk figcaption', { opacity: 0, duration: 1, delay: 3 });
  $$('.lp', el).forEach(sec => {
    const fr = $('.lp-fr .im', sec), img = $('.lp-fr img', sec), cm = $('.lp-cm path', sec);
    const st = { trigger: sec, start: 'top 72%' };
    /* the portrait opens from the bottom and the orange crop marks draw around it */
    gsap.fromTo(fr, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: st });
    gsap.fromTo(img, { scale: 1.3 }, { scale: 1.04, duration: 2.4, ease: 'expo.out', scrollTrigger: st });
    cm.setAttribute('pathLength', '1'); gsap.fromTo(cm, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, delay: .7, ease: 'power2.inOut', scrollTrigger: st });
    gsap.fromTo(img, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from($('.lp-cap', sec), { opacity: 0, y: 16, duration: 1, delay: 1, ease: 'expo.out', scrollTrigger: st });
    /* name: role rule draws, then each word rises */
    gsap.from($('.lp-role', sec), { opacity: 0, x: -24, duration: 1.1, ease: 'expo.out', scrollTrigger: st });
    gsap.from($$('.lp-nm small,.lp-nm .w', sec), { yPercent: 70, opacity: 0, duration: 1.4, stagger: .12, ease: 'expo.out', scrollTrigger: st });
    /* key dates count up */
    const f = $('.lp-f', sec); gsap.from($$('div', f), { opacity: 0, y: 26, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 88%' } });
    $$('dd[data-yr]', f).forEach(d => { const y = +d.dataset.yr, o = { v: y - 40 }; d.textContent = o.v;
      gsap.to(o, { v: y, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: f, start: 'top 88%' }, onUpdate: () => d.textContent = Math.round(o.v) }); });
  });
};
V.expertise = el => {
  $('#exBand').innerHTML = SVC.map((x, i) => `<img src="img/ic/${x[1]}.webp" alt="" style="--i:${i}">`).join('');
  $('#exGrid').innerHTML = SVC.map((x, i) => `<div class="ex-t" tabindex="0"><span class="exsc-w"><svg class="exsc" viewBox="0 0 240 130" aria-hidden="true">${SCN[x[1]].svg}</svg></span><span class="no">${pad(i + 1)}</span><span class="exic"><img src="img/ic/${x[1]}.webp" alt=""></span><div class="exb"><h3>${x[0]}</h3><p class="exd">${x[2]}</p></div></div>`).join('');
  $$('.exsc .ln', el).forEach(p => p.setAttribute('pathLength', '1'));
  const h1 = $('.ex-h1', el); h1.innerHTML = h1.innerHTML.replace(/>([^<]+)</g, (m, t) => '>' + t.split(' ').map(w => w ? `<span style="display:inline-block;white-space:nowrap">${(AR ? [w] : [...w]).map(c => `<span class="ch">${c}</span>`).join('')}</span>` : w).join(' ') + '<').replace(/^Our /, () => `<span style="display:inline-block;white-space:nowrap">${[...'Our'].map(c => `<span class="ch">${c}</span>`).join('')}</span> `);
  gsap.timeline({ delay: .25 })
    .from($$('.ex-h1 .ch', el), { yPercent: 60, opacity: 0, duration: 1.3, stagger: .04, ease: 'expo.out' })
    .from('.ex-hero .wb-lbl,.ex-k', { opacity: 0, y: 14, duration: 1, ease: 'expo.out' }, .1)
    .from('.ex-intro', { opacity: 0, y: 30, duration: 1.3, ease: 'expo.out' }, .45)
    .from($$('#exBand img', el), { opacity: 0, y: 40, scale: .6, duration: 1, stagger: .05, ease: 'back.out(1.8)' }, .6);
  const touch = matchMedia('(hover: none), (max-width: 900px)').matches;
  if (touch) $('.ex-hint', el).textContent = T('Swipe through the services', 'اسحب لتصفّح الخدمات');
  const n = $('.ex-n', el), o = { v: 0 }; n.textContent = '0';
  gsap.to(o, { v: 16, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: '.ex-list', start: 'top 70%' }, onUpdate: () => n.textContent = Math.round(o.v) });
  gsap.from('.ex-nl,.ex-hint', { opacity: 0, y: 20, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.ex-list', start: 'top 70%' } });
  const tiles = $$('.ex-t', el);
  tiles.forEach((t, i) => { gsap.from(t, { opacity: 0, y: 40, duration: 1, ease: 'expo.out', delay: (i % 4) * .08, scrollTrigger: { trigger: t, start: 'top 92%' } });
    gsap.fromTo($('.exic img', t), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: 'power2.inOut', delay: .2 + (i % 4) * .08, scrollTrigger: { trigger: t, start: 'top 92%' } }); });
  /* hover: the icon tucks into the corner and the drawing grows out of the spot where it sat, then keeps moving */
  const play = t => { if (t._on) return; t._on = 1; t.classList.add('act');
    const s = $('svg', t), w = $('.exsc-w', t), ic = $('.exic img', t), sc = SCN[SVC[tiles.indexOf(t)][1]];
    const ir = ic.getBoundingClientRect(), tr = t.getBoundingClientRect(), wr = w.getBoundingClientRect();
    const dh = ($('.exd', t).scrollHeight + 7) / 2;
    gsap.to(ic, { x: tr.right - 22 - ir.width * .36 - ir.left, y: tr.top + 16 - ir.top + dh, scale: .36, transformOrigin: '0 0', duration: .7, ease: 'expo.out', overwrite: 'auto' });
    const cx = ir.left + ir.width / 2 - wr.left, cy = ir.top + ir.height / 2 - wr.top;
    gsap.fromTo(w, { opacity: 1, clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${Math.hypot(wr.width, wr.height)}px at ${cx}px ${cy}px)`, duration: .9, ease: 'expo.inOut', overwrite: true });
    const q = k => $$(k, s), ln = q('.ln'), f = q('.f'), fx = q('.fx'), pp = q('.pop'), tx = q('.tx:not(.big)');
    gsap.killTweensOf([...s.querySelectorAll('*')]);
    gsap.set(ln, { strokeDasharray: 1, strokeDashoffset: 1 }); gsap.set(f, { opacity: 0, scaleY: 0, transformOrigin: '50% 100%' }); gsap.set(fx, { scaleX: 0, transformOrigin: '0% 50%' });
    gsap.set(pp, { scale: 0, opacity: 0, transformOrigin: '50% 50%' }); gsap.set(tx, { opacity: 0 });
    const tl = t._tl = gsap.timeline({ delay: .15 });
    tl.to(ln, { strokeDashoffset: 0, duration: .5, ease: 'power1.out', stagger: { amount: .7 } }, 0)
      .to(f, { opacity: 1, scaleY: 1, duration: .6, ease: 'expo.out', stagger: .09 }, .35)
      .to(fx, { scaleX: 1, duration: .6, ease: 'expo.out', stagger: .1 }, .4)
      .to(pp, { scale: 1, opacity: 1, duration: .5, ease: 'back.out(2)', stagger: .04 }, .45)
      .to(tx, { opacity: 1, duration: .4, stagger: .06 }, .7)
      .add(() => { if (t._on && sc.loop) t._lp = sc.loop(s); });
  };
  const stop = t => { if (!t._on) return; t._on = 0; t.classList.remove('act');
    if (t._tl) t._tl.kill(); if (t._lp) t._lp.kill(); t._lp = null; gsap.killTweensOf([...$('svg', t).querySelectorAll('*')]);
    gsap.to($('.exic img', t), { x: 0, y: 0, scale: 1, duration: .7, ease: 'expo.out', overwrite: 'auto' });
    gsap.to($('.exsc-w', t), { opacity: 0, duration: .3, overwrite: true }); };
  if (!touch) tiles.forEach(t => { t.addEventListener('mouseenter', () => play(t)); t.addEventListener('mouseleave', () => stop(t)); t.addEventListener('focus', () => play(t)); t.addEventListener('blur', () => stop(t)); });
  else { const io = new IntersectionObserver(es => es.forEach(e => e.intersectionRatio > .6 ? play(e.target) : stop(e.target)), { root: $('#exGrid'), threshold: [0, .6, 1] });
    ScrollTrigger.create({ trigger: '#exGrid', start: 'top 80%', end: 'bottom 10%', onToggle: st => { if (st.isActive) tiles.forEach(t => io.observe(t)); else { io.disconnect(); tiles.forEach(stop); } } }); }
};
V.studio = el => {
  if (AR) $$('[data-en-only]', el).forEach(e => e.remove());
  const ad = t => AR ? String(t).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(t);
  if (AR) $$('.wb-ml .n', el).forEach(n => n.textContent = ad(n.textContent));
  /* hero: title letters rise, the orange rule draws, the belief follows */
  const h1 = $('.wb-h1', el); if (!AR) h1.innerHTML = h1.textContent.split(' ').map(w => `<span style="display:inline-block;white-space:nowrap">${[...w].map(c => `<span class="ch">${c}</span>`).join('')}</span>`).join(' ');
  gsap.timeline({ delay: .25 })
    .from(AR ? h1 : $$('.wb-h1 .ch', el), { yPercent: 60, opacity: 0, duration: 1.3, stagger: .035, ease: 'expo.out' })
    .from('.wb-lbl', { opacity: 0, x: -20, duration: 1, ease: 'expo.out' }, 0)
    .from('.wb-rule', { scaleX: 0, duration: 1.4, ease: 'expo.inOut' }, .35)
    .from($$('.wb-tag span', el), { opacity: 0, y: 26, duration: 1.2, stagger: .14, ease: 'expo.out' }, .6);
  /* 1979 counts up as the founding paragraph arrives */
  const yb = $('.wb-yr b', el), y0 = { v: 1900 }; yb.textContent = ad(1900);
  gsap.to(y0, { v: 1979, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: '.wb-found', start: 'top 72%' }, onUpdate: () => yb.textContent = ad(Math.round(y0.v)) });
  gsap.from($$('.wb-ft p', el), { opacity: 0, y: 34, duration: 1.3, stagger: .15, ease: 'expo.out', scrollTrigger: { trigger: '.wb-found', start: 'top 70%' } });
  /* the hero picture opens, and the courtyard sketch draws itself as you scroll past */
  gsap.fromTo('.wb-hpic .im', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'expo.inOut', delay: .4 });
  gsap.fromTo('.wb-hpic img', { scale: 1.25 }, { scale: 1, duration: 2.6, ease: 'expo.out', delay: .4 });
  /* manifesto: one statement at a time. The section holds still; scrolling lets the current statement drift away
     and the next one rise in word by word, while the sketch beside it changes with it. */
  { const man = $('.wb-man', el), lis = $$('.wb-ml li', el), N = lis.length; el._mfI = 0;
    man.classList.add('mf');
    const WS = lis.map(li => { const p = $('.wb-w', li); p.innerHTML = p.textContent.split(/(\s+)/).map(w => /^\s+$/.test(w) ? w : `<span class="wd">${w}</span>`).join(''); return $$('.wd', p); });
    const nEl = $('#mfN', el), bar = $('#mfBar', el); $('.wb-mc span', el).textContent = pad(N);
    gsap.set(WS.flat(), { opacity: 0, y: 28 });
    gsap.to(WS[0], { opacity: 1, y: 0, ease: 'power2.out', stagger: { amount: .6 }, scrollTrigger: { trigger: man, start: 'top 70%', end: 'top 5%', scrub: true } });
    const tl = gsap.timeline({ scrollTrigger: { trigger: man, start: 'top top', end: () => '+=' + innerHeight * .9 * (N - 1), pin: true, scrub: true,
      onUpdate: s => { const i = Math.min(N - 1, Math.round(s.progress * (N - 1))); if (i !== el._mfI) { el._mfI = i; nEl.textContent = pad(i + 1); el._mfPick && el._mfPick(i); }
        bar.style.transform = `scaleX(${(1 + s.progress * (N - 1)) / N})`; } } });
    for (let i = 1; i < N; i++) {
      tl.to(WS[i - 1], { opacity: 0, y: -24, ease: 'power2.in', duration: .32, stagger: { amount: .12 } }, i - 1 + .08)
        .fromTo(WS[i], { opacity: 0, y: 28 }, { opacity: 1, y: 0, ease: 'power2.out', duration: .3, stagger: { amount: .3 } }, i - 1 + .42);
    }
    tl.to({}, { duration: .001 }, N - 1);
    hold(tl.scrollTrigger, Array.from({ length: N - 1 }, (_, i) => [i / (N - 1) + .002, (i + 1) / (N - 1) - .002]));
    { const ds = $$('.wb-md .d', el), cs = $$('.wb-md figcaption span', el), lis = $$('.wb-ml li', el); let on = -1;
    Promise.all(ds.map(d => fetch(d.dataset.src).then(r => r.text()).then(t => { d.innerHTML = t; $$('path', d).forEach(p => { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1; }); }).catch(() => { })))
      .then(() => { let want = 0, busyD = false;
        /* one drawing at a time: it draws in about a second; a newer request waits for it to finish, then the old one fades out before the next starts */
        const run = () => { if (busyD || want === on || !ds[want]) return; busyD = true; const i = want, prev = ds[on];
          const draw = () => { on = i; ds.forEach((d, k) => d.classList.toggle('on', k === i)); cs.forEach((c, k) => c.classList.toggle('on', k === i));
            const ps = $$('path', ds[i]); gsap.killTweensOf(ps); gsap.set(ps, { strokeDashoffset: 1 });
            gsap.to(ps, { strokeDashoffset: 0, duration: .45, ease: 'power1.out', stagger: { amount: .65 }, onComplete: () => { busyD = false; run(); } }); };
          if (prev) { prev.classList.remove('on'); cs.forEach(c => c.classList.remove('on')); setTimeout(draw, 380); } else draw(); };
        const pick = i => { want = i; run(); };
        el._mfPick = pick; pick(el._mfI || 0); }); }
  }
  /* the closing line rises */
  if ($('.wb-leg', el)) { gsap.from('.wb-we', { opacity: 0, y: 16, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.wb-leg', start: 'top 70%' } });
    gsap.from($$('.wb-big .ln>span', el), { yPercent: 110, duration: 1.4, stagger: .14, ease: 'expo.out', scrollTrigger: { trigger: '.wb-leg', start: 'top 65%' } }); }
  /* achievements: the logos rise in a soft wave */
  { const p = $('.wb-ab>p', el); if (p && !AR) { p.innerHTML = p.textContent.replace(/(ISO 9001(?::2015)?|ISO 14001|ISO 45001|1998)/g, '<b>$1</b>').split(/(\s+)/).map(w => /^\s+$/.test(w) ? w : `<span class="wd">${w}</span>`).join('').replace(/<span class="wd">([^<]*)<b>/g, '<b><span class="wd">$1').replace(/<\/b>([^<]*)<\/span>/g, '$1</span></b>');
      const ws = $$('.wd', p); ScrollTrigger.create({ trigger: p, start: 'top 80%', end: 'bottom 50%', scrub: true, onUpdate: s => { const k = Math.round(s.progress * ws.length); ws.forEach((w, i) => w.style.opacity = i < k ? 1 : .18); } }); } }
  gsap.from($$('.wb-ab>p', el), { opacity: 0, y: 28, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.wb-ach', start: 'top 70%' } });
  $$('.wb-logos', el).forEach(g => gsap.from($$('a', g), { opacity: 0, y: 30, duration: 1.1, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: g, start: 'top 85%' } }));

};
const wImg = p => p.img && p.img[0], catL = c => WCAT[c] || '';
const wLoc = p => { if (AR) { const l = p.xa && (p.xa.f.find(([k]) => /الموقع/.test(k)) || [])[1]; return l ? l.split(/[،,]/)[0].trim() : ''; } const f = FACTS[p.s] || p.f || {}; return f.Location ? f.Location.split(',')[0].replace(/^(Diplomatic Quarter|DQ)$/, 'Riyadh') : ''; };
const wCard = (p, k) => `<a class="pc2" href="#p-${p.s}"><span class="im"><img src="${wImg(p)}" alt="${pN(p)}" loading="lazy"><span class="k">${catL(p.c[0])}</span>${p.new ? `<span class="nw">${T('New', 'جديد')}</span>` : ''}</span><b>${pN(p)}</b><small>${[wLoc(p), catL(p.c[0])].filter(Boolean).join(' · ')}</small></a>`;
V.projects = el => {
  const all = WORK.p, withImg = all.filter(p => p.img), hq = all.filter(p => p.hq);
  $('#wkN').textContent = all.length;
  // hero film: crossfading covers with slow push-in
  $('#wkSl').innerHTML = hq.map(p => `<img src="${wImg(p)}" alt="">`).join(''); const sl = $$('#wkSl img'); let si = 0;
  const showS = () => { sl.forEach((im, k) => { if (k === si) { gsap.to(im, { opacity: 1, duration: 1.6, ease: 'power2.out' }); gsap.fromTo(im, { scale: 1.12 }, { scale: 1, duration: 6.5, ease: 'none' }); } else gsap.to(im, { opacity: 0, duration: 1.6 }); }); $('#wkNow').textContent = pN(hq[si]); si = (si + 1) % sl.length; };
  showS(); const film = setInterval(showS, 5200);
  gsap.from('.wk-tx h1 .ln>span', { yPercent: 110, duration: 1.6, stagger: .1, ease: 'expo.out', delay: .2 });
  gsap.from('.wk-tx p,.wk-now', { opacity: 0, y: 30, duration: 1.4, ease: 'expo.out', delay: .6 });
  // sectors
  const counts = {}; all.forEach(p => p.c.forEach(c => counts[c] = (counts[c] || 0) + 1));
  const cover = c => { const p = all.find(p => p.c[0] === c && p.hq) || all.find(p => p.c.includes(c) && p.hq) || all.find(p => p.c.includes(c) && p.img); return p ? wImg(p) : ''; };
  $('#wkCats').innerHTML = `<div class="lbl l">${T('Sectors', 'القطاعات')}</div><h2>${T('Fourteen ways <em>we build.</em>', 'أربعة عشر <em>مجالًا نبني فيه.</em>')}</h2><div class="sc-g">${WORK.cats.map(([k, l]) => `<button class="sc" data-c="${k}"><img src="${cover(k)}" alt="" loading="lazy"><span class="n">${counts[k] || 0}</span><span class="t"><span>${T('Sector', 'قطاع')}</span><b>${l}</b></span></button>`).join('')}</div>`;
  gsap.from('.sc', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: '.sc-g', start: 'top 80%' } });
  // explorer
  let cat = 'all', view = 'g', q = '';
  $('#wkChips').innerHTML = `<button class="on" data-c="all">${T('All work', 'جميع الأعمال')}<sup>${all.length}</sup></button>` + WORK.cats.map(([k, l]) => `<button data-c="${k}">${l}<sup>${counts[k] || 0}</sup></button>`).join('');
  let trigs = [];
  function render(anim) {
    trigs.forEach(t => t.kill()); trigs = [];
    const ql = q.trim().toLowerCase();
    const list = all.filter(p => (cat === 'all' || p.c.includes(cat)) && (!ql || p.n.toLowerCase().includes(ql) || pN(p).includes(q.trim())));
    $('#wkT').innerHTML = cat === 'all' ? T('All <em>work.</em>', '<em>جميع الأعمال.</em>') : catL(cat).replace(' & ', ' &amp; ');
    $('#wkC').textContent = AR ? `${list.length} مشروع` : `${list.length} project${list.length === 1 ? '' : 's'}`;
    if (view === 'g') {
      const g = list.filter(p => p.img).sort((a, b) => (b.hq || 0) - (a.hq || 0)), rest = list.length - g.length;
      $('#wkOut').innerHTML = `<div class="wg">${g.map(wCard).join('')}${rest ? `<p class="wg-more">${AR ? `${rest} مشروعًا آخر بلا صور حتى الآن، تجدها جميعًا في <button class="lnk" data-go="i" style="display:inline-flex">الفهرس <i></i></button>` : `${rest} more project${rest > 1 ? 's' : ''} without photographs yet, see them all in the <button class="lnk" data-go="i" style="display:inline-flex">Index <i></i></button>`}</p>` : ''}${!list.length ? '<p class="wg-more">No projects match.</p>' : ''}</div>`;
    } else {
      const groups = cat === 'all' ? WORK.cats.map(c => c[0]) : [cat]; let n = 0; const seen = new Set();
      $('#wkOut').innerHTML = `<ul class="wi">${groups.map(gc => { const ps = list.filter(p => p.c.includes(gc) && (cat !== 'all' || !seen.has(p.s) && seen.add(p.s))); if (!ps.length) return '';
        return `<li class="g"><b>${catL(gc)}</b><span>${ps.length}</span></li>` + ps.map(p => `<li><a href="#p-${p.s}" data-img="${wImg(p) || ''}"><span class="no">${pad(++n)}</span><span class="nm">${pN(p)}</span><span class="cg">${p.c.map(catL).join(' · ')}</span><span class="dt${p.img ? ' y' : ''}" title="${p.img ? 'Photographs' : 'No photographs yet'}"></span></a></li>`).join(''); }).join('')}</ul>`;
    }
    $$('#wkOut [data-go]').forEach(b => b.onclick = () => setView('i'));
    const ims = $$('#wkOut .pc2 .im').filter(im => im.getBoundingClientRect().top > innerHeight * .95);
    gsap.set(ims, { clipPath: 'inset(100% 0% 0% 0%)' });
    if (ims.length) trigs = ScrollTrigger.batch(ims, { start: 'top 95%', once: true, onEnter: b => gsap.to(b, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, stagger: .08, ease: 'expo.out' }) });
    if (anim) gsap.fromTo('#wkOut', { opacity: 0 }, { opacity: 1, duration: .6, ease: 'power2.out' });
  }
  const toTop = () => { const y = scrollY + $('#wkX').getBoundingClientRect().top; if (Math.abs(scrollY - y) > 4) lenis.scrollTo(y, { duration: 1.1, force: true }); };
  const chips = $('#wkChips');
  function setCat(c, scroll) { cat = c; $$('#wkChips button').forEach(b => b.classList.toggle('on', b.dataset.c === c)); const on = $(`#wkChips button[data-c="${c}"]`);
    if (on) gsap.to(chips, { scrollLeft: on.offsetLeft - chips.clientWidth / 2 + on.offsetWidth / 2, duration: .7, ease: 'power3.out' });
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    render(true); ScrollTrigger.refresh(); if (scroll) toTop(); }
  function setView(v) { if (v === view) return; view = v; $$('#wkV button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); document.activeElement && document.activeElement.blur && document.activeElement.blur(); render(true); ScrollTrigger.refresh(); toTop(); }
  $$('#wkChips button').forEach(b => b.onclick = () => setCat(b.dataset.c, true));
  $$('.sc').forEach(b => b.onclick = () => setCat(b.dataset.c, true));
  $$('#wkV button').forEach(b => b.onclick = () => setView(b.dataset.v));
  let qt; $('#wkQ').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { q = e.target.value; render(false); ScrollTrigger.refresh(); }, 200); };
  // index hover image
  const fl = $('#hfl2'), fx = gsap.quickTo(fl, 'x', { duration: .6, ease: 'power3' }), fy = gsap.quickTo(fl, 'y', { duration: .6, ease: 'power3' });
  const mv = e => { fx(e.clientX + 30); fy(e.clientY - 120); }, ov = e => { const a = e.target.closest('.wi a'); if (a && a.dataset.img) { $('img', fl).src = a.dataset.img; fl.style.opacity = 1; fl.style.transform = 'scale(1)'; } else { fl.style.opacity = 0; fl.style.transform = 'scale(.85)'; } };
  const hov = matchMedia('(hover:hover)').matches; if (hov) { addEventListener('mousemove', mv); document.addEventListener('mouseover', ov); }
  const bar = $('#wkBar'), nv = $('#nav'), barT = () => { bar.style.setProperty('--nh', nv.offsetHeight + 'px'); bar.classList.toggle('nv', !nv.classList.contains('hide')); }; gsap.ticker.add(barT);
  const back = WKST && cur && cur.v === 'project' ? WKST : null;
  if (back) { cat = back.cat; view = back.view; $$('#wkChips button').forEach(b => b.classList.toggle('on', b.dataset.c === cat)); $$('#wkV button').forEach(b => b.classList.toggle('on', b.dataset.v === view)); }
  render(false);
  if (back) { ScrollTrigger.refresh(); lenis.scrollTo(back.y, { immediate: true, force: true }); const on = $('#wkChips .on'); if (on) chips.scrollLeft = on.offsetLeft - chips.clientWidth / 2 + on.offsetWidth / 2; }
  if (PENDCAT) { const c = PENDCAT; PENDCAT = null; setTimeout(() => setCat(c, true), 400); }
  return () => { WKST = { cat, view, y: scrollY }; trigs.forEach(t => t.kill()); gsap.ticker.remove(barT); clearInterval(film); removeEventListener('mousemove', mv); document.removeEventListener('mouseover', ov); fl.style.opacity = 0; };
};
/* ---------- case studies (cases.js): cream editorial pages in three acts, after DAO's case-study documents ---------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const csFc = c => { const [l, r] = String(c || '').split('|'); return (l || r) ? `<figcaption>${l ? `<span>${l}</span>` : '<span></span>'}${r ? `<span class="sr">${r}</span>` : ''}</figcaption>` : ''; };
const csAr = s => { const m = /width="(\d+)" height="(\d+)"/.exec(CS_SZ(s)); return m ? `--ar:${(m[1] / m[2]).toFixed(4)}` : ''; };
const csIm = (s, cls = '') => `<img${cls ? ` class="${cls}"` : ''} src="${s}" alt=""${CS_SZ(s)} loading="lazy">`;
function caseBlock(b) {
  switch (b.t) {
    case 'act': return `<header class="cs-act" data-cs><small>Act ${b.n}:</small><h2>${b.name}</h2></header>`;
    case 'sec': return `<header class="cs-sec" data-cs><div>${b.pre ? `<p class="pre">${b.pre}</p>` : ''}<div class="hd">${b.no ? `<span class="no">${b.no}.</span>` : ''}<h3>${b.h}</h3></div>${b.k ? `<p class="k">${b.k}</p>` : ''}${b.k2 ? `<p class="kk">${b.k2}</p>` : ''}</div>${b.tag ? `<span class="tag">${b.tag}</span>` : ''}</header>`;
    case 'p': return `<div class="cs-p${b.it ? ' it' : ''}" data-cs><p>${b.x}</p>${b.src ? `<small>${b.src}</small>` : ''}</div>`;
    case 'lbl': return `<h4 class="cs-lbl" data-cs>${b.x}</h4>`;
    case 'img': return `<figure class="cs-img${b.sketch ? ' sk' : ''}" style="${csAr(b.src)}${b.mw ? `;width:${b.mw}px` : ''}" data-cs><button data-lb>${csIm(b.src)}</button>${csFc(b.cap)}</figure>`;
    case 'imgs': return `<div class="cs-imgs n${b.items.length}${b.mid ? ' mid' : ''}${b.pair ? ' pair' : ''}${b.tight ? ' tight' : ''}" data-cs>${b.items.map(([s, c]) => `<figure><button data-lb>${csIm(s)}</button>${csFc(c)}</figure>`).join('')}${b.cap ? `<div class="all">${csFc(b.cap)}</div>` : ''}</div>`;
    case 'draw': return `<figure class="cs-draw" data-cs><div style="${csAr(b.src)}${b.mw ? `;width:${b.mw}px` : ''}"><button data-lb>${csIm(b.src)}</button>${csFc(b.cap)}</div></figure>`;
    case 'split': return `<div class="cs-split" data-cs><div>${b.h ? `<h4>${b.h}</h4>` : ''}<p>${b.x}</p>${b.src ? `<small>${b.src}</small>` : ''}</div><figure style="${csAr(b.img)}"><button data-lb>${csIm(b.img)}</button>${csFc(b.cap)}</figure></div>`;
    case 'quote': return `<blockquote class="cs-quote" data-cs><div class="qt"><p>“${b.x}”</p><cite><b>${b.by}</b>${b.note ? `<span>${b.note}</span>` : ''}</cite></div>${b.portrait ? `<figure class="pt">${csIm(b.portrait)}<figcaption>Rasem Badran</figcaption></figure>` : ''}${b.side ? `<figure class="sd"><button data-lb>${csIm(b.side[0])}</button><figcaption><span>${b.side[1]}</span></figcaption></figure>` : ''}</blockquote>`;
    case 'iq': return `<blockquote class="cs-iq" data-cs><figure><button data-lb>${csIm(b.img)}</button></figure><div><p>“${b.x}”</p><cite><b>${b.by}</b><span>${b.note}</span></cite></div></blockquote>`;
    case 'q': return `<div class="cs-q" data-cs><p>${b.x}</p><i></i></div>`;
    case 'end': return `<div class="cs-end" data-cs>${b.pre ? `<small>${b.pre}</small>` : ''}<p>${b.x}</p>${b.by ? `<cite>${b.by}</cite>` : ''}<i></i></div>`;
    case 'stmt': return `<p class="cs-stmt${b.pl ? ' pn' : ''}" data-cs>${b.x}</p>`;
    case 'legend': return `<ol class="cs-leg" data-cs>${b.items.map((x, i) => `<li><b>${i + 1}</b>${x}</li>`).join('')}</ol>`;
    case 'rows': return `<div class="cs-rows${b.g ? ' g' : ''}">${b.items.map(it => `<div class="cs-row" data-cs><div>${it.k ? `<span class="k">${it.k}</span>` : ''}<h5>${it.h}</h5><p>${it.x}</p></div>${csIm(it.img, 'pg')}</div>`).join('')}</div>`;
    case 'cards': return `<div class="cs-cards n${b.items.length}" data-cs>${b.items.map(([h, s, x, im]) => `<div>${im ? csIm(im, 'pg') : ''}<i class="ln"></i><h5>${h}</h5>${s ? `<b>${s}</b>` : ''}<p>${x}</p></div>`).join('')}</div>`;
    case 'feat': return `<div class="cs-feat${b.g ? ' g' : ''}${b.img || b.big ? '' : ' solo'}" data-cs><div class="tx">${b.items.map(it => `<div>${it.k ? `<span class="k">${it.k}</span>` : '<i class="ln"></i>'}${it.yr ? `<span class="yr">${it.yr}</span>` : ''}${it.h ? `<h5>${it.h}</h5>` : ''}<p>${it.x}</p>${it.note ? `<p class="nt">${it.note}</p>` : ''}</div>`).join('')}</div>${b.img ? `<figure class="${b.logo ? 'lg' : ''}" style="${csAr(b.img)}">${b.logo ? csIm(b.img) : `<button data-lb>${csIm(b.img)}</button>`}${csFc(b.cap)}</figure>` : ''}${b.big ? `<span class="big">${b.big}</span>` : ''}</div>`;
    case 'seq': return `<div class="cs-seq" data-cs><ol>${b.items.map(x => `<li>${x}</li>`).join('')}</ol><small>${b.cap}</small></div>`;
    case 'tl': return `<div class="cs-tl" data-cs><div class="lbl">${b.h}</div><div class="ax" style="grid-template-columns:repeat(${b.items.length},1fr)">${b.items.map(it => `<div class="${(b.hi || []).includes(it[0]) ? 'hi' : (b.ol || []).includes(it[0]) ? 'ol' : ''}"><em>${it[4] || ''}</em><i></i><span>${it[0]}</span></div>`).join('')}</div><ol>${b.items.map(it => `<li class="${(b.hi || []).includes(it[0]) ? 'hi' : (b.ol || []).includes(it[0]) ? 'ol' : ''}"><b>${it[0]}</b><div><h5>${it[1]}</h5><p>${it[2]}</p><small>Source: ${it[3]}</small></div></li>`).join('')}</ol></div>`;
  } return '';
}
function caseHTML(c, p) {
  return `<section class="cs-hero" data-navw><img src="${c.hero}" alt="${c.title}"><div class="sh"></div>
    <div class="t"><div class="tg">${c.tag}</div><h1>${c.title.split(' ').map(w => `<span class="ln"><span>${w}</span></span>`).join(' ')}</h1><div class="ar">${c.ar}</div><p class="sb">${c.sub}</p></div>
    ${c.award ? `<div class="aw"><b>${c.award[0]}</b><span>${c.award[1]}</span></div>` : ''}<div class="hc">${c.heroCap || ''}</div></section>
  <section class="cs"><div class="cs-in">
    <div class="cs-open${c.emblem ? ' em' : ''}"><div><p class="st${c.bar ? ' bar' : ''}">${c.statement}</p><ul class="mt">${c.meta.map(m => `<li>${m}</li>`).join('')}</ul></div>${c.emblem ? `<img class="emb" src="${c.emblem}" alt="1995 Aga Khan Award"${CS_SZ(c.emblem)}>` : ''}</div>
    ${c.blocks.map(caseBlock).join('')}
  </div></section>`;
}
V.project = (el, r) => {
  const p = WS[r.slug], f = FACTS[p.s] || Object.assign({}, p.f || {}, p.d ? { d: p.d[0], d2: p.d[1] } : {}), sib = WORK.p.filter(x => x.c.includes(p.c[0])), i = sib.indexOf(p);
  const nx = sib.slice(i + 1).concat(sib.slice(0, i)).find(x => x.img) || WORK.p.find(x => x.img && x !== p);
  const imgs = p.img || [], lay = ['w', 'w2', 'f', 'h', 'h'];
  const CS = window.CASES && CASES[p.s] && !(AR && p.xa);
  if (CS) {
    $('#prW').innerHTML = `<a class="pj-back" href="#projects" aria-label="Back to all projects"><i></i><span>All projects</span></a>` + caseHTML(CASES[p.s], p) + `<a class="pj-n" href="#p-${nx.s}" data-navw id="pjN"><img src="${wImg(nx)}" alt="${nx.n}" loading="lazy"><div class="t"><div class="lbl l">${T('Next project', 'المشروع التالي')}</div><h2>${pN(nx)}</h2><div class="bar"><i></i></div></div></a>`;
    $('#ftImg').src = CASES[p.s].hero; $('#ftCap').textContent = CASES[p.s].title;
    gsap.from('.cs-hero h1 .ln>span', { yPercent: 110, duration: 1.4, stagger: .06, ease: 'expo.out', delay: .25 });
    gsap.from('.cs-hero .tg,.cs-hero .ar,.cs-hero .sb,.cs-hero .aw', { opacity: 0, y: 24, duration: 1.2, stagger: .08, ease: 'expo.out', delay: .5 });
    gsap.to('.cs-hero img', { yPercent: 14, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.cs-hero', start: 'top top', end: 'bottom top', scrub: true } });
    $$('.cs [data-cs]').forEach(e => gsap.fromTo(e, { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 88%' } }));
    $$('.cs .cs-end i,.cs .cs-q i').forEach(e => gsap.fromTo(e, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 90%' } }));
    $$('.cs img').forEach(i => i.complete || i.addEventListener('load', () => ScrollTrigger.refresh(), { once: true }));
    const lb = $$('.cs [data-lb] img').map(i => i.src); $$('.cs [data-lb]').forEach((b, k) => b.addEventListener('click', () => lbOpen(lb, k)));
    const nst = ScrollTrigger.create({ trigger: '#pjN', start: 'top top', end: '+=70%', pin: true, scrub: true, onUpdate: s => { $('#pjN .bar i').style.transform = `scaleX(${s.progress})`; gsap.set('#pjN img', { scale: 1.15 - .15 * s.progress }); }, onLeave: () => { location.hash = '#p-' + nx.s; } });
    return () => nst.kill();
  }
  /* ---- the project story: facts band, chapters (Challenge · Approach · Impact) with photographs woven between them ---- */
  const X = (AR && p.xa) || p.x || null, rest = imgs.slice(1), LT = AR && !p.xa ? ' dir="ltr" lang="en"' : '';
  const facts = X && X.f.length ? [[T('Sector', 'القطاع'), p.c.map(catL).join(' · ')], ...X.f] : [['Sector', p.c.map(catL).join(' · ')], ...['Location', 'Client', 'Services', 'Area', 'Year', 'Status', 'Award'].filter(k => f[k]).map(k => [k, f[k]])];
  const acts = X && X.a.length ? X.a : [[T('The project', 'المشروع'), AR ? [`${pN(p)}، ضمن أعمالنا في ${catL(p.c[0])}.`] : f.d ? [f.d].concat(f.d2 ? [f.d2] : []) : [`${p.n}, part of our ${catL(p.c[0]).toLowerCase()} portfolio.`]]];
  const rel = WORK.p.filter(x => x !== p && x.img && x.c.some(c => p.c.includes(c))).slice(0, 3);
  const fv = (k, v) => /servic|الخدمات/i.test(k) ? `<span class="tags">${v.split(/\s*[|·,]\s*/).filter(Boolean).map(t => `<i>${t}</i>`).join('')}</span>` : v;
  /* key figures: area, construction cost and completion year are lifted out and drawn large; everything else sits in a quiet line */
  const kf = [], used = new Set();
  const num = (k, v, label) => { if (/confidential|n\/a|tbd/i.test(v)) return; const m = v.match(/^(.*?)(\d[\d,]*(?:\.\d+)?)(.*)$/); if (!m) return;
    let n = parseFloat(m[2].replace(/,/g, '')), pre = m[1].trim(), post = m[3].trim().replace(/^m2\b/i, 'm²').replace(/\bm2\b/i, 'm²'), dec = 0, show;
    if (/cost|تكلفة/i.test(k) && n < 1000 || /area|plot|size|مساحة|المساحة/i.test(k) && n < 10 || m[3].trim().length > 14) return;
    if (/cost|تكلفة/i.test(k) && n >= 1e6) { n = +(n / 1e6).toFixed(n >= 1e8 ? 0 : 1); dec = n % 1 ? 1 : 0; post = T('M ', 'مليون ') + post; }
    if (/^(19|20)\d\d$/.test(m[2])) { show = m[2]; return { k: label, n: null, show, pre: pre.replace(/[,]/g, ''), post: post.replace(/^[-–]\s*/, '– '), dec: 0 }; }
    show = n.toLocaleString('en', { maximumFractionDigits: dec }); return { k: label, n, show, pre, post: post.trim().replace(/^m2$/i, 'm²'), dec }; };
  const pick = (re, label) => { const e = facts.find(([k, v]) => re.test(k) && !used.has(k) && !/confidential/i.test(v)); if (!e) return; const r = num(e[0], e[1], label || e[0]); if (r) { kf.push(r); used.add(e[0]); } };
  pick(/built.?up area|total.*area|^area$|project area|site area|plot size|total plot|المساحة|مساحة/i, AR ? 'المساحة' : undefined);
  pick(/construction cost|^cost$|approximate construction cost|تكلفة/i, T('Construction cost', 'تكلفة البناء'));
  pick(/completion date|completion year|year of completion|^year$|الانتهاء|الإنجاز|^السنة$/i, AR ? 'سنة الإنجاز' : /^year$/i.test((facts.find(([k]) => /^year$/i.test(k)) || [])[0] || '') ? 'Year' : 'Completed');
  const meta = facts.filter(([k]) => !used.has(k));
  const fig = (src, k, cls = '') => `<button class="pj-im ${cls}" data-k="${imgs.indexOf(src)}"><img src="${src}" alt="${pN(p)}" loading="lazy"></button>`;
  let ri = 0; const take = n => { const o = rest.slice(ri, ri + n); ri += o.length; return o; };
  const media = i => { if (i % 2 === 0) { const o = take(1); return o.length ? `<div class="pj-full">${fig(o[0])}<span class="cap">${pN(p)}</span></div>` : ''; }
    const o = take(2); return o.length === 2 ? `<div class="pj-pair">${fig(o[0])}${fig(o[1])}</div>` : o.length ? `<div class="pj-full">${fig(o[0])}</div>` : ''; };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const paras = ps => { let lead = '', body = ps.slice();
    if (typeof body[0] === 'string') { const m = AR ? body[0].match(/^(.{40,260}?[.!?؟])\s+(?=\S)/) : body[0].match(/^(.{40,260}?[.!?])\s+(?=[A-Z“"(])/); if (m) { lead = m[1]; body[0] = body[0].slice(m[0].length); } else { lead = body.shift(); } }
    const len = body.reduce((a, t) => a + (Array.isArray(t) ? t.join(' ').length : t.length), 0), fold = len > 520;
    const mk = t => esc(t).replace(/(\d[\d,.]*(?:[\s-]?(?:by|x|×)[\s-]?\d[\d,.]*)?(?:[\s-]?(?:-?meters?|-?metres?|m²|m2|sqm|km|hectares|ha|%|SAR|USD|JOD|worshippers|visitors|people|rooms|beds|units|floors|storeys|stories|متر مربع|م²|كم|مصلٍّ|مصل|سرير|غرفة|طابق|هكتار))?)/g, '<mark>$1</mark>');
    return (lead ? `<p class="lead">${esc(lead)}</p>` : '') + (body.length ? `<div class="bd${fold ? ' fold' : ''}"><div class="bi">${body.map(t => Array.isArray(t) ? `<ul>${t.map(li => `<li>${mk(li)}</li>`).join('')}</ul>` : `<p>${mk(t)}</p>`).join('')}</div>${fold ? `<button class="more" type="button"><span>${T('Read more', 'اقرأ المزيد')}</span><i></i></button>` : ''}</div>` : ''); };
  const big = h => /impact|result|outcome|legacy|الأثر|التأثير/i.test(h);
  const actsHTML = acts.map(([h, ps], i) => `<section class="pj-a${big(h) ? ' big' : ''}" id="pa${i}"><div class="pj-ah"><span class="no">${pad(i + 1)}</span><h2>${esc(h)}</h2><i></i></div>
      <div class="pj-ab">${paras(ps)}</div></section>${i < acts.length - 1 ? media(i) : acts.length === 1 ? media(0) + media(1) : ''}`).join('');
  const left = rest.slice(ri);
  $('#prW').innerHTML = `
  <a class="pj-back" href="#projects" aria-label="${T('Back to all projects', 'العودة إلى جميع المشاريع')}"><i></i><span>${T('All projects', 'جميع المشاريع')}</span></a>
  <section class="pj-h${imgs[0] ? '' : ' noimg'}"${imgs[0] ? ' data-navw' : ''}>${imgs[0] ? `<img src="${imgs[0]}" alt="${pN(p)}">` : ''}<span class="ix">${pad(i + 1)} / ${pad(sib.length)}</span>
    <div class="t"><div class="k">${p.c.map(c => `<a href="#projects" data-cat="${c}">${catL(c)}</a>`).join('')}</div><h1 dir="auto">${pN(p).split(' ').map(w => `<span class="ln"><span>${w}</span></span>`).join(' ')}</h1></div></section>
  <section class="pj-fb"${LT}><div class="pj-bd"><div class="pj-bh"><span><i></i>${T('Project data', 'بيانات المشروع')}</span><span>${pN(p)}</span></div>${kf.length ? `<div class="pj-kf">${kf.map(x => `<div class="kf"><span class="l">${esc(x.k)}</span><span class="v">${x.pre ? `<small>${esc(x.pre)}</small>` : ''}<b${x.n != null ? ` data-n="${x.n}" data-d="${x.dec}"` : ''}>${esc(x.show)}</b>${x.post ? `<small>${esc(x.post)}</small>` : ''}</span><i class="kfs"></i></div>`).join('')}</div>` : ''}
    <dl class="pj-meta">${meta.map(([k, v]) => `<div${/servic|الخدمات/i.test(k) ? ' class="w"' : ''}><dt>${esc(k)}</dt><dd>${fv(k, esc(v))}</dd></div>`).join('')}</dl></div></section>
  ${acts.length > 1 ? `<nav class="pj-cn"${LT} aria-label="Chapters"><a class="bk" href="#projects" dir="${AR ? 'rtl' : 'ltr'}"><i></i>${T('All projects', 'جميع المشاريع')}</a>${acts.map(([h], i) => `<a href="#" data-a="${i}"><b>${pad(i + 1)}</b>${esc(h)}</a>`).join('')}<i class="pg"></i></nav>` : ''}
  <article class="pj-st"${LT}>${actsHTML}
    ${left.length ? `<div class="pj-strip"><div class="hd"><span>${T('Gallery', 'المعرض')}</span><span class="pjc">${pad(left.length)} ${T('images', 'صور')}</span><button class="pv" aria-label="Previous"><i class="chv l"></i></button><button class="nx" aria-label="Next"><i class="chv"></i></button></div><div class="tr">${left.map(x => fig(x)).join('')}</div></div>` : ''}
    
  </article>
  ${rel.length ? `<section class="pj-r"><div class="lbl l" style="margin-bottom:16px">${T('More in', 'المزيد في')} ${catL(p.c[0])}</div><h3>${T('Related <em>work.</em>', 'أعمال <em>ذات صلة.</em>')}</h3><div class="wg">${rel.map(wCard).join('')}</div></section>` : ''}
  <a class="pj-n" href="#p-${nx.s}" data-navw id="pjN"><img src="${wImg(nx)}" alt="${nx.n}" loading="lazy"><div class="t"><div class="lbl l">${T('Next project', 'المشروع التالي')}</div><h2>${pN(nx)}</h2><div class="bar"><i></i></div></div></a>`;
  $('#ftImg').src = imgs[imgs.length - 1] || wImg(nx); $('#ftCap').textContent = pN(p);
  $$('.pj-h .k a').forEach(a => a.onclick = () => { PENDCAT = a.dataset.cat; });
  gsap.from('.pj-h h1 .ln>span', { yPercent: 110, duration: 1.4, stagger: .06, ease: 'expo.out', delay: .25 });
  gsap.from('.pj-back', { opacity: 0, x: -20, duration: 1, delay: .6, ease: 'expo.out' });
  if (imgs[0]) gsap.to('.pj-h img', { yPercent: 14, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.pj-h', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.from('.pj-bd', { y: 40, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.pj-fb', start: 'top 92%' } });
  gsap.from('.pj-meta>div', { y: 20, opacity: 0, duration: 1.1, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: '.pj-fb', start: 'top 88%' } });
  $$('.pj-kf .kf').forEach((c, k) => { const st = { trigger: '.pj-fb', start: 'top 85%' };
    gsap.from($('.kfs', c), { scaleX: 0, duration: 1.6, delay: .3 + k * .12, ease: 'expo.inOut', scrollTrigger: st });
    gsap.from($$('.v,.l', c), { y: 26, opacity: 0, duration: 1.1, delay: .15 + k * .12, stagger: .08, ease: 'expo.out', scrollTrigger: st });
    const b = $('b[data-n]', c); if (b) { const n = +b.dataset.n, dp = +b.dataset.d, o = { v: 0 }; gsap.to(o, { v: n, duration: 1.8, delay: .2 + k * .12, ease: 'power3.out', scrollTrigger: st, onUpdate: () => b.textContent = o.v.toLocaleString('en', { minimumFractionDigits: dp, maximumFractionDigits: dp }) }); } });
  $$('.pj-a').forEach(a => { gsap.from($('.pj-ah i', a), { scaleX: 0, duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: a, start: 'top 80%' } });
    gsap.from($$('.pj-ah .no,.pj-ah h2', a), { yPercent: 60, opacity: 0, duration: 1.2, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: a, start: 'top 80%' } }); });
  $$('.pj-full,.pj-pair .pj-im').forEach(b => { gsap.fromTo(b, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 90%' } }); });
  $$('.pj-full img').forEach(im => gsap.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: im.closest('.pj-full'), start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.pj-st .pj-im').forEach(b => b.onclick = () => lbOpen(imgs, +b.dataset.k));
  /* long chapters open as an excerpt; Read more unfolds the rest */
  $$('.pj-ab .bd.fold').forEach(bd => { const bi = $('.bi', bd), btn = $('.more', bd), lab = $('span', btn), shut = () => Math.round(parseFloat(getComputedStyle(bi).lineHeight) * 4.2);
    gsap.set(bi, { height: shut() });
    btn.onclick = () => { const open = !bd.classList.contains('open'); bd.classList.toggle('open', open); lab.textContent = open ? T('Show less', 'عرض أقل') : T('Read more', 'اقرأ المزيد');
      gsap.to(bi, { height: open ? bi.scrollHeight : shut(), duration: .8, ease: 'expo.inOut', onComplete: () => { if (open) bi.style.height = 'auto'; ScrollTrigger.refresh(); } }); }; });
  { const tr = $('.pj-strip .tr'); if (tr) { const by = d => tr.scrollBy({ left: d * tr.clientWidth * .8, behavior: 'smooth' }); $('.pj-strip .pv').onclick = () => by(-1); $('.pj-strip .nx').onclick = () => by(1); } }
  { const cn = $('.pj-cn'); if (cn) { const ls = $$('a:not(.bk)', cn), pg = $('.pg', cn), secs = $$('.pj-a');
      ScrollTrigger.create({ trigger: '.pj-st', start: 'top 70%', end: 'bottom 40%', onToggle: st => $('.pj-back').classList.toggle('away', st.isActive) });
      ls.forEach(l => l.onclick = e => { e.preventDefault(); const t = $('#pa' + l.dataset.a); window.__lenis ? __lenis.scrollTo(t, { offset: -120, duration: 1.2 }) : t.scrollIntoView({ behavior: 'smooth' }); });
      secs.forEach((sc, k) => ScrollTrigger.create({ trigger: sc, start: 'top 55%', end: 'bottom 55%', onToggle: st => { if (st.isActive) ls.forEach((l, j) => l.classList.toggle('on', j === k)); } }));
      ScrollTrigger.create({ trigger: '.pj-st', start: 'top 60%', end: 'bottom 60%', onUpdate: st => pg.style.transform = `scaleX(${st.progress})` }); } }
  // next project: hold to arrive
  const nst = ScrollTrigger.create({ trigger: '#pjN', start: 'top top', end: '+=70%', pin: true, scrub: true, onUpdate: s => { $('#pjN .bar i').style.transform = `scaleX(${s.progress})`; gsap.set('#pjN img', { scale: 1.15 - .15 * s.progress }); }, onLeave: () => { location.hash = 'p-' + nx.s; } });
  return () => nst.kill();
};
/* lightbox */
let LBI = [], LBK = 0;
function lbShow() { $('#lbI').src = LBI[LBK]; $('#lbC').textContent = `${pad(LBK + 1)} / ${pad(LBI.length)}`; gsap.fromTo('#lbI', { opacity: 0, scale: .97 }, { opacity: 1, scale: 1, duration: .6, ease: 'expo.out' }); }
function lbOpen(list, k) { LBI = list; LBK = k; lenis.stop(); gsap.to('#lb', { autoAlpha: 1, duration: .5 }); lbShow(); }
function lbClose() { gsap.to('#lb', { autoAlpha: 0, duration: .4 }); lenis.start(); }
$('#lbX').onclick = lbClose; $('#lbP').onclick = () => { LBK = (LBK - 1 + LBI.length) % LBI.length; lbShow(); }; $('#lbN').onclick = () => { LBK = (LBK + 1) % LBI.length; lbShow(); };
addEventListener('keydown', e => { if ($('#lb').style.visibility !== 'visible') return; if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowRight') $('#lbN').click(); if (e.key === 'ArrowLeft') $('#lbP').click(); });
let PENDCAT = null, WKST = null;

/* ================= INSIGHTS (News, Blogs, Publications, article reader) =================
   all items, wording, dates, images and links come from dao-badran.com / ar.dao-badran.com (img/insights.json) */
let INS = null, INP = null;
const insLoad = () => INP || (INP = Promise.all([fetch('img/insights.json').then(r => r.json()), fetch('img/ib/thumbs.json').then(r => r.json()).catch(() => ({}))]).then(([d, th]) => {
  const L = AR ? d.ar : d.en; INS = { all: L, n: L.filter(x => x.k === 'news'), b: L.filter(x => x.k === 'blog'), pub: AR ? d.pub.ar : d.pub.en, cov: d.pub.cov, by: {}, th, bd: {} };
  L.forEach(x => INS.by[x.s] = x); return INS; }));
const MON = AR ? ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'] : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fdt = (d, noY) => { const [y, m, dd] = d.split('-'); return `${+dd} ${MON[+m - 1]}${noY ? '' : ' ' + y}`; };
const rmin = w => { const m = Math.max(1, Math.round(w / 200)); return AR ? `${m} ${m > 2 && m < 11 ? 'دقائق' : 'دقيقة'} قراءة` : `${m} min read`; };
const isAr = s => /[؀-ۿ]/.test((s || '').slice(0, 200));
const dirA = s => !AR && isAr(s) ? ' dir="rtl" lang="ar"' : (AR && !isAr(s) ? ' dir="ltr" lang="en"' : '');
const iHref = x => x.pdf && !x.h.replace(/<[^>]+>/g, '').trim().replace(/Financial Statement 2023\.pdf|Download PDF/g, '').trim() ? x.pdf : '#i-' + x.s;
const iExt = x => iHref(x).startsWith('http') ? ' target="_blank" rel="noopener"' : '';
const IM = p => (INS.th && INS.th[p]) || p;
const insBundle = s => { const x = INS.by[s]; return !x || !x.bf || INS.bd[s] ? Promise.resolve() : fetch(`img/ib/${x.bf}.json`).then(r => r.json()).then(m => INS.bd[s] = m).catch(() => { INS.bd[s] = {}; }); };
const thumb = (x, cls = '') => x.i ? `<img${cls} src="${IM(x.i)}" alt="" loading="lazy">` : `<span class="nim">DAO</span>`;
const DOC = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h8l4 4v16H6z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M14 2v4h4M9 12h6M9 15h6M9 18h4" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>`;
function insReveal(el) {
  gsap.from($$('.in-hero > *:not(.in-sk):not(.ct-sk), .in-hs > div > *, .ct-h > div > *', el).filter(n => !n.matches('.in-hs > div, .ct-h > div')), { y: 30, opacity: 0, duration: 1.2, stagger: .08, ease: 'expo.out', delay: .2 });
  $$('[data-in]', el).forEach(n => gsap.from(n, { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: n, start: 'top 90%' } }));
}
V.journal = el => {
  const N = INS.n, lead = N[0], recent = N.slice(1, 4), rest = N.slice(4), yrs = [...new Set(rest.map(x => x.d.slice(0, 4)))];
  $('#inNM').innerHTML = `<b>${N.length}</b> ${T('stories', 'خبرًا')} · ${N[N.length - 1].d.slice(0, 4)} – ${N[0].d.slice(0, 4)}`;
  const row = x => `<li><a href="${iHref(x)}"${iExt(x)}><span class="d">${fdt(x.d, 1)}</span><div class="tx"><h4${dirA(x.t)}>${x.t}</h4>${x.x ? `<p${dirA(x.x)}>${x.x}</p>` : ''}${x.pdf ? `<span class="pdf">${DOC}${T('Download PDF', 'تحميل الملف')}</span>` : ''}</div><div class="th">${thumb(x)}</div></a></li>`;
  $('#inN').innerHTML = `
  <a class="in-lead" href="#i-${lead.s}" data-in><figure>${thumb(lead)}</figure><div class="t"><span class="d">${fdt(lead.d)} · ${rmin(lead.w)}</span><h2${dirA(lead.t)}>${lead.t}</h2><p${dirA(lead.x)}>${lead.x}</p><span class="more">${T('Read story', 'اقرأ الخبر')}<i></i></span></div></a>
  <div class="in-rc">${recent.map(x => `<a href="${iHref(x)}"${iExt(x)} data-in><figure>${thumb(x)}</figure><span class="d">${fdt(x.d)}</span><h3${dirA(x.t)}>${x.t}</h3></a>`).join('')}</div>
  <section class="in-ar"><div class="in-ar-h"><h2>${T('Archive', 'الأرشيف')}</h2><nav class="in-yrs" id="inYrs"><button class="on" data-y="">${T('All', 'الكل')}</button>${yrs.map(y => `<button data-y="${y}">${y}</button>`).join('')}</nav></div>
  ${yrs.map(y => `<div class="in-yr" data-y="${y}"><h3 class="yr">${y}</h3><ul class="in-l">${rest.filter(x => x.d.startsWith(y)).map(row).join('')}</ul></div>`).join('')}</section>`;
  const sk = $('.in-sk .sk', el);
  if (sk) fetch(sk.dataset.src).then(r => r.text()).then(t => { if (!sk.isConnected) return; sk.innerHTML = t; const ps = $$('path', sk);
    ps.forEach(p => p.setAttribute('pathLength', '1')); gsap.set(ps, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.to(ps, { strokeDashoffset: 0, duration: .55, ease: 'power1.out', stagger: { amount: 3 }, delay: .5 }); }).catch(() => { });
  $$('#inYrs button').forEach(b => b.onclick = () => {
    $$('#inYrs button').forEach(x => x.classList.toggle('on', x === b));
    $$('.in-yr', el).forEach(g => g.style.display = !b.dataset.y || g.dataset.y === b.dataset.y ? '' : 'none');
    ScrollTrigger.refresh(); lenis.scrollTo($('.in-ar', el), { offset: -90, duration: 1 });
  });
  insReveal(el);
};
V.blogs = el => {
  const B = INS.b, f = B[0];
  $('#inBM').innerHTML = `<b>${B.length}</b> ${T('essays', 'مقالات')} · ${B[B.length - 1].d.slice(0, 4)} – ${B[0].d.slice(0, 4)}`;
  $('#inB').innerHTML = `<a class="in-lead bl-f" href="#i-${f.s}" data-in><figure>${thumb(f)}</figure><div class="t"><span class="n">01</span><span class="d">${fdt(f.d)} · ${rmin(f.w)}</span><h2${dirA(f.t)}>${f.t}</h2><p${dirA(f.x)}>${f.x}</p><span class="more">${T('Read essay', 'اقرأ المقال')}<i></i></span></div></a>
  <div class="in-bg">${B.slice(1).map((x, i) => `<a href="#i-${x.s}" data-in><figure>${thumb(x)}</figure><span class="n">${pad(i + 2)}</span><span class="d">${fdt(x.d)} · ${rmin(x.w)}</span><h3${dirA(x.t)}>${x.t}</h3><p${dirA(x.x)}>${x.x}</p></a>`).join('')}</div>`;
  insReveal(el);
};
V.publications = el => {
  const rel = INS.all.find(x => /^discourse-between-heritage/.test(x.s));
  $('#inP').innerHTML = INS.pub.map((b, i) => `<section class="in-bk" data-in><figure class="cv"><img src="${IM(INS.cov[i])}" alt="${b.t}" loading="lazy"></figure>
    <div class="tx"><span class="n">${pad(i + 1)}</span><div class="by">${b.by}</div><h2>${b.t}</h2>${b.p.map((p, k) => `<p${k ? '' : ' class="lead"'}>${p}</p>`).join('')}
    <div class="act"><a class="btn" href="${b.u}" target="_blank" rel="noopener">${b.btn}<i></i></a>${i === 0 && rel ? `<a class="rel" href="#i-${rel.s}"><small>${T('In the news', 'في الأخبار')}</small><span${dirA(rel.t)}>${rel.t}</span></a>` : ''}</div></div></section>`).join('');
  insReveal(el);
};
V.post = (el, r) => {
  const x = INS.by[r.slug], L = x.k === 'news' ? INS.n : INS.b, i = L.indexOf(x), pv = L[i - 1], nx = L[i + 1];
  const back = x.k === 'news' ? ['#journal', T('All news', 'جميع الأخبار')] : ['#blogs', T('All blogs', 'جميع المدونات')];
  const docOnly = x.pdf && !x.h.replace(/<[^>]+>/g, '').replace(/Financial Statement 2023\.pdf|Download PDF/g, '').trim();
  const BD = INS.bd[r.slug] || {}, big = p => BD[p] || IM(p);
  const body = docOnly ? `<a class="po-doc" href="${x.pdf}" target="_blank" rel="noopener">${DOC}<span><b${dirA(x.t)}>${x.t}</b><small>PDF</small></span><em>${T('Download PDF', 'تحميل الملف')}</em></a>` : x.h.replace(/src="(img\/ins\/[^"]+)"/g, (m, p) => `src="${big(p)}"`);
  const card = (y, lab) => y ? `<a href="#i-${y.s}" class="${lab[1]}"><small><i></i>${lab[0]}</small><span class="d">${fdt(y.d)}</span><h4${dirA(y.t)}>${y.t}</h4></a>` : '<span></span>';
  $('#poW').innerHTML = `<a class="pj-back" href="${back[0]}" aria-label="${back[1]}"><i></i><span>${back[1]}</span></a>
  <article class="po"><header class="po-h"><a class="po-bk" href="${back[0]}"><i></i>${back[1]}</a><div class="wb-lbl">${x.k === 'news' ? T('News', 'الأخبار') : T('Blogs', 'المدونات')} · ${fdt(x.d)}</div><h1${dirA(x.t)}>${x.t}</h1>
    <div class="po-m">${docOnly ? '' : `<span>${rmin(x.w)}</span>`}</div></header>
    ${x.i && !docOnly ? `<figure class="po-f"><img src="${big(x.i)}" alt="${x.t.replace(/"/g, '&quot;')}"></figure>` : ''}
    <div class="po-b"${dirA(x.h.replace(/<[^>]+>/g, ''))}>${body}</div></article>
  <nav class="po-nx">${card(nx, [T('Previous', 'السابق'), 'p'])}${card(pv, [T('Next', 'التالي'), 'n'])}</nav>`;
  $$('.po-b > p', el).forEach(q => { if (!/<br\s*\/?>/i.test(q.innerHTML)) return; const parts = q.innerHTML.split(/<br\s*\/?>/i).map(s => s.trim()).filter(s => s.replace(/<[^>]+>/g, '').trim()); if (parts.length < 2 || parts.some(s => s.replace(/<[^>]+>/g, '').length < 40)) return; q.insertAdjacentHTML('afterend', parts.slice(1).map(s => `<p>${s}</p>`).join('')); q.innerHTML = parts[0]; });
  $$('.po-b > p', el).forEach(q => { const t = q.textContent.trim(), s = q.querySelector('strong,b'); if (s && t.length < 90 && s.textContent.trim() === t && q.children.length === 1) q.classList.add('sh'); });
  const ims = $$('.po-f img,.po-b img', el).map(m => m.getAttribute('src'));
  $$('.po-f img,.po-b img', el).forEach((m, k) => { m.style.cursor = 'zoom-in'; m.onclick = () => lbOpen(ims, k); });
  $$('.po-b a', el).forEach(a => { if (/^#|dao-badran\.com\/(?!wp-content)/.test(a.getAttribute('href') || '')) return; a.target = '_blank'; a.rel = 'noopener'; });
  document.title = x.t.replace(/<[^>]+>/g, '') + ' · Dar Al Omran · Rasem Badran';
  ScrollTrigger.create({ trigger: '#ft', start: 'top 92%', onToggle: st => { const b = $('.pj-back', el); b && b.classList.toggle('away', st.isActive); } });
  gsap.from('.po-h > *', { y: 30, opacity: 0, duration: 1.3, stagger: .08, ease: 'expo.out', delay: .2 });
  gsap.from('.po-f', { y: 60, opacity: 0, duration: 1.4, ease: 'expo.out', delay: .4 });
};

/* ================= CONTACT + CAREERS =================
   offices, wording and links from dao-badran.com/contact (Arabic from ar.dao-badran.com/contact);
   jobs, wording and forms from dao-badran.com/careers and its job pages (img/careers.json) */
const OFFC = [
  { c: ['Riyadh, KSA', 'الرياض، المملكة العربية السعودية'], tz: 'Asia/Riyadh', co: ['Dar Al Omran Engineering Consultancy', 'دار العمران للاستشارات الهندسية'],
    a: ['Abu Bakr Arrazi Street, Kattan Plaza\nP.O.Box 8187 – Riyadh 11482\nSaudi Arabia', 'شارع أبو بكر الرازي، كتان بلازا\nص.ب 8187 – الرياض 11482 –\nالمملكة العربية السعودية'],
    t: [['Tel.', 'هاتف', '+966 11 4652189'], ['Fax', 'فاكس', '+966 11 4640081'], ['Mobile', 'موبايل', '966 505 711 677']], e: 'dao-saudia@daralomran.com.sa', q: 'Kattan Plaza, Abu Bakr Al Razi Street, Riyadh' },
  { c: ['Amman, Jordan', 'عمان، الأردن'], tz: 'Asia/Amman', co: ['Dar Al Omran Planning, Architecture, Engineering.', 'دار العمران للتخطيط والعمارة والهندسة.'],
    a: ['Al-Baradah St., P.O.Box 182571-Amman-11118-Jordan', '(29) شارع إبراهيم الخالدي\nص.ب 182571 – عمان – 11118 – الأردن'],
    t: [['Tel', 'هاتف', '+962 65604200'], ['Fax', 'فاكس', '+962 65606606']], e: 'dao-amman@dao-badran.com', q: 'Dar Al Omran, Al-Baradah Street, Amman, Jordan' },
  { c: ['Baghdad, Iraq', 'بغداد، العراق'], tz: 'Asia/Baghdad', co: ['Dar Al Omran Planning, Architecture, Engineering', 'دار العمران للتخطيط والعمارة والهندسة.'],
    a: ['(18) 42 St. Karrada, Baghdad, Iraq', '(18) شارع 42، الكرادة، بغداد، العراق'],
    t: [['Phone', 'هاتف', '+964 78 1591 3711']], e: 'dao-iraq@dao-badran.com', q: '42 Street, Karrada, Baghdad, Iraq' }];
const SOC = [['YouTube', 'https://www.youtube.com/channel/UCfv9l3B1-o6wQOL8q9nKNpg', 'M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8zM10 15.1V8.9l5.2 3.1z'],
  ['Instagram', 'https://www.instagram.com/dar_al_omran/', 'M12 7.3A4.7 4.7 0 1 0 16.7 12 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 3-3 3 3 0 0 1-3 3zm6-7.9a1.1 1.1 0 1 1-1.1-1.1A1.1 1.1 0 0 1 18 7.1zM21.9 8a5.4 5.4 0 0 0-1.5-3.9A5.4 5.4 0 0 0 16.5 2.6C15 2.5 9 2.5 7.5 2.6a5.4 5.4 0 0 0-3.9 1.5A5.4 5.4 0 0 0 2.1 8C2 9.5 2 14.5 2.1 16a5.4 5.4 0 0 0 1.5 3.9 5.4 5.4 0 0 0 3.9 1.5c1.5.1 7.5.1 9 0a5.4 5.4 0 0 0 3.9-1.5 5.4 5.4 0 0 0 1.5-3.9c.1-1.5.1-6.5 0-8z'],
  ['Facebook', 'https://www.facebook.com/DARALOMRANJORDAN', 'M14 8.5V6.6c0-.9.2-1.4 1.6-1.4h1.9V2.1A25 25 0 0 0 14.8 2c-2.7 0-4.5 1.6-4.5 4.6v1.9H7.3V12h3V22h3.7V12h3l.5-3.5z'],
  ['X', 'https://x.com/dar_al_omran', 'M17.8 3h3.1l-6.7 7.6L22 21h-6.2l-4.8-6.3L5.5 21H2.4l7.2-8.2L2 3h6.3l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z'],
  ['LinkedIn', 'https://www.linkedin.com/company/dar-al-omran-consultants-saudi-arabia/mycompany/', 'M6.9 21H3.2V9h3.7zM5 7.4a2.1 2.1 0 1 1 2.2-2.1A2.1 2.1 0 0 1 5 7.4zM21 21h-3.7v-5.8c0-1.4 0-3.2-2-3.2s-2.2 1.5-2.2 3.1V21H9.4V9h3.5v1.6a3.9 3.9 0 0 1 3.5-1.9c3.7 0 4.4 2.5 4.4 5.6z']];
const telH = n => 'tel:' + (n.startsWith('+') ? '+' : '+') + n.replace(/\D/g, '');
const mailTo = (to, subj, lines) => { location.href = `mailto:${to}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(lines.join('\n'))}`; };
const fmCheck = f => { let ok = true; $$('[required]', f).forEach(i => { const bad = i.type === 'radio' ? !$$(`[name="${i.name}"]`, f).some(r => r.checked) : !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)); (i.type === 'radio' ? i.closest('.rd') : i).classList.toggle('bad', bad); if (bad) ok = false; }); return ok; };
V.contact = el => {
  $('#ctSoc').innerHTML = SOC.map(s => `<a href="${s[1]}" target="_blank" rel="noopener" aria-label="${s[0]}" title="${s[0]}"><svg viewBox="0 0 24 24"><path d="${s[2]}"/></svg></a>`).join('');
  $('#ctOf').innerHTML = OFFC.map(o => `<div class="ct-o"><div class="tm"><span>${T('Local time', 'التوقيت المحلي')}</span><b data-tz="${o.tz}" dir="ltr">--:--</b></div>
    <h2>${T(...o.c)}</h2><div class="co">${T(...o.co)}</div><p class="ad">${T(...o.a)}</p>
    <dl>${o.t.map(t => `<dt>${T(t[0], t[1])}</dt><dd><a href="${telH(t[2])}" dir="ltr">${t[2]}</a></dd>`).join('')}</dl>
    <a class="mail" href="mailto:${o.e}">${o.e}</a><a class="map" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.q)}" target="_blank" rel="noopener">${T('View on map', 'عرض على الخريطة')} <i class="chv"></i></a></div>`).join('');
  $('#ctOff').innerHTML = [[T('Amman', 'عمان'), 1], [T('Riyadh', 'الرياض'), 0], [T('Baghdad', 'بغداد'), 2]].map(([n, k]) => `<option value="${k}">${n}</option>`).join('');
  $('#ctForm').onsubmit = e => { e.preventDefault(); const f = e.target; if (!fmCheck(f)) return; const o = OFFC[+f.office.value];
    mailTo(o.e, `Website enquiry · ${f.name.value}`, [`Name: ${f.name.value}`, `Email: ${f.email.value}`, `Phone: ${f.phone.value}`, `Office: ${f.office.selectedOptions[0].text}`, '', f.msg.value]);
    $('#ctNote').textContent = T('Your email app will open with your message ready to send.', 'سيفتح تطبيق البريد لديك والرسالة جاهزة للإرسال.'); };
  try { tick(); } catch (x) { }
  const sk = $('.ct-sk .sk', el);
  if (sk) fetch(sk.dataset.src).then(r => r.text()).then(t => { if (!sk.isConnected) return; sk.innerHTML = t; const ps = $$('path', sk);
    ps.forEach(p => p.setAttribute('pathLength', '1')); gsap.set(ps, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.to(ps, { strokeDashoffset: 0, duration: .5, ease: 'power1.out', stagger: { amount: 3.4 }, delay: .4 }); }).catch(() => { });
  gsap.from('.ct-sk figcaption', { opacity: 0, duration: 1, delay: 3.2 });
  insReveal(el); gsap.from($$('.ct-o', el), { y: 40, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out', delay: .3 });
};
let JOBS = null, JBP = null;
const jbLoad = () => JBP || (JBP = fetch('img/careers.json').then(r => r.json()).then(d => { JOBS = { l: d.jobs, by: {} }; d.jobs.forEach(j => JOBS.by[j.s] = j); return JOBS; }));
const jCity = c => T(c, { Amman: 'عمّان', Riyadh: 'الرياض', Jeddah: 'جدة' }[c] || c), jCo = c => T(c, { Jordan: 'الأردن', 'Saudi Arabia': 'المملكة العربية السعودية' }[c] || c);
const jMail = j => j.city === 'Amman' ? 'dao-amman@dao-badran.com' : 'dao-saudia@daralomran.com.sa';
const yn = n => `<div class="rd"><label><input type="radio" name="${n}" value="Yes" required>${T('Yes', 'نعم')}</label><label><input type="radio" name="${n}" value="No">${T('No', 'لا')}</label></div>`;
const fld = (n, lab, req, type = 'text', extra = '') => `<label class="fl${type === 'textarea' ? ' w' : ''}"><span>${lab}${req ? ' <b>*</b>' : ''}</span>${type === 'textarea' ? `<textarea name="${n}" rows="4"${req ? ' required' : ''}></textarea>` : `<input name="${n}" type="${type}"${req ? ' required' : ''}${extra}>`}</label>`;
const filesNote = () => `<div class="fl w"><span>${T('CV', 'السيرة الذاتية')} <b>*</b> · ${T('Cover Letter', 'رسالة التقديم')} <b>*</b></span><div class="fi">${T('Attach your CV and cover letter (maximum file size: 2MB each) to the email that opens when you submit.', 'أرفق سيرتك الذاتية ورسالة التقديم (الحد الأقصى لحجم الملف: 2 ميغابايت لكل ملف) بالبريد الذي سيفتح عند الإرسال.')}</div></div>`;
const jobForm = j => `<form class="fm" novalidate>${fld('name', T('Full Name', 'الاسم الكامل'), 1)}${fld('email', T('Email Address', 'البريد الإلكتروني'), 1, 'email')}${fld('phone', T('Phone', 'الهاتف'), 1, 'tel')}${fld('pf', T('Link to Portfolio', 'رابط ملف الأعمال'), 0, 'url')}
  <label class="fl"><span>${T('Job', 'الوظيفة')} <b>*</b></span><input name="job" value="${(j.t + (j.c ? ' – ' + j.c : '')).replace(/"/g, '&quot;')}" readonly></label>${fld('msg', T('Enter Message', 'الرسالة'), 0, 'textarea')}${filesNote()}
  <div class="fl w"><span>${T('Are you a Saudi National?', 'هل أنت مواطن سعودي؟')} <b>*</b></span>${yn('sa')}</div>
  <div class="fl w"><span>${T('(For Non Saudis) Do you have a valid Saudi Residency Permit?', '(لغير السعوديين) هل لديك إقامة سعودية سارية؟')} <b>*</b></span>${yn('res')}</div>
  <div class="fa"><button class="btn" type="submit"><span>${T('Submit', 'إرسال')}</span><i></i></button><p class="fn"></p></div></form>`;
const genForm = () => `<form class="fm" novalidate>${fld('name', T('Full Name', 'الاسم الكامل'), 1)}${fld('email', T('Email Address', 'البريد الإلكتروني'), 1, 'email')}${fld('phone', T('Phone', 'الهاتف'), 1, 'tel')}
  <label class="fl"><span>${T('Branch', 'الفرع')} <b>*</b></span><select name="br" required><option value="">${T('Branch', 'الفرع')}</option>${[['Baghdad', 'بغداد'], ['Riyadh', 'الرياض'], ['Irbil', 'أربيل'], ['Amman', 'عمّان']].map(b => `<option value="${b[0]}">${T(...b)}</option>`).join('')}</select></label>
  ${fld('pf', T('Link to Portfolio', 'رابط ملف الأعمال'), 0, 'url')}${fld('pos', T('Position', 'المسمى الوظيفي'), 1)}${fld('msg', T('Enter Message', 'الرسالة'), 0, 'textarea')}${filesNote()}
  <div class="fl w"><span>${T('Do you have a valid Saudi Residency Permit?', 'هل لديك إقامة سعودية سارية؟')} <b>*</b></span>${yn('res')}</div>
  <div class="fa"><button class="btn" type="submit"><span>${T('Submit', 'إرسال')}</span><i></i></button><p class="fn"></p></div></form>`;
const sentNote = f => $('.fn', f).textContent = T('Your email app will open with your application ready. Please attach your CV and cover letter before sending.', 'سيفتح تطبيق البريد لديك وطلبك جاهز. يرجى إرفاق السيرة الذاتية ورسالة التقديم قبل الإرسال.');
const v = (f, n) => (f.elements[n] && (f.elements[n].value || '')) || ($$(`[name="${n}"]`, f).find(r => r.checked) || {}).value || '';
const openGen = () => {
  let ov = $('#jbOv'); if (!ov) { ov = document.createElement('div'); ov.id = 'jbOv'; ov.className = 'jb-ov'; document.body.appendChild(ov); ov.addEventListener('click', e => { if (e.target === ov) closeGen(); }); }
  ov.innerHTML = `<div class="jd-ap"${AR ? '' : ''}><button class="x" type="button" aria-label="Close">×</button><h2>${T('Join the Family!', 'انضم إلى العائلة!')}</h2><p class="sub">${T('Submit your application for future opportunities', 'قدّم طلبك للفرص المستقبلية')}</p>${genForm()}</div>`;
  $('.x', ov).onclick = closeGen; ov.classList.add('on'); window.__lenis && __lenis.stop();
  const f = $('form', ov); f.onsubmit = e => { e.preventDefault(); if (!fmCheck(f)) return; const br = v(f, 'br');
    mailTo(br === 'Amman' ? 'dao-amman@dao-badran.com' : br === 'Riyadh' ? 'dao-saudia@daralomran.com.sa' : 'dao-iraq@dao-badran.com', `Application · ${v(f, 'pos')} · ${v(f, 'name')}`,
      [`Full Name: ${v(f, 'name')}`, `Email: ${v(f, 'email')}`, `Phone: ${v(f, 'phone')}`, `Branch: ${br}`, `Portfolio: ${v(f, 'pf')}`, `Position: ${v(f, 'pos')}`, `Valid Saudi Residency Permit: ${v(f, 'res')}`, '', v(f, 'msg'), '', '[Attach CV and Cover Letter]']); sentNote(f); };
};
const closeGen = () => { const ov = $('#jbOv'); if (ov) ov.classList.remove('on'); window.__lenis && __lenis.start(); };
addEventListener('keydown', e => { if (e.key === 'Escape') closeGen(); });
V.careers = el => {
  const L = JOBS.l, cities = [...new Set(L.map(j => j.city))];
  $('#jbM').innerHTML = `<b>${L.length}</b> ${T('open roles', 'وظيفة شاغرة')} · ${cities.map(jCity).join(' · ')}`;
  $('#jbW').innerHTML = `<div class="jb-bar"><nav class="in-yrs" id="jbF"><button class="on" data-c="">${T('All Location', 'جميع المواقع')}</button>${cities.map(c => `<button data-c="${c}">${jCity(c)} · ${L.filter(j => j.city === c).length}</button>`).join('')}</nav></div>
  <ul class="jb-l">${L.map(j => `<li data-c="${j.city}"><a href="#job-${j.s}" dir="ltr"><div><h3>${j.t}</h3>${j.c ? `<span class="cd">${j.c}</span>` : ''}</div><span class="jlc">${jCity(j.city)}<small>${jCo(j.co)}</small></span><span class="dt">${fdt(j.d)}</span><span class="ar"></span></a></li>`).join('')}</ul>
  <section class="jb-x"><div><div class="wb-lbl" style="color:rgba(245,240,233,.55);margin-bottom:28px">${T('Careers', 'الوظائف')}</div><h2>Can’t find a suitable <em>vacancy?</em></h2></div><div>
    <p>DAO BADRAN operates across the Middle East with offices in Riyadh, Madinah, Jeddah, Amman, Beirut, and Baghdad. If you don’t see a current role that matches your profile, we still encourage you to share your details with us for future consideration. Our team will be in touch should a suitable opportunity arise.</p>
    <button class="btn" type="button" id="jbGen">Submit your application for future opportunities<i></i></button></div></section>
  <aside class="jb-fr">${DOC.replace('M6 2h8l4 4v16H6z', 'M12 2l9 4v6c0 5-3.8 9.4-9 10-5.2-.6-9-5-9-10V6z').replace('M14 2v4h4M9 12h6M9 15h6M9 18h4', 'M12 8v5M12 16v.5')}<div><h4>Stay alert to recruitment fraud:</h4><p>Please be aware that fraudulent job advertisements may circulate online, falsely claiming association with DAO BADRAN. Official communications from DAO BADRAN will always come from our official domain [@dao-badran.com or daralomran.com.sa]. We will never request sensitive financial information during the recruitment process.</p></div></aside>`;
  if (AR) $$('.jb-x>div,.jb-fr>div', el).forEach(n => n.setAttribute('dir', 'ltr'));
  $$('#jbF button').forEach(b => b.onclick = () => { $$('#jbF button').forEach(x => x.classList.toggle('on', x === b)); $$('.jb-l li', el).forEach(li => li.style.display = !b.dataset.c || li.dataset.c === b.dataset.c ? '' : 'none'); ScrollTrigger.refresh(); });
  $('#jbGen').onclick = openGen;
  insReveal(el); gsap.from($$('.jb-l li', el), { y: 24, opacity: 0, duration: 1, stagger: .04, ease: 'expo.out', delay: .35 });
};
V.job = (el, r) => {
  const j = JOBS.by[r.slug];
  $('#jdW').innerHTML = `<a class="pj-back" href="#careers" aria-label="${T('All jobs', 'جميع الوظائف')}"><i></i><span>${T('All jobs', 'جميع الوظائف')}</span></a>
  <div class="jd"><div><header class="jd-h"><a class="po-bk" href="#careers"><i></i>${T('All jobs', 'جميع الوظائف')}</a><div class="wb-lbl">${T('Careers', 'الوظائف')} · ${jCity(j.city)}</div>
    <h1 dir="ltr">${j.t}</h1><div class="jd-tags">${j.c ? `<span class="g" dir="ltr">${j.c}</span>` : ''}<span>${jCity(j.city)}, ${jCo(j.co)}</span><span>${T('Posted', 'نُشرت')} ${fdt(j.d)}</span></div></header>
    <div class="jd-b" dir="ltr">${j.h}</div></div>
    <aside class="jd-ap"><h2>${T('Apply for this job', 'قدّم على هذه الوظيفة')}</h2><p class="sub" dir="ltr">${j.t}${j.c ? ' – ' + j.c : ''}</p>${jobForm(j)}</aside></div>`;
  $$('.jd-b p', el).forEach(q => { const t = q.textContent.trim(), s = q.querySelector('strong,b'); if (s && t.length < 70 && q.children.length <= 2 && [...q.querySelectorAll('strong,b')].map(x => x.textContent).join('').trim() === t) q.classList.add('sh'); });
  const f = $('.jd-ap form', el); f.onsubmit = e => { e.preventDefault(); if (!fmCheck(f)) return;
    mailTo(jMail(j), `Application · ${v(f, 'job')} · ${v(f, 'name')}`, [`Full Name: ${v(f, 'name')}`, `Email: ${v(f, 'email')}`, `Phone: ${v(f, 'phone')}`, `Portfolio: ${v(f, 'pf')}`, `Job: ${v(f, 'job')}`, `Saudi National: ${v(f, 'sa')}`, `Valid Saudi Residency Permit: ${v(f, 'res')}`, '', v(f, 'msg'), '', '[Attach CV and Cover Letter]']); sentNote(f); };
  document.title = j.t + ' · Careers · Dar Al Omran · Rasem Badran';
  ScrollTrigger.create({ trigger: '#ft', start: 'top 92%', onToggle: st => { const b = $('.pj-back', el); b && b.classList.toggle('away', st.isActive); } });
  gsap.from('.jd-h > *', { y: 30, opacity: 0, duration: 1.2, stagger: .07, ease: 'expo.out', delay: .2 });
  gsap.from('.jd-ap', { y: 50, opacity: 0, duration: 1.3, ease: 'expo.out', delay: .4 });
};

/* ================= ROUTER + TRANSITIONS ================= */
const HOME_ANCHORS = { aga: '#aga', work: '#sel', honours: '#hon3' };
function parse(h) {
  h = (h || '').replace(/^#/, '');
  if (!h || h === 'home') return { v: 'home' };
  if (HOME_ANCHORS[h]) return { v: 'home', a: h };
  h = { news: 'journal', leadership: 'rasem-badran', about: 'studio', work: 'projects', insights: 'journal', 'who-we-are': 'studio', awards: 'projects', studios: 'projects' }[h] || h;
  if (h.startsWith('p-') && wget(h.slice(2))) return { v: 'project', slug: wget(h.slice(2)).s };
  if (h.startsWith('job-')) return JOBS && !JOBS.by[h.slice(4)] ? { v: 'careers' } : { v: 'job', slug: h.slice(4) };
  if (h.startsWith('i-')) return INS && !INS.by[h.slice(2)] ? { v: 'journal' } : { v: 'post', slug: h.slice(2) };
  if ($(`.view[data-v="${h}"]`)) return { v: h };
  return { v: 'home' };
}
let cur = null, ctx = null, busy = false;
function setNav(r) { if (r.v === 'job') r = Object.assign({}, r, { v: 'careers' }); const g = gOf(r.v); $$('.dd-l a').forEach(x => x.classList.toggle('on', x.dataset.t === r.v)); $$('#nav .r a[data-k],#mnav .mn>a').forEach(a => a.classList.toggle('on', a.dataset.k === r.v || a.dataset.k === g)); dock(r); }
const DK = $('#dock'), DKT = $('#dkT');
function dock(r) {
  const g = gOf(r.v); if (!g || r.v === 'people' || GROUPS[g].tabs.length < 2) { DK.classList.remove('on'); return; }
  if (DK.dataset.g !== g) { DK.dataset.g = g; $('#dkG').textContent = GROUPS[g].label; DKT.innerHTML = GROUPS[g].tabs.map(t => `<a href="#${t[0]}" data-t="${t[0]}">${t[1]}</a>`).join('') + '<i></i>'; }
  const on = $(`a[data-t="${r.v === 'project' ? 'projects' : r.v === 'post' ? r.tab : r.v}"]`, DKT); $$('a', DKT).forEach(x => x.classList.toggle('on', x === on));
  DK.classList.add('on');
  requestAnimationFrame(() => { if (!on) return; gsap.to($('i', DKT), { x: on.offsetLeft, width: on.offsetWidth, duration: .8, ease: 'expo.out' }); on.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); });
}
function scrollToAnchor(r) {
  if (!r.a) return;
  if (r.a === 'aga') { const hv = $('.view[data-v=home]'); if (hv._agGo) { hv._agGo(); return; } window.__agOpen = 1; hv._agOn && hv._agOn(); }
  const y = r.a === 'aga' && $('.view[data-v=home]')._agST ? $('.view[data-v=home]')._agST.start + 2 : (scrollY + $(HOME_ANCHORS[r.a]).getBoundingClientRect().top - 60);
  window.__navT = performance.now() + 2200; lenis.scrollTo(y, { duration: 1.6 });
}
function mount(r, first) {
  if (ctx) { ctx.revert(); ctx = null; } HOLDS.length = 0; AUTOS.length = 0;
  if (cur && AGA_DETACH()) { }
  $$('.view').forEach(v => v.classList.toggle('on', v.dataset.v === r.v)); document.body.classList.toggle('is-home', r.v === 'home'); $('#ft').classList.remove('hid'); gsap.set('#ft .big,#ft .g,#ft .bot', { clearProps: 'all' });
  const el = $(`.view[data-v="${r.v}"]`);
  const f = FOOT[r.v] || FOOT.home; $('#ftImg').src = f[0]; $('#ftCap').textContent = r.v === 'home' ? T(f[1], 'جامع الراجحي') : f[1];
  lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0);
  ctx = gsap.context(() => { const c = V[r.v] && V[r.v](el, r); footerFx(); return typeof c === 'function' ? c : undefined; });
  cur = r; setNav(r); lastY = 0; setTimeout(navState, 0); document.title = (r.v === 'home' ? '' : (r.v === 'project' ? WS[r.slug].n : r.v === 'post' ? INS.by[r.slug].t.replace(/<[^>]+>/g, '') : r.v === 'job' ? JOBS.by[r.slug].t : TITLES[r.v]) + ' · ') + 'Dar Al Omran · Rasem Badran';
  ScrollTrigger.refresh();
  return el;
}
function AGA_DETACH() { if (window.AGA) AGA.detach(); return false; }
function startView(el) { ctx && ctx.add(() => { reveals(el); stackFx(el); }); ScrollTrigger.refresh(); requestAnimationFrame(fitAll); setTimeout(fitAll, 600); }

async function go(hash, first) {
  if (!WORK) await wkP;
  if (AR && !AR_VIEWS.includes(parse(hash || '#home').v)) { try { sessionStorage.setItem('daoLang', 'en'); } catch (x) { } location.href = location.pathname + '?lang=en' + (hash || '#home'); return; }
  if (/^#?(journal|news|insights|blogs|publications|i-)/.test(hash || '')) await insLoad();
  if (/^#?(careers|job-)/.test(hash || '')) await jbLoad();
  let r = parse(hash);
  if (r.v === 'post') { r.tab = INS.by[r.slug].k === 'news' ? 'journal' : 'blogs'; await insBundle(r.slug); }
  if (r.v === 'project' || r.v === 'projects' && AR || r.v === 'home' && AR) await txLoad();
  if (cur && r.v === cur.v && r.v !== 'project' && r.v !== 'post' && r.v !== 'job') { if (r.a) scrollToAnchor(r); else if (!first) lenis.scrollTo(0, { duration: 1.4 }); closeMenu(); return; }
  if (busy) return;
  busy = true;
  await sktP; await mapP; await wkP;
  if (first) {
    const el = mount(r, true); startView(el);
    await preloader(r);
    if (r.v === 'home') { el._intro.play(); heroPlayed = true; }
    lenis.start(); busy = false; setTimeout(() => scrollToAnchor(r), 300); return;
  }
  /* one page change for the whole site: the panels close, the new page is built and its pictures loaded out of sight,
     then the panels open and the page's own entrance plays once, so old and new words are never on screen together */
  lenis.stop();
  const C = $('#curtain'), pn = $$('#curtain .pn');
  await new Promise(res => gsap.timeline({ onComplete: res }).set(C, { visibility: 'visible' })
    .fromTo(pn, { y: 0, yPercent: 100 }, { y: 0, yPercent: 0, duration: .75, ease: 'expo.inOut', stagger: .07 }));
  if (menuOpen) closeMenu(true);
  const el = mount(r); startView(el);
  const held = ctx ? ctx.getTweens().filter(t => t.parent === gsap.globalTimeline && !t.scrollTrigger && !t.paused() && t.progress() < 1) : [];
  held.forEach(t => t.pause());
  if (r.v === 'home') el._intro.progress(0).pause();
  const first2 = [...el.querySelectorAll('img')].filter(i => i.getBoundingClientRect().top < innerHeight && i.offsetWidth).slice(0, 4);
  await Promise.race([Promise.all(first2.map(i => (i.loading = 'eager', i.decode ? i.decode().catch(() => { }) : 0))), new Promise(res => setTimeout(res, 900))]);
  await new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
  ScrollTrigger.refresh();
  await new Promise(res => gsap.timeline({ onComplete: res })
    .to([...pn].reverse(), { yPercent: -100, duration: .85, ease: 'expo.inOut', stagger: .07 })
    .add(() => { held.forEach(t => t.resume()); if (r.v === 'home') el._intro.play(.3); }, .3)
    .set(C, { visibility: 'hidden' }));
  lenis.start(); busy = false; navState();
  if (r.a) scrollToAnchor(r);
  if (location.hash.replace('#', '') !== (hash || '').replace('#', '')) go(location.hash);
}
addEventListener('hashchange', () => go(location.hash));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const h = a.getAttribute('href');
  if (h === location.hash || (h === '#home' && !location.hash)) { e.preventDefault(); go(h); }
});

/* ================= PRELOADER ================= */
function preloader(r) {
  return new Promise(res => {
    const imgs = r.v === 'home' ? ['img/e-ram-hero.webp'] : [];
    let done = 0; const bar = $('#pre .bar i');
    const load = Promise.all(imgs.map(s => new Promise(ok => { const i = new Image(); i.onload = i.onerror = () => { done++; gsap.to(bar, { scaleX: done / imgs.length, duration: .6 }); ok(); }; i.src = s; })));
    const tl = gsap.timeline();
    /* the logo shapes itself: the white Kufic blocks are drawn then filled, the orange ن follows, then the words appear under it */
    const mw = $$('#pre .mw'), mo = $('#pre .mo'), md = $$('#pre .md');
    [...mw, mo].forEach(p => { p.setAttribute('pathLength', '1'); gsap.set(p, { fillOpacity: 0, stroke: p.getAttribute('fill'), strokeWidth: .7, strokeDasharray: 1, strokeDashoffset: 1 }); });
    gsap.set(md, { scale: 0, opacity: 1, transformOrigin: '50% 50%' }); gsap.set('#pre .la,#pre .le,#pre .lr', { opacity: 1 }); gsap.set('#pre .wl', { opacity: 0, y: 6 });
    tl.to(mw, { strokeDashoffset: 0, duration: 1.2, stagger: .09, ease: 'power2.inOut' }, .15)
      .to(mw, { fillOpacity: 1, duration: .5, stagger: .03, ease: 'power1.out' }, '-=.45')
      .to(mo, { strokeDashoffset: 0, duration: .7, ease: 'power2.inOut' }, '-=.55')
      .to(mo, { fillOpacity: 1, duration: .35 }, '-=.15')
      .to(md, { scale: 1, duration: .5, stagger: .08, ease: 'back.out(2.4)' }, '-=.2')
      .to([...mw, mo], { strokeWidth: 0, duration: .3 }, '-=.3')
      .to('#pre .la .wl', { opacity: 1, y: 0, duration: .6, stagger: { each: .04, from: 'end' }, ease: 'expo.out' }, '+=.05')
      .to('#pre .le .wl', { opacity: 1, y: 0, duration: .6, stagger: .035, ease: 'expo.out' }, '-=.35')
      .to('#pre .lr .wl', { opacity: 1, y: 0, duration: .6, stagger: .035, ease: 'expo.out' }, '-=.4')
      .to({}, { duration: .45 });
    Promise.all([load, document.fonts ? document.fonts.ready : 0, new Promise(ok => tl.eventCallback('onComplete', ok))]).then(() => {
      gsap.to(bar, { scaleX: 1, duration: .3 });
      gsap.timeline({ onComplete: () => { $('#pre').style.display = 'none'; } })
        .to('#pre .mk,#pre .bar', { opacity: 0, y: -16, duration: .5, ease: 'power2.in', stagger: .05 })
        .to('#pre', { clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'expo.inOut' }, '-=.1')
        .add(res, '-=.9');
    });
  });
}

/* ================= NAV + MENU ================= */
const nav = $('#nav'); let lastY = 0;
function navState() {
  const y = lenis.scroll ?? scrollY;
  let w = false;
  if (menuOpen) w = true;
  else if (document.body.classList.contains('is-home')) w = true;
  else $$('.view.on [data-navw],#ft').forEach(s => { const b = s.getBoundingClientRect(); if (b.top <= 34 && b.bottom > 34 && getComputedStyle(s).opacity > .4) w = true; });
  nav.classList.toggle('w', w); nav.classList.toggle('solid', y > 60);
  /* hide on a real scroll down, show on a real scroll up: small wobbles, smoothing and the page's own easing never flip it */
  if (menuOpen || y < innerHeight * .7) { nav.classList.remove('hide'); lastY = y; }
  else if (y - lastY > 48) { nav.classList.add('hide'); lastY = y; }
  else if (lastY - y > 48) { nav.classList.remove('hide'); lastY = y; }
  else if (nav.classList.contains('hide') ? y > lastY : y < lastY) lastY = y;
}
lenis.on('scroll', navState); lenis.on('scroll', () => { clearTimeout(holdT); if (!holdBusy) holdT = setTimeout(settle, 450); }); addEventListener('resize', () => { placeWord(); navState(); });
let menuOpen = false;
const pv = $$('#mpv img'), mlinks = $$('#mnav .mn>a');
mlinks.forEach((a, i) => a.addEventListener('mouseenter', () => pv.forEach((p, k) => p.classList.toggle('on', k === i))));
function openMenu() {
  DK.classList.remove('on');
  menuOpen = true; lenis.stop(); navState();
  const ki = Math.max(0, MENU.findIndex(m => m[0] === (cur && cur.v === 'project' ? 'projects' : cur && cur.v)));
  pv.forEach((p, k) => p.classList.toggle('on', k === ki));
  gsap.timeline().set('#menu', { visibility: 'visible' })
    .fromTo('#menu', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut' })
    .fromTo(mlinks, { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: .045 }, .45)
    .fromTo('#menu .ft,#menu .top', { opacity: 0 }, { opacity: 1, duration: .8 }, .6);
}
function closeMenu(instant) {
  if (!menuOpen) return; menuOpen = false; cur && dock(cur);
  if (instant) { gsap.set('#menu', { visibility: 'hidden', clipPath: 'inset(0% 0% 100% 0%)' }); navState(); return; }
  lenis.start();
  gsap.timeline({ onComplete: navState }).to('#menu', { clipPath: 'inset(0% 0% 100% 0%)', duration: .9, ease: 'expo.inOut' }).set('#menu', { visibility: 'hidden' });
}
$('#mbtn').onclick = openMenu; $('#mclose').onclick = () => closeMenu();
addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

/* ================= BOOT ================= */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
go(location.hash, true).then(navState);
setTimeout(navState, 50);
