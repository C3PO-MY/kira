/*
  Kira dish catalogue — calories per standard serving.

  Sources (see the "Sources" screen in the app):
    moh   = Ministry of Health Malaysia, Nutrition Division, "Bank Kalori" (BeSS calorie bank, Dec 2023).
            The column codes there (MFC, SFC, NP, IKU, KMK) are kept in `ref`.
    astar = Yeo P.L.Q., Bi X., Yeo M.T.Y., Henry C.J. (2021) "Energy Content and Nutrient Profiles of
            Frequently Consumed Meals in Singapore", Foods 10(7):1659 (CC BY 4.0). Food-court samples.
    tkpi  = Tabel Komposisi Pangan Indonesia 2017 (Kemenkes RI) per 100 g × a typical portion (see `note`).
    built = added together from the MOH rows named in `note`.

  To add a dish: copy a line, give it a unique id, and fill in kcal from an official source.
*/
window.KIRA_DISHES = [
  // ---------- Rice ----------
  { id: 'nasi-lemak', name: 'Nasi Lemak (biasa)', aliases: ['nasi lemak', 'nl', 'nasi lemak biasa'], cat: 'main', group: 'Malay', icon: 'nlag', serving: '1 plate · 230 g', kcal: 389, src: 'moh', ref: 'MFC' },
  { id: 'nasi-lemak-bungkus', name: 'Nasi Lemak Bungkus', aliases: ['nasi lemak bungkus', 'nasi lemak daun pisang', 'nasi lemak pack'], cat: 'main', group: 'Malay', icon: 'nlag', serving: '1 banana-leaf pack · 175 g', kcal: 318, src: 'moh', ref: 'NP' },
  { id: 'nasi-lemak-ayam', name: 'Nasi Lemak Ayam Goreng', aliases: ['nlag', 'nasi lemak ayam', 'nasi lemak chicken'], cat: 'main', group: 'Malay', icon: 'nlag', serving: '1 set · 350 g', kcal: 729, src: 'moh', ref: '—', swap: { to: 'nasi-lemak-telur', text: 'Swap the fried chicken for a telur mata (fried egg)' } },
  { id: 'nasi-lemak-telur', name: 'Nasi Lemak + Telur Mata', aliases: ['nasi lemak telur', 'nasi lemak egg'], cat: 'main', group: 'Malay', icon: 'nlag', serving: '1 set · 276 g', kcal: 479, src: 'moh', ref: 'NP' },
  { id: 'nasi-lemak-rendang', name: 'Nasi Lemak + Rendang', aliases: ['nasi lemak rendang'], cat: 'main', group: 'Malay', icon: 'nlag', serving: '1 plate · 290 g', kcal: 554, src: 'moh', ref: 'NP' },
  { id: 'nasi-goreng', name: 'Nasi Goreng', aliases: ['nasgor', 'nasi goreng', 'fried rice', 'ng', 'nasi goreng indonesia'], cat: 'main', group: 'Hawker', icon: 'nasgor', serving: '1 plate · 200 g', kcal: 386, src: 'moh', ref: 'MFC' },
  { id: 'nasi-goreng-kampung', name: 'Nasi Goreng Kampung', aliases: ['ngk', 'nasgor kampung', 'nasi kampung goreng'], cat: 'main', group: 'Hawker', icon: 'nasgor', serving: '1 hawker plate · 405 g', kcal: 772, src: 'astar', ref: 'Table 5' },
  { id: 'nasi-goreng-ayam', name: 'Nasi Goreng Ayam', aliases: ['nasgor ayam', 'chicken fried rice'], cat: 'main', group: 'Hawker', icon: 'nasgor', serving: '1 plate · 330 g', kcal: 590, src: 'moh', ref: 'MFC' },
  { id: 'nasi-goreng-pattaya', name: 'Nasi Goreng Pattaya', aliases: ['pattaya', 'nasgor pattaya'], cat: 'main', group: 'Hawker', icon: 'nasgor', serving: '1 plate · 320 g', kcal: 580, src: 'moh', ref: 'NP' },
  { id: 'nasi-goreng-usa', name: 'Nasi Goreng USA', aliases: ['nasgor usa', 'usa'], cat: 'main', group: 'Hawker', icon: 'nasgor', serving: '1 plate · 414 g', kcal: 663, src: 'moh', ref: 'NP' },
  { id: 'nasi-goreng-ayam-goreng', name: 'Nasi Goreng + Ayam Goreng', aliases: ['nasgor ayam goreng'], cat: 'main', group: 'Hawker', icon: 'nasgor', serving: '1 set · 320 g', kcal: 926, src: 'moh', ref: 'NP', swap: { to: 'nasi-goreng-telur', text: 'Swap the fried chicken for a telur mata' } },
  { id: 'nasi-goreng-telur', name: 'Nasi Goreng + Telur Mata', aliases: ['nasgor telur', 'nasgor egg'], cat: 'main', group: 'Hawker', icon: 'nasgor', serving: '1 set · 246 g', kcal: 476, src: 'moh', ref: 'NP' },
  { id: 'nasi-ayam', name: 'Nasi Ayam (steamed)', aliases: ['chicken rice', 'cr', 'nasi ayam', 'hainanese chicken rice', 'nasi ayam kukus'], cat: 'main', group: 'Hawker', icon: 'cr', serving: '1 plate · 325 g', kcal: 549, src: 'moh', ref: 'SFC' },
  { id: 'nasi-ayam-panggang', name: 'Nasi Ayam (roasted)', aliases: ['roast chicken rice', 'nasi ayam panggang'], cat: 'main', group: 'Hawker', icon: 'cr', serving: '1 plate · 325 g', kcal: 362, src: 'moh', ref: 'NP' },
  { id: 'nasi-kandar', name: 'Nasi Kandar', aliases: ['kandar', 'nasi kandar', 'nk'], cat: 'main', group: 'Mamak', icon: 'kandar', serving: '2 scoops rice + fried chicken + gravy', kcal: 555, src: 'built', note: 'Nasi putih ×2 (200) + Ayam goreng, dada (305) + Kari dhal ½ cup (50)', swap: { to: null, text: "Ask for 'kuah asing' (gravy on the side) and pour less" } },
  { id: 'nasi-briyani', name: 'Nasi Briyani + Ayam', aliases: ['briyani', 'biryani', 'nasi briyani'], cat: 'main', group: 'Mamak', icon: 'kandar', serving: '1 plate · 488 g', kcal: 720, src: 'moh', ref: 'SFC' },
  { id: 'nasi-kerabu', name: 'Nasi Kerabu', aliases: ['kerabu', 'nasi kerabu'], cat: 'main', group: 'Malay', icon: 'kandar', serving: '1 set · 260 g', kcal: 310, src: 'moh', ref: 'NP' },
  { id: 'nasi-dagang', name: 'Nasi Dagang (rice only)', aliases: ['dagang', 'nasi dagang'], cat: 'main', group: 'Malay', icon: 'kandar', serving: '1 plate · 250 g', kcal: 510, src: 'moh', ref: 'MFC' },
  { id: 'nasi-putih', name: 'Nasi Putih (white rice)', aliases: ['rice', 'white rice', 'nasi', 'plain rice'], cat: 'snack', group: 'Malay', icon: 'rice', serving: '1 scoop · 76 g', kcal: 100, src: 'moh', ref: 'MFC' },

  // ---------- Noodles ----------
  { id: 'ckt', name: 'Char Kway Teow', aliases: ['ckt', 'char kuey teow', 'kuey teow goreng', 'kway teow', '炒粿条'], cat: 'main', group: 'Hawker', icon: 'ckt', serving: '1 hawker plate · 362 g', kcal: 659, src: 'astar', ref: 'Table 4' },
  { id: 'mee-goreng-mamak', name: 'Mee Goreng Mamak', aliases: ['mee goreng', 'mee gor', 'mi goreng', 'mgm', 'mie goreng'], cat: 'main', group: 'Mamak', icon: 'meegor', serving: '1 plate · 170 g', kcal: 282, src: 'moh', ref: 'SFC' },
  { id: 'mee-goreng-telur', name: 'Mee Goreng + Telur Mata', aliases: ['mee goreng telur', 'mee goreng egg'], cat: 'main', group: 'Mamak', icon: 'meegor', serving: '1 set · 216 g', kcal: 371, src: 'moh', ref: 'NP' },
  { id: 'mee-goreng-ayam', name: 'Mee Goreng + Ayam Goreng', aliases: ['mee goreng ayam'], cat: 'main', group: 'Mamak', icon: 'meegor', serving: '1 set · 290 g', kcal: 621, src: 'moh', ref: 'NP', swap: { to: 'mee-goreng-telur', text: 'Swap the fried chicken for a telur mata' } },
  { id: 'mee-rebus', name: 'Mee Rebus', aliases: ['mee rebus', 'mi rebus'], cat: 'main', group: 'Malay', icon: 'laksa', serving: '1 bowl · 400 g', kcal: 600, src: 'moh', ref: 'NP' },
  { id: 'mee-kari', name: 'Curry Mee', aliases: ['mee kari', 'curry mee', 'kari mee', 'curry noodle'], cat: 'main', group: 'Hawker', icon: 'laksa', serving: '1 bowl · 410 g', kcal: 530, src: 'moh', ref: 'MFC' },
  { id: 'mee-bandung', name: 'Mee Bandung', aliases: ['mee bandung', 'mi bandung'], cat: 'main', group: 'Malay', icon: 'laksa', serving: '1 bowl · 450 g', kcal: 490, src: 'moh', ref: 'MFC' },
  { id: 'mee-siam', name: 'Mee Siam (gravy)', aliases: ['mee siam', 'mi siam'], cat: 'main', group: 'Malay', icon: 'laksa', serving: '1 bowl · 566 g', kcal: 798, src: 'astar', ref: 'Table 5' },
  { id: 'laksa-lemak', name: 'Curry Laksa (Laksa Lemak)', aliases: ['laksa', 'curry laksa', 'laksa lemak', 'laksa curry'], cat: 'main', group: 'Hawker', icon: 'laksa', serving: '1 bowl · 585 g', kcal: 765, src: 'moh', ref: 'SFC', swap: { to: null, text: 'Leave half the santan broth in the bowl' } },
  { id: 'laksa-penang', name: 'Laksa Penang (Asam Laksa)', aliases: ['asam laksa', 'laksa penang', 'penang laksa'], cat: 'main', group: 'Hawker', icon: 'laksa', serving: '1 bowl · 332 g', kcal: 215, src: 'built', note: 'Laksa Penang, noodles (145) + kuah (70)' },
  { id: 'laksa-sarawak', name: 'Laksa Sarawak', aliases: ['sarawak laksa', 'laksa sarawak'], cat: 'main', group: 'Hawker', icon: 'laksa', serving: '1 bowl · 470 g', kcal: 617, src: 'moh', ref: 'NP' },
  { id: 'soto-ayam', name: 'Soto Ayam', aliases: ['soto', 'soto ayam'], cat: 'main', group: 'Malay', icon: 'laksa', serving: '1 bowl · 493 g', kcal: 510, src: 'moh', ref: 'MFC' },
  { id: 'wantan-mee', name: 'Wantan Mee (dry)', aliases: ['wantan mee', 'wanton mee', 'wan tan mee', 'wtm'], cat: 'main', group: 'Hawker', icon: 'meegor', serving: '1 plate · 330 g', kcal: 440, src: 'moh', ref: 'SFC' },
  { id: 'bihun-goreng', name: 'Bihun Goreng', aliases: ['bihun goreng', 'mee hoon goreng', 'fried bee hoon', 'bee hoon'], cat: 'main', group: 'Hawker', icon: 'meegor', serving: '1 plate · 170 g', kcal: 295, src: 'moh', ref: 'MFC' },

  // ---------- Mamak breads ----------
  { id: 'roti-canai', name: 'Roti Canai', aliases: ['roti', 'roti canai', 'prata', 'roti kosong', 'roti prata'], cat: 'bread', group: 'Mamak', icon: 'roti', serving: '1 piece · 95 g', kcal: 300, src: 'moh', ref: 'MFC' },
  { id: 'roti-canai-dhal', name: 'Roti Canai + Dhal', aliases: ['roti dhal', 'roti canai dal', 'roti kuah dal'], cat: 'bread', group: 'Mamak', icon: 'roti', serving: '1 piece + ½ cup dhal', kcal: 360, src: 'built', note: 'Roti canai (300) + Kuah kacang dal kuning ½ cup (60)', swap: { to: null, text: "Dip, don't drown: dhal on the side" } },
  { id: 'roti-telur', name: 'Roti Telur', aliases: ['roti telur', 'egg prata', 'roti egg'], cat: 'bread', group: 'Mamak', icon: 'roti', serving: '1 piece · 135 g', kcal: 355, src: 'moh', ref: 'MFC' },
  { id: 'capati-dhal', name: 'Capati + Dhal', aliases: ['capati', 'chapati', 'chapatti'], cat: 'bread', group: 'Mamak', icon: 'roti', serving: '1 set · 160 g', kcal: 391, src: 'moh', ref: 'NP' },
  { id: 'thosai', name: 'Thosai', aliases: ['thosai', 'dosai', 'dosa', 'tosai'], cat: 'bread', group: 'Mamak', icon: 'roti', serving: '1 piece · 80 g', kcal: 150, src: 'moh', ref: 'MFC' },
  { id: 'murtabak', name: 'Murtabak Daging', aliases: ['murtabak', 'martabak'], cat: 'bread', group: 'Mamak', icon: 'roti', serving: '1 piece (12×12 cm) · 174 g', kcal: 358, src: 'moh', ref: 'NP' },
  { id: 'roti-bakar', name: 'Roti Bakar Kaya Butter', aliases: ['kaya toast', 'roti bakar', 'roti kaya'], cat: 'bread', group: 'Kopitiam', icon: 'toast', serving: '1 slice · 35 g', kcal: 120, src: 'moh', ref: 'NP' },

  // ---------- Sides ----------
  { id: 'telur-mata', name: 'Telur Mata (fried egg)', aliases: ['telur mata', 'fried egg', 'telur goreng', 'egg'], cat: 'snack', group: 'Malay', icon: 'egg', serving: '1 egg · 54 g', kcal: 102, src: 'moh', ref: 'IKU' },
  { id: 'ayam-goreng', name: 'Ayam Goreng (breast)', aliases: ['ayam goreng', 'fried chicken', 'ayam'], cat: 'snack', group: 'Malay', icon: 'chicken', serving: '1 piece · 127 g', kcal: 305, src: 'moh', ref: 'MFC' },
  { id: 'sate-ayam', name: 'Sate Ayam', aliases: ['satay', 'sate', 'sate ayam', 'chicken satay', 'sate madura'], cat: 'sate', group: 'Malay', icon: 'sate', serving: '10 sticks · 150 g', kcal: 365, src: 'moh', ref: 'MFC' },

  // ---------- Kuih & desserts ----------
  { id: 'karipap', name: 'Karipap (curry puff)', aliases: ['karipap', 'curry puff', 'epok epok'], cat: 'snack', group: 'Kuih', icon: 'karipap', serving: '1 piece · 40 g', kcal: 130, src: 'moh', ref: 'MFC' },
  { id: 'pisang-goreng', name: 'Pisang Goreng', aliases: ['pisang goreng', 'banana fritter', 'goreng pisang'], cat: 'snack', group: 'Kuih', icon: 'karipap', serving: '1 piece · 65 g', kcal: 130, src: 'moh', ref: 'MFC' },
  { id: 'kuih-lapis', name: 'Kuih Lapis', aliases: ['kuih lapis', 'kueh lapis', 'lapis'], cat: 'snack', group: 'Kuih', icon: 'kuih', serving: '1 piece · 87 g', kcal: 130, src: 'moh', ref: 'MFC' },
  { id: 'seri-muka', name: 'Kuih Seri Muka', aliases: ['seri muka', 'kuih seri muka'], cat: 'snack', group: 'Kuih', icon: 'kuih', serving: '1 piece · 99 g', kcal: 190, src: 'moh', ref: 'MFC' },
  { id: 'kuih-koci', name: 'Kuih Koci', aliases: ['koci', 'kuih koci'], cat: 'snack', group: 'Kuih', icon: 'kuih', serving: '1 piece · 82 g', kcal: 165, src: 'moh', ref: 'MFC' },
  { id: 'apam-balik', name: 'Apam Balik', aliases: ['apam balik', 'ban chang kuih', 'terang bulan'], cat: 'snack', group: 'Kuih', icon: 'karipap', serving: '1 piece · 115 g', kcal: 280, src: 'moh', ref: 'MFC' },
  { id: 'cendol', name: 'Cendol', aliases: ['cendol', 'chendol'], cat: 'snack', group: 'Kuih', icon: 'iced', serving: '1 glass · 200 ml', kcal: 278, src: 'moh', ref: 'NP' },

  // ---------- Indonesia ----------
  // TKPI = Tabel Komposisi Pangan Indonesia 2017 (per 100 g). Kira multiplies it by a typical portion, shown in `note`.
  { id: 'bakso', name: 'Bakso (Mie Bakso)', aliases: ['bakso', 'mie bakso', 'mi bakso', 'meatball soup', 'baso'], cat: 'main', group: 'Indonesia', icon: 'bakso', serving: '1 bowl · ~400 g', kcal: 456, src: 'tkpi', ref: 'AP0086', note: 'TKPI 114 kcal/100 g × ~400 g typical bowl' },
  { id: 'mie-ayam', name: 'Mie Ayam', aliases: ['mie ayam', 'mi ayam', 'bakmi ayam', 'chicken noodles'], cat: 'main', group: 'Indonesia', icon: 'meegor', serving: '1 bowl · ~300 g', kcal: 306, src: 'tkpi', ref: 'AP0085', note: 'TKPI 102 kcal/100 g × ~300 g typical bowl' },
  { id: 'gado-gado', name: 'Gado-gado', aliases: ['gado gado', 'gado-gado', 'gado'], cat: 'main', group: 'Indonesia', icon: 'gado', serving: '1 plate · 421 g', kcal: 660, src: 'moh', ref: 'SFC', swap: { to: null, text: 'Ask for the peanut sauce on the side' } },
  { id: 'ketoprak', name: 'Ketoprak', aliases: ['ketoprak'], cat: 'main', group: 'Indonesia', icon: 'gado', serving: '1 plate · ~300 g', kcal: 459, src: 'tkpi', ref: 'AP0060', note: 'TKPI 153 kcal/100 g × ~300 g typical plate' },
  { id: 'nasi-padang', name: 'Nasi Padang', aliases: ['nasi padang', 'padang', 'nasi rames'], cat: 'main', group: 'Indonesia', icon: 'kandar', serving: '2 scoops rice + rendang + sayur', kcal: 402, src: 'built', note: 'Nasi putih ×2 (200) + Rendang daging, 2 pieces (125) + Sayur lodeh ½ bowl (77)', swap: { to: null, text: 'Ask for less kuah (gravy) on the rice' } },
  { id: 'ayam-penyet', name: 'Ayam Penyet (with rice)', aliases: ['ayam penyet', 'penyet', 'ayam geprek', 'geprek'], cat: 'main', group: 'Indonesia', icon: 'chicken', serving: '1 set · 425 g', kcal: 862, src: 'astar', ref: 'Table 5' },
  { id: 'nasi-uduk', name: 'Nasi Uduk (rice only)', aliases: ['nasi uduk', 'uduk'], cat: 'main', group: 'Indonesia', icon: 'rice', serving: '1 plate · ~200 g', kcal: 202, src: 'tkpi', ref: 'AP0318', note: 'TKPI 101 kcal/100 g × ~200 g. Add your lauk below.' },
  { id: 'nasi-kuning', name: 'Nasi Kuning (rice only)', aliases: ['nasi kuning', 'yellow rice', 'nasi kunyit'], cat: 'main', group: 'Indonesia', icon: 'rice', serving: '1 plate · ~200 g', kcal: 278, src: 'tkpi', ref: 'AP0450', note: 'TKPI 139 kcal/100 g × ~200 g. Add your lauk below.' },
  { id: 'rawon', name: 'Rawon (soup only)', aliases: ['rawon', 'nasi rawon'], cat: 'main', group: 'Indonesia', icon: 'bakso', serving: '1 bowl · ~300 g', kcal: 180, src: 'tkpi', ref: 'FP0061', note: 'TKPI 60 kcal/100 g × ~300 g. Tap + Tambah nasi for rice.' },
  { id: 'lontong-sayur', name: 'Lontong Sayur', aliases: ['lontong sayur', 'lontong', 'lontong lodeh'], cat: 'main', group: 'Indonesia', icon: 'laksa', serving: '1 bowl · 250 g', kcal: 260, src: 'moh', ref: 'NP' },
  { id: 'bubur-ayam', name: 'Bubur Ayam', aliases: ['bubur ayam', 'bubur', 'chicken porridge'], cat: 'main', group: 'Indonesia', icon: 'rice', serving: '1 bowl · ~250 g', kcal: 483, src: 'tkpi', ref: 'AP0402', note: 'TKPI (Jakarta style, with toppings) 193 kcal/100 g × ~250 g' },
  { id: 'siomay', name: 'Siomay', aliases: ['siomay', 'somay', 'siomay bandung'], cat: 'main', group: 'Indonesia', icon: 'gado', serving: '1 plate · ~150 g', kcal: 465, src: 'tkpi', ref: 'BP0179', note: 'TKPI 310 kcal/100 g × ~150 g typical plate' },
  { id: 'pempek', name: 'Pempek Kapal Selam', aliases: ['pempek', 'empek-empek', 'empek empek', 'kapal selam'], cat: 'snack', group: 'Indonesia', icon: 'karipap', serving: '1 piece · ~150 g', kcal: 228, src: 'tkpi', ref: 'GP0079', note: 'TKPI 152 kcal/100 g × ~150 g piece' },
  { id: 'opor-ayam', name: 'Opor Ayam', aliases: ['opor', 'opor ayam'], cat: 'snack', group: 'Indonesia', icon: 'laksa', serving: '1 serving · ~100 g', kcal: 308, src: 'tkpi', ref: 'FP0456', note: 'TKPI 308 kcal/100 g × ~100 g (1 piece with kuah)' },
  { id: 'rendang', name: 'Rendang Daging', aliases: ['rendang', 'beef rendang', 'rendang sapi', 'rendang daging'], cat: 'snack', group: 'Indonesia', icon: 'rendang', serving: '2 pieces · 50 g', kcal: 125, src: 'moh', ref: 'MFC' },
  { id: 'sate-kambing', name: 'Sate Kambing', aliases: ['sate kambing', 'mutton satay', 'lamb satay', 'satay kambing'], cat: 'sate', group: 'Indonesia', icon: 'sate', serving: '10 sticks · 110 g', kcal: 250, src: 'built', note: 'Sate daging kambing, 1 stick (25) × 10' },
  { id: 'sate-daging', name: 'Sate Daging (beef)', aliases: ['sate sapi', 'beef satay', 'sate daging', 'sate lembu'], cat: 'sate', group: 'Indonesia', icon: 'sate', serving: '10 sticks · 150 g', kcal: 360, src: 'moh', ref: 'MFC' },
  { id: 'tahu-goreng', name: 'Tahu Goreng', aliases: ['tahu goreng', 'tauhu goreng', 'fried tofu', 'tahu'], cat: 'snack', group: 'Indonesia', icon: 'tofu', serving: '1 piece · 92 g', kcal: 202, src: 'moh', ref: 'SFC' },
  { id: 'tempe-mendoan', name: 'Tempe Goreng Tepung (mendoan)', aliases: ['tempe', 'tempe goreng', 'mendoan', 'tempeh', 'tempe mendoan'], cat: 'snack', group: 'Indonesia', icon: 'tofu', serving: '1 piece · 60 g', kcal: 218, src: 'moh', ref: 'NP' },
  { id: 'martabak-manis', name: 'Martabak Manis', aliases: ['martabak manis', 'martabak', 'terang bulan manis', 'kue bandung'], cat: 'snack', group: 'Indonesia', icon: 'toast', serving: '1 slice · ~80 g', kcal: 189, src: 'tkpi', ref: 'AP0273', note: 'TKPI 236 kcal/100 g × ~80 g slice' },
  { id: 'es-campur', name: 'Es Campur', aliases: ['es campur', 'es teler', 'es buah'], cat: 'snack', group: 'Indonesia', icon: 'iced', serving: '1 glass · ~300 g', kcal: 282, src: 'tkpi', ref: 'QR0025', note: 'TKPI 94 kcal/100 g × ~300 g glass' },
  { id: 'es-teh-manis', name: 'Es Teh Manis', aliases: ['es teh', 'es teh manis', 'teh manis', 'sweet iced tea', 'teh botol'], cat: 'drink', group: 'Indonesia', icon: 'tehpeng', serving: '1 glass · ~300 ml', kcal: 108, src: 'tkpi', ref: 'QR0164', note: 'TKPI sweet bottled tea 36 kcal/100 ml × ~300 ml' },
  { id: 'kopi-susu', name: 'Kopi Susu', aliases: ['kopi susu', 'es kopi susu', 'kopi susu gula aren'], cat: 'drink', group: 'Indonesia', icon: 'kopi', serving: '1 glass · ~200 ml', kcal: 142, src: 'tkpi', ref: 'QR0096', note: 'TKPI 71 kcal/100 ml × ~200 ml' },

  // ---------- Drinks ----------
  { id: 'teh-tarik', name: 'Teh Tarik', aliases: ['tt', 'teh tarik', 'teh tarik panas'], cat: 'drink', group: 'Kopitiam', icon: 'tt', serving: '1 cup · 363 g', kcal: 229, src: 'moh', ref: 'SFC', swap: { to: 'teh-susu', text: 'Order a plain teh instead of teh tarik' } },
  { id: 'teh-susu', name: 'Teh (condensed milk)', aliases: ['teh', 'teh susu', 'teh peng', 'teh ais', 'milk tea'], cat: 'drink', group: 'Kopitiam', icon: 'tehpeng', serving: '1 cup · 200 ml', kcal: 136, src: 'moh', ref: 'NP' },
  { id: 'teh-o', name: 'Teh O', aliases: ['teh o', 'teh-o', 'black tea'], cat: 'drink', group: 'Kopitiam', icon: 'tehpeng', serving: '1 cup · 200 ml', kcal: 20, src: 'moh', ref: 'NP' },
  { id: 'kopi', name: 'Kopi (condensed milk)', aliases: ['kopi', 'kopi susu', 'coffee', 'kopi peng', 'kopi ais'], cat: 'drink', group: 'Kopitiam', icon: 'kopi', serving: '1 cup · 200 ml', kcal: 100, src: 'moh', ref: 'NP', swap: { to: 'kopi-o', text: 'Try kopi O instead' } },
  { id: 'kopi-o', name: 'Kopi O (1 tsp sugar)', aliases: ['kopi o', 'kopi-o', 'black coffee'], cat: 'drink', group: 'Kopitiam', icon: 'kopi', serving: '1 cup · 200 ml', kcal: 37, src: 'moh', ref: 'NP' },
  { id: 'milo', name: 'Milo (condensed milk)', aliases: ['milo', 'milo ais', 'milo peng', 'milo panas', 'milo ice'], cat: 'drink', group: 'Kopitiam', icon: 'milo', serving: '1 cup · 200 ml', kcal: 100, src: 'moh', ref: 'NP' },
  { id: 'milo-o', name: 'Milo O', aliases: ['milo o', 'milo kosong'], cat: 'drink', group: 'Kopitiam', icon: 'milo', serving: '1 cup · 200 ml', kcal: 80, src: 'moh', ref: 'NP' },
  { id: 'sirap-bandung', name: 'Sirap Bandung', aliases: ['bandung', 'air bandung', 'sirap bandung', 'bandung ais'], cat: 'drink', group: 'Kopitiam', icon: 'iced', serving: '1 glass · 250 ml', kcal: 125, src: 'moh', ref: 'NP' },
  { id: 'sirap-limau', name: 'Sirap Limau', aliases: ['sirap limau', 'sirap ais'], cat: 'drink', group: 'Kopitiam', icon: 'iced', serving: '1 glass · 250 ml', kcal: 144, src: 'moh', ref: 'NP' },
  { id: 'air-limau', name: 'Air Limau', aliases: ['limau ais', 'air limau', 'lime juice', 'limau'], cat: 'drink', group: 'Kopitiam', icon: 'iced', serving: '1 glass · 250 ml', kcal: 31, src: 'moh', ref: 'NP' }
];

