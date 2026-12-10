import { Clue, DialogueNode, GameFlags, HistoryCard, InventoryItem } from './types';

export const HISTORY_CARDS: HistoryCard[] = [
  {
    id: 'hist_1572',
    title: "Queen Elizabeth I's Royal Visit",
    year: 'August 1572',
    fact: 'Queen Elizabeth I really visited Warwick Castle in August 1572, hosted by Earl Ambrose Dudley. The fireworks & mock battle over the River Avon were so fierce that stray sparks accidentally burned down a nearby timber house!',
    x: 568,
    y: 248,
    roomId: 'great_hall',
  },
  {
    id: 'hist_guys_tower',
    title: "Guy's Tower",
    year: 'Built 1394',
    fact: "Rising 128 feet above Warwick with 12-sided stone walls, Guy's Tower was named after the legendary folk hero Guy of Warwick and housed noble guests as well as garrison guards.",
    x: 220,
    y: 158,
    roomId: 'battlements',
  },
  {
    id: 'hist_bear_staff',
    title: 'The Bear & Ragged Staff',
    year: 'Medieval Heraldry',
    fact: 'The Bear & Ragged Staff is the iconic badge of the Earls of Warwick — worn by Richard Neville ("the Kingmaker") during the Wars of the Roses and by Ambrose Dudley in 1572.',
    x: 492,
    y: 130,
    roomId: 'solar',
  },
  {
    id: 'hist_barbican',
    title: 'The Barbican Gatehouse',
    year: '14th Century',
    fact: 'Warwick’s fortified Barbican had a double portcullis, iron-studded oak gates, and "murder holes" in the ceiling so defenders could drop stones or boiling water on attackers below.',
    x: 830,
    y: 278,
    roomId: 'barbican',
  },
  {
    id: 'hist_peacocks',
    title: 'The Peacocks of Warwick',
    year: 'Tudor Gardens',
    fact: 'Peacocks have long been prized at English castles as symbols of royalty and splendour — and free-roaming peacocks still strut through Warwick Castle’s Peacock Garden today!',
    x: 966,
    y: 422,
    roomId: 'courtyard',
  },
  {
    id: 'hist_caesar',
    title: "Caesar's Tower & Oubliette",
    year: 'Built c. 1356',
    fact: "Standing 147 feet tall, Caesar's Tower is one of England's finest surviving medieval towers. Its stone dungeon holds a deep oubliette pit cut straight into the Warwick bedrock.",
    x: 244,
    y: 540,
    roomId: 'dungeon',
  },
  {
    id: 'hist_ethelfleda',
    title: "Ethelfleda's Mound",
    year: '914 AD',
    fact: 'Æthelflæd, Lady of the Mercians and daughter of King Alfred the Great, fortified Warwick in 914 AD. After 1068, William the Conqueror raised this towering Norman motte atop the site.',
    x: 1368,
    y: 342,
    roomId: 'bailey',
  },
  {
    id: 'hist_tudor_archery',
    title: 'Elizabethan Longbows & Butts',
    year: 'Tudor Law · 1572',
    fact: 'Under Tudor statutes, every English town maintained archery "butts" for weekly yew longbow practice. Royal progresses like Queen Elizabeth I’s 1572 visit featured grand pageants and archery contests!',
    x: 1252,
    y: 370,
    roomId: 'bailey',
  },
  {
    id: 'hist_avon_mill',
    title: 'The Castle Mill & River Avon',
    year: 'Medieval – 1894',
    fact: 'Warwick Castle’s watermill harnessed the River Avon to grind grain for the castle kitchens for centuries — and in 1894 its wheelhouse was even converted to generate Warwick Castle’s own electricity!',
    x: 1584,
    y: 370,
    roomId: 'mill',
  },
  {
    id: 'hist_falconry',
    title: 'Tudor Royal Falconry',
    year: 'Elizabethan Era · 1572',
    fact: 'Falconry was the prized "sport of kings" in Tudor England. Rare snowy-white gyrfalcons were reserved by royal custom for monarchs alone, and Warwick Castle still flies birds of prey over the River Avon today!',
    x: -196,
    y: 342,
    roomId: 'west_grounds',
  },
  {
    id: 'hist_avon_island',
    title: 'Islands of the River Avon',
    year: 'Medieval Warwick',
    fact: 'The River Avon splits around lush wooded islands right below Warwick Castle’s walls. In 1572, boats ferried guests and fireworks barges across these quiet river channels during Queen Elizabeth I’s visit!',
    x: 1974,
    y: 370,
    roomId: 'island',
  },
  {
    id: 'hist_hill_fort',
    title: 'Saxon Burh & Timber Motte',
    year: '914 – 1068 AD',
    fact: 'Long before stone towers rose over Warwick, timber hill forts with earthen ramparts and oak palisades guarded the Avon crossing — fortified by Lady Æthelflæd in 914 AD and rebuilt as a Norman motte-and-bailey in 1068!',
    x: -720,
    y: 296,
    roomId: 'hill_fort',
  },
  {
    id: 'hist_tudor_farm',
    title: 'Warwickshire Tamworth Pigs & Farms',
    year: 'Tudor Era · 1572',
    fact: 'Ginger-coated Tamworth pigs and woolly Cotswold sheep grazed the meadows around Warwick Castle in Tudor times, supplying wool, pork, and fresh eggs for massive royal banquets like Queen Elizabeth I’s 1572 visit!',
    x: -1012,
    y: 338,
    roomId: 'farm',
  },
  {
    id: 'hist_forest_arden',
    title: 'The Ancient Forest of Arden',
    year: 'Elizabethan Warwickshire',
    fact: 'Stretching across Warwickshire north and west of Warwick Castle, the ancient Forest of Arden inspired William Shakespeare’s "As You Like It" — home to red squirrels, rabbits, royal red deer, and wild boar!',
    x: -1356,
    y: 342,
    roomId: 'woods',
  },
  {
    id: 'hist_warwick_market',
    title: 'Warwick Market Charter',
    year: 'Chartered 1545',
    fact: 'King Henry VIII granted Warwick its Royal Borough & Market Charter in 1545. Every Saturday, bakers, haberdashers, and Warwickshire farmers crowded around the stone Market Cross to trade honey, spices, wool, and game!',
    x: 2858,
    y: 348,
    roomId: 'market',
  },
  {
    id: 'hist_tudor_ball',
    title: 'Elizabethan Masquerades & Pavanes',
    year: 'Royal Court · 1572',
    fact: 'Queen Elizabeth I was famous for her love of court dancing — especially the stately Pavane and lively Galliard. Candlelit masquerade balls with lute music, velvet masks, and spiced sugarplate confections capped royal progresses!',
    x: 576,
    y: 248,
    roomId: 'great_hall',
  },
  {
    id: 'hist_tilting',
    title: 'Tudor Ring-Tilting & Lists',
    year: 'Elizabethan Sport · 1572',
    fact: 'Running at the ring was a favourite Elizabethan tournament skill: riders galloped past a wooden post and speared a suspended brass ring with a slender lance — prized for precision and horsemanship!',
    x: 1368,
    y: 342,
    roomId: 'bailey',
  },
  {
    id: 'hist_kenilworth_road',
    title: 'The Royal Progress to Kenilworth',
    year: 'August 14, 1572',
    fact: 'After her unforgettable stay at Warwick Castle and the River Avon pageant, Queen Elizabeth I rode five miles north to Kenilworth Castle — hosted by Earl Ambrose’s brother, Robert Dudley, Earl of Leicester!',
    x: 1584,
    y: 342,
    roomId: 'mill',
  },
  {
    id: 'hist_guys_cliffe',
    title: "Guy's Cliffe Chapel & Caves",
    year: 'Founded c. 1423',
    fact: "Carved into the red sandstone cliffs beside the River Avon just outside Warwick, Guy's Cliffe was home to medieval hermits and a chantry chapel built by Richard Beauchamp, Earl of Warwick, with caves tunneled deep into the rock!",
    x: -1914,
    y: 394,
    roomId: 'guys_cliffe',
  },
  {
    id: 'hist_dun_cow',
    title: 'Legend of Guy of Warwick & the Dun Cow',
    year: 'Warwickshire Folklore',
    fact: "Medieval legends tell of Guy of Warwick, a valiant knight who defeated the giant Dun Cow on Dunsmore Heath before retiring to live humbly as a hermit in the sandstone caves of Guy's Cliffe!",
    x: -1712,
    y: 332,
    roomId: 'guys_cliffe',
  },
  {
    id: 'hist_leycester_hospital',
    title: 'Lord Leycester Hospital & The Brethren',
    year: 'Founded 1571',
    fact: 'Founded in 1571 by Robert Dudley, Earl of Leicester, this extraordinary black-and-white jettied Tudor guildhall became a sanctuary for retired soldiers ("Brethren") — who still wear blue gowns with the silver Bear & Ragged Staff badge in Warwick today!',
    x: 2446,
    y: 336,
    roomId: 'leycester_hospital',
  },
  {
    id: 'hist_westgate_chapel',
    title: "Warwick's West Gate & St James's Chapel",
    year: '12th Century · 1123',
    fact: "Built into Warwick's medieval town walls, the sandstone West Gate arch carries the Chantry Chapel of St James right on its roof — forming one of England’s most distinctive medieval streetscapes beside Lord Leycester Hospital!",
    x: 2238,
    y: 338,
    roomId: 'leycester_hospital',
  },
  {
    id: 'hist_stables',
    title: 'Tudor Castle Stables & Ponies',
    year: 'Warwick Stables · 1572',
    fact: 'Noble castles like Warwick kept bustling stables right outside the curtain wall for warhorses, royal carriage teams, and nimble Tudor riding ponies — tended day and night by grooms and stablemasters!',
    x: 238,
    y: 342,
    roomId: 'forecourt',
  },
  {
    id: 'hist_grand_joust',
    title: 'Elizabethan Grand Jousting Lists',
    year: 'Royal Tournaments · 1572',
    fact: 'During Queen Elizabeth I’s reign, jousting evolved into dazzling theatrical pageants in striped timber tilt-yards — knights rode along a central barrier aiming blunted lances at their rival’s shield to score points!',
    x: 848,
    y: 388,
    roomId: 'forecourt',
  },
  {
    id: 'hist_shakespeare_1572',
    title: 'Young William Shakespeare & Tudor Players',
    year: 'Warwickshire · 1572',
    fact: 'In August 1572, William Shakespeare was an 8-year-old boy living just 8 miles down the River Avon in Stratford-upon-Avon! Travelling players performing on wooden pageant wagons in Warwickshire towns and castles inspired his lifelong love of theatre.',
    x: 452,
    y: 374,
    roomId: 'forecourt',
  },
  {
    id: 'hist_kingmaker_1471',
    title: 'Richard Neville, "Warwick the Kingmaker"',
    year: 'Wars of the Roses · 1428–1471',
    fact: 'A century before Queen Elizabeth’s visit, Richard Neville — the mighty 16th Earl of Warwick — was called "the Kingmaker" for making and unmaking kings during the Wars of the Roses! His Bear & Ragged Staff crest still guards Warwick Castle.',
    x: 520,
    y: 512,
    roomId: 'kingmaker_vault',
  },
  {
    id: 'hist_st_marys',
    title: 'Collegiate Church of St Mary, Warwick',
    year: 'Founded 1123',
    fact: 'Founded by Roger de Beaumont in 1123, St Mary’s has towered over Warwick for centuries! In 1572 its medieval nave, Norman crypt, and soaring spire welcomed Earl Ambrose Dudley, Earl Robert Dudley, and royal visitors from Warwick Castle.',
    x: 3220,
    y: 370,
    roomId: 'st_marys',
  },
  {
    id: 'hist_beauchamp_chapel',
    title: 'The Beauchamp Chapel',
    year: 'Completed 1464',
    fact: 'Built onto St Mary’s Church to house the gilded bronze effigy tomb of Richard Beauchamp, 13th Earl of Warwick, the Beauchamp Chapel is one of England’s greatest masterpieces of medieval stained glass and stone carving — and later became the resting place of Earls Ambrose & Robert Dudley too!',
    x: 3440,
    y: 340,
    roomId: 'st_marys',
  },
  {
    id: 'hist_warwickshire_fields',
    title: 'Warwickshire Hedgerows & Harvest Fields',
    year: 'Elizabethan Countryside · 1572',
    fact: 'Between Warwick’s town walls and Kenilworth Castle stretched rolling golden barley and wheat fields divided by ancient hawthorn hedgerows and veteran Warwickshire oaks — the very countryside Queen Elizabeth I’s royal procession rode through in August 1572!',
    x: 3814,
    y: 388,
    roomId: 'kenilworth_fields',
  },
  {
    id: 'hist_kenilworth_1572',
    title: 'Kenilworth Castle & The Great Mere',
    year: 'August 1572',
    fact: 'Five miles north of Warwick Castle, Earl Robert Dudley (Earl of Leicester) transformed red-sandstone Kenilworth Castle with a grand Gatehouse and a shimmering artificial lake called the Great Mere to welcome Queen Elizabeth I in August 1572!',
    x: 4434,
    y: 352,
    roomId: 'kenilworth',
  },
];

