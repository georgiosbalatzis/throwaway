import { assetPath } from '../config/paths'
import type { Product, Stock } from '../domain/types'
import { CATEGORY_BY_ID, CATEGORIES } from './categories'
import { VEHICLE_APPLICATIONS } from './vehicles'

type Row = [
  ref: string, image: string, el: string, en: string, detail: string,
  cents: number, weight: number, packEl: string, packEn: string, stock?: Stock,
]
const low = (qty: number): Stock => ({ status: 'low_stock', qty })
const request = (min: number, max: number): Stock => ({ status: 'on_request', leadTimeDays: [min, max] })
const unavailable: Stock = { status: 'out_of_stock', qty: 0 }

const groups: { category: string; brand: string; spec: [string, string]; rows: Row[] }[] = [
  { category: 'passenger-oils', brand: 'VELNOR', spec: ['Ιξώδες και κατηγορία', 'Viscosity and grade'], rows: [
    ['VN-S530C3-5', 'oil-velnor-5w30-5l', 'Λιπαντικό κινητήρα VELNOR Asterion Synthetic 5W-30 C3, 5 L', 'VELNOR Asterion Synthetic 5W-30 C3 engine oil, 5 L', '5W-30 · ACEA C3', 3890, 4.65, 'Δοχείο 5 L', '5 L jug'],
    ['VN-S530C3-1', 'oil-velnor-5w30-1l', 'Λιπαντικό κινητήρα VELNOR Synthetic 5W-30 C3, 1 L', 'VELNOR Synthetic 5W-30 C3 engine oil, 1 L', '5W-30 · ACEA C3', 940, 0.96, 'Φιάλη 1 L', '1 L bottle'],
    ['VN-F530A5-5', 'oil-velnor-5w30-5l', 'Λιπαντικό κινητήρα VELNOR Flow 5W-30 A5/B5, 5 L', 'VELNOR Flow 5W-30 A5/B5 engine oil, 5 L', '5W-30 · ACEA A5/B5', 3690, 4.65, 'Δοχείο 5 L', '5 L jug', low(5)],
    ['VN-S540-5', 'oil-velnor-5w40-5l', 'Συνθετικό λιπαντικό κινητήρα VELNOR 5W-40 A3/B4, 5 L', 'VELNOR 5W-40 A3/B4 synthetic engine oil, 5 L', '5W-40 · ACEA A3/B4', 3520, 4.7, 'Δοχείο 5 L', '5 L jug'],
    ['VN-E020-4', 'oil-velnor-0w20-4l', 'Λιπαντικό χαμηλού ιξώδους VELNOR Eco 0W-20, 4 L', 'VELNOR Eco 0W-20 low-viscosity engine oil, 4 L', '0W-20 · API SP', 4490, 3.8, 'Δοχείο 4 L', '4 L jug'],
    ['VN-M1040-1', 'oil-velnor-10w40-1l', 'Ημισυνθετικό λιπαντικό κινητήρα VELNOR 10W-40, 1 L', 'VELNOR 10W-40 semi-synthetic engine oil, 1 L', '10W-40 · ACEA A3/B4', 690, 0.97, 'Φιάλη 1 L', '1 L bottle'],
  ] },
  { category: 'heavy-duty-oils', brand: 'VELNOR', spec: ['Ιξώδες και κατηγορία', 'Viscosity and grade'], rows: [
    ['VN-HD1540-20', 'oil-velnor-15w40-20l', 'Λιπαντικό πετρελαιοκινητήρων VELNOR Heavy Duty 15W-40 E7, δοχείο συνεργείου 20 L', 'VELNOR Heavy Duty 15W-40 E7 diesel engine oil, 20 L workshop pail', '15W-40 · ACEA E7', 10900, 19.2, 'Δοχείο 20 L', '20 L pail'],
    ['VN-HD1040-20', 'oil-velnor-10w40-20l', 'Λιπαντικό πετρελαιοκινητήρων βαρέως τύπου VELNOR Fleet 10W-40 E9, 20 L', 'VELNOR Fleet 10W-40 E9 heavy-duty diesel engine oil, 20 L', '10W-40 · ACEA E9', 12900, 19.1, 'Δοχείο 20 L', '20 L pail', request(3, 6)],
  ] },
  { category: 'gear-oils', brand: 'DRAVA', spec: ['Ιξώδες και κατηγορία', 'Viscosity and grade'], rows: [
    ['DR-G7590-1', 'gear-drava-75w90-1l', 'Συνθετική βαλβολίνη DRAVA 75W-90 GL-5, 1 L', 'DRAVA 75W-90 GL-5 synthetic gear oil, 1 L', '75W-90 · API GL-5', 1390, 0.98, 'Φιάλη 1 L', '1 L bottle'],
    ['DR-G804-1', 'gear-drava-75w90-1l', 'Βαλβολίνη χειροκίνητου κιβωτίου DRAVA 80W GL-4, 1 L', 'DRAVA 80W GL-4 manual transmission oil, 1 L', '80W · API GL-4', 890, 0.98, 'Φιάλη 1 L', '1 L bottle'],
    ['DR-G8090-1', 'gear-drava-75w90-1l', 'Βαλβολίνη διαφορικού DRAVA 80W-90 GL-5, 1 L', 'DRAVA 80W-90 GL-5 differential oil, 1 L', '80W-90 · API GL-5', 990, 0.99, 'Φιάλη 1 L', '1 L bottle'],
  ] },
  { category: 'atf', brand: 'DRAVA', spec: ['Τύπος υγρού', 'Fluid type'], rows: [
    ['DR-ATD3-1', 'atf-drava-1l', 'Υγρό αυτόματου κιβωτίου DRAVA ATF III, 1 L', 'DRAVA ATF III automatic transmission fluid, 1 L', 'ATF III', 1040, 0.95, 'Φιάλη 1 L', '1 L bottle'],
    ['DR-ATLV-1', 'atf-drava-1l', 'Υγρό αυτόματου κιβωτίου χαμηλού ιξώδους DRAVA ATF LV, 1 L', 'DRAVA ATF LV low-viscosity transmission fluid, 1 L', 'ATF LV', 1460, 0.94, 'Φιάλη 1 L', '1 L bottle', low(7)],
    ['DR-ATCV-1', 'atf-drava-1l', 'Υγρό μετάδοσης για κιβώτια CVT DRAVA, 1 L', 'DRAVA CVT transmission fluid, 1 L', 'CVT', 1710, 0.96, 'Φιάλη 1 L', '1 L bottle'],
  ] },
  { category: 'grease', brand: 'DRAVA', spec: ['Βαθμός συνεκτικότητας', 'Consistency grade'], rows: [
    ['DR-LI2-400', 'grease-drava-400g', 'Γράσο λιθίου πολλαπλών χρήσεων DRAVA EP2, 400 g', 'DRAVA EP2 multipurpose lithium grease, 400 g', 'NLGI 2 · EP', 560, 0.44, 'Φυσίγγιο 400 g', '400 g cartridge'],
    ['DR-MO2-400', 'grease-drava-400g', 'Γράσο DRAVA με διθειούχο μολυβδαίνιο, 400 g', 'DRAVA molybdenum disulphide grease, 400 g', 'NLGI 2 · MoS₂', 890, 0.44, 'Φυσίγγιο 400 g', '400 g cartridge'],
  ] },
  { category: 'coolant', brand: 'DRAVA', spec: ['Σύνθεση', 'Formulation'], rows: [
    ['DR-OAT-C5', 'coolant-drava-5l', 'Συμπυκνωμένο αντιψυκτικό DRAVA OAT, ροζ, 5 L', 'DRAVA OAT concentrated coolant, pink, 5 L', 'OAT · concentrate', 2660, 5.55, 'Δοχείο 5 L', '5 L jug'],
    ['DR-OAT-R5', 'coolant-drava-5l', 'Έτοιμο ψυκτικό υγρό DRAVA OAT −35 °C, 5 L', 'DRAVA OAT −35 °C premixed coolant, 5 L', 'OAT · −35 °C', 1780, 5.4, 'Δοχείο 5 L', '5 L jug'],
    ['DR-SIO-R5', 'coolant-drava-5l', 'Έτοιμο ψυκτικό υγρό DRAVA Si-OAT −37 °C, 5 L', 'DRAVA Si-OAT −37 °C premixed coolant, 5 L', 'Si-OAT · −37 °C', 2150, 5.4, 'Δοχείο 5 L', '5 L jug', request(2, 4)],
  ] },
  { category: 'brake-fluid', brand: 'DRAVA', spec: ['Κατηγορία DOT', 'DOT grade'], rows: [
    ['DR-BF4-05', 'brakefluid-drava-500ml', 'Υγρό φρένων DRAVA DOT 4, 500 ml', 'DRAVA DOT 4 brake fluid, 500 ml', 'DOT 4', 640, 0.57, 'Φιάλη 500 ml', '500 ml bottle'],
    ['DR-BFLV-05', 'brakefluid-drava-500ml', 'Υγρό φρένων DRAVA DOT 4 LV χαμηλού ιξώδους, 500 ml', 'DRAVA DOT 4 LV low-viscosity brake fluid, 500 ml', 'DOT 4 LV', 880, 0.57, 'Φιάλη 500 ml', '500 ml bottle'],
    ['DR-BF51-05', 'brakefluid-drava-500ml', 'Υγρό φρένων DRAVA DOT 5.1, 500 ml', 'DRAVA DOT 5.1 brake fluid, 500 ml', 'DOT 5.1', 1050, 0.57, 'Φιάλη 500 ml', '500 ml bottle', unavailable],
  ] },
  { category: 'oil-filters', brand: 'KORVEX', spec: ['Διάμετρος × ύψος', 'Diameter × height'], rows: [
    ['KV-O681', 'filter-oil-korvex-spinon', 'Βιδωτό φίλτρο λαδιού KORVEX Ø 68 × 74 mm', 'KORVEX spin-on oil filter Ø 68 × 74 mm', '68 × 74 mm · M20 × 1.5', 740, 0.3, '1 φίλτρο', '1 filter'],
    ['KV-O762', 'filter-oil-korvex-spinon', 'Βιδωτό φίλτρο λαδιού KORVEX Ø 76 × 85 mm', 'KORVEX spin-on oil filter Ø 76 × 85 mm', '76 × 85 mm · 3/4-16 UNF', 820, 0.38, '1 φίλτρο', '1 filter'],
    ['KV-O932', 'filter-oil-korvex-spinon', 'Βιδωτό φίλτρο λαδιού βαρέως τύπου KORVEX Ø 93 × 142 mm', 'KORVEX heavy-duty spin-on oil filter Ø 93 × 142 mm', '93 × 142 mm · M24 × 1.5', 1580, 0.61, '1 φίλτρο', '1 filter'],
    ['KV-E574', 'filter-oil-korvex-cartridge', 'Στοιχείο φίλτρου λαδιού KORVEX με στεγανοποιητικό δακτύλιο Ø 57 × 103 mm', 'KORVEX oil filter cartridge with sealing ring Ø 57 × 103 mm', '57 × 103 mm', 925, 0.12, 'Στοιχείο και δακτύλιος', 'Cartridge and seal'],
    ['KV-E644', 'filter-oil-korvex-cartridge', 'Στοιχείο φίλτρου λαδιού KORVEX Ø 64 × 72 mm', 'KORVEX oil filter cartridge Ø 64 × 72 mm', '64 × 72 mm', 890, 0.11, 'Στοιχείο και δακτύλιος', 'Cartridge and seal', low(4)],
    ['KV-E793', 'filter-oil-korvex-cartridge', 'Στοιχείο φίλτρου λαδιού KORVEX Ø 79 × 120 mm', 'KORVEX oil filter cartridge Ø 79 × 120 mm', '79 × 120 mm', 1180, 0.17, 'Στοιχείο και δακτύλιος', 'Cartridge and seal'],
  ] },
  { category: 'fuel-filters', brand: 'KORVEX', spec: ['Διάμετρος × ύψος', 'Diameter × height'], rows: [
    ['KV-F842', 'filter-fuel-korvex-diesel', 'Φίλτρο πετρελαίου KORVEX με εκκένωση νερού Ø 84 × 146 mm', 'KORVEX diesel fuel filter with water drain Ø 84 × 146 mm', '84 × 146 mm', 2350, 0.55, '1 φίλτρο', '1 filter'],
    ['KV-F912', 'filter-fuel-korvex-diesel', 'Φίλτρο πετρελαίου KORVEX για επαγγελματικά οχήματα Ø 91 × 162 mm', 'KORVEX commercial diesel fuel filter Ø 91 × 162 mm', '91 × 162 mm', 3060, 0.68, '1 φίλτρο', '1 filter', request(3, 5)],
    ['KV-F544', 'filter-fuel-korvex-inline', 'Φίλτρο βενζίνης γραμμής KORVEX Ø 54 × 118 mm', 'KORVEX inline petrol fuel filter Ø 54 × 118 mm', '54 × 118 mm · 8 mm', 780, 0.14, '1 φίλτρο', '1 filter'],
    ['KV-F608', 'filter-fuel-korvex-inline', 'Φίλτρο βενζίνης γραμμής KORVEX Ø 60 × 125 mm', 'KORVEX inline petrol fuel filter Ø 60 × 125 mm', '60 × 125 mm · 8 mm', 1050, 0.18, '1 φίλτρο', '1 filter', unavailable],
  ] },
  { category: 'air-filters', brand: 'PURALIS', spec: ['Διαστάσεις', 'Dimensions'], rows: [
    ['PU-A224', 'filter-air-puralis-panel', 'Επίπεδο φίλτρο αέρα PURALIS 224 × 168 × 38 mm', 'PURALIS panel air filter 224 × 168 × 38 mm', '224 × 168 × 38 mm', 1120, 0.24, '1 φίλτρο', '1 filter'],
    ['PU-A259', 'filter-air-puralis-panel', 'Επίπεδο φίλτρο αέρα PURALIS 259 × 185 × 52 mm', 'PURALIS panel air filter 259 × 185 × 52 mm', '259 × 185 × 52 mm', 1390, 0.32, '1 φίλτρο', '1 filter'],
    ['PU-A301', 'filter-air-puralis-panel', 'Επίπεδο φίλτρο αέρα PURALIS 301 × 195 × 48 mm', 'PURALIS panel air filter 301 × 195 × 48 mm', '301 × 195 × 48 mm', 1540, 0.36, '1 φίλτρο', '1 filter'],
    ['PU-A182R', 'filter-air-puralis-round', 'Κυλινδρικό φίλτρο αέρα PURALIS για βαν Ø 182 × 265 mm', 'PURALIS cylindrical van air filter Ø 182 × 265 mm', '182 × 265 mm', 3190, 0.76, '1 φίλτρο', '1 filter'],
    ['PU-A248R', 'filter-air-puralis-round', 'Κυλινδρικό φίλτρο αέρα βαρέως τύπου PURALIS Ø 248 × 330 mm', 'PURALIS heavy-duty cylindrical air filter Ø 248 × 330 mm', '248 × 330 mm', 4590, 1.12, '1 φίλτρο', '1 filter', request(4, 7)],
  ] },
  { category: 'cabin-filters', brand: 'PURALIS', spec: ['Διαστάσεις', 'Dimensions'], rows: [
    ['PU-C215', 'filter-cabin-puralis', 'Φίλτρο καμπίνας γύρης PURALIS 215 × 193 × 30 mm', 'PURALIS pollen cabin filter 215 × 193 × 30 mm', '215 × 193 × 30 mm', 1090, 0.19, '1 φίλτρο', '1 filter'],
    ['PU-C250', 'filter-cabin-puralis', 'Φίλτρο καμπίνας PURALIS 250 × 180 × 35 mm', 'PURALIS cabin filter 250 × 180 × 35 mm', '250 × 180 × 35 mm', 1220, 0.21, '1 φίλτρο', '1 filter'],
    ['PU-C215C', 'filter-cabin-puralis-carbon', 'Φίλτρο καμπίνας ενεργού άνθρακα PURALIS 215 × 193 × 30 mm', 'PURALIS activated carbon cabin filter 215 × 193 × 30 mm', '215 × 193 × 30 mm', 1690, 0.26, '1 φίλτρο', '1 filter'],
    ['PU-C273C', 'filter-cabin-puralis-carbon', 'Φίλτρο καμπίνας ενεργού άνθρακα PURALIS 273 × 219 × 31 mm', 'PURALIS activated carbon cabin filter 273 × 219 × 31 mm', '273 × 219 × 31 mm', 1980, 0.31, '1 φίλτρο', '1 filter', low(6)],
  ] },
  { category: 'passenger-batteries', brand: 'VOLTARK', spec: ['Τάση, χωρητικότητα και εκκίνηση', 'Voltage, capacity and cranking'], rows: [
    ['VT-S5448', 'battery-voltark-60', 'Μπαταρία εκκίνησης VOLTARK 12 V 54 Ah 480 A', 'VOLTARK 12 V 54 Ah 480 A starter battery', '12 V · 54 Ah · 480 A EN', 7490, 13.1, '1 μπαταρία', '1 battery'],
    ['VT-S6054', 'battery-voltark-60', 'Μπαταρία εκκίνησης VOLTARK 12 V 60 Ah 540 A', 'VOLTARK 12 V 60 Ah 540 A starter battery', '12 V · 60 Ah · 540 A EN', 8290, 14.5, '1 μπαταρία', '1 battery'],
    ['VT-E6565', 'battery-voltark-60', 'Μπαταρία EFB VOLTARK 12 V 65 Ah 650 A', 'VOLTARK EFB 12 V 65 Ah 650 A battery', '12 V · 65 Ah · 650 A EN', 11900, 16.8, '1 μπαταρία', '1 battery'],
    ['VT-A7076', 'battery-voltark-agm-70', 'Μπαταρία AGM VOLTARK για συστήματα start-stop, 12 V 70 Ah 760 A', 'VOLTARK AGM start-stop battery, 12 V 70 Ah 760 A', '12 V · 70 Ah · 760 A EN', 15800, 20.5, '1 μπαταρία', '1 battery'],
    ['VT-A8080', 'battery-voltark-agm-70', 'Μπαταρία AGM VOLTARK 12 V 80 Ah 800 A', 'VOLTARK AGM 12 V 80 Ah 800 A battery', '12 V · 80 Ah · 800 A EN', 18500, 22.8, '1 μπαταρία', '1 battery', unavailable],
  ] },
  { category: 'commercial-batteries', brand: 'VOLTARK', spec: ['Τάση, χωρητικότητα και εκκίνηση', 'Voltage, capacity and cranking'], rows: [
    ['VT-H180', 'battery-voltark-hd-180', 'Μπαταρία φορτηγού VOLTARK HD 12 V 180 Ah 1050 A', 'VOLTARK HD 12 V 180 Ah 1050 A truck battery', '12 V · 180 Ah · 1050 A EN', 24900, 46, '1 μπαταρία', '1 battery', request(3, 7)],
    ['VT-H200', 'battery-voltark-hd-180', 'Μπαταρία φορτηγού VOLTARK HD 12 V 200 Ah 1150 A', 'VOLTARK HD 12 V 200 Ah 1150 A truck battery', '12 V · 200 Ah · 1150 A EN', 28800, 49, '1 μπαταρία', '1 battery'],
  ] },
  { category: 'drive-belts', brand: 'TORVIK', spec: ['Νευρώσεις και μήκος', 'Ribs and length'], rows: [
    ['TV-4PK850', 'belt-torvik-ribbed', 'Ιμάντας βοηθητικών TORVIK Poly-V 4PK850', 'TORVIK Poly-V 4PK850 drive belt', '4PK · 850 mm', 890, 0.1, '1 ιμάντας', '1 belt'],
    ['TV-5PK1100', 'belt-torvik-ribbed', 'Ιμάντας βοηθητικών TORVIK Poly-V 5PK1100', 'TORVIK Poly-V 5PK1100 drive belt', '5PK · 1100 mm', 1180, 0.13, '1 ιμάντας', '1 belt'],
    ['TV-6PK1050', 'belt-torvik-ribbed', 'Ιμάντας βοηθητικών TORVIK Poly-V 6PK1050', 'TORVIK Poly-V 6PK1050 drive belt', '6PK · 1050 mm', 1280, 0.15, '1 ιμάντας', '1 belt'],
    ['TV-6PK1735', 'belt-torvik-ribbed', 'Ιμάντας βοηθητικών TORVIK Poly-V 6PK1735', 'TORVIK Poly-V 6PK1735 drive belt', '6PK · 1735 mm', 1790, 0.19, '1 ιμάντας', '1 belt'],
    ['TV-7PK2060', 'belt-torvik-ribbed', 'Ιμάντας βοηθητικών TORVIK Poly-V 7PK2060', 'TORVIK Poly-V 7PK2060 drive belt', '7PK · 2060 mm', 2290, 0.25, '1 ιμάντας', '1 belt', low(5)],
  ] },
  { category: 'timing-belts', brand: 'TORVIK', spec: ['Αριθμός δοντιών × πλάτος', 'Tooth count × width'], rows: [
    ['TV-T104', 'belt-torvik-timing', 'Ιμάντας χρονισμού TORVIK 104 δοντιών, πλάτος 17 mm', 'TORVIK 104-tooth timing belt, 17 mm wide', '104 × 17 mm', 2490, 0.17, '1 ιμάντας', '1 belt'],
    ['TV-T116', 'belt-torvik-timing', 'Ιμάντας χρονισμού TORVIK 116 δοντιών, πλάτος 22 mm', 'TORVIK 116-tooth timing belt, 22 mm wide', '116 × 22 mm', 2990, 0.21, '1 ιμάντας', '1 belt'],
    ['TV-T141', 'belt-torvik-timing', 'Ιμάντας χρονισμού TORVIK 141 δοντιών, πλάτος 25 mm', 'TORVIK 141-tooth timing belt, 25 mm wide', '141 × 25 mm', 3590, 0.26, '1 ιμάντας', '1 belt'],
  ] },
  { category: 'timing-kits', brand: 'TORVIK', spec: ['Αριθμός δοντιών × πλάτος', 'Tooth count × width'], rows: [
    ['TV-K104', 'kit-torvik-timing', 'Κιτ χρονισμού TORVIK με ιμάντα 104 δοντιών και τεντωτήρα', 'TORVIK timing kit with 104-tooth belt and tensioner', '104 × 17 mm', 6690, 0.82, 'Σετ 2 τεμαχίων', '2-piece set'],
    ['TV-K116', 'kit-torvik-timing', 'Κιτ χρονισμού TORVIK με ιμάντα 116 δοντιών, τεντωτήρα και ράουλο οδήγησης', 'TORVIK timing kit with 116-tooth belt, tensioner and idler pulley', '116 × 22 mm', 8290, 1.13, 'Σετ 3 τεμαχίων', '3-piece set'],
    ['TV-KW141', 'kit-torvik-waterpump', 'Πλήρες κιτ χρονισμού TORVIK 141 δοντιών με αντλία νερού, τεντωτήρα, ράουλο και φλάντζα αντλίας', 'TORVIK complete 141-tooth timing kit with water pump, tensioner, idler and pump gasket', '141 × 25 mm', 13900, 2.45, 'Σετ 5 τεμαχίων', '5-piece set', request(2, 5)],
    ['TV-KW155', 'kit-torvik-waterpump', 'Κιτ χρονισμού TORVIK με αντλία νερού και ιμάντα 155 δοντιών', 'TORVIK timing kit with water pump and 155-tooth belt', '155 × 28 mm', 15100, 2.75, 'Σετ 5 τεμαχίων', '5-piece set'],
  ] },
  { category: 'cleaners', brand: 'WERKA', spec: ['Συσκευασία', 'Pack'], rows: [
    ['WK-B500', 'werka-brake-cleaner', 'Καθαριστικό φρένων WERKA ταχείας εξάτμισης, 500 ml', 'WERKA fast-evaporating brake cleaner, 500 ml', '500 ml', 390, 0.43, 'Σπρέι 500 ml', '500 ml aerosol'],
    ['WK-B500X12', 'werka-brake-cleaner', 'Καθαριστικό φρένων WERKA, κιβώτιο 12 × 500 ml', 'WERKA brake cleaner, case of 12 × 500 ml', '12 × 500 ml', 3990, 5.4, 'Κιβώτιο 12 φιαλών', 'Case of 12 cans'],
    ['WK-C400', 'werka-contact-spray', 'Καθαριστικό ηλεκτρικών επαφών WERKA, 400 ml', 'WERKA electrical contact cleaner, 400 ml', '400 ml', 590, 0.37, 'Σπρέι 400 ml', '400 ml aerosol'],
    ['WK-H3000', 'werka-hand-cleaner', 'Κρέμα καθαρισμού χεριών συνεργείου WERKA με αντλία, 3 L', 'WERKA workshop hand cleaner with pump, 3 L', '3 L', 1590, 3.4, 'Δοχείο με αντλία 3 L', '3 L pump bottle'],
  ] },
  { category: 'supplies', brand: 'WERKA', spec: ['Μέγεθος και ποσότητα', 'Size and quantity'], rows: [
    ['WK-NM100', 'werka-nitrile-gloves', 'Γάντια νιτριλίου WERKA χωρίς πούδρα, M, 100 τεμάχια', 'WERKA powder-free nitrile gloves, M, 100 pieces', 'M · 100', 790, 0.58, 'Κουτί 100 τεμαχίων', 'Box of 100'],
    ['WK-NL100', 'werka-nitrile-gloves', 'Γάντια νιτριλίου WERKA χωρίς πούδρα, L, 100 τεμάχια', 'WERKA powder-free nitrile gloves, L, 100 pieces', 'L · 100', 790, 0.63, 'Κουτί 100 τεμαχίων', 'Box of 100'],
    ['WK-NXL10', 'werka-nitrile-gloves', 'Μαύρα γάντια νιτριλίου WERKA χωρίς πούδρα, XL, κιβώτιο με 10 κουτιά των 100 τεμαχίων', 'WERKA black powder-free nitrile gloves, XL, case of 10 boxes of 100', 'XL · 10 × 100', 7200, 6.9, 'Κιβώτιο 10 κουτιών', 'Case of 10 boxes'],
    ['WK-T280', 'werka-shop-towels', 'Μπλε ρολό καθαρισμού συνεργείου WERKA, 280 φύλλα', 'WERKA blue workshop towel roll, 280 sheets', '280', 799, 0.94, '1 ρολό', '1 roll'],
    ['WK-T500X2', 'werka-shop-towels', 'Ρολά καθαρισμού συνεργείου WERKA, 2 × 500 φύλλα', 'WERKA workshop towel rolls, 2 × 500 sheets', '2 × 500', 1990, 3.1, 'Σετ 2 ρολών', 'Pack of 2 rolls'],
    ['WK-Z100', 'werka-cable-ties', 'Μαύρα δεματικά καλωδίων WERKA, 100 τεμάχια σε 4 μήκη', 'WERKA black cable ties, 100 pieces in 4 lengths', '100–300 mm · 100', 490, 0.19, 'Σακουλάκι 100 τεμαχίων', 'Bag of 100'],
    ['WK-Z300', 'werka-cable-ties', 'Δεματικά καλωδίων WERKA 300 × 4,8 mm, 100 τεμάχια', 'WERKA 300 × 4.8 mm cable ties, 100 pieces', '300 × 4.8 mm · 100', 690, 0.26, 'Σακουλάκι 100 τεμαχίων', 'Bag of 100'],
  ] },
]

