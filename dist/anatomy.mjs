// Bilingual surface regions for the exercise viewer. IDs are shared with the mesh.
// Regions are anatomical projections, not EMG measurements or rankings of effort.
// Deep structures (e.g. transverse abdominis and rhomboids) lie beneath the surface.
// A label describes a region of interest, not every structure under that patch.
// The long-form cues in movements.mjs can identify additional deep stabilizers.
//
// Evidence used for the movement patterns, not individual activation estimates:
// Shoulder heads: https://pubmed.ncbi.nlm.nih.gov/39593452/ and https://pmc.ncbi.nlm.nih.gov/articles/PMC7503819/
// Scapular control: https://pubmed.ncbi.nlm.nih.gov/17193867/ and https://pubmed.ncbi.nlm.nih.gov/35391860/
// Pressing: https://pubmed.ncbi.nlm.nih.gov/25419894/
// Elbow flexion: https://pmc.ncbi.nlm.nih.gov/articles/PMC6047503/
// Hip abduction and rotation: https://pmc.ncbi.nlm.nih.gov/articles/PMC4595911/
// Calf raises: https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835/
// Trunk stabilization: https://pmc.ncbi.nlm.nih.gov/articles/PMC11036226/ and https://pmc.ncbi.nlm.nih.gov/articles/PMC11042841/
// Gait: https://pmc.ncbi.nlm.nih.gov/articles/PMC4423744/
// Technique: https://www.nhs.uk/live-well/exercise/strength-exercises/
// Exercise classification: https://www.acefitness.org/resources/everyone/exercise-library/
//
// Gym variants share joint actions with their free-weight or bodyweight counterparts.
// Sources below support those patterns. Exact machine paths, grips and individual
// anatomy can alter recruitment. These are selected regions, not an exhaustive list.
// Leg press: https://pmc.ncbi.nlm.nih.gov/articles/PMC7369968/
// Squats and hip thrusts: https://pmc.ncbi.nlm.nih.gov/articles/PMC7039033/
// Knee curls: https://pubmed.ncbi.nlm.nih.gov/31469769/
// Romanian deadlift and cable pull-through: https://pmc.ncbi.nlm.nih.gov/articles/PMC10124728/
// Horizontal presses: https://pubmed.ncbi.nlm.nih.gov/37229415/
// Pulldowns and rows: https://pubmed.ncbi.nlm.nih.gov/42647355/
// Straight-arm pulldown: https://www.mdpi.com/2076-3417/12/21/11138
// Shoulder raises: https://pubmed.ncbi.nlm.nih.gov/40692697/ and https://pmc.ncbi.nlm.nih.gov/articles/PMC7706677/
// Spinal flexion and hip flexion: https://pubmed.ncbi.nlm.nih.gov/12937449/ and https://pubmed.ncbi.nlm.nih.gov/39518756/
// Ball and machine crunches: https://pubmed.ncbi.nlm.nih.gov/22893857/
// Side bending and rotation: https://pmc.ncbi.nlm.nih.gov/articles/PMC8913712/
// Anti-rotation: https://www.acefitness.org/resources/pros/expert-articles/5625/7-exercises-to-create-an-anti-rotation-progression-sequence/

export const muscleLabels = {
  deltFront: ['三角肌前束', 'Anterior deltoid'],
  deltMid: ['三角肌中束', 'Middle deltoid'],
  deltRear: ['三角肌后束', 'Posterior deltoid'],
  supraspinatus: ['冈上肌', 'Supraspinatus'],
  externalRotators: ['冈下肌与小圆肌', 'Infraspinatus and teres minor'],
  trapsUpper: ['斜方肌上束', 'Upper trapezius'],
  trapsMid: ['斜方肌中束', 'Middle trapezius'],
  trapsLower: ['斜方肌下束', 'Lower trapezius'],
  rhomboids: ['菱形肌', 'Rhomboids'],
  lats: ['背阔肌', 'Latissimus dorsi'],
  erectors: ['竖脊肌', 'Spinal erectors'],
  pecs: ['胸大肌', 'Pectoralis major'],
  serratus: ['前锯肌', 'Serratus anterior'],
  biceps: ['肱二头肌', 'Biceps brachii'],
  brachialis: ['肱肌', 'Brachialis'],
  triceps: ['肱三头肌', 'Triceps brachii'],
  forearms: ['前臂肌群', 'Forearm muscles'],
  abs: ['腹直肌', 'Rectus abdominis'],
  obliques: ['腹斜肌', 'Abdominal obliques'],
  deepCore: ['腹横肌', 'Transversus abdominis'],
  hipFlexors: ['髋屈肌群', 'Hip flexors'],
  quads: ['股四头肌', 'Quadriceps'],
  adductors: ['大腿内收肌群', 'Hip adductors'],
  gluteMax: ['臀大肌', 'Gluteus maximus'],
  gluteMed: ['臀中肌与臀小肌', 'Gluteus medius and minimus'],
  hamstrings: ['腘绳肌', 'Hamstrings'],
  gastroc: ['腓肠肌', 'Gastrocnemius'],
  soleus: ['比目鱼肌', 'Soleus'],
  tibialis: ['胫骨前肌', 'Tibialis anterior'],
};