export interface StoryContext {
  flags: GameFlags;
  hasItem: (id: string) => boolean;
  addItem: (item: InventoryItem) => void;
  removeItem: (id: string) => void;
  addClue: (clue: Clue) => void;
  toast: (msg: string) => void;
  triggerVictory: () => void;
  openArchery?: () => void;
  openShop?: () => void;
  openMarket?: () => void;
  openDance?: () => void;
  openTilting?: () => void;
  openJoust?: () => void;
  openStage?: () => void;
  startBallNight?: () => void;
  openFalconTraining?: () => void;
  playSound: (kind: 'pickup' | 'clue' | 'secret' | 'bell' | 'error') => void;
}

export const ITEMS: Record<string, InventoryItem> = {
  saffron: {
    id: 'saffron',
    name: 'Saffron Tin',
    icon: '🧂',
    description: "Cook Martha's prized golden saffron for the Queen's banquet.",
  },
  herring: {
    id: 'herring',
    name: 'Salted Herring',
    icon: '🐟',
    description: 'A shiny, salty fish — irresistible to a castle raven.',
  },
  turret_key: {
    id: 'turret_key',
    name: 'Silver Vault Key',
    icon: '🗝️',
    description: 'Unlocks the iron portcullis grate in the Undercroft Vault.',
  },
  spy_note: {
    id: 'spy_note',
    name: 'Coded Spy Note',
    icon: '📜',
    description: 'Reveals a secret stone door linked to the Armoury Red Tapestry sconce.',
  },
  signet: {
    id: 'signet',
    name: 'Royal Signet Ring',
    icon: '💍',
    description: 'The golden Tudor signet ring needed for Queen Elizabeth I.',
  },
  silver_clasp: {
    id: 'silver_clasp',
    name: 'Kenilworth Clasp',
    icon: '📌',
    description: 'A silver cloak clasp bearing the Kenilworth crest — proof of the spy.',
  },
  dungeon_key: {
    id: 'dungeon_key',
    name: 'Dungeon Iron Key',
    icon: '🔑',
    description: "Unlocks Tom the Locksmith's cell in Caesar's Tower Dungeon.",
  },
  flint_fuse: {
    id: 'flint_fuse',
    name: 'Master Flint & Fuse',
    icon: '🔥',
    description: 'Relights the sabotaged Royal Signal Beacon on the Barbican Ramparts.',
  },
  rose_brooch: {
    id: 'rose_brooch',
    name: 'Tudor Rose Brooch',
    icon: '🌹',
    description: "Queen Elizabeth I's secret golden brooch hidden behind the Solar bookcase!",
  },
  gate_pin: {
    id: 'gate_pin',
    name: 'Forged Winch Pin',
    icon: '⚙️',
    description: 'Repairs the jammed Outer Royal Gate in the Bailey so Queen Elizabeth’s carriage can enter.',
  },
  feast_basket: {
    id: 'feast_basket',
    name: 'Royal Feast Basket',
    icon: '🥧',
    description: 'Golden venison pies & Tudor sweetmeats rescued from the Avon Castle Mill rafters!',
  },
  golden_arrow: {
    id: 'golden_arrow',
    name: 'Golden Arrow Trophy',
    icon: '🏹',
    description: 'Champion prize of the 1572 Warwick Castle Tudor Archery Tournament!',
  },
  falcon_lure: {
    id: 'falcon_lure',
    name: 'Silver Falconry Lure',
    icon: '🪶',
    description: "Falconer Aldous's feathered silver lure — coaxes Aurora the White Gyrfalcon down to your glove!",
  },
  aurora_falcon: {
    id: 'aurora_falcon',
    name: 'Aurora the Gyrfalcon',
    icon: '🦅',
    description: "Queen Elizabeth I's rare snowy-white gyrfalcon, rescued from Avon Willow Island!",
  },
  yew_branch: {
    id: 'yew_branch',
    name: 'Seasoned Yew Branch',
    icon: '🌿',
    description: 'Springy Warwickshire yew wood from Avon Willow Island — ideal for crafting a Tudor Slingshot!',
  },
  explorer_satchel: {
    id: 'explorer_satchel',
    name: "Explorer's Satchel",
    icon: '🎒',
    description: 'Sturdy leather field bag for carrying trade wares, pebbles & treasures.',
  },
  slingshot: {
    id: 'slingshot',
    name: 'Tudor Yew Slingshot',
    icon: '🎯',
    description: 'Press F (or tap SLING) to shoot river pebbles at high targets & bells! Hold Up to aim high.',
  },
  climbing_boots: {
    id: 'climbing_boots',
    name: 'Sturdy Climbing Boots',
    icon: '🥾',
    description: 'Boosts Pip’s jump height & running speed for reaching the highest castle beams!',
  },
  avon_medallion: {
    id: 'avon_medallion',
    name: 'Ancient Avon Medallion',
    icon: '🏅',
    description: 'A medieval golden medallion knocked from the Willow Island boughs — Pedlar Bess will trade handsomely for it!',
  },
  spyglass: {
    id: 'spyglass',
    name: 'Royal Brass Spyglass',
    icon: '🔭',
    description: 'Reveals all remaining Silver Groats & History Scrolls on the Full Cutaway Map (M)!',
  },
  falcon_gauntlet: {
    id: 'falcon_gauntlet',
    name: "Falconer's Gauntlet",
    icon: '🧤',
    description: 'Aurora flies alongside Pip outdoors and swoops to fetch nearby Silver Groats!',
  },
  spiced_sugarplate: {
    id: 'spiced_sugarplate',
    name: 'Spiced Sugarplate',
    icon: '🍬',
    description: 'Gilded Tudor marzipan & cinnamon sweets from Baker Cecily for the Queen’s Ball banquet.',
  },
  honeyed_mead: {
    id: 'honeyed_mead',
    name: 'Warwickshire Honeyed Mead',
    icon: '🍯',
    description: 'Warm spiced honey mead brewed in Warwick Market for the royal toast.',
  },
  lute_strings: {
    id: 'lute_strings',
    name: 'Gilded Lute Strings',
    icon: '🪕',
    description: 'Fine gut & silk strings for Master Lute so the minstrels can play the Royal Pavane!',
  },
  masquerade_attire: {
    id: 'masquerade_attire',
    name: 'Court Doublet & Mask',
    icon: '🎭',
    description: 'A festive golden Venetian mask and velvet collar stitched by Mistress Clara for the Ball!',
  },
  sweet_seeds: {
    id: 'sweet_seeds',
    name: 'Sweet-Seed Pouch',
    icon: '🌾',
    description: 'Lures Forest of Arden squirrels & rabbits and keeps them dazed longer for Aurora to catch!',
  },
  royal_commendation: {
    id: 'royal_commendation',
    name: 'Royal Page of Warwick Medal',
    icon: '👑',
    description: 'Awarded personally by Queen Elizabeth I at the 1572 Masquerade Ball!',
  },
  dragon_sail: {
    id: 'dragon_sail',
    name: 'Crimson Dragon Sail',
    icon: '🚩',
    description: 'Embroidered scarlet silk sail for the 1572 River Avon Floating Dragon Barge.',
  },
  dragon_lantern: {
    id: 'dragon_lantern',
    name: 'Brass Dragon Lantern',
    icon: '🏮',
    description: 'Master Ignis’s gilded prow lantern for the River Avon Water Pageant!',
  },
  squire_plume: {
    id: 'squire_plume',
    name: "Squire's Golden Plume",
    icon: '🪶',
    description: 'Won by spearing 4+ golden rings in Sir Reginald’s Royal Tilting Tournament!',
  },
  kenilworth_keepsake: {
    id: 'kenilworth_keepsake',
    name: 'Royal Progress Keepsake',
    icon: '💎',
    description: 'Queen Elizabeth I’s parting gift after the 1572 River Avon Pageant & Tilting Tournament!',
  },
  tudor_lantern: {
    id: 'tudor_lantern',
    name: 'Tudor Brass Lantern',
    icon: '🔦',
    description: "Illuminates the dark sandstone caves of Guy's Cliffe Hermitage east of Warwick Market!",
  },
  guys_shield: {
    id: 'guys_shield',
    name: "Guy of Warwick's Shield Relic",
    icon: '🛡️',
    description: "A legendary medieval miniature shield discovered in the upper grotto of Guy's Cliffe!",
  },
  ranger_outfit: {
    id: 'ranger_outfit',
    name: 'Arden Ranger Hood & Cloak',
    icon: '🏹',
    description: 'Deep woodland hooded cloak stitched by Mistress Clara — equip anytime from Pip’s Bag!',
  },
  knight_outfit: {
    id: 'knight_outfit',
    name: "Warwick Knight's Tabard",
    icon: '⚔️',
    description: 'Polished mail sleeves, crimson Warwick tabard & plumed helm — equip anytime from Pip’s Bag!',
  },
  stable_oats: {
    id: 'stable_oats',
    name: 'Sack of Sweet Oats',
    icon: '🌾',
    description: 'Fresh Warwickshire oats from the Royal Stables hayloft — Bramble the Pony’s favourite treat!',
  },
  stable_bridle: {
    id: 'stable_bridle',
    name: 'Tudor Leather Bridle',
    icon: '🐴',
    description: 'Soft stitched saddle bridle from the Royal Stables beam for learning to ride Bramble!',
  },
  pony_whistle: {
    id: 'pony_whistle',
    name: "Bramble's Pony Whistle",
    icon: '🎺',
    description: 'Press R (or tap RIDE) outdoors to mount & gallop on Bramble the Tudor Pony!',
  },
  joust_trophy: {
    id: 'joust_trophy',
    name: 'Grand Jousting Champion Cup',
    icon: '🏆',
    description: 'Won by defeating all 3 knights in Warwick Castle’s Forecourt Grand Jousting Arena!',
  },
  prop_dun_cow: {
    id: 'prop_dun_cow',
    name: 'Paper-Mâché Dun Cow Mask',
    icon: '🐄',
    description: 'Comical painted stage mask for Master Kempe’s play "The Legend of Guy of Warwick"!',
  },
  prop_script: {
    id: 'prop_script',
    name: 'Travelling Players Script',
    icon: '📜',
    description: 'Master Kempe’s prompt script filled with heroic Tudor rhymes and stage cues!',
  },
  prop_drum: {
    id: 'prop_drum',
    name: 'Stage Thunder-Drum',
    icon: '🥁',
    description: 'Booming theatrical drum used to conjure storms over Dunsmore Heath on stage!',
  },
  wills_quill: {
    id: 'wills_quill',
    name: "Young Will's Goose-Feather Quill",
    icon: '🪶',
    description: 'A lucky playwright’s quill gifted by 8-year-old Will of Stratford after your standing-ovation performance!',
  },
  kingmaker_seal: {
    id: 'kingmaker_seal',
    name: "Kingmaker's Golden Bear Seal",
    icon: '🐻',
    description: 'Richard Neville’s priceless 1471 golden Wars of the Roses seal, recovered from the Forgotten Vault!',
  },
  kenilworth_order: {
    id: 'kenilworth_order',
    name: 'Order of the Golden Bear & Rose',
    icon: '🏅',
    description: 'Highest honour of Warwick & Kenilworth, awarded by Earl Robert Dudley for escorting Queen Elizabeth I safely across Warwickshire!',
  },
  leycester_badge: {
    id: 'leycester_badge',
    name: "Lord Leycester's Silver Bear Badge",
    icon: '🎖️',
    description: 'Honorary silver Bear & Ragged Staff badge from the Brethren of Lord Leycester Hospital (founded 1571)!',
  },
};