const alternateKeys = new Set([
  'oil-velnor-5w30-5l', 'filter-oil-korvex-spinon', 'filter-air-puralis-panel',
  'filter-cabin-puralis', 'battery-voltark-agm-70', 'kit-torvik-timing',
  'belt-torvik-ribbed', 'werka-brake-cleaner', 'oil-velnor-15w40-20l',
  'filter-fuel-korvex-diesel', 'battery-voltark-60', 'gear-drava-75w90-1l',
])

export function internalEan(serial: number): string {
  const digits = '210' + String(serial).padStart(9, '0')
  const sum = Array.from(digits, (digit, index) => Number(digit) * (index % 2 ? 3 : 1)).reduce((a, b) => a + b, 0)
  return digits + (10 - sum % 10) % 10
}

export function estimateDelivery(stock: Stock) {
  switch (stock.status) {
    case 'out_of_stock': return { el: 'Μη διαθέσιμο', en: 'Unavailable' }
    case 'on_request': {
      const [min, max] = stock.leadTimeDays ?? [2, 5]
      return { el: `${min}–${max} εργάσιμες ημέρες`, en: `${min}–${max} business days` }
    }
    default: return { el: 'Αποστολή σε 1–2 εργάσιμες ημέρες', en: 'Dispatch in 1–2 business days' }
  }
}

