const pages = 'https://evgeniypusser.github.io/';
const code = 'https://github.com/EvgeniyPusser/';
const thermalPaper = code + 'living-things-sim/blob/main/paper/';
export const urbanPrototype = './buildings/urban-graph.html';
// Objects of the world (docs/robots/world-map.md, docs/factories/world-map.md): shown only on the catalog area page, not on the example page.
const world = (title, description, url) => ({ title, examples: [], description, links: [['exampleSource', url]] });

export const territoryInterfaces = {
  house: [
    [['Улица и входы', 'Street and entrances'], ['Пешеходный вход, подъезд обслуживания и запасной маршрут при закрытии улицы.', 'Pedestrian entrance, service access and a backup route if the street closes.']],
    [['Энергия и связь', 'Power and connectivity'], ['Внешний ввод и канал связи. Дом передаёт состояние резерва и доступность датчиков.', 'External power and connectivity. The house reports backup status and sensor availability.']],
    [['Вода и водоотвод', 'Water and drainage'], ['Ввод воды, стоки и отвод дождя. При перегрузке дренажа проверяется доступ к входу.', 'Water inlet, wastewater and runoff. Check entrance access when drainage is overloaded.']]
  ],
  factory: [
    [['Фабрика и соседняя застройка', 'Factory and neighbouring buildings'], ['Зафиксировать границу участка, соседние здания, входы и место пересечения пешеходного и грузового потоков.', 'Mark the site boundary, neighbouring buildings, entrances and where pedestrian and freight routes cross.']],
    [['Логистика и доступ', 'Logistics and access'], ['Развести грузовые маршруты, входы персонала и доступ аварийных служб. Задать альтернативу при закрытии подъезда.', 'Separate freight, staff and emergency access. Define an alternate route if the approach is closed.']],
    [['Инженерные сети', 'Utility networks'], ['Описать внешний ввод питания, воду, стоки и связь. Указать, какие ячейки останавливаются и какие функции поддерживает резерв.', 'Document incoming power, water, effluent and communications. Identify cells that stop and functions maintained by backup.']]
  ],
  neighbourhood: [
    [['Улица и дорога', 'Street and road'], ['Соединяют застройку с услугами и ремонтными службами. В сценарии ливня нижний участок дороги условно затоплен.', 'Connect buildings to services and maintenance. The heavy-rain scenario assumes that the lower road section floods.']],
    [['Освещение', 'Lighting'], ['Зависит от электросети и поддерживает использование маршрута после темноты. Доступность маршрута оценивается отдельно от проходимости.', 'Depends on power and supports after-dark use. Route accessibility is assessed separately from physical passability.']],
    [['Дренаж и насосы', 'Drainage and pumps'], ['Насос зависит от питания. Самотёчный дренаж и возможность доступа для обслуживания учитываются отдельно.', 'The pump depends on power. Gravity drainage and maintenance access are tracked separately.']],
    [['Тротуары и урбанистика', 'Footways and urban planning'], ['Расположение входов, переходов и обходов определяет, какие здания остаются доступны при закрытии участка улицы.', 'Entrance, crossing and alternative-route locations determine which buildings remain reachable when a street section closes.']]
  ]
};