/* Portion sizes. These multiply the standard serving. */
window.KIRA_PORTIONS = {
  main: [{ label: 'Small', m: 0.75 }, { label: 'Standard', m: 1 }, { label: 'Large', m: 1.3 }],
  bread: [{ label: '1 pc', m: 1 }, { label: '2 pcs', m: 2 }, { label: '3 pcs', m: 3 }],
  snack: [{ label: '1', m: 1 }, { label: '2', m: 2 }, { label: '3', m: 3 }],
  sate: [{ label: '5 sticks', m: 0.5 }, { label: '10 sticks', m: 1 }, { label: '20 sticks', m: 2 }],
  drink: [{ label: 'Small', m: 0.75 }, { label: 'Standard', m: 1 }, { label: 'Large / ikat tepi', m: 1.5 }]
};

/*
  Modifiers. Each value says where it comes from.
  - Sweetness: HealthHub (HPB) says a kopi has ~4 tsp sugar and kopi siu dai ~1 tsp less.
    1 tsp sugar ≈ 4 g ≈ 16 kcal.
  - Kuah banjir: one extra ½ cup of curry gravy, using MOH "Kari Dhal ½ cawan" = 50 kcal.
  - Kurang minyak: about 1 tsp less cooking oil ≈ 4.5 g × 9 kcal ≈ 40 kcal (estimate).
  - Add-ons are MOH rows.
*/
window.KIRA_MODS = {
  main: { title: 'Kuah / oil', def: 1, opts: [
    { label: 'Kurang minyak', d: -40, note: '≈1 tsp less oil (estimate)' },
    { label: 'Normal', d: 0 },
    { label: 'Banjir', d: 50, note: '+½ cup curry gravy (MOH)' }
  ] },
  drink: { title: 'Sweetness', def: 2, opts: [
    { label: 'Kosong', d: -64, note: 'no sugar: −4 tsp (HealthHub)' },
    { label: 'Siu dai', d: -16, note: '−1 tsp sugar (HealthHub)' },
    { label: 'Normal', d: 0 },
    { label: 'Ga dai', d: 16, note: '+1 tsp sugar' }
  ] },
  sate: { title: 'Kuah kacang', def: 1, opts: [
    { label: 'No kuah', d: 0 },
    { label: '½ cup kuah kacang', d: 130, note: 'MOH, MFC' }
  ] }
};
window.KIRA_ADDONS = {
  main: [
    { id: 'telur', label: '+ Telur mata', d: 102 },
    { id: 'ayam', label: '+ Ayam goreng', d: 305 },
    { id: 'nasi', label: '+ Tambah nasi', d: 100 }
  ],
  bread: [{ id: 'telur', label: '+ Telur mata', d: 102 }]
};