function applicationIds(category: string, index: number, commercial: boolean) {
  const candidates = commercial ? VEHICLE_APPLICATIONS.slice(20) : VEHICLE_APPLICATIONS.slice(0, 20)
  if (category === 'workshop') return []
  return [candidates[index % candidates.length].engineId, candidates[(index + 3) % candidates.length].engineId]
}

const skuAt = (index: number) => `MT-${10234 + index}`
let rowIndex = 0

export const CURATED_PRODUCTS: Product[] = groups.flatMap(({ category, brand, spec, rows }) => {
  const categoryId = CATEGORIES.find((parent) => parent.children?.some((child) => child.id === category))!.id
  const names = CATEGORY_BY_ID.get(category)!.name
  const first = rowIndex
  return rows.map(([ref, image, el, en, detail, retailPriceCents, weightKg, packEl, packEn, stock = { status: 'in_stock', qty: 48 }]) => {
    const index = rowIndex++
    const proPriceCents = Math.round(retailPriceCents / 1.24 * 0.86)
    const commercial = /heavy-duty|commercial/.test(category) || /-round$|hd-180$/.test(image) || ref === 'KV-F912' || ref === 'KV-O932'
    return {
      sku: skuAt(index), slug: ref.toLowerCase(), manufacturerRef: ref, ean: internalEan(index + 1), brand,
      title: { el, en },
      shortDescription: { el: `${packEl} · ${detail}`, en: `${packEn} · ${detail}` },
      description: {
        el: `${el}. Συσκευασία: ${packEl.toLowerCase()}. Ελέγξτε τον κωδικό και τα τεχνικά χαρακτηριστικά πριν από την παραγγελία.`,
        en: `${en}. Supplied as: ${packEn.toLowerCase()}. Check the reference and technical details before ordering.`,
      },
      categoryId, subcategoryId: category, retailPriceCents, proPriceCents,
      quantityBreaks: index % 3 === 0 || categoryId === 'workshop'
        ? [{ minQty: 4, proPriceCents: Math.round(proPriceCents * 0.95) }, { minQty: 10, proPriceCents: Math.round(proPriceCents * 0.9) }]
        : [],
      vatRate: 0.24, stock, packaging: { el: packEl, en: packEn },
      unit: /20|12|10X|XL10/.test(ref) && /Δοχείο|Κιβώτιο/.test(packEl) ? 'pack' : 'piece',
      ...({ 'WK-B500X12': { packSize: 12 }, 'WK-NXL10': { packSize: 10 }, 'WK-T500X2': { packSize: 2 } }[ref]),
      weightKg,
      images: [assetPath(`/images/products/${image}.webp`), ...(alternateKeys.has(image) ? [assetPath(`/images/products/${image}--alt.webp`)] : [])],
      specs: [{ label: { el: spec[0], en: spec[1] }, value: detail }],
      compatibility: applicationIds(categoryId, category === 'oil-filters' ? index - first : index, commercial),
      crossReferences: [{ brand: brand === 'WERKA' ? 'TORVIK' : 'WERKA', ref: `X-${ref}` }],
      relatedSkus: rows.map((_, offset) => first + offset).filter((other) => other !== index).slice(0, 3).map(skuAt),
      deliveryEstimate: estimateDelivery(stock), tags: [names.el, names.en, ...detail.split(' · ')], isCurated: true,
    }
  })
})