export const CIPHER_SYMBOLS = [
  { id: 'crown', glyph: '👑', name: 'Crown' },
  { id: 'bear', glyph: '🐻', name: 'Bear' },
  { id: 'lion', glyph: '🦁', name: 'Lion' },
  { id: 'rose', glyph: '🌹', name: 'Rose' },
  { id: 'peacock', glyph: '🦚', name: 'Peacock' },
];

export const CIPHER_SOLUTION = ['bear', 'rose', 'peacock'];

export function createInitialFlags(): GameFlags {
  return {
    metEarl: false,
    askedMartha: false,
    foundSaffron: false,
    gotHerring: false,
    fedRaven: false,
    gotTurretKey: false,
    heardBearClue: false,
    heardRoseClue: false,
    heardPeacockClue: false,
    openedCipherChest: false,
    pulledSconce: false,
    unlockedGrate: false,
    foundSignet: false,
    act1Complete: false,
    foundClasp: false,
    foundDungeonKey: false,
    freedTom: false,
    gotFlintFuse: false,
    confrontedSpy: false,
    litBeacon: false,
    undercroftPlatePressed: false,
    barbicanPlatePressed: false,
    bookcaseOpened: false,
    foundRoseBrooch: false,
    repairedFireworks: false,
    isMorning: false,
    foundGatePin: false,
    repairedOuterGate: false,
    foundFeastBasket: false,
    deliveredFeast: false,
    day2Complete: false,
    wonArchery: false,
    archeryBestScore: 0,
    presentedBrooch: false,
    metQueen: false,
    foundFalconLure: false,
    rescuedFalcon: false,
    returnedFalcon: false,
    trainedFalcon: false,
    falconBestScore: 0,
    foundYewBranch: false,
    hasSatchel: false,
    hasSlingshot: false,
    hasClimbingBoots: false,
    hasSpyglass: false,
    hitWestTarget: false,
    hitBaileyTarget: false,
    hitIslandTarget: false,
    hitHillTarget: false,
    blewHillHorn: false,
    caughtSquirrels: 0,
    caughtRabbits: 0,
    foundAvonMedallion: false,
    farmEggs: 0,
    soldGameTotal: 0,
    hasSugarplate: false,
    hasHoneyedMead: false,
    hasLuteStrings: false,
    hasMasqueradeAttire: false,
    hasSweetSeeds: false,
    deliveredBallSupplies: false,
    isBallNight: false,
    wonDance: false,
    danceBestScore: 0,
    inspectedMaskRed: false,
    inspectedMaskGreen: false,
    inspectedMaskViolet: false,
    unmaskedSaboteur: false,
    ballFinaleComplete: false,
    isDay3: false,
    wonTilting: false,
    tiltingBestScore: 0,
    foundSilkSail: false,
    foundDragonLantern: false,
    launchedRiverPageant: false,
    day3Complete: false,
    hasLantern: false,
    solvedHermitRiddle: false,
    foundGuysShield: false,
    hasRangerOutfit: false,
    hasKnightOutfit: false,
    equippedOutfit: 'default',
    foundStableOats: false,
    foundBridle: false,
    hasPony: false,
    wonGrandJoust: false,
    joustBestScore: 0,
    foundPropDunCow: false,
    foundPropScript: false,
    foundPropDrum: false,
    wonStagePlay: false,
    stageBestScore: 0,
    openedVaultWall: false,
    hitVaultBell: false,
    foundKingmakerSeal: false,
    spottedAmbush: false,
    droppedKenilworthBridge: false,
    sentAuroraSignal: false,
    kenilworthComplete: false,
    foundMillStash: false,
    signedKenilworthBook: false,
    visitedLeycester: false,
    rangStMarysBells: false,
    inspectedBeauchampTomb: false,
    inspectedThomasTomb: false,
    inspectedNormanCrypt: false,
    inspectedStainedGlass: false,
    stMarysHeritageComplete: false,
    mysterySolved: false,
    rangBell: false,
    petCat: false,
  };
}

export function getCurrentObjective(flags: GameFlags): string {
  if (flags.day3Complete) {
    return 'Grand Champion of Warwick 1572! Explore freely across all 19 areas & 18 History Scrolls!';
  }
  if (flags.isDay3) {
    if (!flags.wonTilting) {
      return 'Day 3: Speak to Sir Reginald in the Outer Bailey to compete in the Royal Ring-Tilting Tournament!';
    }
    if (!flags.launchedRiverPageant) {
      if (!flags.foundSilkSail) {
        return 'Day 3: Find the Crimson Dragon Sail on the Avon Mill rafters for the River Pageant!';
      }
      if (!flags.foundDragonLantern) {
        return 'Day 3: Collect the Brass Dragon Lantern atop the Market Cross in Warwick Market Square!';
      }
      return 'Day 3: Rig and launch the 1572 River Avon Dragon Barge at the Avon Mill Wharf!';
    }
    return 'Day 3: Speak to Queen Elizabeth I beside her Royal Carriage in the Outer Bailey for the Royal Farewell!';
  }
  if (flags.ballFinaleComplete) {
    return "Rest in Pip's Page Bed (Great Hall) to wake up for Day 3: Tilting Tournament & River Pageant!";
  }
  if (flags.isBallNight) {
    if (!flags.wonDance) {
      return "Day 2 Evening: Speak to Master Lute in the Great Hall to dance the Royal Pavane for the Queen!";
    }
    if (!flags.unmaskedSaboteur) {
      return 'Day 2 Evening: Question the 3 masked guests in the Great Hall to unmask the forged-dispatch saboteur!';
    }
    return 'Day 2 Evening: Speak to Queen Elizabeth I in the Great Hall for the Royal Ball Finale!';
  }
  if (flags.day2Complete) {
    if (!flags.metQueen) {
      return 'Meet Queen Elizabeth I beside her Royal Carriage in the Outer Bailey!';
    }
    if (!flags.wonArchery) {
      return "Compete in Master Rowan's Tudor Archery Tournament in the Outer Bailey!";
    }
    if (!flags.returnedFalcon) {
      return !flags.rescuedFalcon
        ? "Visit the West Rose Gardens (left of Undercroft) & sail the Avon Boat to find Aldous's missing Falcon!"
        : "Sail back and return Aurora the Gyrfalcon to Falconer Aldous in the West Rose Gardens!";
    }
    const ballReady =
      flags.hasSugarplate && flags.hasHoneyedMead && flags.hasLuteStrings && flags.hasMasqueradeAttire;
    if (!ballReady) {
      return 'Cross the Stone Bridge east of Willow Island to Warwick Market Square — sell game/eggs & buy the 4 Royal Ball Supplies!';
    }
    return 'Deliver the 4 Royal Ball Supplies to Earl Ambrose Dudley in the Great Hall to start the Queen’s Masquerade Ball!';
  }
  if (flags.isMorning) {
    if (!flags.repairedOuterGate) {
      return !flags.foundGatePin
        ? "Day 2: Climb Ethelfleda's Mound in the Outer Bailey for the Forged Winch Pin"
        : 'Day 2: Repair the Broken Outer Royal Gate in the Outer Bailey!';
    }
    if (!flags.deliveredFeast) {
      return !flags.foundFeastBasket
        ? 'Day 2: Jump up the Avon Castle Mill rafters to rescue the Royal Feast Basket'
        : 'Day 2: Deliver the Royal Feast Basket to Provisioner Ned at the Avon Mill!';
    }
    return 'Day 2: Report to Earl Ambrose Dudley (or Blacksmith Hal) to welcome Queen Elizabeth I!';
  }
  if (flags.mysterySolved) {
    return "Rest in Pip's Page Bed (Great Hall) to wake up for Day 2 Morning!";
  }
  if (flags.act1Complete) {
    return "Rest in Pip's Page Bed (Great Hall) for Morning — or stop Lord Vane on the Ramparts!";
  }
  if (flags.foundSignet) {
    return 'Return the Royal Signet Ring to Earl Ambrose in the Great Hall!';
  }
  if (!flags.metEarl) {
    return 'Speak to Earl Ambrose Dudley in the Great Hall';
  }
  if (!flags.unlockedGrate && !flags.gotTurretKey) {
    if (!flags.askedMartha) {
      return 'Investigate the Castle: talk to Cook Martha & explore the halls';
    }
    if (!flags.foundSaffron) {
      return "Jump up the Kitchen rafters to find Cook Martha's Saffron Tin";
    }
    if (!flags.gotHerring) {
      return 'Bring the Saffron Tin back to Cook Martha in the Kitchens';
    }
    return "Climb to Guy's Tower Battlements and trade the Herring to the Raven";
  }
  if (!flags.openedCipherChest) {
    return "Unlock the Heraldic Cipher Chest in the Queen's Solar (top right)";
  }
  if (!flags.pulledSconce) {
    return 'Pull the Loose Sconce by the Red Tapestry in the Tudor Armoury';
  }
  if (!flags.unlockedGrate) {
    return 'Unlock the Iron Vault Grate in the Undercroft (bottom left)';
  }
  return 'Search the Secret Priest-Hole beneath the Great Hall!';
}