// For strength movements, primary means intended target and secondary means
// selected assisting or stabilizing regions. Leave secondary empty when the
// movement is isolated rather than highlighting irrelevant neighbouring areas.
const regions = (primary, secondary = []) => ({primary, secondary});
import {lessons} from './equipment-lessons.mjs';
export const anatomy = {
  ...Object.fromEntries(Object.entries(lessons).map(([k,m])=>[k,regions(m.primary,m.secondary)])),
  // Knee extension and squat patterns.
  chair: regions(['quads', 'gluteMax'], ['soleus']),
  squat: regions(['quads', 'gluteMax'], ['adductors', 'soleus']),
  kneeextend: regions(['quads']),
  split: regions(['quads', 'gluteMax'], ['gluteMed', 'adductors', 'soleus']),
  stepup: regions(['quads', 'gluteMax'], ['gluteMed', 'gastroc', 'soleus']),
  goblet: regions(['quads', 'gluteMax'], ['adductors', 'erectors', 'abs']),
  loopsquat: regions(['quads', 'gluteMax'], ['gluteMed', 'soleus']),
  legpress: regions(['quads', 'gluteMax'], ['hamstrings', 'gastroc']),
  legextension: regions(['quads']),
  singlepress: regions(['quads', 'gluteMax'], ['hamstrings', 'gastroc']),
  hacksquat: regions(['quads', 'gluteMax'], ['adductors', 'soleus']),
  smithsquat: regions(['quads', 'gluteMax'], ['adductors', 'erectors', 'soleus']),
  dbsplit: regions(['quads', 'gluteMax'], ['gluteMed', 'adductors']),

  // Hip extension, abduction and external rotation.
  bridge: regions(['gluteMax'], ['hamstrings', 'deepCore']),
  abduction: regions(['gluteMed']),
  kickback: regions(['gluteMax'], ['hamstrings', 'gluteMed']),
  clam: regions(['gluteMed'], ['gluteMax']),
  loadedbridge: regions(['gluteMax'], ['hamstrings', 'deepCore']),
  loopstep: regions(['gluteMed'], ['gluteMax', 'quads']),
  loopclam: regions(['gluteMed'], ['gluteMax']),
  hipmachine: regions(['gluteMax'], ['hamstrings', 'quads']),
  hipout: regions(['gluteMed'], ['gluteMax']),
  glutekick: regions(['gluteMax'], ['hamstrings']),
  cablekick: regions(['gluteMax'], ['hamstrings', 'gluteMed']),
  barhip: regions(['gluteMax'], ['hamstrings', 'quads']),
  kbsumo: regions(['gluteMax', 'quads'], ['adductors', 'erectors', 'forearms']),

  // Hinges use the hip extensors. Curls use the knee flexors instead.
  hinge: regions(['hamstrings', 'gluteMax'], ['erectors']),
  legcurl: regions(['hamstrings'], ['gastroc']),
  heeldig: regions(['hamstrings'], ['gluteMax']),
  staggerhinge: regions(['hamstrings', 'gluteMax'], ['gluteMed', 'erectors']),
  dumbbell: regions(['hamstrings', 'gluteMax'], ['erectors', 'forearms']),
  bandhinge: regions(['hamstrings', 'gluteMax'], ['erectors']),
  bandcurl: regions(['hamstrings'], ['gastroc']),
  seatedcurl: regions(['hamstrings'], ['gastroc']),
  lyingcurl: regions(['hamstrings'], ['gastroc']),
  standingcurl: regions(['hamstrings'], ['gastroc']),
  barrdl: regions(['hamstrings', 'gluteMax'], ['erectors', 'forearms']),
  cablepull: regions(['hamstrings', 'gluteMax'], ['erectors']),
  // The model carries the dumbbell opposite the highlighted stance leg.
  dbleg: regions(['hamstrings', 'gluteMax'], ['gluteMed', 'erectors']),

  // Flexing the knee shortens the gastrocnemius. The soleus acts in both positions.
  calf: regions(['gastroc', 'soleus']),
  seatcalf: regions(['soleus'], ['gastroc']),
  bentcalf: regions(['soleus'], ['gastroc', 'quads']),
  singlecalf: regions(['gastroc', 'soleus'], ['gluteMed']),
  loadedcalf: regions(['gastroc', 'soleus'], ['forearms']),
  seatedload: regions(['soleus'], ['gastroc']),
  // A seated leg press keeps the knees nearly extended, unlike a seated calf machine.
  calfpress: regions(['gastroc', 'soleus']),
  calfmachine: regions(['soleus'], ['gastroc']),
  standingcalf: regions(['gastroc', 'soleus']),
  smithcalf: regions(['gastroc', 'soleus']),
  dbone: regions(['gastroc', 'soleus'], ['gluteMed', 'forearms']),
  singlepresscalf: regions(['gastroc', 'soleus']),

  // Horizontal presses. A static palm squeeze does not extend the elbow.
  push: regions(['pecs'], ['triceps', 'deltFront', 'serratus']),
  press: regions(['pecs'], ['deltFront']),
  incline: regions(['pecs'], ['triceps', 'deltFront', 'serratus']),
  kneepush: regions(['pecs'], ['triceps', 'deltFront', 'serratus']),
  floorpress: regions(['pecs'], ['triceps', 'deltFront']),
  squeezepress: regions(['pecs'], ['triceps', 'deltFront']),
  bandpress: regions(['pecs'], ['triceps', 'deltFront', 'serratus']),
  chestpress: regions(['pecs'], ['triceps', 'deltFront']),
  dbfly: regions(['pecs'], ['deltFront']),
  pecdeck: regions(['pecs'], ['deltFront']),
  inclinepress: regions(['pecs'], ['deltFront', 'triceps']),
  dbbench: regions(['pecs'], ['triceps', 'deltFront']),
  benchpress: regions(['pecs'], ['triceps', 'deltFront']),
  cablefly: regions(['pecs'], ['deltFront', 'serratus']),

  // "row" is the original unloaded scapular squeeze, not a resisted arm row.
  row: regions(['rhomboids', 'trapsMid']),
  pronew: regions(['trapsMid', 'trapsLower', 'rhomboids'], ['externalRotators', 'deltRear']),
  proneelbow: regions(['lats', 'rhomboids'], ['trapsMid', 'trapsLower', 'deltRear']),
  dumbrow: regions(['lats', 'rhomboids'], ['trapsMid', 'deltRear', 'biceps']),
  reversefly: regions(['deltRear'], ['trapsMid', 'rhomboids']),
  band: regions(['trapsMid', 'rhomboids', 'deltRear'], ['externalRotators']),
  bandrow: regions(['lats', 'rhomboids'], ['trapsMid', 'deltRear', 'biceps']),
  pulldown: regions(['lats'], ['biceps', 'brachialis', 'trapsLower']),
  machinerow: regions(['lats', 'rhomboids'], ['trapsMid', 'deltRear', 'biceps']),
  cablerow: regions(['lats', 'rhomboids'], ['trapsMid', 'deltRear', 'biceps']),
  assistpull: regions(['lats'], ['biceps', 'brachialis', 'trapsLower', 'forearms']),
  // Shoulder extension with the elbow angle held steady.
  straightpull: regions(['lats'], ['deltRear', 'triceps']),
  barrow: regions(['lats', 'rhomboids'], ['trapsMid', 'deltRear', 'biceps', 'erectors']),

  // Distinguish humeral flexion, abduction, external rotation and scapular motion.
  wallslide: regions(['serratus'], ['trapsLower', 'trapsUpper', 'deltFront']),
  scaption: regions(['deltMid', 'deltFront'], ['supraspinatus', 'serratus']),
  overhead: regions(['deltFront', 'deltMid'], ['triceps', 'serratus', 'trapsUpper']),
  shoulderpress: regions(['deltFront', 'deltMid'], ['triceps', 'serratus', 'trapsUpper']),
  lateralraise: regions(['deltMid'], ['supraspinatus', 'trapsUpper', 'serratus']),
  externalrotation: regions(['externalRotators'], ['deltRear']),
  bandraise: regions(['deltFront'], ['pecs', 'serratus']),
  machineohp: regions(['deltFront', 'deltMid'], ['triceps', 'serratus', 'trapsUpper']),
  machinelateral: regions(['deltMid'], ['supraspinatus', 'trapsUpper', 'serratus']),
  reversepec: regions(['deltRear'], ['trapsMid', 'rhomboids']),
  cablelateral: regions(['deltMid'], ['supraspinatus', 'trapsUpper', 'serratus']),
  facepull: regions(['deltRear', 'trapsMid'], ['rhomboids', 'externalRotators', 'biceps']),
  dbfront: regions(['deltFront'], ['pecs', 'serratus']),

  // In the hammer curl the forearm overlay represents the brachioradialis.
  selfcurl: regions(['biceps', 'brachialis'], ['forearms']),
  selfextend: regions(['triceps']),
  walltriceps: regions(['triceps'], ['serratus', 'deltFront']),
  curl: regions(['biceps', 'brachialis'], ['forearms']),
  triceps: regions(['triceps'], ['deltRear']),
  hammer: regions(['brachialis', 'forearms'], ['biceps']),
  bandbiceps: regions(['biceps', 'brachialis'], ['forearms']),
  preachercurl: regions(['biceps', 'brachialis'], ['forearms']),
  tricepmachine: regions(['triceps'], ['pecs', 'deltFront']),
  ropepush: regions(['triceps'], ['forearms']),
  cablecurl: regions(['biceps', 'brachialis'], ['forearms']),
  barcurl: regions(['biceps', 'brachialis'], ['forearms']),
  dbconcentration: regions(['biceps', 'brachialis'], ['forearms']),

  // Stabilization is the task, even where a limb is visibly moving.
  heelglide: regions(['deepCore', 'obliques'], ['abs', 'hipFlexors']),
  kneeopen: regions(['deepCore', 'obliques'], ['adductors']),
  quadruped: regions(['obliques', 'deepCore'], ['erectors', 'serratus', 'deltFront']),
  birddog: regions(['erectors', 'obliques', 'gluteMax'], ['deepCore', 'deltFront']),
  deadbug: regions(['abs', 'deepCore', 'obliques'], ['hipFlexors']),
  suitcasemarch: regions(['obliques'], ['erectors', 'gluteMed', 'hipFlexors', 'forearms']),
  loopmarch: regions(['deepCore', 'obliques'], ['hipFlexors', 'gluteMed']),
  abmachine: regions(['abs'], ['obliques']),
  pallof: regions(['obliques', 'deepCore'], ['abs', 'gluteMed']),
  cablecrunch: regions(['abs'], ['obliques']),
  // In a supported knee raise, the hip flexors raise the thighs. The abs control
  // the pelvis and can curl it at the top. Neither action isolates the lower abs.
  chairraise: regions(['hipFlexors', 'abs'], ['obliques']),
  ballcrunch: regions(['abs'], ['obliques', 'deepCore']),
  // The deep quadratus lumborum is not represented by a dedicated surface patch.
  dbside: regions(['obliques'], ['erectors']),

  // Walking, preparation and recovery: display as main and other moving areas
  // only. The colours do not imply a strengthening dose, energy use or intensity.
  warm: regions(['hipFlexors', 'quads'], ['gluteMed', 'tibialis']),
  roll: regions(['trapsUpper', 'trapsMid'], ['soleus', 'quads']),
  heel: regions(['tibialis', 'quads'], ['hipFlexors']),
  touch: regions(['gluteMed'], ['adductors', 'quads']),
  swing: regions(['deltFront', 'deltRear'], ['quads', 'soleus']),
  reach: regions(['deltFront', 'serratus'], ['hipFlexors', 'quads']),
  walk: regions(['quads', 'soleus', 'gastroc'], ['gluteMed', 'tibialis', 'hipFlexors']),
  side: regions(['gluteMed', 'adductors'], ['quads']),
  march: regions(['hipFlexors', 'quads'], ['gluteMed', 'tibialis']),
  shift: regions(['gluteMed', 'adductors'], ['quads', 'soleus']),
  sway: regions(['soleus', 'tibialis'], ['quads', 'gastroc']),
  stepback: regions(['gluteMax', 'hamstrings'], ['gluteMed', 'quads']),
  knee: regions(['hipFlexors'], ['gluteMed', 'quads']),
  pace: regions(['quads', 'soleus', 'gastroc'], ['gluteMax', 'hipFlexors', 'tibialis']),
  cool: regions(['forearms', 'tibialis'], ['soleus']),
  release: regions(['trapsUpper'], ['soleus', 'quads']),
  breathe: regions(['soleus', 'quads'], ['gastroc', 'tibialis']),
  ankle: regions(['tibialis', 'soleus', 'gastroc']),
  slow: regions(['soleus', 'quads'], ['gluteMed', 'tibialis']),
};