/*
  Activities — MET values from the Compendium of Physical Activities (pacompendium.com).
  kcal per minute = MET × 3.5 × body weight (kg) ÷ 200
*/
window.KIRA_ACTS = [
  { id: 'badminton', name: 'Badminton', met: 5.5, hi: 9.0, metNote: 'social 5.5 · match play 9.0', tag: 'Indoor court', col: '#F2B632', fg: '#2A1A12' },
  { id: 'walk', name: 'Brisk walking', met: 4.3, hi: 5.0, metNote: '5.6 km/h 4.3 · 6.4 km/h 5.0', tag: 'Mall / park', col: '#E58BA3', fg: '#2A1A12' },
  { id: 'jog', name: 'Jogging', met: 7.0, hi: 9.8, metNote: 'general 7.0 · 9.7 km/h 9.8', tag: 'Outdoor', col: '#C8361D', fg: '#FBF4E4' },
  { id: 'swim', name: 'Swimming', met: 6.0, hi: 9.8, metNote: 'leisurely 6.0 · laps, vigorous 9.8', tag: 'Pool', col: '#0F6E6B', fg: '#FBF4E4' },
  { id: 'futsal', name: 'Futsal', met: 7.0, hi: 10.0, metNote: 'casual 7.0 · competitive 10.0', tag: 'Indoor court', col: '#1E6B3C', fg: '#FBF4E4' },
  { id: 'cycle', name: 'Cycling', met: 6.8, hi: 8.0, metNote: '16–19 km/h 6.8 · 19–22 km/h 8.0', tag: 'Outdoor', col: '#F2B632', fg: '#2A1A12' },
  { id: 'hiit', name: 'Home HIIT', met: 3.8, hi: 8.0, metNote: 'calisthenics moderate 3.8 · vigorous 8.0', tag: 'Home', col: '#6B4423', fg: '#FBF4E4' },
  { id: 'gym', name: 'Gym weights', met: 3.5, hi: 6.0, metNote: 'moderate 3.5 · vigorous 6.0', tag: 'Gym', col: '#2A1A12', fg: '#FBF4E4' },
  { id: 'hike', name: 'Hiking', met: 6.0, hi: 7.8, metNote: 'general 6.0 · steep 7.8', tag: 'Bukit', col: '#3E9B57', fg: '#FBF4E4' },
  { id: 'zumba', name: 'Zumba / dance', met: 5.0, hi: 7.3, metNote: 'low impact 5.0 · general aerobic 7.3', tag: 'Studio', col: '#E58BA3', fg: '#2A1A12' },
  { id: 'yoga', name: 'Yoga', met: 2.5, hi: 4.0, metNote: 'hatha 2.5 · power 4.0', tag: 'Studio', col: '#DDEFE2', fg: '#2A1A12' }
];