export function getNpcDialogue(npcId: string, ctx: StoryContext): DialogueNode {
  const { flags } = ctx;

  switch (npcId) {
    case 'earl': {
      const ballReady =
        flags.hasSugarplate && flags.hasHoneyedMead && flags.hasLuteStrings && flags.hasMasqueradeAttire;
      if (flags.ballFinaleComplete) {
        return {
          speaker: 'Earl Ambrose Dudley',
          role: 'Earl of Warwick · Masquerade Ball',
          sprite: 'earl',
          text: 'What a glorious night, Pip! Her Majesty’s Masquerade Ball will be sung of in Warwickshire for a hundred years — and all thanks to our Royal Page!',
          choices: [{ label: 'Long live Queen Elizabeth I! 👑🎭' }],
        };
      }
      if (flags.isBallNight) {
        return {
          speaker: 'Earl Ambrose Dudley',
          role: 'Earl of Warwick · Masquerade Ball',
          sprite: 'earl',
          text: 'The chandeliers blaze, Master Lute is tuned, and Queen Elizabeth I awaits the Royal Pavane! Keep your sharp eyes open too — whispers say a masked guest carries a forged Kenilworth dispatch!',
          choices: [{ label: "I'll dance and keep watch, my Lord! 🎭" }],
        };
      }
      if (flags.day2Complete && ballReady && !flags.isBallNight) {
        return {
          speaker: 'Earl Ambrose Dudley',
          role: 'Earl of Warwick · Day 2 Afternoon',
          sprite: 'earl',
          text: 'Splendid! Spiced Sugarplate, Honeyed Mead, Gilded Lute Strings, and your very own Masquerade Mask from Warwick Market Square! Shall we light the chandeliers and begin Queen Elizabeth I’s Grand Masquerade Ball?',
          choices: [
            {
              label: 'Begin the Queen’s Masquerade Ball! 🎭🕯️',
              action: () => {
                flags.deliveredBallSupplies = true;
                ctx.startBallNight?.();
              },
            },
            { label: 'Give me a moment longer in the sunlight' },
          ],
        };
      }
      if (flags.day2Complete) {
        return {
          speaker: 'Earl Ambrose Dudley',
          role: 'Earl of Warwick · Day 2 Afternoon',
          sprite: 'earl',
          text: 'Huzzah, Pip! Now we must prepare tonight’s Grand Masquerade Ball for Queen Elizabeth I! Cross the Stone Bridge east of Avon Willow Island into Warwick Market Square — sell woodland game or farm eggs for Silver Groats and bring back Spiced Sugarplate, Honeyed Mead, Gilded Lute Strings, and a Masquerade Mask!',
          choices: [{ label: 'Off to Warwick Market Square! 🏪' }],
        };
      }
      if (flags.isMorning && flags.repairedOuterGate && flags.deliveredFeast) {
        return {
          speaker: 'Earl Ambrose Dudley',
          role: 'Earl of Warwick · Day 2 Morning',
          sprite: 'earl',
          text: 'Magnificent work, Pip! The Outer Royal Gate is mended and the Avon Mill feast baskets are safely in Cook Martha’s hands! Sound the trumpets — Queen Elizabeth I has arrived at Warwick Castle!',
          choices: [
            {
              label: 'Welcome Queen Elizabeth I! 👑',
              action: () => {
                flags.day2Complete = true;
                flags.mysterySolved = true;
                ctx.triggerVictory();
              },
            },
          ],
        };
      }
      if (flags.isMorning) {
        return {
          speaker: 'Earl Ambrose Dudley',
          role: 'Earl of Warwick · Day 2 Morning',
          sprite: 'earl',
          text: 'Good morning, Pip! The Castle Grounds Gate east of the Peacock Courtyard is open wide! Please help Blacksmith Hal mend the Broken Outer Gate and help Provisioner Ned rescue our missing feast pies at the Avon Mill!',
          choices: [{ label: 'Out to the Castle Grounds I go!' }],
        };
      }
      if (flags.mysterySolved) {
        return {
          speaker: 'Earl Ambrose Dudley',
          role: 'Earl of Warwick · 1572',
          sprite: 'earl',
          text: 'Huzzah, young Pip! Rest your head in your Page Bed right here beside the Great Hall hearth whenever you are ready to wake up for Day 2 Morning and explore the Castle Grounds!',
          choices: [{ label: "I'll get some rest!" }],
        };
      }
      if (flags.foundSignet && !flags.act1Complete) {
        return {
          speaker: 'Earl Ambrose Dudley',
          role: 'Earl of Warwick · 1572',
          sprite: 'earl',
          text: 'By Saint George — you found the Royal Signet Ring! Wait — Gatekeeper Giles just shouted from the Barbican Gatehouse to the east! The Kenilworth spy sabotaged our Signal Beacon and locked Tom the Locksmith in Caesar’s Tower Dungeon!',
          choices: [
            {
              label: 'Hand over the Signet & begin Act 2! 💍',
              action: () => {
                ctx.removeItem('signet');
                flags.act1Complete = true;
                ctx.playSound('secret');
                ctx.addClue({
                  id: 'clue_act2',
                  title: 'Act 2: The Shadow of Kenilworth',
                  text: 'Search the Peacock Courtyard for evidence, rescue Tom the Locksmith in Caesar’s Tower Dungeon, unmask the spy on the Barbican Ramparts, and light the Royal Beacon!',
                });
                ctx.toast('Act 1 Complete! Act 2: Stop the Kenilworth Spy! 🏰');
              },
            },
          ],
        };
      }
      if (flags.act1Complete) {
        return {
          speaker: 'Earl Ambrose Dudley',
          role: 'Earl of Warwick · 1572',
          sprite: 'earl',
          text: 'The Signet is safe, Pip! You can rest in your Page Bed right beside the hearth to wake up on Day 2 Morning and head into the Castle Grounds — or check the Barbican Ramparts for that Kenilworth spy first!',
          choices: [{ label: 'Got it, Your Lordship!' }],
        };
      }
      if (!flags.metEarl) {
        flags.metEarl = true;
        flags.heardBearClue = true;
        ctx.addClue({
          id: 'clue_bear',
          title: 'First Heraldic Seal: The Bear',
          text: 'Earl Ambrose Dudley says the Dudley Bear & Ragged Staff always stands FIRST in Warwick heraldry.',
        });
        ctx.playSound('clue');
        return {
          speaker: 'Earl Ambrose Dudley',
          role: 'Earl of Warwick · 1572',
          sprite: 'earl',
          text: 'Pip! Thank heavens — you are nimble enough to slip where my guards cannot. Queen Elizabeth I arrives within the hour, and our Royal Signet Ring has vanished! Someone inside these walls hid it.',
          choices: [
            {
              label: 'Where should I start looking?',
              action: () => {
                ctx.toast('Clue added: First Seal = Bear 🐻');
              },
              next: 'earl_hint',
            },
            { label: "I'm on the case, Your Lordship!" },
          ],
        };
      }
      return {
        speaker: 'Earl Ambrose Dudley',
        role: 'Earl of Warwick · 1572',
        sprite: 'earl',
        text: "Remember, Pip: if you check the Queen's Solar chest, our proud Dudley Bear always stands FIRST. Speak to Cook Martha downstairs and Captain Barnaby in the Armoury too!",
        choices: [{ label: "I'll keep searching!" }],
      };
    }

    case 'herald': {
      if (flags.mysterySolved) {
        return {
          speaker: 'Master Cedric',
          role: 'Royal Herald',
          sprite: 'herald',
          text: 'Ahem! I knew a bright young page would crack the case! Let the trumpets sound for Queen Elizabeth!',
          choices: [{ label: 'Long live the Queen!' }],
        };
      }
      return {
        speaker: 'Master Cedric',
        role: 'Royal Herald',
        sprite: 'herald',
        text: 'Dreadful business, Pip! I saw a shadowy fellow near the Queen’s Solar earlier, and Cook Martha swears a bold raven flew off with a cellar key! Tap the Cutaway button at the top if you want to see the whole castle at once.',
        choices: [{ label: 'Good tip, Master Cedric!' }],
      };
    }

    case 'eleanor': {
      if (flags.openedCipherChest) {
        return {
          speaker: 'Mistress Eleanor',
          role: 'Lady-in-Waiting',
          sprite: 'eleanor',
          text: 'You opened the heraldic chest! A spy’s note mentioning a loose sconce by the Red Tapestry in the Armoury? Hurry down the West stairs and check it!',
          choices: [{ label: 'On my way!' }],
        };
      }
      return {
        speaker: 'Mistress Eleanor',
        role: 'Lady-in-Waiting',
        sprite: 'eleanor',
        text: 'Oh, Pip! Someone tampered with the Oak Cipher Chest here in the Queen’s Solar. Its three seals follow Warwick’s ancient order — ask Earl Ambrose, Captain Barnaby, and Master Ignis if you need the three emblems!',
        choices: [{ label: "I'll gather all three emblems!" }],
      };
    }

    case 'barnaby': {
      if (!flags.heardRoseClue) {
        flags.heardRoseClue = true;
        ctx.addClue({
          id: 'clue_rose',
          title: 'Second Heraldic Seal: The Rose',
          text: 'Captain Barnaby says the Tudor Rose always blooms SECOND — right at the heart of the realm.',
        });
        ctx.playSound('clue');
        ctx.toast('Clue added: Second Seal = Rose 🌹');
      }
      if (flags.pulledSconce) {
        return {
          speaker: 'Captain Barnaby',
          role: 'Captain of the Guard',
          sprite: 'barnaby',
          text: 'Blimey, Pip! Pulling that sconce shook the whole stonework below! Whatever secret door it opened must be down in the Undercroft Vault!',
          choices: [{ label: "I'll check the Undercroft!" }],
        };
      }
      return {
        speaker: 'Captain Barnaby',
        role: 'Captain of the Guard',
        sprite: 'barnaby',
        text: 'Halt — oh, just you, Pip! Keep your eyes peeled around that Red Tapestry up on the crates. Oh, and if you need the Royal Heraldry for the Solar chest: the Tudor Rose always blooms SECOND, right at the heart!',
        choices: [{ label: 'Second seal: Tudor Rose. Got it!' }],
      };
    }

    case 'martha': {
      if (!flags.askedMartha) {
        flags.askedMartha = true;
      }
      if (flags.gotHerring) {
        return {
          speaker: 'Cook Martha',
          role: 'Head Kitchen Cook',
          sprite: 'martha',
          text: "Take that Salted Herring up to Guy's Tower Battlements, Pip! Barnacle the Raven can't resist a shiny fish — he'll drop the Silver Vault Key in a heartbeat!",
          choices: [{ label: 'Up to the Battlements I go!' }],
        };
      }
      if (flags.foundSaffron) {
        return {
          speaker: 'Cook Martha',
          role: 'Head Kitchen Cook',
          sprite: 'martha',
          text: 'Bless your nimble boots, Pip! My golden Saffron Tin! Here — take this Salted Herring as promised. Toss it to that thieving raven up on the Battlements to get the Silver Vault Key back!',
          choices: [
            {
              label: 'Trade Saffron Tin for Salted Herring 🐟',
              action: () => {
                ctx.removeItem('saffron');
                ctx.addItem(ITEMS.herring);
                flags.gotHerring = true;
                ctx.playSound('pickup');
                ctx.toast('Received: Salted Herring 🐟');
              },
            },
          ],
        };
      }
      return {
        speaker: 'Cook Martha',
        role: 'Head Kitchen Cook',
        sprite: 'martha',
        text: "A cheeky raven swooped through my window and stole the Silver Vault Key! I'd give you a Salted Herring to lure him on the Battlements, but I left my Saffron Tin up on those high kitchen rafters. Can you jump up and fetch it?",
        choices: [
          {
            label: "I'll hop up the rafters for you!",
            action: () => {
              ctx.addClue({
                id: 'clue_raven',
                title: 'The Thieving Raven',
                text: "Cook Martha will trade a Salted Herring for her Saffron Tin on the high kitchen rafters. The Raven on Guy's Tower Battlements has the Silver Vault Key.",
              });
              ctx.playSound('clue');
            },
          },
        ],
      };
    }

    case 'ignis': {
      if (!flags.heardPeacockClue) {
        flags.heardPeacockClue = true;
        ctx.addClue({
          id: 'clue_peacock',
          title: 'Third Heraldic Seal: The Peacock',
          text: 'Master Ignis says the proud Peacock of Warwick always stands THIRD to crown the seal.',
        });
        ctx.playSound('clue');
        ctx.toast('Clue added: Third Seal = Peacock 🦚');
      }
      if (flags.mysterySolved) {
        return {
          speaker: 'Master Ignis',
          role: 'Royal Fireworks Master',
          sprite: 'ignis',
          text: 'Behold my finest Elizabethan rockets bursting over the River Avon! All thanks to you, Master Pip!',
          choices: [{ label: 'They look amazing!' }],
        };
      }
      return {
        speaker: 'Master Ignis',
        role: 'Royal Fireworks Master',
        sprite: 'ignis',
        text: "Careful around my black-powder rockets, Pip! I heard scraping behind that Iron Vault Grate earlier — there's an old priest-hole hidden right beneath the Great Hall hearth! Oh, and for the Solar chest: the Peacock of Warwick always crowns the seal THIRD!",
        choices: [{ label: 'Third seal: Peacock! Thanks, Master Ignis!' }],
      };
    }

    case 'raven': {
      if (flags.fedRaven) {
        return {
          speaker: 'Barnacle the Raven',
          role: 'Well-Fed Castle Rook',
          sprite: 'raven',
          text: '*Caw! Happy crunching!* Barnacle preens his glossy feathers, thoroughly pleased with his salted herring.',
          choices: [{ label: 'Good bird!' }],
        };
      }
      if (ctx.hasItem('herring')) {
        return {
          speaker: 'Barnacle the Raven',
          role: 'Mischievous Castle Rook',
          sprite: 'raven',
          text: '*CAW!* Barnacle eyes your shiny Salted Herring eagerly, tilting his head with the Silver Vault Key clutched in his beak.',
          choices: [
            {
              label: 'Offer the Salted Herring 🐟',
              action: () => {
                ctx.removeItem('herring');
                ctx.addItem(ITEMS.turret_key);
                flags.fedRaven = true;
                flags.gotTurretKey = true;
                ctx.playSound('pickup');
                ctx.toast('Barnacle dropped the Silver Vault Key! 🗝️');
              },
            },
          ],
        };
      }
      return {
        speaker: 'Barnacle the Raven',
        role: 'Mischievous Castle Rook',
        sprite: 'raven',
        text: '*Caw! Caw!* Something bright silver glints in the raven’s beak! He won’t let it go without a tasty snack from the kitchens.',
        choices: [{ label: 'I should ask Cook Martha for a treat!' }],
      };
    }

    case 'cat': {
      flags.petCat = true;
      return {
        speaker: 'Bramble',
        role: 'Scullery Cat',
        sprite: 'cat',
        text: '*Purrrrr!* Bramble rubs against your boots and stares meaningfully up at the high kitchen rafters where a golden Saffron Tin glints.',
        choices: [{ label: 'Give Bramble a chin scratch' }],
      };
    }

    case 'giles': {
      if (flags.mysterySolved) {
        return {
          speaker: 'Gatekeeper Giles',
          role: 'Warden of the Barbican',
          sprite: 'giles',
          text: 'The Royal Beacon blazes bright and Queen Elizabeth’s carriage is rolling through the gates! Finest night in Warwick’s history, lad!',
          choices: [{ label: 'Huzzah!' }],
        };
      }
      return {
        speaker: 'Gatekeeper Giles',
        role: 'Warden of the Barbican',
        sprite: 'giles',
        text: 'Watch yourself, Pip! A cloaked fellow sprinted up the stairs to the Barbican Ramparts and tossed a heavy Dungeon Key right up onto that high portcullis winch catwalk! Jump up the crate if you need it to free poor Tom below.',
        choices: [{ label: "I'll grab the key and check the Ramparts!" }],
      };
    }

    case 'flora': {
      if (flags.foundClasp) {
        return {
          speaker: 'Gardener Flora',
          role: 'Keeper of the Peacock Gardens',
          sprite: 'flora',
          text: 'A silver cloak clasp with the Kenilworth crest! Show that to the cloaked stranger up on the Barbican Ramparts — he won’t be able to deny it!',
          choices: [{ label: 'Great catch, Flora!' }],
        };
      }
      return {
        speaker: 'Gardener Flora',
        role: 'Keeper of the Peacock Gardens',
        sprite: 'flora',
        text: 'Oh, Pip! A cloaked spy startled Lord Featherstone and dropped a glinting silver clasp up on that stone cloister ledge above the fountain! Hop across the fountain rim and topiary arch to reach it!',
        choices: [{ label: "I'll hop up and get that clasp!" }],
      };
    }

    case 'peacock1': {
      return {
        speaker: 'Lord Featherstone',
        role: 'Royal Warwick Peacock',
        sprite: 'peacock',
        text: '*HONK-SQUAWK!* Lord Featherstone fans his dazzling emerald-and-gold tail feathers proudly, glaring toward the Barbican stairs where the spy fled.',
        choices: [{ label: 'Splendid feathers, Your Grace!' }],
      };
    }

    case 'tom': {
      if (!flags.freedTom) {
        return {
          speaker: 'Tom the Locksmith',
          role: 'Castle Master Locksmith',
          sprite: 'tom',
          text: 'Pip! That Kenilworth spy locked me in Caesar’s Tower Dungeon and bolted up to the Barbican Gatehouse with my cell key! Free me and I’ll give you my Master Flint & Fuse to relight the Royal Beacon!',
          choices: [{ label: "Hold tight, Tom — I'll find the Dungeon Key!" }],
        };
      }
      if (!flags.gotFlintFuse) {
        return {
          speaker: 'Tom the Locksmith',
          role: 'Castle Master Locksmith',
          sprite: 'tom',
          text: 'Bless you, Pip! Free at last! Here — take my Master Flint & Fuse. That spy is Lord Vane of Kenilworth, hiding up on the Barbican Ramparts. Expose him with evidence and relight the Royal Beacon!',
          choices: [
            {
              label: 'Take Master Flint & Fuse 🔥',
              action: () => {
                flags.gotFlintFuse = true;
                ctx.addItem(ITEMS.flint_fuse);
                ctx.playSound('pickup');
                ctx.toast('Received: Master Flint & Fuse 🔥');
              },
            },
          ],
        };
      }
      return {
        speaker: 'Tom the Locksmith',
        role: 'Castle Master Locksmith',
        sprite: 'tom',
        text: 'Hurry up to the Barbican Watch Ramparts, Pip! Relight that Royal Beacon with my Master Flint & Fuse!',
        choices: [{ label: 'On my way, Tom!' }],
      };
    }

    case 'spy': {
      if (ctx.hasItem('silver_clasp')) {
        return {
          speaker: 'Lord Vane',
          role: 'The Shadow of Kenilworth',
          sprite: 'spy',
          text: 'A mere kitchen page? You have no proof I touched the Signet or the— WAIT! That’s my silver Kenilworth cloak clasp! Curses!! You’ve ruined my scheme! *Lord Vane leaps down the ivy and flees into the night!*',
          choices: [
            {
              label: 'Present the Kenilworth Silver Clasp! 📌',
              action: () => {
                ctx.removeItem('silver_clasp');
                flags.confrontedSpy = true;
                ctx.playSound('secret');
                ctx.toast('Lord Vane unmasked and driven from Warwick Castle!');
              },
            },
          ],
        };
      }
      return {
        speaker: 'Lord Vane',
        role: 'Mysterious Cloaked Noble',
        sprite: 'spy',
        text: 'Step back, little page! I am merely admiring the twilight from the Barbican Ramparts. Without hard proof, you cannot accuse a nobleman of anything!',
        choices: [{ label: 'I need proof from the Peacock Courtyard...' }],
      };
    }

    case 'hal': {
      if (flags.day2Complete) {
        return {
          speaker: 'Blacksmith Hal',
          role: 'Master Castle Smith',
          sprite: 'hal',
          text: 'That Outer Royal Gate swung open smooth as butter for Queen Elizabeth’s carriage! Fine work, young Pip!',
          choices: [{ label: 'Glad to help, Hal!' }],
        };
      }
      if (flags.repairedOuterGate && flags.deliveredFeast) {
        return {
          speaker: 'Blacksmith Hal',
          role: 'Master Castle Smith',
          sprite: 'hal',
          text: 'Both the Outer Gate and the Royal Feast are ready! Head back to Earl Ambrose Dudley — or let me ring the arrival horn right now to welcome Queen Elizabeth I!',
          choices: [
            {
              label: 'Welcome Queen Elizabeth I now! 👑',
              action: () => {
                flags.day2Complete = true;
                flags.mysterySolved = true;
                ctx.triggerVictory();
              },
            },
            { label: "I'll tell Earl Ambrose myself!" },
          ],
        };
      }
      if (flags.repairedOuterGate) {
        return {
          speaker: 'Blacksmith Hal',
          role: 'Master Castle Smith',
          sprite: 'hal',
          text: 'The Outer Royal Gate is good as new! Now head further east to the Avon Castle Mill — Provisioner Ned needs help rescuing the missing Royal Feast Basket!',
          choices: [{ label: 'Off to the Avon Mill!' }],
        };
      }
      return {
        speaker: 'Blacksmith Hal',
        role: 'Master Castle Smith',
        sprite: 'hal',
        text: 'Morning, Pip! The Outer Royal Gate jammed solid overnight — Queen Elizabeth’s carriage can’t enter! I forged a spare Iron Winch Pin, but a cheeky magpie dropped it up on Ethelfleda’s Mound above the striped Jousting Pavilion. Can you hop up and fetch it?',
        choices: [{ label: "I'll climb the Pavilion & Mound for the pin!" }],
      };
    }

    case 'ned': {
      if (flags.deliveredFeast) {
        return {
          speaker: 'Provisioner Ned',
          role: 'Avon Mill & Feast Keeper',
          sprite: 'ned',
          text: 'Those golden venison pies are steaming hot and ready for Her Majesty’s banquet! Thank you, Pip!',
          choices: [{ label: 'Smells delicious!' }],
        };
      }
      if (ctx.hasItem('feast_basket')) {
        return {
          speaker: 'Provisioner Ned',
          role: 'Avon Mill & Feast Keeper',
          sprite: 'ned',
          text: 'You rescued the Royal Feast Basket from the high mill rafters! Bless your nimble feet, Pip — I’ll rush these golden pies straight to Cook Martha!',
          choices: [
            {
              label: 'Hand over the Royal Feast Basket 🥧',
              action: () => {
                ctx.removeItem('feast_basket');
                flags.deliveredFeast = true;
                ctx.playSound('secret');
                ctx.addClue({
                  id: 'clue_feast_saved',
                  title: 'Royal Feast Rescued',
                  text: 'You recovered the missing Royal Feast Basket from the Avon Castle Mill just in time for Queen Elizabeth I’s banquet!',
                });
                ctx.toast('Royal Feast Basket delivered! 🥧✨');
              },
            },
          ],
        };
      }
      return {
        speaker: 'Provisioner Ned',
        role: 'Avon Mill & Feast Keeper',
        sprite: 'ned',
        text: 'Disaster, Pip! While unloading the royal barge by the Avon waterwheel, our Royal Feast Basket got hoisted up onto the high Mill House rafters! Hop across the mill porch and wheel pier to bring it down!',
        choices: [{ label: "I'll climb the Mill rafters right away!" }],
      };
    }

    case 'archer': {
      if (flags.wonArchery) {
        return {
          speaker: 'Master Rowan',
          role: 'Royal Master of Archery',
          sprite: 'archer',
          text: `A true yeoman's eye, Pip! Your Golden Arrow sits proudly in the bullseye (Best Score: ${flags.archeryBestScore}/30). Fancy another three arrows at the Royal Butts?`,
          choices: [
            {
              label: 'Shoot another round! 🏹',
              action: () => ctx.openArchery?.(),
            },
            { label: 'Maybe later, Master Rowan!' },
          ],
        };
      }
      return {
        speaker: 'Master Rowan',
        role: 'Royal Master of Archery',
        sprite: 'archer',
        text: 'Step up to the Tudor Archery Butts, young Pip! Score 20 points or more in three arrows and you shall win the Golden Arrow Trophy for Her Majesty’s Royal Tournament!',
        choices: [
          {
            label: 'Enter the Archery Tournament! 🏹',
            action: () => ctx.openArchery?.(),
          },
          { label: "I'll practice in a moment" },
        ],
      };
    }

    case 'queen': {
      flags.metQueen = true;
      if (flags.kenilworthComplete) {
        return {
          speaker: 'Queen Elizabeth I',
          role: 'Queen of England & Ireland · Kenilworth Castle',
          sprite: 'queen',
          text: 'We have arrived safely at Earl Robert Dudley’s red-sandstone towers of Kenilworth Castle! Thank you, Hero of Warwick & Kenilworth, for every quest, pageant, and brave deed of August 1572!',
          choices: [{ label: 'God save Your Majesty! 👑🏅' }],
        };
      }
      if (flags.isDay3) {
        if (flags.day3Complete) {
          return {
            speaker: 'Queen Elizabeth I',
            role: 'Queen of England & Ireland · August 14, 1572',
            sprite: 'queen',
            text: `Farewell for now, Grand Champion Pip! From the Royal Signet to the Masquerade Ball, Tilting Lists (${flags.tiltingBestScore}/6), and the glorious River Avon Dragon Pageant — Warwick Castle shall forever remember August 1572!`,
            choices: [{ label: 'Safe journey to Kenilworth, Your Majesty! 👑🐴' }],
          };
        }
        if (flags.wonTilting && flags.launchedRiverPageant) {
          return {
            speaker: 'Queen Elizabeth I',
            role: 'Queen of England & Ireland · August 14, 1572',
            sprite: 'queen',
            text: `Splendid! You speared ${flags.tiltingBestScore}/6 golden rings in Sir Reginald’s Tilting Lists AND launched the blazing River Avon Dragon Barge Pageant! Before our carriage departs for Kenilworth Castle, accept this Royal Progress Keepsake, young hero!`,
            choices: [
              {
                label: 'Accept the Royal Progress Keepsake! 💎👑',
                action: () => {
                  flags.day3Complete = true;
                  ctx.addItem(ITEMS.kenilworth_keepsake);
                  ctx.playSound('secret');
                  ctx.addClue({
                    id: 'clue_day3_farewell',
                    title: 'The 1572 Royal Progress Finale',
                    text: 'You won Sir Reginald’s Ring-Tilting Tournament, launched the 1572 River Avon Dragon Barge Pageant, and received Queen Elizabeth I’s Royal Progress Keepsake before her journey to Kenilworth!',
                  });
                  ctx.triggerVictory();
                },
              },
            ],
          };
        }
        return {
          speaker: 'Queen Elizabeth I',
          role: 'Queen of England & Ireland · August 14, 1572',
          sprite: 'queen',
          text: !flags.wonTilting
            ? 'What a crisp Day 3 morning, Royal Page Pip! Before we depart for Kenilworth Castle, step over to Sir Reginald’s Tilting Post in the Bailey and show us your lance skill — and help rig the River Avon Dragon Barge at the Mill Wharf!'
            : 'Bravo on the Tilting Lists, Pip! Now head to the Avon Mill Wharf and launch the 1572 Floating Dragon Barge Pageant (with the Crimson Sail from the Mill and Brass Lantern from Warwick Market Cross)!',
          choices: [{ label: 'At once, Your Majesty! 🐴🐉' }],
        };
      }
      if (flags.isBallNight) {
        if (flags.ballFinaleComplete) {
          return {
            speaker: 'Queen Elizabeth I',
            role: 'Queen of England & Ireland · Masquerade Ball',
            sprite: 'queen',
            text: `What an unforgettable royal progress, Royal Page Pip! With your Pavane score (${flags.danceBestScore}/10) and your clever unmasking of the Violet Envoy, Warwick Castle shines as the jewel of England!`,
            choices: [{ label: 'God save Your Majesty! 👑🎭' }],
          };
        }
        if (flags.wonDance && flags.unmaskedSaboteur) {
          return {
            speaker: 'Queen Elizabeth I',
            role: 'Queen of England & Ireland · Masquerade Ball',
            sprite: 'queen',
            text: `Magnificent, Pip! You graced our Royal Pavane (${flags.danceBestScore}/10) AND unmasked Lord Vane’s Violet Envoy before he could slip a forged dispatch into our royal pouch! Kneel, young hero — we award you the Royal Page of Warwick Medal!`,
            choices: [
              {
                label: 'Accept the Royal Page of Warwick Medal! 👑',
                action: () => {
                  flags.ballFinaleComplete = true;
                  ctx.addItem(ITEMS.royal_commendation);
                  ctx.playSound('secret');
                  ctx.addClue({
                    id: 'clue_ball_finale',
                    title: 'Hero of the 1572 Masquerade Ball',
                    text: 'You supplied Warwick’s Grand Masquerade Ball from Market Square, danced the Royal Pavane, unmasked the Violet Envoy, and received the Royal Page of Warwick Medal from Queen Elizabeth I!',
                  });
                  ctx.triggerVictory();
                },
              },
            ],
          };
        }
        return {
          speaker: 'Queen Elizabeth I',
          role: 'Queen of England & Ireland · Masquerade Ball',
          sprite: 'queen',
          text: !flags.wonDance
            ? 'How splendid the Great Hall looks by candlelight, Pip! Step up to Master Lute and dance the Royal Pavane for us — and keep an eye on our masked guests!'
            : 'Bravo on the Royal Pavane, Pip! Now whisper quietly — someone among the masked guests carries a forged Kenilworth seal. Question Lord Crimson, Lady Emerald, and the Violet Envoy to uncover the truth!',
          choices: [{ label: 'At your service, Your Majesty! 👑' }],
        };
      }
      if (ctx.hasItem('rose_brooch') && !flags.presentedBrooch) {
        return {
          speaker: 'Queen Elizabeth I',
          role: 'Queen of England & Ireland · 1572',
          sprite: 'queen',
          text: 'Well met, brave Pip! Earl Ambrose has told us of your cleverness with our Royal Signet and the Kenilworth spy. Wait — is that our lost Golden Tudor Rose Brooch from the Solar?!',
          choices: [
            {
              label: 'Present the Golden Tudor Rose Brooch 🌹',
              action: () => {
                ctx.removeItem('rose_brooch');
                flags.presentedBrooch = true;
                ctx.playSound('secret');
                ctx.addClue({
                  id: 'clue_royal_favor',
                  title: "Queen Elizabeth I's Royal Favour",
                  text: 'You returned the lost Golden Tudor Rose Brooch to Queen Elizabeth I in the Outer Bailey and earned Her Majesty’s highest gratitude!',
                });
                ctx.toast('Her Majesty accepts the Golden Tudor Rose Brooch! 👑🌹');
              },
            },
            { label: 'At your service, Your Majesty!' },
          ],
        };
      }
      if (flags.wonArchery) {
        const falconNote = flags.returnedFalcon
          ? ' And you even sailed the Avon to rescue our beloved white gyrfalcon, Aurora!'
          : '';
        return {
          speaker: 'Queen Elizabeth I',
          role: 'Queen of England & Ireland · 1572',
          sprite: 'queen',
          text: `By our Royal Seal, Pip — you recovered our Signet, unmasked Lord Vane, mended our gate, AND won the Golden Arrow Trophy (${flags.archeryBestScore}/30)!${falconNote} We hereby name you Royal Page & Champion Archer of Warwick Castle!`,
          choices: [{ label: 'Thank you, Your Majesty! 👑🏹' }],
        };
      }
      return {
        speaker: 'Queen Elizabeth I',
        role: 'Queen of England & Ireland · 1572',
        sprite: 'queen',
        text: 'What a splendid morning at Warwick Castle! Thank you, young Pip, for mending the Outer Royal Gate and rescuing our banquet feast. Step over to Master Rowan’s Archery Butts — we should love to see our finest page loose an arrow!',
        choices: [{ label: 'At once, Your Majesty! 👑' }],
      };
    }

    case 'falconer': {
      if (flags.trainedFalcon) {
        return {
          speaker: 'Falconer Aldous',
          role: 'Royal Master of the Mews',
          sprite: 'falconer',
          text: `Magnificent falconry, Pip! With your Royal Gauntlet (Best: ${flags.falconBestScore}/5), Aurora flies proudly at your side outdoors and swoops to fetch nearby Silver Groats! Care for another training flight?`,
          choices: [
            {
              label: 'Practice Falcon Training! 🦅',
              action: () => ctx.openFalconTraining?.(),
            },
            { label: 'Thanks, Aldous!' },
          ],
        };
      }
      if (flags.returnedFalcon) {
        return {
          speaker: 'Falconer Aldous',
          role: 'Royal Master of the Mews',
          sprite: 'falconer',
          text: 'Aurora has truly befriended you, Pip! Would you like to train with her on the Tudor Lure? Catch 4 of 5 silk lures in flight and I’ll gift you my Royal Falconer’s Gauntlet so Aurora can fly alongside you outdoors!',
          choices: [
            {
              label: 'Begin Falcon Training! 🦅',
              action: () => ctx.openFalconTraining?.(),
            },
            { label: 'Maybe in a moment, Aldous' },
          ],
        };
      }
      if (ctx.hasItem('aurora_falcon')) {
        return {
          speaker: 'Falconer Aldous',
          role: 'Royal Master of the Mews',
          sprite: 'falconer',
          text: 'By my leather gauntlets — you brought Aurora safely home from Avon Willow Island! Queen Elizabeth I will be overjoyed to see her prized snowy gyrfalcon safe in the Mews!',
          choices: [
            {
              label: 'Return Aurora to Falconer Aldous 🦅',
              action: () => {
                ctx.removeItem('aurora_falcon');
                flags.returnedFalcon = true;
                ctx.playSound('secret');
                ctx.addClue({
                  id: 'clue_falcon_saved',
                  title: 'Royal Gyrfalcon Rescued',
                  text: 'You sailed the River Avon boat to Willow Island, coaxed Aurora the White Gyrfalcon down with the Silver Lure, and returned her safely to Falconer Aldous!',
                });
                ctx.toast('Aurora returned to the Royal Mews! 🦅✨');
              },
            },
          ],
        };
      }
      return {
        speaker: 'Falconer Aldous',
        role: 'Royal Master of the Mews',
        sprite: 'falconer',
        text: 'Disaster, Pip! Last night’s fireworks startled Aurora — Queen Elizabeth I’s rare white gyrfalcon! I saw her fly east across the River Avon to Willow Island! Grab my Silver Falconry Lure up on the Mews roof perch, then sail the boat at the Avon Mill Wharf to bring her home!',
        choices: [{ label: "I'll grab the lure & sail to Willow Island! ⛵" }],
      };
    }

    case 'falcon': {
      if (flags.returnedFalcon) {
        return {
          speaker: 'Aurora the Gyrfalcon',
          role: "Queen Elizabeth I's White Falcon",
          sprite: 'falcon',
          text: flags.trainedFalcon
            ? '*Kreee-kreee!* Aurora spreads her snowy wings eagerly, ready to soar beside you across Warwick Castle’s grounds — or practice another swoop drill!'
            : '*Kreee-kreee!* Aurora ruffles her snowy-white feathers happily on her perch and tilts her head eagerly toward the training field!',
          choices: [
            {
              label: 'Train Swoop & Lure with Aurora! 🦅',
              action: () => ctx.openFalconTraining?.(),
            },
            { label: 'Good bird, Aurora! 🦅' },
          ],
        };
      }
      if (ctx.hasItem('falcon_lure')) {
        return {
          speaker: 'Aurora the Gyrfalcon',
          role: "Queen Elizabeth I's White Falcon",
          sprite: 'falcon',
          text: '*Skreee!* Aurora spots the glinting Silver Falconry Lure in your hand, spreads her majestic snowy wings, and glides gently onto your shoulder!',
          choices: [
            {
              label: 'Coax Aurora with the Silver Lure 🪶🦅',
              action: () => {
                ctx.removeItem('falcon_lure');
                flags.rescuedFalcon = true;
                ctx.addItem(ITEMS.aurora_falcon);
                ctx.playSound('secret');
                ctx.toast('Aurora is with you! Sail back to the West Rose Gardens! ⛵🦅');
              },
            },
          ],
        };
      }
      return {
        speaker: 'Aurora the Gyrfalcon',
        role: "Queen Elizabeth I's White Falcon",
        sprite: 'falcon',
        text: '*SKREEE!* The snowy-white gyrfalcon flutters nervously high in the weeping willow. She won’t come down without Falconer Aldous’s Silver Falconry Lure from the West Rose Gardens!',
        choices: [{ label: "I'll fetch the Silver Lure from the West Mews!" }],
      };
    }

    case 'pedlar': {
      return {
        speaker: 'Pedlar Bess',
        role: 'Traveling Tudor Trader',
        sprite: 'pedlar',
        text: 'Step right up, young Pip! I’ve traveled from Stratford with fine explorer’s gear — a Leather Satchel, Climbing Boots, and I can craft a real Tudor Yew Slingshot if you bring me a Seasoned Yew Branch from Avon Willow Island! Collect Silver Groats (🪙) around the castle to trade!',
        choices: [
          {
            label: 'Open Tudor Trading Post 🎒',
            action: () => ctx.openShop?.(),
          },
          { label: "I'll gather more Silver Groats first!" },
        ],
      };
    }

    case 'owen': {
      if (flags.blewHillHorn) {
        return {
          speaker: 'Watchman Owen',
          role: 'Hill Fort Lookout',
          sprite: 'owen',
          text: 'What a mighty blast on the Saxon Watch Horn! Folks all the way to Stratford must have heard that Warwick’s ancient Hill Fort still stands guard for Queen Elizabeth I!',
          choices: [{ label: 'What a view from up here!' }],
        };
      }
      return {
        speaker: 'Watchman Owen',
        role: 'Hill Fort Lookout',
        sprite: 'owen',
        text: 'Hail, young Pip! Welcome to the Old Hill Fort — earthen ramparts first raised in 914 AD! Climb up the grassy terraces to the Timber Watchtower summit and sound the ancient Saxon Watch Horn to salute Her Majesty’s arrival!',
        choices: [{ label: "I'll climb to the Watchtower summit! 📯" }],
      };
    }

    case 'farmer': {
      const totalCaught = flags.caughtSquirrels + flags.caughtRabbits;
      if (totalCaught > 0) {
        return {
          speaker: 'Farmer Wat',
          role: 'Warwick Castle Steward',
          sprite: 'farmer',
          text: `Grand woodland work, Pip! You and Aurora have caught ${flags.caughtSquirrels} squirrel(s) and ${flags.caughtRabbits} rabbit(s) in the Forest of Arden! Remember — leave the Royal Red Deer and fierce Wild Boar be!`,
          choices: [{ label: 'We make quite the team! 🦅' }],
        };
      }
      return {
        speaker: 'Farmer Wat',
        role: 'Warwick Castle Steward',
        sprite: 'farmer',
        text: 'Morning, Pip! Mind my Tamworth pigs, Cotswold sheep, and speckled hens here on the Castle Farm! Gather fresh eggs from my coop basket to sell in Warwick Market Square, or venture west into the Forest of Arden with your Slingshot & Aurora to catch Squirrels and Rabbits!',
        choices: [{ label: 'Off to gather & trade! 🥚🌲' }],
      };
    }

    case 'baker': {
      return {
        speaker: 'Baker Cecily',
        role: 'Spice & Sugarplate Baker',
        sprite: 'baker',
        text: flags.ballFinaleComplete
          ? 'The whole town is buzzing about the Masquerade Ball, Royal Page Pip! Everyone adored the Spiced Sugarplate and Honeyed Mead — stop by the Market stalls anytime!'
          : 'Fresh cinnamon Sugarplate and warm Warwickshire Honeyed Mead, young Pip! Just the delicacies Earl Ambrose needs for Queen Elizabeth I’s Grand Masquerade Ball tonight!',
        choices: [
          {
            label: 'Open Warwick Market Stalls 🏪',
            action: () => ctx.openMarket?.(),
          },
          { label: 'Smells delicious, Cecily!' },
        ],
      };
    }

    case 'tailor': {
      return {
        speaker: 'Mistress Clara',
        role: 'Royal Haberdasher & Tailor',
        sprite: 'tailor',
        text: 'Welcome to Warwick Market Square, Pip! I’ve stitched a golden Masquerade Mask & Court Doublet fit for the Queen’s Ball, strung fresh Gilded Lute Strings for Master Lute, and packed Sweet-Seed Pouches for forest hunting!',
        choices: [
          {
            label: 'Open Warwick Market Stalls 🏪',
            action: () => ctx.openMarket?.(),
          },
          { label: 'Fine craftsmanship, Mistress Clara!' },
        ],
      };
    }

    case 'butcher': {
      const stock = flags.caughtRabbits + flags.caughtSquirrels + flags.farmEggs;
      return {
        speaker: 'Master Geoffrey',
        role: 'Warwick Game & Provisioner',
        sprite: 'merchant',
        text:
          stock > 0
            ? `Aha, Pip! I see you’ve brought ${flags.caughtRabbits} rabbit(s), ${flags.caughtSquirrels} squirrel(s), and ${flags.farmEggs} farm egg(s)! I’ll pay crisp Silver Groats for every single one so you can buy the Royal Ball supplies!`
            : 'Good day, Pip! Bring me Wild Rabbits or Red Squirrels from the Forest of Arden (or Fresh Eggs from Farmer Wat’s coop) and I’ll pay top Silver Groats at the Warwick Market!',
        choices: [
          {
            label: 'Trade & Sell at Warwick Market 🪙',
            action: () => ctx.openMarket?.(),
          },
          { label: "I'll bring more supplies soon!" },
        ],
      };
    }

    case 'minstrel': {
      return {
        speaker: 'Master Lute',
        role: 'Royal Court Minstrel',
        sprite: 'minstrel',
        text: flags.wonDance
          ? `Bravo, Pip! Your Royal Pavane (Best: ${flags.danceBestScore}/10) had the whole Great Hall cheering! Care for an encore dance?`
          : 'Thank you for these gleaming Gilded Lute Strings, Pip! Ready to step onto the candlelit floor and dance the Tudor Pavane for Queen Elizabeth I? Match 6 or more beats to earn Her Majesty’s applause!',
        choices: [
          {
            label: 'Dance the Royal Pavane! 💃🪕',
            action: () => ctx.openDance?.(),
          },
          { label: 'In just a moment, Master Lute!' },
        ],
      };
    }

    case 'mask_red': {
      flags.inspectedMaskRed = true;
      return {
        speaker: 'Lord Crimson',
        role: 'Masked Nobleman',
        sprite: 'mask_red',
        text: 'A splendid masquerade, young page! Forged dispatch? Not I — my signet bears the golden Lion of Leicester. Though I did spot the guest in Violet nervously hiding a green Kenilworth wax seal beneath their cloak!',
        choices: [{ label: 'Thank you, Lord Crimson — noted! 🔍' }],
      };
    }

    case 'mask_green': {
      flags.inspectedMaskGreen = true;
      return {
        speaker: 'Lady Emerald',
        role: 'Masked Countess',
        sprite: 'mask_green',
        text: 'The spiced sugarplate is heavenly! If you’re hunting a mischief-maker, Pip, watch the Violet Envoy by the east arch — their boots are still caked with Kenilworth mud and they’ve been eyeing the Queen’s dispatch pouch!',
        choices: [{ label: 'A crucial clue, Lady Emerald! 🔍' }],
      };
    }

    case 'mask_violet': {
      flags.inspectedMaskViolet = true;
      const canUnmask =
        (flags.inspectedMaskRed && flags.inspectedMaskGreen) || flags.hasSpyglass;
      if (canUnmask) {
        const spyNote = flags.hasSpyglass
          ? 'Through your Royal Brass Spyglass, you spot the green Kenilworth wax seal peeking from their sleeve!'
          : 'Just as Lord Crimson and Lady Emerald warned, a green Kenilworth wax seal glints beneath their violet cloak!';
        return {
          speaker: 'The Violet Envoy',
          role: 'Mysterious Masked Guest',
          sprite: 'mask_violet',
          text: `Step aside, little page — I am merely admiring the tapestries... (${spyNote})`,
          choices: [
            {
              label: 'Unmask the Kenilworth Saboteur! 🎭🔍',
              action: () => {
                flags.unmaskedSaboteur = true;
                ctx.playSound('secret');
                ctx.addClue({
                  id: 'clue_violet_envoy',
                  title: 'Unmasked the Violet Envoy',
                  text: 'You exposed Lord Vane’s accomplice at the Masquerade Ball and confiscated the forged Kenilworth dispatch before it reached Queen Elizabeth I!',
                });
                ctx.toast('Saboteur unmasked! Report to Queen Elizabeth I in the Great Hall! 👑🎭');
              },
            },
            { label: 'Wait — let me gather more proof first' },
          ],
        };
      }
      return {
        speaker: 'The Violet Envoy',
        role: 'Mysterious Masked Guest',
        sprite: 'mask_violet',
        text: 'Hmph! A mere castle page questioning a noble envoy? Begone — unless you have proof from the other guests (or a Spyglass to spot what I’m hiding)!',
        choices: [{ label: "I'll question Lord Crimson & Lady Emerald!" }],
      };
    }

    case 'knight': {
      return {
        speaker: 'Sir Reginald',
        role: 'Master of the Tilting Lists',
        sprite: 'knight',
        text: flags.wonTilting
          ? `Hail, Squire Pip! Your lance arm is true as steel (Best: ${flags.tiltingBestScore}/6 golden rings)! Care for another gallop down the Tilting Lists?`
          : 'Well met, Royal Page Pip! Her Majesty wishes to see a Tudor Ring-Tilting display before riding to Kenilworth! Mount your pony and spear 4 or more hanging golden rings to win the Squire’s Golden Plume (+4 🪙)!',
        choices: [
          {
            label: 'Enter the Ring-Tilting Lists! 🐴✨',
            action: () => ctx.openTilting?.(),
          },
          { label: "I'll saddle up shortly, Sir Reginald!" },
        ],
      };
    }

    case 'hermit': {
      if (flags.foundGuysShield) {
        return {
          speaker: 'Brother Cedric',
          role: "Hermit of Guy's Cliffe",
          sprite: 'hermit',
          text: "Peace be with you, brave Pip! You answered the Dun Cow riddle and uncovered Guy of Warwick’s Shield Relic in our sandstone grotto. May Guy’s courage guide you always!",
          choices: [{ label: 'Thank you, Brother Cedric! 🛡️' }],
        };
      }
      if (flags.solvedHermitRiddle) {
        return {
          speaker: 'Brother Cedric',
          role: "Hermit of Guy's Cliffe",
          sprite: 'hermit',
          text: flags.hasLantern
            ? "Your Tudor Brass Lantern shines bright! Climb the carved sandstone ledges into the upper grotto to claim Guy of Warwick’s Shield Relic!"
            : "Well answered, Pip! Guy of Warwick’s Shield Relic rests in the dark upper sandstone grotto — buy a Tudor Brass Lantern back in Warwick Market Square to light the cavern!",
          choices: [{ label: "I'll explore the upper grotto! 🔦" }],
        };
      }
      return {
        speaker: 'Brother Cedric',
        role: "Hermit of Guy's Cliffe",
        sprite: 'hermit',
        text: "Welcome to Guy’s Cliffe Hermitage, young traveler! Answer my Warwickshire legend riddle for +3 Silver Groats and the secret of the upper cave: Which legendary beast did Guy of Warwick vanquish on Dunsmore Heath?",
        choices: [
          {
            label: 'The Giant Dun Cow! 🐄',
            action: () => {
              flags.solvedHermitRiddle = true;
              ctx.playSound('secret');
              ctx.addClue({
                id: 'clue_hermit_riddle',
                title: "Brother Cedric's Blessing",
                text: "You answered the Hermit of Guy's Cliffe's riddle about Guy of Warwick and the Giant Dun Cow! Bring a Tudor Brass Lantern from Warwick Market to illuminate the upper cave grotto.",
              });
              ctx.toast("Correct! The Giant Dun Cow! Bring a Tudor Lantern to light the upper grotto! 🔦");
            },
          },
          {
            label: 'A Fire-Breathing Phoenix',
            action: () => {
              ctx.playSound('error');
              ctx.toast('Not quite! Hint: Think of a giant creature from Dunsmore Heath...');
            },
          },
          {
            label: 'A Sea Serpent of the Avon',
            action: () => {
              ctx.playSound('error');
              ctx.toast('Not quite! Try again — Brother Cedric smiles patiently.');
            },
          },
        ],
      };
    }

    case 'stablemaster': {
      if (flags.hasPony) {
        return {
          speaker: 'Stablemaster Hugh',
          role: 'Master of the Royal Stables',
          sprite: 'stablemaster',
          text: 'Fine horsemanship, Pip! Press R (or tap RIDE 🐴) anywhere outdoors to saddle up and gallop on Bramble — and take him east to Sir Reginald’s Grand Jousting Arena right here on the Castle Forecourt!',
          choices: [{ label: 'Giddy-up, Bramble! 🐴' }],
        };
      }
      if (flags.foundStableOats && flags.foundBridle) {
        return {
          speaker: 'Stablemaster Hugh',
          role: 'Master of the Royal Stables',
          sprite: 'stablemaster',
          text: 'Splendid! Sweet Oats to win Bramble’s trust and a fine Tudor Leather Bridle! Let’s saddle him up and run through your riding lesson — heels down, reins steady, eyes forward!',
          choices: [
            {
              label: 'Complete Riding Lesson & Adopt Bramble! 🐴🎺',
              action: () => {
                ctx.removeItem('stable_oats');
                ctx.removeItem('stable_bridle');
                flags.hasPony = true;
                ctx.addItem(ITEMS.pony_whistle);
                ctx.playSound('secret');
                ctx.addClue({
                  id: 'clue_bramble_pony',
                  title: 'Rider of Bramble the Tudor Pony',
                  text: 'Stablemaster Hugh taught you to ride Bramble at the Castle Forecourt Stables! Press R (or tap RIDE 🐴) outdoors to mount & gallop, or enter the Grand Jousting Arena!',
                });
                ctx.toast('Riding Lesson Complete! Press R (or tap RIDE 🐴) outdoors to ride Bramble! 🎺🐴');
              },
            },
          ],
        };
      }
      return {
        speaker: 'Stablemaster Hugh',
        role: 'Master of the Royal Stables',
        sprite: 'stablemaster',
        text: 'Welcome to Warwick Castle’s Forecourt Stables, Pip! Want to learn to ride young Bramble the Tudor Pony? Climb the hay bale behind me to grab the Leather Bridle & Sack of Sweet Oats from the hayloft rafters, then bring them back to me!',
        choices: [{ label: "I'll fetch the Bridle & Oats from the hayloft! 🌾" }],
      };
    }

    case 'pony': {
      return {
        speaker: 'Bramble the Tudor Pony',
        role: 'Warwick Castle Riding Pony',
        sprite: 'pony',
        text: flags.hasPony
          ? '*Neigh!* Bramble nuzzles your shoulder happily, ready to gallop across the Forecourt and castle grounds! (Press R or tap RIDE 🐴 to mount!)'
          : '*Snort! Neigh!* The friendly chestnut pony eyes the hayloft hopefully — fetch the Sweet Oats & Leather Bridle for Stablemaster Hugh to learn how to ride him!',
        choices: [{ label: 'Good pony, Bramble! 🐴' }],
      };
    }

    case 'joust_master': {
      if (!flags.hasPony) {
        return {
          speaker: 'Sir Reginald (Arena)',
          role: 'Herald of the Grand Joust',
          sprite: 'knight',
          text: 'Welcome to the Grand Jousting Arena right in front of Warwick Castle! To joust against our 3 tournament knights, you’ll first need your own mount — visit Stablemaster Hugh at the Royal Stables just to the west to learn to ride Bramble the Pony!',
          choices: [{ label: 'Off to the Royal Stables first! 🐴' }],
        };
      }
      return {
        speaker: 'Sir Reginald (Arena)',
        role: 'Herald of the Grand Joust',
        sprite: 'knight',
        text: flags.wonGrandJoust
          ? `Hail, Grand Jousting Champion Pip (Best: ${flags.joustBestScore}/9 pts)! Ready to ride Bramble down the lists against Sir Cedric, Lady Isolde, and the Black Knight again?`
          : 'Splendid mount, Pip! You and Bramble are ready for the Grand Jousting Tournament! Face 3 chivalric knights in 3 passes — choose your lance aim (High / Mid / Low) and time your strike to win the Grand Jousting Champion Cup (+6 🪙)!',
        choices: [
          {
            label: 'Enter the Grand Jousting Lists! ⚔️🐴',
            action: () => ctx.openJoust?.(),
          },
          { label: "I'll warm up Bramble first!" },
        ],
      };
    }

    case 'actor': {
      const hasAllProps = flags.foundPropDunCow && flags.foundPropScript && flags.foundPropDrum;
      if (flags.wonStagePlay) {
        return {
          speaker: 'Master Kempe',
          role: 'Lead Travelling Player',
          sprite: 'actor',
          text: `Bravo, Stage Master Pip! Our play of Guy of Warwick earned a thunderous standing ovation (Best: ${flags.stageBestScore}/6 cues)! Care to run the backstage cue board for an encore show?`,
          choices: [
            {
              label: 'Run the Backstage Encore! 🎭🥁',
              action: () => ctx.openStage?.(),
            },
            { label: 'Take a bow, Master Kempe!' },
          ],
        };
      }
      if (hasAllProps) {
        return {
          speaker: 'Master Kempe',
          role: 'Lead Travelling Player',
          sprite: 'actor',
          text: 'Huzzah! The Dun Cow Mask, the Prompt Script, AND the Thunder-Drum! Places everyone — Pip, take the backstage cue board and hit 5+ of 6 stage cues so Queen Elizabeth I cheers!',
          choices: [
            {
              label: 'Raise the Curtain & Run Stage Cues! 🎭🥁',
              action: () => ctx.openStage?.(),
            },
            { label: 'One moment to catch my breath!' },
          ],
        };
      }
      const missing: string[] = [];
      if (!flags.foundPropDunCow) missing.push('Dun Cow Mask (Tudor Castle Farm barn loft)');
      if (!flags.foundPropScript) missing.push('Prompt Script (Great Hall gallery beam)');
      if (!flags.foundPropDrum) missing.push('Thunder-Drum (Tudor Armoury crate ledge)');
      return {
        speaker: 'Master Kempe',
        role: 'Lead Travelling Player',
        sprite: 'actor',
        text: `Tragedy, young Pip! Our troupe is set to perform "The Legend of Guy of Warwick" right here on the Forecourt, but 3 stage props went missing! Please fetch: ${missing.join(' · ')}!`,
        choices: [{ label: "I'll recover the missing stage props! 🎭" }],
      };
    }

    case 'young_will': {
      return {
        speaker: 'Young Will of Stratford',
        role: 'Curious 8-Year-Old Playwright',
        sprite: 'young_will',
        text: flags.wonStagePlay
          ? 'That was the grandest play I ever saw, Pip! The thunder-drum, the giant Dun Cow, the royal trumpets — mark my words, one day I’m going to write plays of my own in London! Keep my lucky quill!'
          : 'Hallo! My father brought me up the River Avon from Stratford to see Queen Elizabeth’s visit and the Travelling Players! Help Master Kempe find his missing props so the show can go on — I’ve got my notebook ready!',
        choices: [{ label: 'Keep writing, young Will! 🪶📜' }],
      };
    }

    case 'kenilworth_guard': {
      if (flags.kenilworthComplete) {
        return {
          speaker: 'Captain Hugh',
          role: 'Kenilworth Causeway Watch',
          sprite: 'barnaby',
          text: 'Huzzah, Hero of Warwick & Kenilworth! Queen Elizabeth I’s royal progress crossed the Great Mere without a hitch — all thanks to your sharp eyes, slingshot, and swift white falcon!',
          choices: [{ label: 'Long live Queen Elizabeth I! 👑🏰' }],
        };
      }
      return {
        speaker: 'Captain Hugh',
        role: 'Kenilworth Causeway Watch',
        sprite: 'barnaby',
        text: !flags.droppedKenilworthBridge
          ? 'Halt, brave Pip! Lord Vane’s stragglers sabotaged the Kenilworth Causeway Drawbridge! Climb the wooden Lookout above me to spot their trick, then shoot the high Drawbridge Chain Pulley with your Yew Slingshot (F / SLING) to slam the bridge down!'
          : 'Magnificent shot — the Drawbridge is down! Now tap Aurora’s Royal Signal Post across the bridge to send the all-clear to Warwick, then report to Earl Robert Dudley at the red-sandstone Gatehouse!',
        choices: [{ label: "On it, Captain Hugh! 🎯🦅" }],
      };
    }

    case 'leicester': {
      if (flags.kenilworthComplete) {
        return {
          speaker: 'Earl Robert Dudley',
          role: 'Earl of Leicester · Kenilworth 1572',
          sprite: 'earl',
          text: 'Welcome anytime to Kenilworth Castle, Knight of the Golden Bear & Rose! My brother Ambrose at Warwick and I owe you the grandest Royal Progress in Tudor history!',
          choices: [{ label: 'Honoured to serve, my Lord! 🏅👑' }],
        };
      }
      if (flags.sentAuroraSignal) {
        return {
          speaker: 'Earl Robert Dudley',
          role: 'Earl of Leicester · Kenilworth 1572',
          sprite: 'earl',
          text: 'Splendid work, Pip! You spotted the causeway ambush, dropped the sabotaged drawbridge with your slingshot, and sent Aurora soaring back to Warwick with the all-clear! Queen Elizabeth I’s carriage is crossing the Great Mere now — accept the Order of the Golden Bear & Rose (+10 🪙)!',
          choices: [
            {
              label: 'Accept the Order of the Golden Bear & Rose! 🏅👑',
              action: () => {
                flags.kenilworthComplete = true;
                ctx.addItem(ITEMS.kenilworth_order);
                ctx.playSound('secret');
                ctx.addClue({
                  id: 'clue_kenilworth_finale',
                  title: 'Hero of Warwick & Kenilworth (1572)',
                  text: 'You foiled the final ambush on the Kenilworth Causeway, dropped the drawbridge, sent Aurora’s royal all-clear, and escorted Queen Elizabeth I safely to Earl Robert Dudley at Kenilworth Castle!',
                });
                ctx.triggerVictory();
              },
            },
          ],
        };
      }
      return {
        speaker: 'Earl Robert Dudley',
        role: 'Earl of Leicester · Kenilworth 1572',
        sprite: 'earl',
        text: 'Thank heavens you dropped the Kenilworth Drawbridge, Pip! Quick — tap Aurora’s Royal Signal Post right behind you to send the white gyrfalcon back to Warwick with the all-clear for Queen Elizabeth I’s carriage!',
        choices: [{ label: "I'll launch Aurora's signal at once! 🦅" }],
      };
    }

    case 'brethren': {
      return {
        speaker: 'Master Willem',
        role: 'Brethren of Lord Leycester Hospital (1571)',
        sprite: 'brethren',
        text: flags.visitedLeycester
          ? 'Hail, Honorary Brother Pip! Wear our Silver Bear & Ragged Staff badge with pride — the West Gate, St James’s Chapel, and our timber courtyard always welcome a friend of Warwick!'
          : 'Welcome beneath Warwick’s ancient West Gate and St James’s Chapel, young Pip! Last year in 1571, Earl Robert Dudley founded Lord Leycester Hospital right here as a home for veteran soldiers. Step through the carved oak archway beside me into our timber Courtyard to inspect the 1571 Brethren Charter!',
        choices: [{ label: 'What a magnificent Tudor guildhall! 🏛️' }],
      };
    }

    case 'dean': {
      const heritageCount =
        (flags.inspectedThomasTomb ? 1 : 0) +
        (flags.inspectedNormanCrypt ? 1 : 0) +
        (flags.inspectedBeauchampTomb ? 1 : 0) +
        (flags.inspectedStainedGlass ? 1 : 0);

      if (flags.stMarysHeritageComplete) {
        return {
          speaker: 'Dean Thomas',
          role: "Dean of St Mary's & Beauchamp Chapel",
          sprite: 'dean',
          text: "Bless you, young Pip! You have explored every treasure of our Collegiate Church — from Roger de Newburgh's 1123 Norman Crypt to Richard Beauchamp's 1464 Gilded Bronze Tomb and John Prudde's stained-glass angels. Warwick's heritage lives on through curious minds like yours!",
          choices: [{ label: "A truly magnificent church, Dean Thomas! ⛪" }],
        };
      }
      if (heritageCount === 4) {
        return {
          speaker: 'Dean Thomas',
          role: "Dean of St Mary's & Beauchamp Chapel",
          sprite: 'dean',
          text: 'Marvelous! You inspected all four great heritage treasures of St Mary’s — the 1123 Norman Crypt, Thomas Beauchamp’s 1369 Alabaster Tomb, Richard Beauchamp’s 1464 Gilded Bronze Tomb, and the 1447 Stained-Glass Angels! Accept our Collegiate Heritage Commendation!',
          choices: [
            {
              label: "Receive St Mary's Heritage Commendation! 📜✨",
              action: () => {
                flags.stMarysHeritageComplete = true;
                ctx.addClue({
                  id: 'clue_st_marys_heritage',
                  title: "Steward of St Mary's Heritage",
                  text: "You explored all four historic zones of Warwick's Collegiate Church of St Mary — the West Nave & Belfry, 1123 Norman Crypt, 1394 Chancel, and 1464 Beauchamp Chapel!",
                });
                ctx.playSound('secret');
                ctx.toast("Earned St Mary's Heritage Commendation! ⛪✨");
              },
            },
          ],
        };
      }
      return {
        speaker: 'Dean Thomas',
        role: "Dean of St Mary's & Beauchamp Chapel",
        sprite: 'dean',
        text: `Peace be with you, young Pip! Welcome to the Collegiate Church of St Mary (founded 1123). Explore our 4 historic treasures inside (${heritageCount}/4 inspected): descend into the 1123 Norman Crypt beneath the Chancel, inspect Thomas Beauchamp’s 1369 Alabaster Tomb, visit Richard Beauchamp’s 1464 Gilded Bronze Tomb in the Beauchamp Chapel, and admire John Prudde’s 1447 Stained-Glass Angels!`,
        choices: [{ label: "I'll explore all 4 heritage treasures! ⛪" }],
      };
    }

    default:
      return {
        speaker: 'Pip',
        role: 'Castle Page',
        sprite: 'pip',
        text: 'Nothing more to say here.',
        choices: [{ label: 'Continue' }],
      };
  }
}

export function getSecondaryDialogue(key: string): DialogueNode {
  if (key === 'earl_hint') {
    return {
      speaker: 'Earl Ambrose Dudley',
      role: 'Earl of Warwick · 1572',
      sprite: 'earl',
      text: "Check the Great Kitchens below, the Armoury to the west, and the Queen's Solar above! And remember our Warwick crest: the Dudley Bear always stands FIRST.",
      choices: [{ label: "I won't let you down!" }],
    };
  }
  return {
    speaker: 'Pip',
    role: 'Castle Page',
    sprite: 'pip',
    text: 'Onward!',
    choices: [{ label: 'Close' }],
  };
}