export const domainResearch = {
  buildings: [
    {
      title: ['Морфогенез живого здания', 'Morphogenesis of a Living Building'],
      examples: ['house'],
      description: ['Сравните, как из одних правил формируются разные конструкции и как меняется их форма после повреждения.',
        'Compare how the same rules form different structures and how their shape changes after damage.'],
      links: [
        ['researchDemo', pages + 'living-building-morphogenesis-v2/'],
        ['researchFirstVersion', pages + 'living-building-morphogenesis/'],
        ['researchManuscript', '/research/manuscripts/morphogenesis.pdf']
      ]
    },
    {
      title: ['Living Building Assembly', 'Living Building Assembly'],
      examples: ['house', 'facade'],
      description: ['Проследите на 3D-модели сборку здания, работу датчиков и сценарий ремонта.',
        'Follow the 3D model through building assembly, sensor monitoring and a repair scenario.'],
      links: [['researchDemo', pages + 'living-building-assembly/']]
    },
    {
      title: ['Тепловая устойчивость и перенос управления', 'Thermal resilience and control transfer'],
      examples: ['house'],
      description: ['Рассчитайте остывание здания при отказе отопления и посмотрите, когда опыт другого здания помогает.',
        'Model how a building cools during a heating failure and see when another building’s operating experience helps.'],
      links: [
        ['researchCalculator', [pages + 'living-things-sim/calc/stend.html', pages + 'living-things-sim/calc/bench.html']],
        ['researchSourceSelection', thermalPaper + 'short.md'],
        ['researchDataset', 'https://zenodo.org/records/23012010'],
        ['researchInheritance', thermalPaper + 'paper_v2.md'],
        ['researchAbstract', thermalPaper + 'CISBAT2027-abstract.md']
      ]
    },
    {
      title: ['Структурное восстановление', 'Structural recovery'],
      examples: ['house', 'facade', 'buildings'],
      description: ['Сравните стратегии ремонта и проверьте, как запас ресурсов и доступность обходов влияют на сохранение функции.',
        'Compare repair strategies and examine how resource reserves and alternative load paths affect functional recovery.'],
      links: [
        ['researchStand', pages + 'living-things-v3/'],
        ['researchResults', pages + 'living-things-v3/results.html'],
        ['researchV3Commentary', '/research/v3/commentary.pdf'],
        ['researchRegeneration', '/research/regeneration/manuscript.docx'],
        ['researchInstructions', '/research/regeneration/README.md']
      ]
    },
    {
      title: ['Организация этажей госпиталя', 'Hospital floor organisation'],
      examples: [],
      description: ['Сравните, как распределение функций по этажам влияет на расписание и время перемещений в модели.',
        'Compare how allocating activities across floors changes schedules and travel times in the model.'],
      links: [
        ['researchInstructions', '/research/hospital/README.md'],
        ['researchProtocol', '/research/hospital/experiment.md']
      ]
    },
    {
      title: ['Living Space', 'Living Space'],
      examples: ['house'],
      description: ['Сравните виды комнаты из позиций, связанных с действиями жильца, и проверьте, как меняется оценка при иной шкале предпочтений.',
        'Compare room views from positions tied to a resident’s activities and test how the assessment changes with their preferences.'],
      links: [
        ['researchDemo', '/research/interior/index.html'],
        ['researchManuscript', '/research/interior/article/manuscript.html']
      ]
    }
  ],
  transport: [{
    title: ['Living Car', 'Living Car'],
    description: ['Сравните расчётные последствия двух режимов обучения автомобилей по повреждениям, нагрузке и энергии восстановления.',
      'Compare two vehicle learning modes by simulated damage, loading and recovery energy.'],
    links: [
      ['researchDemo', pages + 'living-car/'],
      ['researchResults', '/research/car/population.md'],
      ['researchCode', code + 'living-car']
    ]
  }],
  aviation: [{
    title: ['Living Aircraft', 'Living Aircraft'],
    description: ['Сравните фиксированное крыло и крыло с управляемой круткой по прогибу, напряжениям и сопротивлению.',
      'Compare a fixed wing and a wing with controlled twist by deflection, stress and drag.'],
    links: [
      ['researchResults', '/research/aircraft/RESULTS.md'],
      ['researchInstructions', '/research/aircraft/README.md']
    ]
  }],
  infrastructure: [{
    title: ['Граф городской территории', 'Urban infrastructure graph'],
    examples: ['grid'],
    description: ['Проследите, как отключение питания, ливень и жара затрагивают связанные функции территории. Сценарии заданы в модели.',
      'Trace how a power outage, heavy rain and heat affect connected infrastructure functions in the modelled scenarios.'],
    links: [['researchDemo', urbanPrototype]]
  }],
  robotics: [{
    title: ['Самомоделирование робота', 'Robot self-modelling'],
    description: ['Эксперимент с четырёхногим роботом, который меняет походку после изменения конфигурации тела.',
      'An experiment in which a four-legged robot adapts its gait after a change in its body configuration.'],
    links: [['robotPaper', 'https://pubmed.ncbi.nlm.nih.gov/17110570/']]
  },
  world(['Мягкая рука, которая заживает (VUB, 2017, 2020)', 'Self-healing soft hand (VUB, 2017, 2020)'],
    ['Заживление · движение. Пять пневматических пальцев из полимера, который сшивается обратно. Разрез 12 мм держит воздух через 30 секунд — 16 часов, палец, разрезанный пополам, работает через 7 дней, при 25 °C. Датчиков нет.',
      'Healing · movement. Five pneumatic fingers made of a polymer that bonds back together. A 12 mm cut holds air again after 30 seconds to 16 hours; a finger cut in two works again after 7 days, at 25 °C. No sensors.'],
    'https://doi.org/10.1109/MRA.2020.3024275'),
  world(['Схемы из жидкого металла, которые чинят себя (Carnegie Mellon, 2018, 2023)', 'Liquid-metal circuits that repair themselves (Carnegie Mellon, 2018, 2023)'],
    ['Заживление · нервы. Капли жидкого металла в резине сами восстанавливают проводку после повреждения, без нагрева и без человека. Показано на мягком четырёхногом роботе.',
      'Healing · nerves. Liquid-metal droplets in rubber restore the wiring after damage, without heat and without a person. Shown on a soft four-legged robot.'],
    'https://engineering.cmu.edu/news-events/news/2018/05/21-self-healing-material.html'),
  world(['Рой из 300 роботов отращивает отрезанную часть (Бристоль, 2018)', 'A swarm of 300 robots regrows a cut-off part (Bristol, 2018)'],
    ['Регенерация · рост · нервы. Роботы передают друг другу два «морфогена» и вырастают в форму с выступами. Отрезанный выступ отрастает, разрезанный рой срастается.',
      'Regeneration · growth · nerves. Robots pass two "morphogens" to their neighbours and grow into a shape with limbs. A cut-off limb grows back; a swarm cut in two heals.'],
    'https://www.bristol.ac.uk/news/2018/december/bio-inspired-robot-swarms.html'),
  world(['Замена модуля на ходу (Omni-Pi-tent, Йорк, 2021–2022)', 'Module replacement while moving (Omni-Pi-tent, York, 2021–2022)'],
    ['Заживление. Модульные роботы выбрасывают сломанный модуль и берут новый, не останавливая группу.',
      'Healing. Modular robots throw out a broken module and take a new one without stopping the group.'],
    'https://etheses.whiterose.ac.uk/30288/'),
  world(['Живая кожа на роботе (Токио, 2022, 2024)', 'Living skin on a robot (Tokyo, 2022, 2024)'],
    ['Тело · заживление. Кожа, выращенная из клеток человека, на пальце робота, потом на лице. Кожа крепится через отверстия, как связки.',
      'Body · healing. Skin grown from human cells, first on a robot finger, then on a face. It is anchored through holes, like ligaments.'],
    'https://www.u-tokyo.ac.jp/focus/en/press/z0508_00360.html'),
  world(['Шестиногий робот приспосабливается, как животное (Nature, 2015)', 'A six-legged robot adapts like an animal (Nature, 2015)'],
    ['Мозг · память · движение. Заранее считает карту около 13 000 походок. С отказавшей ногой пробует несколько и снова идёт меньше чем через 2 минуты. Что сломано, он не выясняет.',
      'Brain · memory · movement. It computes a map of about 13,000 gaits in advance. With a dead leg it tries a few and walks again in under 2 minutes. It does not find out what is broken.'],
    'https://arxiv.org/abs/1407.3501'),
  world(['Рука, которая изучает своё тело (Columbia, 2019, 2022)', 'An arm that learns its own body (Columbia, 2019, 2022)'],
    ['Чувства · мозг. Робот двигается наугад, строит модель своего тела и замечает, когда деталь заменили на деформированную. Модель по камере точна примерно до 1% рабочей зоны.',
      'Senses · brain. The robot moves at random, builds a model of its body and notices when a part is replaced with a deformed one. The camera-based model is accurate to about 1% of its workspace.'],
    'https://www.engineering.columbia.edu/about/news/robot-learns-imagine-itself'),
  world(['Обмен веществ у роботов (Columbia, 2025)', 'Robot metabolism (Columbia, 2025)'],
    ['Рост · обмен · движение. Роботы из магнитных стержней растут, забирая стержни из окружения или у других роботов. С лишним стержнем-тростью робот спускается под уклон на 66,5% быстрее.',
      'Growth · metabolism · movement. Robots made of magnetic rods grow by taking rods from the surroundings or from other robots. With an extra rod as a walking stick, one went downhill 66.5% faster.'],
    'https://www.engineering.columbia.edu/about/news/robots-grow-consuming-other-robots'),
  world(['Корни-роботы (Plantoid, IIT)', 'Robot roots (Plantoid, IIT)'],
    ['Рост · чувства. Корень растёт, добавляя материал на кончике, и выбирает путь по тяжести и воде.',
      'Growth · senses. The root grows by adding material at its tip and steers by gravity and water.'],
    'https://cordis.europa.eu/article/id/148260-plantoid-robotic-solutions-inspired-by-plants'),
  world(['FiloBot: робот, который растёт, как вьющееся растение (IIT, 2024)', 'FiloBot: a robot that grows like a climbing plant (IIT, 2024)'],
    ['Рост · чувства. Печатает собственное тело, растёт к свету и против тяжести, обвивает ствол.',
      'Growth · senses. It prints its own body, grows towards light and against gravity, and twines around a trunk.'],
    'https://www.nature.com/articles/d43978-024-00015-4'),
  world(['Антроботы из клеток человека (Tufts, 2023)', 'Anthrobots from human cells (Tufts, 2023)'],
    ['Тело · рост · движение. Сами собираются из одной клетки дыхательных путей взрослого человека и двигаются. В чашке помогли повреждённым нейронам зарасти. Живут несколько недель.',
      'Body · growth · movement. They build themselves from one adult human airway cell and move. In a dish they helped damaged neurons grow over a scratch. They live a few weeks.'],
    'https://now.tufts.edu/2024/03/22/living-robots-scientists-unlock-cells-power-heal'),
  world(['EcoBot: робот, который ест мух (Бристоль, 2004–2010)', 'EcoBot: a robot that eats flies (Bristol, 2004–2010)'],
    ['Обмен веществ. Микробные топливные элементы; 8 мух дали работу на 12 дней. Между короткими действиями стоит и копит энергию.',
      'Metabolism. Microbial fuel cells; 8 houseflies kept it working for 12 days. It must sit still and charge between short bursts.'],
    'https://www.scientificamerican.com/article/human-waste-powered-robot/'),
  world(['Робот, который собирает свою копию (Cornell, 2005)', 'A robot that builds a copy of itself (Cornell, 2005)'],
    ['Поколения. В каждом кубике полная программа; если подкладывать кубики, робот собирает свою копию за несколько минут.',
      'Generations. Each cube holds the full program; if fed with cubes, the robot builds a copy of itself in a few minutes.'],
    'https://news.cornell.edu/node/281827'),
  world(['Robot Baby и ARE: роботы с детьми (Амстердам, Йорк, 2016–2022)', 'Robot Baby and ARE: robots with children (Amsterdam, York, 2016–2022)'],
    ['Поколения · память. Два робота «скрещиваются», ребёнка печатают на 3D-принтере. В ARE рука-робот в «родильной комнате» собирает новых роботов по геному.',
      'Generations · memory. Two robots "mate" and a child is 3D-printed. In ARE a robot arm in a "delivery room" assembles new robots from a genome.'],
    'https://www.york.ac.uk/robot-lab/are/alife2019/'),
  world(['Пределы наследования приобретённого (Эйбен, 2026)', 'Limits of Lamarckian evolution (Eiben, 2026)'],
    ['Поколения · память. Модель: 30 роботов, 50 поколений. Выученное управление, переданное детям, помогает, только пока их тела похожи на родительские.',
      'Generations · memory. A simulation of 30 robots over 50 generations. Learned control passed to children helps only while their bodies stay similar.'],
    'https://arxiv.org/abs/2604.15854'),
  world(['Ксеноботы, придуманные эволюцией (2020)', 'Xenobots designed by evolution (2020)'],
    ['Поколения · тело · движение. Компьютер выводит форму, её собирают из клеток лягушки, около 1 мм.',
      'Generations · body · movement. A computer evolves the shape, then it is built from frog cells, about 1 mm across.'],
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC6994979'),
  world(['Ксеноботы, которые копируют себя (2021)', 'Xenobots that copy themselves (2021)'],
    ['Поколения. «Родители» собирают свободные клетки в «детей», которые похожи на них и так же двигаются. Без клеток извне не работает.',
      'Generations. "Parents" gather loose cells into "children" that look and move like them. It does not work without cells from outside.'],
    'https://www.uvm.edu/news/story/team-builds-first-living-robots-can-reproduce'),
  world(['Робот, придуманный за 26 секунд (Northwestern, 2023)', 'A robot designed in 26 seconds (Northwestern, 2023)'],
    ['Поколения · движение. Ноутбук вывел шагающего робота за 26 секунд; ног никто не просил, он нашёл их сам. Робота напечатали и проверили.',
      'Generations · movement. A laptop evolved a walking robot in 26 seconds; nobody asked for legs, it found them. The robot was then printed and tested.'],
    'https://news.northwestern.edu/stories/2023/10/instant-evolution-ai-designs-new-robot-from-scratch-in-seconds/'),
  world(['Open X-Embodiment: 22 робота, одна память (2023)', 'Open X-Embodiment: 22 robots, one memory (2023)'],
    ['Память · мозг. Больше миллиона движений 22 разных роботов в одном наборе. Модель, обученная на всех, работает в среднем на 50% лучше, чем обученная на своём.',
      'Memory · brain. Over a million trajectories from 22 kinds of robots in one dataset. A model trained on all of them works on average 50% better than one trained on its own.'],
    'https://arxiv.org/abs/2310.08864'),
  world(['Рука на живых мышцах (Токио, 2025)', 'A hand moved by living muscle (Tokyo, 2025)'],
    ['Движение. 18 см, пять пальцев двигают пучки выращенной мышцы человека. Работает только в жидкости, мышца устаёт.',
      'Movement. 18 cm, five fingers moved by bundles of lab-grown human muscle. Works only in liquid; the muscle tires.'],
    'https://www.u-tokyo.ac.jp/focus/en/press/z0508_00386.html'),
  world(['Робот, которым управляет грибница (Cornell, 2024)', 'A robot driven by a mushroom (Cornell, 2024)'],
    ['Чувства · нервы. Электрические импульсы грибницы вешенки управляют шагающим и колёсным роботом; ультрафиолет меняет походку.',
      'Senses · nerves. Electrical spikes of oyster-mushroom mycelium drive a walking and a wheeled robot; UV light changes the gait.'],
    'https://news.cornell.edu/stories/2024/08/biohybrid-robots-controlled-electrical-impulses-mushrooms')],
  factories: [
    world(['FANUC, Осино: роботы делают роботов в темноте (с 2001)', 'FANUC, Oshino: robots build robots in the dark (since 2001)'],
      ['Поколения. Около 50 роботов за смену, до 30 суток без людей. Числа из старых публикаций, свежего подтверждения FANUC не нашли.',
        'Generations. About 50 robots per shift, up to 30 days without people. Figures from old reporting; no recent FANUC source found.'],
      'https://en.wikipedia.org/wiki/Lights_out_(manufacturing)'),
    world(['FANUC Zero Down Time: общий «иммунитет» десятков тысяч роботов', 'FANUC Zero Down Time: shared "immunity" of tens of thousands of robots'],
      ['Чувства · нервы · заживление. Больше 35–40 тысяч роботов присылают состояние редукторов и моторов в один центр; по словам компании, предотвращено больше 2000 внезапных остановок.',
        'Senses · nerves · healing. Over 35–40 thousand robots send the state of reducers and motors to one centre; the company says over 2,000 unplanned stops were prevented.'],
      'https://www.fanucamerica.com/products/robots/zdt-zero-down-time'),
    world(['Xiaomi, Пекин: тёмный завод телефонов (2024)', 'Xiaomi, Beijing: a dark factory for phones (2024)'],
      ['Мозг · чувства. 11 линий, около 10 млн телефонов в год, десятки тысяч датчиков. По словам компании, система сама находит и решает неполадки.',
        'Brain · senses. 11 lines, about 10 million phones a year, tens of thousands of sensors. The company says its system finds and solves problems by itself.'],
      'https://newatlas.com/robotics/xiaomi-dark-robotic-factory/'),
    world(['Siemens, Амберг: завод с цифровым двойником', 'Siemens, Amberg: a factory with a digital twin'],
      ['Мозг · память. Около 1200 изделий и 350 переналадок в день. Станки, которые работали хуже двойника, заменили; цикл сократился с 11 до 8 секунд.',
        'Brain · memory. About 1,200 products and 350 changeovers a day. Machines that worked worse than the twin were replaced; the cycle went from 11 to 8 seconds.'],
      'https://www.siemens.com/global/en/company/stories/industry/the-amberg-effect.html'),
    world(['Audi: сборка без конвейера', 'Audi: assembly without a conveyor'],
      ['Рост · движение · мозг. Станции на одного-двух человек, тележки без водителя везут кузов к свободной станции. Работает на предсборке дверей в Ингольштадте.',
        'Growth · movement · brain. Stations for one or two workers; driverless carts take the body to a free station. In use for door pre-assembly in Ingolstadt.'],
      'https://www.audi.com/en/media-releases/modular-assembly-innovative-assembly-and-logistics-concept-on-the-verge-of-mass-production-14780'),
    world(['Philips, Драхтен: бритвы собирают около 200 роботов', 'Philips, Drachten: shavers assembled by about 200 robots'],
      ['Движение. Девять линий; в 2012 производство вернули из Азии, в 2024 объявили 400 сокращений и перенос части в Индонезию.',
        'Movement. Nine lines; production came back from Asia in 2012; in 2024, 400 job cuts and a partial move to Indonesia were announced.'],
      'https://www.assemblymag.com/articles/90020-robotic-line-assembles-electric-shavers'),
    world(['Tesla Optimus: линия роботов, которые будут работать на заводах (2026)', 'Tesla Optimus: a line of robots meant to work in factories (2026)'],
      ['Поколения · движение. По словам Tesla, ранний выпуск в Фримонте, план 1 млн в год. В начале 2026 Маск признал, что на заводах они пока по-настоящему не работают.',
        'Generations · movement. Tesla says early production started in Fremont, planned at 1 million a year. In early 2026 Musk admitted they were not yet doing material work in its factories.'],
      'https://driveteslacanada.ca/news/tesla-optimus-fremont-production-line-commissioned/'),
    world(['SpaceX Starfactory: цель — один Starship в день', 'SpaceX Starfactory: aim of one Starship a day'],
      ['Рост. Роботы режут и сваривают корпуса Block 3. Измеренного темпа не нашли.',
        'Growth. Robots cut and weld Block 3 hulls. No measured rate found.'],
      'https://www.nasaspaceflight.com/2026/03/steel-rolls-to-starship/'),
    world(['Divergent: рамы машин печатают без оснастки', 'Divergent: car frames printed without tooling'],
      ['Тело · рост. Около 350 напечатанных алюминиевых деталей, роботы склеивают их без форм и штампов. Новая машина — новый файл, а не новый завод. Czinger 21C, McLaren.',
        'Body · growth. About 350 printed aluminium parts bonded by robots, with no moulds or dies. A new car is a new file, not a new factory. Czinger 21C, McLaren.'],
      'https://www.asme.org/topics-resources/content/3d-printing-meets-high-performance-in-czinger-hypercars'),
    world(['Гигалитьё Tesla: 70 деталей → одна отливка', 'Tesla gigacasting: 70 parts → one casting'],
      ['Тело. Задняя часть Model Y отливается целиком; по данным Reuters, сплав не требует термообработки после литья.',
        'Body. The Model Y rear underbody is cast in one piece; Reuters reported an alloy that needs no heat treatment after casting.'],
      'https://www.sae.org/site/news/2020/06/tesla-model-y-big-castings'),
    world(['Нержавейка 30X: Cybertruck и Starship', '30X stainless steel: Cybertruck and Starship'],
      ['Тело. Лист 3 мм, упрочнён прокаткой без нагрева: очень прочный, но менее пластичный. Состав засекречен.',
        'Body. 3 mm sheet hardened by rolling without heat: very strong, less ductile. The composition is secret.'],
      'https://techcrunch.com/2019/11/22/teslas-cybertruck-is-made-of-the-same-stainless-steel-alloy-that-spacex-is-using-for-starship/'),
    world(['Элементы 4680 с сухими электродами (Tesla)', 'Tesla 4680 cells with dry electrodes'],
      ['Обмен (энергия). По словам Tesla, с конца 2025 оба электрода делают без растворителя и сушильных печей. Чисел выхода годных нет.',
        'Metabolism (energy). Tesla says that since late 2025 both electrodes are made without solvent and drying ovens. No yield figures.'],
      'https://spectrum.ieee.org/tesla-4680-battery')]
};

export const foundationalResearch = [{
  title: ['Living Things: самоподдерживающиеся и развивающиеся технические объекты',
    'Living Things: Toward a Civilization of Self-Maintaining and Evolving Technological Objects'],
  description: ['Концептуальная рукопись о самоподдержании объектов, роли человека и наследовании технического опыта.',
    'A conceptual manuscript on self-maintenance, the role of people and the transfer of technical experience.'],
  links: [['researchManuscript', '/research/manuscripts/living-things.docx']]
}];

export const testRegistry = {
  morphogenesis: {
    label: ['Дом · морфогенез', 'Building · morphogenesis'],
    example: 'house', status: 'testComputed',
    sources: [['testOpenBench', pages + 'living-building-morphogenesis-v2/']],
    tests: [
      ['MOR-01', ['Формирование на разном грунте', 'Formation on different soils'],
        ['Зоны, поля грунта и нагрузки, запасы материала.', 'Zones, soil and load fields, material stocks.'],
        ['Варианты каркаса, доступная площадь, датчики и опоры.', 'Alternative frames, usable area, sensors and supports.']],
      ['MOR-02', ['Неожиданная локальная нагрузка', 'Unexpected local load'],
        ['Узел нагрузки, доступные датчики, два режима управления.', 'Load location, available sensors, two control modes.'],
        ['Прогноз и измерение, момент реакции, соблюдение предела в модели.', 'Prediction and observation, response time and compliance with the model limit.']],
      ['MOR-03', ['Повреждение и повторное формирование', 'Damage and reactivated formation'],
        ['Топология, утраченные элементы, доступные центры и остаток ресурсов.', 'Topology, lost components, reachable centres and remaining resources.'],
        ['Доступность зон до и после, расход материала, изменённые пути.', 'Zone access before and after, material use and changed paths.']]
    ]
  },
  thermal: {
    label: ['Дом · тепловой режим', 'Building · thermal control'],
    example: 'house', status: 'testComputed',
    sources: [['testOpenBench', [pages + 'living-things-sim/calc/stend.html', pages + 'living-things-sim/calc/bench.html']],
      ['researchResults', thermalPaper + 'short.md']],
    tests: [
      ['THM-01', ['Остывание и восстановление теплового режима', 'Cooling and thermal recovery'],
        ['Свойства здания, погода, уставки и режим отопления.', 'Building parameters, weather, setpoints and heating mode.'],
        ['Ход температуры и время вне допустимого диапазона.', 'Temperature trajectory and time outside the allowed range.']],
      ['THM-02', ['Перенос настроек между домами', 'Transfer of settings between buildings'],
        ['Модели дома-донора и получателя, погода и одинаковый бюджет настройки.', 'Source and target building models, weather and equal tuning budgets.'],
        ['Сравнение переноса с собственной настройкой по затратам и комфорту.', 'Cost and comfort comparison of transfer with local tuning.']]
    ]
  },
  structure: {
    label: ['Конструкции · восстановление', 'Structures · recovery'],
    example: 'other', status: 'testComputed',
    sources: [['testOpenBench', pages + 'living-things-v3/'], ['researchResults', pages + 'living-things-v3/results.html'],
      ['researchInstructions', '/research/regeneration/README.md']],
    tests: [
      ['STR-01', ['Потеря элемента и пути передачи нагрузки', 'Loss of a member and its load path'],
        ['Стержневая модель, нагрузка, повреждённый элемент и доступные обходы.', 'Truss model, loading, damaged member and available alternatives.'],
        ['Равновесие, перемещения, перегрузки и сохранённые функции.', 'Equilibrium, displacement, overloads and retained functions.']],
      ['STR-02', ['Ремонт при ограниченном запасе', 'Repair under a limited resource budget'],
        ['Ресурсы, ограничения доступа и конкурирующие стратегии ремонта.', 'Resources, access restrictions and competing repair strategies.'],
        ['Восстановившиеся ветви сценария, расход ресурсов и зависимость от приоритета.', 'Recovered scenario branches, resource use and sensitivity to priorities.']]
    ]
  },
  car: {
    label: ['Автомобиль', 'Car'],
    example: 'transport', status: 'testComputed',
    sources: [['testOpenBench', pages + 'living-car/'], ['researchResults', '/research/car/population.md']],
    tests: [
      ['CAR-01', ['Повреждение, контактная сила и энергия восстановления', 'Damage, contact force and recovery energy'],
        ['Конфигурация расчётного узла и одинаковые сценарии воздействия.', 'Assembly model and matched loading scenarios.'],
        ['Остаточное повреждение, пиковая сила и энергия по отдельности.', 'Residual damage, peak force and energy reported separately.']],
      ['CAR-02', ['Изолированное и коллективное обучение', 'Isolated and collective learning'],
        ['Две группы с одинаковыми исходными узлами и условиями обучения.', 'Two groups with matched baseline assemblies and training conditions.'],
        ['Эффект обмена рекомендациями на повреждение, силу и расход энергии.', 'Effect of sharing recommendations on damage, force and energy use.']]
    ]
  },
  aircraft: {
    label: ['Самолёт · адаптивное крыло', 'Aircraft · adaptive wing'],
    example: 'aviation', status: 'testComputed',
    sources: [['researchResults', '/research/aircraft/RESULTS.md'], ['researchInstructions', '/research/aircraft/README.md']],
    tests: [
      ['AIR-01', ['Фиксированное крыло и управляемая крутка', 'Fixed wing and controlled twist'],
        ['Геометрия, режим полёта, требуемая подъёмная сила и модель привода.', 'Geometry, flight condition, required lift and actuator model.'],
        ['Прогиб, напряжения и сопротивление при одинаковой подъёмной силе.', 'Deflection, stress and drag at the same lift.']],
      ['AIR-02', ['Внезапное изменение нагрузки', 'Sudden load change'],
        ['Расчётная модель крыла и временной профиль нагрузки.', 'Wing model and load history.'],
        ['Динамический отклик и показания расчётных датчиков.', 'Dynamic response and modelled sensor readings.']]
    ]
  },
  neighbourhood: {
    label: ['Территория · улицы и сети', 'Territory · streets and networks'],
    example: 'grid', status: 'testSketch',
    sources: [['testOpenUrban', urbanPrototype]],
    tests: [
      ['URB-01', ['Отключение питания улицы', 'Street power outage'],
        ['Источники питания, освещение, насосы, здания и доступные резервы.', 'Power sources, lighting, pumps, buildings and available backup.'],
        ['Какие функции освещения, доступа и водоснабжения затронуты.', 'Which lighting, access and water functions are affected.']],
      ['URB-02', ['Ливень и доступ по маршрутам', 'Heavy rain and route access'],
        ['Улица, дренаж, пешеходные обходы и доступ аварийных служб.', 'Street, drainage, pedestrian alternatives and emergency access.'],
        ['Где теряется доступ и какие обходы остаются возможными по сценарию.', 'Where access is lost and which alternatives remain possible in the scenario.']],
      ['URB-03', ['Жара и условия на улице', 'Heat and outdoor conditions'],
        ['Маршруты, затенение, состояние почвы и источники воды.', 'Routes, shade, soil state and water sources.'],
        ['Какие маршруты и зоны зависят от тени и увлажнения.', 'Which routes and areas depend on shade and moisture.']]
    ]
  },
  factory: {
    label: ['Фабрика · связь с территорией', 'Factory · territory interfaces'],
    example: 'factory', status: 'testPlanned',
    sources: [],
    tests: [
      ['FAC-01', ['Потеря внешнего питания или подъезда', 'Loss of external power or road access'],
        ['Резерв питания, критические ячейки, логистика, входы и маршруты персонала.', 'Backup power, critical cells, logistics, entrances and staff routes.'],
        ['Условия безопасной остановки, доступ к фабрике и порядок восстановления.', 'Safe shutdown conditions, site access and restart sequence.']]
    ]
  }
};