window.KIRA_SOURCES = {
  moh: { short: 'MOH Malaysia', long: 'Ministry of Health Malaysia, Nutrition Division — Bank Kalori (BeSS), Dec 2023', url: 'https://hq.moh.gov.my/nutrition/wp-content/uploads/2023/12/BeSS_Bank-Calorie-Bahagian-Pemakanan-1.pdf' },
  astar: { short: 'A*STAR SG study', long: 'Yeo et al. (2021), Energy Content and Nutrient Profiles of Frequently Consumed Meals in Singapore, Foods 10(7):1659 (CC BY 4.0)', url: 'https://www.mdpi.com/2304-8158/10/7/1659' },
  built: { short: 'Built from MOH', long: 'Added together from MOH Malaysia Bank Kalori rows', url: 'https://hq.moh.gov.my/nutrition/wp-content/uploads/2023/12/BeSS_Bank-Calorie-Bahagian-Pemakanan-1.pdf' },
  tkpi: { short: 'TKPI Indonesia', long: 'Tabel Komposisi Pangan Indonesia 2017 (Kementerian Kesehatan RI), via panganku.org. Values are per 100 g; Kira multiplies by a typical portion shown with each dish.', url: 'https://www.panganku.org/id-ID/semua_nutrisi' },
  compendium: { short: 'Compendium', long: 'Compendium of Physical Activities (Herrmann et al., 2024 update)', url: 'https://pacompendium.com/' },
  healthhub: { short: 'HealthHub', long: 'HealthHub (HPB Singapore) — how to order healthier drinks', url: 'https://www.healthhub.sg/live-healthy/1829/yum-seng-how-to-order-healthier-drinks' }
};
