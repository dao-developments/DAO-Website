/* Project case studies. Text, order and image pairings follow DAO's case-study PDFs ("Website Development - Justice Palace
   and Grand Mosque", "King Abdulaziz Historic Center"); every image and drawing is taken from the same documents.
   Rendered by caseHTML / caseBlock in app.js. Captions use "left|right" where the PDF puts the source on the right. */
(function () {
  const SZ = {"aga-logo":[537,667],"aga-logo-dk":[799,984],"jp-1933":[848,1033],"jp-1937":[1695,1032],"jp-1949":[848,1032],"jp-1960s":[2200,1373],"jp-1970":[2200,2351],"jp-2020s":[2200,1373],"jp-adl":[2200,1873],"jp-aerial":[2200,1360],"jp-aerialbw":[2200,1457],"jp-alkharj":[1456,960],"jp-alts":[2200,3259],"jp-diriyah":[2200,1582],"jp-earlier":[1320,947],"jp-elevation":[2200,513],"jp-fountain95":[1179,1779],"jp-gmsection":[2200,516],"jp-jp":[2200,1464],"jp-map":[2200,2059],"jp-morph":[2200,3028],"jp-oldgm":[2200,1633],"jp-overflow":[1177,1777],"jp-patterns":[2200,1759],"jp-pc1":[1100,201],"jp-pc2":[1100,243],"jp-pc3":[1100,292],"jp-pd1":[1100,198],"jp-pd2":[1100,182],"jp-pd3":[1100,227],"jp-pe1":[987,396],"jp-pe2":[984,274],"jp-pe3":[882,518],"jp-pi1":[989,395],"jp-pi2":[642,451],"jp-pi3":[911,449],"jp-portrait":[1045,1045],"jp-pr1":[845,539],"jp-pr2":[875,395],"jp-pr3":[1094,218],"jp-prayerhall":[2200,1467],"jp-pu1":[946,381],"jp-pu2":[946,307],"jp-pu3":[946,321],"jp-qasr":[1417,942],"jp-riwaq":[2200,1463],"jp-riyadhgm":[1455,960],"jp-section":[2200,717],"jp-siteplan":[2200,1560],"jp-tower":[1047,1630],"jp-vendors":[1189,1779],"jp-wallfountain":[1098,1640],"ka-aerial":[1895,1159],"ka-aerial2":[2200,1235],"ka-arcade":[1783,1191],"ka-axes":[2200,1579],"ka-darat":[2200,1467],"ka-diwan":[1777,1875],"ka-dusk":[2200,1467],"ka-ex1":[1211,810],"ka-ex2":[1211,810],"ka-ex3":[1212,810],"ka-exhibit1":[1777,1187],"ka-hall":[2200,1469],"ka-landsketch":[2200,1502],"ka-livcom":[1250,1290],"ka-masterplan":[2200,1572],"ka-mosquecourt":[2200,1469],"ka-mosqueint":[1190,1714],"ka-oblique":[2200,1343],"ka-pa1":[1100,359],"ka-pa2":[1100,370],"ka-pa3":[1100,317],"ka-pb1":[1100,366],"ka-pb2":[1100,266],"ka-pc1":[1100,267],"ka-pc2":[1100,399],"ka-pc3":[1100,260],"ka-pd1":[1100,243],"ka-pd2":[1100,249],"ka-pl1":[1100,327],"ka-pl2":[1100,391],"ka-pl3":[1100,360],"ka-pm1":[1100,522],"ka-pm2":[1100,307],"ka-portrait":[1045,1045],"ka-pp1":[1100,278],"ka-pp2":[1100,317],"ka-route":[2200,1469],"ka-top":[2200,1360]};
  window.CS_SZ = n => { const k = String(n).replace(/^.*\//, '').replace(/\.webp$/, ''); const s = SZ[k]; return s ? ` width="${s[0]}" height="${s[1]}"` : ''; };
  const I = n => 'img/cs/' + n + '.webp';
  const ABA = 'Source: Architecture Beyond Architecture (1995)', DL = 'Source: DAO Library';
  const JPGM = {
    tag: 'At the Heart of Historic Riyadh', title: 'Justice Palace & Grand Mosque', ar: 'قصر الحكم والجامع الكبير',
    sub: 'Qasr Al-Hukm and Imam Turki bin Abdullah Grand Mosque, Riyadh, Saudi Arabia',
    statement: 'Reconnecting government, worship and public life in the historic heart of Riyadh.',
    award: ['1995', 'Aga Khan Award'], emblem: I('aga-logo'),
    meta: ['Civic and Religious Architecture', 'Arriyadh Development Authority', 'Justice Palace 44,000 m²', 'Grand Mosque 30,000 m²', '1984–1992', 'Rasem Badran / Dar Al Omran'],
    heroCap: 'Source: Royal Commission for Riyadh City',
    blocks: [
      { t: 'img', src: I('jp-aerial'), cap: '|Source: Royal Commission for Riyadh City' },
      { t: 'quote', x: 'It was an attempt to re-instate the glory of that city through a homogeneous built environment which satisfies the psychological, intellectual and functional needs of the Muslim.', by: 'Rasem Badran', note: 'Interview with Akram Abu Hamdan, MIMAR 25, September 1987', portrait: I('jp-portrait') },

      { t: 'act', n: 'I', name: 'Challenge' },
      { t: 'sec', no: '1', h: 'A Historic Civic Heart' },
      { t: 'draw', src: I('jp-map'), cap: 'Historic Riyadh Map. Royal Commission for Riyadh City (Adapted)' },
      { t: 'p', it: 1, x: 'Qasr Al-Hukm and its surroundings: a historic civic centre where the palace, mosque and markets brought government, worship and commerce into close relationship.' },
      { t: 'imgs', mid: 1, items: [
        [I('jp-1933'), '<b class="yr">1933</b>Marketplace beside the Grand Mosque, with the bridge connecting the mosque and Qasr Al-Hukm.<small>Source: King Fahd National Library<br>Photographer: Twitchell</small>'],
        [I('jp-1937'), '<b class="yr">1937</b>View of the new Dates Market and the Haraj Market while the eastern side of the Grand Mosque can be seen from a distance.<small>Source: British Geographical Society<br>Photographer: Randall</small>'],
        [I('jp-1949'), '<b class="yr">1949</b>View of the Grand Mosque, the surrounding markets, and Al-Dhahirah neighborhood that appears on the northern side of Qasr Al-Hukm.<small>Source: Saudi Aramco<br>Photographer: Walters</small>']] },
      { t: 'split', img: I('jp-qasr'), cap: 'Qasr Al-Hukm, Riyadh, Saudi Arabia', x: 'Long before the present Justice Palace, Qasr Al-Hukm belonged to an interconnected civic setting: the ruler’s residence, the congregational mosque, adjoining markets and spaces of public life. Historic photographs record a bridge between palace and mosque, with market stalls extending along the mosque’s wall.</p><p>As a seat of government under the Second Saudi State and later the residence of King Abdulaziz during the decades leading to unification in 1932, the palace connected Riyadh’s local history with the formation of the Kingdom. Its significance therefore lies not only in the memory of a building, but in the relationship between government, worship and everyday urban life.' },
      { t: 'tl', h: '-Selected milestones', hi: ['1992'], ol: ['1932'], items: [
        ['1747', 'Origins of Qasr Al-Hukm', 'The first foundations of Qasr Al-Hukm establish the site that would become associated with the governance of Riyadh.', 'Saudipedia', 'Origin'],
        ['1824', 'Riyadh Becomes the Capital', 'Imam Turki bin Abdullah establishes Riyadh as the capital of the Second Saudi State, with Qasr Al-Hukm serving as the seat of government.', 'Saudipedia', 'Riyadh as the capital'],
        ['1902', 'The Recovery of Riyadh', 'King Abdulaziz recaptures Riyadh at Al Masmak, beginning the process that would ultimately lead to the unification of the Kingdom.', 'Saudi Press Agency', 'Recovery of Riyadh'],
        ['1911', 'Qasr Al-Hukm Rebuilt', 'Reconstruction of the palace under King Abdulaziz was completed. Bridges connected it with the Grand Mosque and associated royal buildings, linking residence, government and worship.', 'Saudi Press Agency', 'Qasr Al-Hukm rebuilt'],
        ['1932', 'The Kingdom Is Unified', 'The Kingdom of Saudi Arabia is formally unified, with Riyadh as its capital.', 'Saudipedia', 'The Kingdom is unified'],
        ['1938', 'The Royal Residence Moves Beyond the Old City', 'King Abdulaziz moves to Al-Murabba Palace, marking an important stage in Riyadh’s expansion beyond its historic walls.', 'Saudipedia', 'Beyond the old city walls'],
        ['1992', 'The Historic Civic Heart Renewed', 'The second phase of the Qasr Al-Hukm redevelopment is completed, bringing together the Justice Palace, Imam Turki bin Abdullah Mosque, public squares, gates, streets and associated civic facilities as a renewed urban ensemble.', '“Great Mosque of Riyadh and Old City Centre Redevelopment,” Aga Khan Award', 'The historic civic heart renewed'],
        ['1995', 'International Recognition', 'The redevelopment receives international recognition through the Aga Khan Award for Architecture, reinforcing its significance as a contemporary interpretation of Riyadh’s historic urban identity.', '“1995 Aga Khan Award for Architecture recipients.” Aga Khan Trust for Culture / AKDN', 'International recognition']] },
      { t: 'end', x: '“The history of Al-Hukm Palace is deeply intertwined with the formation of the modern Saudi state.”', by: '-Saudi Press Agency, “Al-Hukm Palace: A Historical Landmark in Riyadh,” 23 September 2025.' },

      { t: 'sec', no: '2', h: 'A City in Transformation', k: '-The historic core within an expanding city' },
      { t: 'draw', src: I('jp-1970'), mw: 620, cap: 'Riyadh, 1970, Sites of the three major building programs and other related areas affecting Riyadh development in the 1950s. 1-Old Riyadh, 2-al-Murabba, 3-Nasriyah, 4-al-Malaz, 5-Airport, 6-Railway Station<small>Al-Hathloul, S., Al-Hussayen, M., & Shuaibi, A. (1975). Urban Land Utilization, Riyadh, Saudi Arabia. Cambridge, MA: Education/Research Program, USD, MIT. (Adapted)</small>' },
      { t: 'img', src: I('jp-1960s'), cap: 'Riyadh, Mid-1960s|Source: King Abdulaziz City for Science and Technology "KACST" Archive' },
      { t: 'img', src: I('jp-2020s'), cap: 'Riyadh, 2020s, continued urban growth, shown for comparison.<span class="lg"><i></i>Qasr Al-Hukm, Palace & Grand Mosque site</span>|Source: geoportal.sa' },
      { t: 'split', img: I('jp-tower'), cap: 'Justice Palace', h: '-Why the historic core needed renewal', x: 'As Riyadh expanded, much of its traditional Najdi built environment was replaced by modern development. The Qasr Al-Hukm redevelopment programme sought to revitalise the old centre while balancing new construction with the preservation of traditional elements. Bringing together the Justice Palace, Grand Mosque and public spaces, the project addressed the renewal of a civic setting, not simply the construction of two buildings.', src: 'Source: Great Mosque of Riyadh and Old City Centre Redevelopment, pp. 86 and 88.' },

      { t: 'sec', no: '3', h: 'The Architectural Challenge' },
      { t: 'q', x: 'How could the Justice Palace and Grand Mosque meet contemporary needs while sustaining cultural identity, respecting human scale and reconnecting with the city?' },
      { t: 'img', src: I('jp-oldgm'), sketch: 1, cap: '|Study of the old Grand Mosque at Qasr Al-Hukm, an exploration of the historic spatial and architectural character. By Rasem Badran' },
      { t: 'p', x: 'By the time the project was initiated, the question was no longer simply how to replace old buildings. The challenge was to create a contemporary civic ensemble, Justice Palace and Grand Mosque, that could respond to modern needs while preserving the spatial, symbolic, and urban values of Qasr Al-Hukm.' },
      { t: 'rows', items: [
        { h: 'Heritage and Modernity', x: 'Contemporary civic and religious needs had to be accommodated without losing Najdi identity or relying on literal imitation.', img: I('jp-pc1') },
        { h: 'Civic Monumentality and Human Scale', x: 'The two institutions needed dignity and symbolic presence without becoming imposing or detached from everyday public life.', img: I('jp-pc2') },
        { h: 'Building and City', x: 'The palace and mosque had to function as distinct institutions while belonging to the streets, markets and public spaces of the historic civic core.', img: I('jp-pc3') }] },
      { t: 'end', x: 'The challenge was to renew a civic place, not simply replace its buildings.' },
      { t: 'draw', src: I('jp-gmsection'), cap: 'Section of The Grand Mosque' },

      { t: 'act', n: 'II', name: 'Approach' },
      { t: 'sec', no: '1', h: 'Reading the Place', k: '-Responding to heritage and modernity:', k2: 'From historical evidence to design principles' },
      { t: 'p', x: 'Badran studied historical photographs and local precedents to recover spatial relationships and proportions, rather than reproduce a historic image.' },
      { t: 'lbl', x: 'Mosque - A Regional Precedent' },
      { t: 'img', src: I('jp-diriyah'), sketch: 1, cap: 'Badran’s study of the old mosque at Diriyah' },
      { t: 'lbl', x: 'Palace - Morphological Studies' },
      { t: 'img', src: I('jp-morph'), sketch: 1, mw: 860, cap: 'Wall, gate and building-cluster studies by Badran<em>The studies examine how walls, gateways and clustered buildings could translate the character of old Riyadh into the organisation of the new palace.</em>' },
      { t: 'cards', items: [
        ['Read the earlier setting', '', 'Recover original relationships and spatial memory. Understand the historic urban structure, spatial relationships and architectural character of Qasr Al-Hukm.', I('jp-pr1')],
        ['Study both institutions', '', 'Analyse the specific spatial, symbolic and functional needs of the palace and the mosque. Read mosque and palace as one civic ensemble.', I('jp-pr2')],
        ['Translate, do not copy', '', 'Draw on inherited principles and spatial qualities. Turn evidence into spatial principles, and reinterpret them in a contemporary architectural language.', I('jp-pr3')]] },
      { t: 'end', pre: 'From the challenge to the response:', x: 'Heritage becomes a source of spatial principles, not a catalogue of motifs.' },

      { t: 'sec', no: '2', h: 'Dignity at Human Scale', k: '-Responding to civic monumentality and human scale:', k2: 'Organising how spaces are experienced' },
      { t: 'p', x: 'Repeated columns and structural bays moderated the mosque’s large prayer space. In the palace, the plaza, courtyard and majlis formed part of a hierarchy of public and more private spaces.' },
      { t: 'lbl', x: 'Grand Mosque - Rhythm and Repetition' },
      { t: 'img', src: I('jp-prayerhall'), cap: 'Grand Mosque prayer hall' },
      { t: 'img', src: I('jp-patterns'), sketch: 1, cap: 'Prayer patterns, local spatial tradition and the mosque’s place within the city. By Badran' },
      { t: 'lbl', x: 'Justice Palace - Spatial Hierarchy' },
      { t: 'img', src: I('jp-section'), sketch: 1, cap: 'Justice Palace Section' },
      { t: 'seq', items: ['Plaza', 'Courtyard', 'Majlis'], cap: 'Conceptual spatial sequence' },
      { t: 'rows', items: [
        { h: 'Rhythm within a large hall', x: 'Repeated columns and structural bays gave the large prayer hall a legible rhythm at human scale.', img: I('jp-pd1') },
        { h: 'A hierarchy of spaces', x: 'The plaza, courtyard and majlis formed a sequence of spaces with different degrees of access.', img: I('jp-pd2') },
        { h: 'Modern services, integrated', x: 'Ventilation services were integrated within the mosque’s structural elements. In the palace, vertical ducts were concealed within cavity walls, limiting disruption to the architectural spaces.', img: I('jp-pd3') }] },
      { t: 'end', pre: 'From the challenge to the response:', x: 'The scale of the institution is mediated through rhythm and spatial sequence.' },

      { t: 'sec', no: '3', h: 'Reconnecting Buildings and City', k: '-Responding to building and city:', k2: 'Designing the connections, not only the objects' },
      { t: 'p', x: 'Plazas, a connecting bridge and arcades linked the palace and mosque. Commercial activity was reintroduced alongside the mosque to reconnect it with everyday urban life.' },
      { t: 'lbl', x: 'The Ensemble - Published Site Plan' },
      { t: 'img', src: I('jp-siteplan'), sketch: 1, cap: 'Published site plan of Qasr Al-Hukm and Imam Turki bin Abdullah Grand Mosque' },
      { t: 'img', src: I('jp-alts'), sketch: 1, mw: 900, cap: 'Badran’s alternative studies explored different relationships between the street, transitional courtyards and mosque entrances.' },
      { t: 'cards', items: [
        ['Link the Institutions', '', 'The palace and mosque were linked as complementary civic and religious institutions.', I('jp-pe1')],
        ['Reconnect Everyday Uses', '', 'Commercial activity was reintroduced alongside the mosque, reconnecting worship with everyday urban life.', I('jp-pe2')],
        ['Make a Shared Urban Setting', '', 'Streets, plazas and arcades brought the two institutions into a shared urban setting.', I('jp-pe3')]] },
      { t: 'end', pre: 'From the challenge to the response:', x: 'Distinct civic and religious functions belong to one connected urban setting.' },
      { t: 'draw', src: I('jp-elevation'), cap: 'Elevation of The Grand Mosque' },

      { t: 'act', n: 'III', name: 'Impact' },
      { t: 'sec', no: '1', h: 'A Civic Heart Re-Established', k: 'A connected setting, not isolated monuments', tag: 'Urban<br>impact' },
      { t: 'p', x: 'The Justice Palace and Grand Mosque were realised as parts of a renewed civic setting rather than isolated monuments. Buildings, courtyards and public spaces were integrated into the historic district as one civic ensemble. The project’s significance therefore extended beyond the architecture of either institution: it gave contemporary form to the relationship between government, worship and the surrounding city.' },
      { t: 'img', src: I('jp-aerialbw'), cap: 'Grand Mosque (left), Justice Palace (right) and their public setting.|Architecture Beyond Architecture (1995)' },
      { t: 'quote', x: 'The architect’s success in creating a modern urban complex while still retaining the essence of its traditional frame is a remarkable achievement.', by: '-Aga Khan Award publication', note: 'Architecture Beyond Architecture, 1995', side: [I('jp-earlier'), 'Earlier palace–mosque setting.<small>The Architecture of Rasem Badran: Narratives on People and Place.</small>'] },
      { t: 'cards', items: [
        ['A connected civic ensemble', 'Connection within the ensemble', 'The palace, mosque and public spaces operate as one connected civic composition rather than isolated monuments.', I('jp-pi1')],
        ['Institutions within the city', 'Connection to the city', 'The ensemble remains embedded in surrounding streets, markets and public routes, participating in the wider urban fabric.', I('jp-pi2')],
        ['Historical relationships given contemporary form', 'Continuity with the past', 'Historic spatial relationships are carried forward through modern construction, contemporary needs and a renewed public realm.', I('jp-pi3')]] },
      { t: 'end', x: 'The outcome was a renewed civic setting, not simply two new landmarks.' },

      { t: 'sec', no: '2', h: 'A Place in Everyday Life', k: 'Architecture tested through use', tag: 'Social<br>& civic<br>impact' },
      { t: 'p', x: 'In 1995, the palace accommodated official business and public reception, while Friday congregations extended into shaded passages and adjoining open spaces. People gathered and sat after prayer, crossed the squares after weekday evening prayer, and used the public spaces for family gatherings and children’s play.', src: 'Mukhtar Husain, 1995 Technical Review' },
      { t: 'img', src: I('jp-adl'), cap: 'Al-Adl square, photographed in daylight.|Architecture Beyond Architecture (1995)' },
      { t: 'imgs', items: [
        [I('jp-overflow'), `The colonnaded courtyard accommodates overflow worshippers from the main hall.<small>${ABA}</small>`],
        [I('jp-vendors'), `The north arcade is used by street vendors<small>${ABA}</small>`],
        [I('jp-fountain95'), `The courtyard fountain<small>${ABA}</small>`]] },
      { t: 'cards', items: [
        ['Institutional Life', 'Government, reception and worship', 'The palace hosted government and public reception, while Friday worship extended into surrounding shaded areas and public squares.', I('jp-pu1')],
        ['Everyday Movement', 'Passage, sitting and activity around the buildings', 'After weekday evening prayer, people crossed the squares and passed through the mosque.', I('jp-pu2')],
        ['Gathering and Occupation', 'Congregation, family activity and use of the public spaces.', 'Families gathered in the squares, children played, and activity extended around the fountains.', I('jp-pu3')]] },
      { t: 'end', x: 'The civic setting acquired meaning through reception, worship, movement and gathering.' },

      { t: 'sec', no: '3', h: 'An Architectural Precedent', k: 'From recognition to continued development', tag: 'Cultural &<br>professional<br>impact' },
      { t: 'p', x: 'The project established a contemporary civic language rooted in Najdi spatial principles while accommodating modern construction and technology. Its significance extended beyond Qasr Al-Hukm through international recognition and the continued development of its ideas in later work.' },
      { t: 'img', src: I('jp-jp'), cap: 'Justice Palace' },
      { t: 'feat', img: I('jp-wallfountain'), cap: 'Justice Palace', items: [{ h: 'A contemporary architectural identity was recognised', x: 'Historic spatial relationships were translated into a modern urban complex, using contemporary materials and technology without reducing identity to imitation.' }] },
      { t: 'feat', img: I('aga-logo-dk'), logo: 1, items: [{ yr: '1995', h: 'Recognition at urban scale', x: 'Architectural identity, modern technology and city-centre renewal were brought together in one coherent urban project.', note: 'Great Mosque of Riyadh and Redevelopment of the Old City Centre' }] },
      { t: 'feat', items: [{ h: 'A method carried forward', x: 'At Al-Kharj, related civic-space principles and the integration of structure, light and cooling were developed further, continuing the method rather than repeating the form.' }] },
      { t: 'imgs', pair: 1, items: [[I('jp-riyadhgm'), 'Riyadh - Grand Mosque'], [I('jp-alkharj'), 'Al-Kharj - King Abdul Aziz Mosque']] },
      { t: 'end', x: 'Qasr Al-Hukm demonstrated that cultural continuity could be a foundation for architectural innovation, rather than a constraint on it.' },
      { t: 'iq', img: I('jp-riwaq'), x: 'It is a master plan for a way of life, rather than just a visual exercise or a personal expression of man’s desires and cultural background.', by: '-Rasem Badran', note: 'Interview with Akram Abu Hamdan,<br>MIMAR 25, September 1987' },
    ]
  };

  const KAHC = {
    tag: 'National Memory, Woven into the City', title: 'King Abdulaziz Historic Center', ar: 'مركز الملك عبدالعزيز التاريخي',
    sub: 'Al Murabba, Riyadh, Saudi Arabia',
    statement: 'Connecting national memory and public life through the spatial heritage of Najd.', bar: 1,
    award: ['2007', 'LivCom Gold Award'],
    meta: ['Culture and heritage', 'Royal Commission for Riyadh City', 'First Phase: 13,000 m²', 'Completed: 1999', 'Al Murabba, Riyadh, Saudi Arabia', 'Rasem Badran / Dar Al Omran'],
    hero: I('ka-aerial'), heroCap: 'The completed historic center within the surrounding city of Riyadh. Source: DAO Library',
    blocks: [
      { t: 'img', src: I('ka-top'), cap: 'The King Abdulaziz Historic Center within its landscaped setting.|' + DL },
      { t: 'quote', x: 'Invention within the framework of valid precedents is the essence of being contemporary.', by: '-Rasem Badran', note: 'Quoted in Waleed Al Sayyed, “Contemporary Arab Architecture: Space, Form, and Function,” Lonaard, Issue 7, 2012, p. 64; citing Steele, 1996, pp. 52–53.', portrait: I('ka-portrait') },

      { t: 'act', n: 'I', name: 'Challenge' },
      { t: 'sec', no: '1.1', h: 'A Royal Compound<br>and Its Urban Memory', k2: 'Al Murabba as a point of departure' },
      { t: 'p', x: 'Commissioned in 1936 beyond Riyadh’s old city walls, Al Murabba compound marked an early stage in the city’s expansion. Its buildings, courtyards and surrounding landscape formed a royal compound whose significance extended beyond individual monuments. This inherited setting provided both the historical foundation and the spatial reference for the new center.' },
      { t: 'img', src: I('ka-oblique'), cap: 'The completed historic center within the surrounding city of Riyadh.|' + DL },
      { t: 'sec', no: '1.2', h: 'A New<br>Cultural Role', k2: 'Accommodating institutions<br>within an inherited setting' },
      { t: 'split', img: I('ka-arcade'), cap: 'King Abdulaziz Mosque: View through the courtyard arcade.|' + DL, x: 'The historic compound became the setting for a wider cultural development bringing together the Darat, National Museum, mosque and public spaces. Introducing these functions required a coherent relationship between existing structures, new buildings and the landscape. The task was to accommodate contemporary cultural life while retaining the character that made the place significant.' },
      { t: 'img', src: I('ka-mosquecourt'), cap: 'King Abdulaziz Mosque: The mosque courtyard and minaret.|' + DL },
      { t: 'sec', no: '1.3', h: 'The Architectural<br>Challenge', k2: 'Reconciling historic continuity<br>with contemporary use and public life' },
      { t: 'q', x: 'How could a contemporary cultural center remain rooted in the place it inherited?' },
      { t: 'rows', g: 1, items: [
        { k: 'Continuity', h: 'Maintain historical continuity', x: 'Bring new architecture into a setting shaped by Al Murabba Palace, preserving the significance and legibility of the inherited buildings.', img: I('ka-pc1') },
        { k: 'Contemporary use', h: 'Accommodate contemporary uses', x: 'Provide spaces for research, exhibitions and public engagement through an architectural language grounded in Najd.', img: I('ka-pc2') },
        { k: 'Public life', h: 'Connect institutions and public life', x: 'Establish relationships between the cultural buildings and their outdoor spaces, making the wider center accessible at a human scale.', img: I('ka-pc3') }] },
      { t: 'end', x: 'The challenge was to give national memory a contemporary public setting while preserving the spatial character of the place.' },

      { t: 'act', n: 'II', name: 'Approach' },
      { t: 'stmt', pl: 1, x: 'DAO’s contribution encompassed work on the general masterplan, the design of Darat al-Malik Abdulaziz, and renovations to Al Murabba Palace’s Diwan and King Abdulaziz Mosque, together with architectural supervision. The Darat and the palace Diwan reveal two complementary aspects of this work: designing a new institution and renovating an existing historic building within a shared cultural setting.' },
      { t: 'sec', pre: 'The general masterplan', h: 'King Abdulaziz Historic Center', k2: 'Cultural buildings,<br>historic fabric and public landscape' },
      { t: 'img', src: I('ka-masterplan'), sketch: 1, cap: '|Source: Graphic adaptation of Riyadh Region Municipality, Riyadh Memory: Half a Century of Architecture (1950-2000), 2024, pp. 448-449. Not to scale' },
      { t: 'legend', items: ['National Museum', 'Al Murabba Palace / Diwan', 'Darat al-Malik Abdulaziz', 'King Abdulaziz Mosque', 'Historic houses of the royal family', 'Riyadh Water Tower', 'King Abdulaziz Lecture Hall', 'King Abdulaziz Public Library - Al Murabba', 'Red Palace'] },
      { t: 'sec', no: '2.1', h: 'Darat<br>Al-Malik Abdulaziz', k2: 'Giving national memory<br>an architectural home' },
      { t: 'split', img: I('ka-exhibit1'), cap: 'Darat: historical collections within the exhibition hall.|' + DL, x: 'Established in 1972, Darat al-Malik Abdulaziz documents and preserves the history and heritage of Saudi Arabia and the Arabian Peninsula. Its new headquarters, opened in 1999 beside Al Murabba Palace, brought library, administrative and exhibition functions into a purpose-built setting. The institution gave the wider historic precinct a dedicated place for the study and presentation of national history.' },
      { t: 'sec', no: '2.1.1', pre: 'Courtyards, passages and the arrangement of building volumes.', h: 'Reinterpreting<br>the Urban Fabric', k2: 'Courtyards and passages<br>as organizing principles' },
      { t: 'p', x: 'In the Darat, Badran translated the spatial relationships of Najdi settlements into an arrangement of courtyards, passages and interconnected building volumes. Changes in alignment shaped outdoor routes between the blocks, while internal connections and bridges linked the different parts of the institution. Tower forms marked entry points within this composition, giving the building the character of a small urban ensemble.' },
      { t: 'img', src: I('ka-axes'), sketch: 1, cap: 'Rasem Badran: study of shifting axes and the Darat’s articulated edge.<em>The drawing records a design exploration, not a survey of the historic compound.</em>' },
      { t: 'rows', g: 1, items: [
        { k: 'Courtyards', h: 'Organize around open space', x: 'Rooms and circulation were grouped around internal courts, carrying the courtyard principle into the cultural program.', img: I('ka-pa1') },
        { k: 'Passages', h: 'Connect distinct volumes', x: 'Changes in alignment formed outdoor routes between buildings, alongside internal connections and bridges.', img: I('ka-pa2') },
        { k: 'Thresholds', h: 'Give entrances a presence', x: 'Tower forms marked entry points and gave the cluster the character of a small urban ensemble.', img: I('ka-pa3') }] },
      { t: 'stmt', x: 'The inherited urban pattern became<br>a framework for organizing the new institution.' },
      { t: 'sec', no: '2.1.2', pre: 'Architectural expression, materials and construction.', h: 'A Contemporary<br>Najdi Language', k2: 'Bringing masonry,<br>steel and glass into dialogue' },
      { t: 'p', x: 'Solid walls, small openings and courtyard volumes established a connection to Najdi architecture. Steel and glass introduced a contemporary layer through bridges, skylights and structural elements. The design brought these different materials together within one architectural composition.' },
      { t: 'img', src: I('ka-darat'), cap: 'Darat: solid masonry volumes meet exposed steel and glass.<em>The connection makes the contemporary construction visible.</em>|' + DL },
      { t: 'rows', g: 1, items: [
        { k: 'Built form', h: 'Retain a familiar spatial character', x: 'Courtyard organisation, concentrated building masses and small punched openings recalled the regional architectural vocabulary.', img: I('ka-pb1') },
        { k: 'Construction and light', h: 'Express contemporary elements', x: 'Steel trusses, glazed connections and skylights introduced lighter elements alongside the solid masonry forms.', img: I('ka-pb2') }] },
      { t: 'stmt', x: 'Continuity was developed through spatial<br>relationships and contemporary construction.' },
      { t: 'sec', no: '2.2', h: 'Al Murabba Palace<br>The Diwan', k2: 'Renewing a historic place<br>of government' },
      { t: 'split', img: I('ka-diwan'), cap: 'Al Murabba Palace: the Diwan’s exterior walls and openings.|' + DL, x: 'The surviving Diwan, now known as Al Murabba Palace, served as King Abdulaziz’s Royal Court, where state affairs were conducted and official guests were received. Part of the royal compound developed beyond Riyadh’s old walls in the 1930s, it arranged administrative and reception spaces around a central courtyard. Within the King Abdulaziz Historic Center project, DAO’s scope included renovating the existing Diwan alongside designing the new Darat headquarters.' },
      { t: 'img', src: I('ka-aerial2'), cap: 'The Darat and Al Murabba Palace within the wider historic precinct.|Source: Riyadh Municipality' },
      { t: 'rows', g: 1, items: [
        { k: 'The royal court', h: 'A place of government and reception', x: 'Administrative and service rooms occupied the ground floor, while upper-floor spaces accommodated delegations and affairs of state.', img: I('ka-pd1') },
        { k: 'Courtyard organization', h: 'Rooms gathered around an open center', x: 'Rooms and galleries enclosed a central courtyard over two levels, giving the Diwan a clear inward-looking organization rooted in Najdi building traditions.', img: I('ka-pd2') }] },
      { t: 'stmt', x: 'The Diwan anchored the new cultural setting<br>in a place directly associated with King Abdulaziz.' },
      { t: 'sec', no: '2.3', h: 'Connecting Buildings<br>and Landscape', k2: 'From the inner courtyard<br>to the public garden' },
      { t: 'p', x: 'At the Darat, DAO articulated the building edge through recessed spaces and planted courts, relating the architecture to its outdoor setting. These spaces formed part of the center’s wider landscape, developed with Bödeker Wagenfeld & Partners (BW&P), where gardens, plazas and pedestrian paths connected the cultural buildings.' },
      { t: 'img', src: I('ka-landsketch'), sketch: 1, cap: 'Rasem Badran: design studies of the courtyard and landscaped edge.<em>Planting, water and tower forms are shown as parts of a shared composition.</em>|' + DL },
      { t: 'img', src: I('ka-dusk'), cap: 'Darat: the meeting of building, paved space and planting.|' + DL },
      { t: 'rows', g: 1, items: [
        { k: 'At walking scale', h: 'Articulate the building edge', x: 'Recesses and smaller pockets of space moderated the long frontage, creating a sequence of places along the landscape.', img: I('ka-pl1') },
        { k: 'Within the complex', h: 'Link courts and gardens', x: 'Internal open spaces and the surrounding landscape carried the idea of buildings set among greenery through different scales.', img: I('ka-pl2') },
        { k: 'Within the city', h: 'Extend pedestrian connections', x: 'The wider network of plazas and walkways related the cultural institutions to their public setting and surrounding streets.', img: I('ka-pl3') }] },
      { t: 'stmt', x: 'Landscape and circulation connected<br>the individual buildings into a wider public setting.' },
      { t: 'end', x: 'Courtyards, passages and gardens translated the memory of old Riyadh into a contemporary cultural setting.' },

      { t: 'act', n: 'III', name: 'Impact' },
      { t: 'sec', no: '3.1', h: 'A Cultural Setting<br>for National Memory', k2: 'Historic place,<br>renewed cultural purpose' },
      { t: 'p', x: 'Completed in 1999, the center brought Al Murabba’s historic buildings into a wider cultural precinct. Within DAO’s contribution, the new Darat provided a setting for historical research, collections and exhibitions, while renovation of the palace Diwan retained a place directly associated with King Abdulaziz. Together, these contributions connected the preservation of national history with the continuity of its historic setting.' },
      { t: 'img', src: I('ka-hall'), cap: 'Darat: historical collections within the exhibition hall.|' + DL },
      { t: 'rows', g: 1, items: [
        { k: 'Historic continuity', h: 'Keep the historic place present', x: 'The renovated Diwan retained a tangible connection to King Abdulaziz’s royal compound within the expanded cultural setting.', img: I('ka-pm1') },
        { k: 'Cultural purpose', h: 'Give memory a public role', x: 'The Darat provided a dedicated setting for historical research, collections and exhibitions, supporting the preservation and communication of national history.', img: I('ka-pm2') }] },
      { t: 'imgs', tight: 1, cap: 'Exhibition spaces: presenting historical collections and objects associated with the royal history.|' + DL, items: [[I('ka-ex1'), ''], [I('ka-ex2'), ''], [I('ka-ex3'), '']] },
      { t: 'stmt', x: 'The Darat and the Diwan gave national memory<br>complementary settings: a new institution and an inherited place.' },
      { t: 'sec', no: '3.2', h: 'A Place in<br>Everyday Life', k2: 'Cultural heritage<br>encountered beyond the galleries' },
      { t: 'p', x: 'The center extended the cultural setting beyond its buildings. Paths, gardens and open spaces offered places to walk, pause and gather around the institutions and historic fabric. Visitors could encounter the precinct through its public grounds as well as through its exhibitions.' },
      { t: 'img', src: I('ka-route'), cap: 'The center’s public landscape: a tree-lined route alongside the cultural buildings, with paved edges and shade trees.|' + DL },
      { t: 'rows', g: 1, items: [
        { k: 'Everyday experience', h: 'Bring heritage into daily experience', x: 'The public grounds offered ways to encounter the architecture and historic setting as part of a walk or an outdoor visit.', img: I('ka-pp1') },
        { k: 'Shared public life', h: 'Provide space to gather', x: 'Gardens and shared outdoor spaces provided room for family visits and gathering alongside the center’s cultural institutions.', img: I('ka-pp2') }] },
      { t: 'stmt', x: 'The center’s cultural role extended<br>into the everyday life of its public spaces.' },
      { t: 'sec', no: '3.3', h: 'Recognition at<br>the Scale of Place', k2: 'A shared achievement<br>across architecture and landscape' },
      { t: 'feat', img: I('ka-livcom'), logo: 1, items: [{ x: 'In 2007, the King Abdulaziz Historical Center received first place and a Gold Award in the Built Projects category of the International Awards for Liveable Communities. The award recognized the center as a whole, encompassing its cultural buildings, historic setting and public landscape.' }] },
      { t: 'feat', g: 1, big: '2007', items: [{ k: 'International recognition', h: 'First place · Gold Award', x: 'Built Projects category<br>King Abdulaziz Historical Center, Saudi Arabia' }] },
      { t: 'feat', g: 1, img: I('ka-mosqueint'), cap: 'King Abdulaziz Mosque|' + DL, items: [
        { k: 'Collective achievement', h: 'A cultural precinct recognized', x: 'The award recognized the historic center as a complete cultural and public setting. Within this wider achievement, Badran / DAO’s masterplan, Darat building and interventions at the palace Diwan and mosque connected new cultural uses with the inherited architecture of Al Murabba.' },
        { k: 'Architectural significance', h: 'Continuity through contemporary use', x: 'The Darat and the Diwan demonstrate two complementary approaches to continuity: designing a new institution in dialogue with its setting, and renewing a building associated with the nation’s history. Together, they show how contemporary use can sustain the significance of a historic place.' }] },
      { t: 'end', x: 'National memory became part of the city’s public life.' },
    ]
  };
  window.CASES = {
    'the-justice-palace': Object.assign({}, JPGM, { hero: I('jp-jp') }),
    'the-grand-mosque-riyadh': Object.assign({}, JPGM, { hero: I('jp-riwaq') }),
    'king-abdulaziz-historical-center': KAHC,
  };
})();
