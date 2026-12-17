// =====================================================================
// TEST LABEL DATA — MADE UP, FOR TESTING ONLY. NOT FROM ANY PACK LABEL.
//
// Plausible ingredients, allergens, nutrition and shelf life so every
// product page can be tested end to end. Every value shows a "Test data"
// tag on the site. Listed in docs/test-label-data.md.
//
// Real label details entered in the ops app (Admin → Products) always win.
// Before launch: set TEST_LABELS to false (or delete this file's use in
// products.ts) and enter the real values from the printed packs.
// =====================================================================
export const TEST_LABELS = true;

/**
 * LAUNCH SWITCH: build with VITE_HIDE_TEST_DATA=1 (GitHub repository variable) to hide every made-up label value
 * and every stock product photo (test-… images). Pages then say "Details coming soon" and show the product's
 * illustration instead. Real details entered in the ops app still show. Off unless the variable is set to 1.
 */
export const HIDE_TEST_DATA = import.meta.env.VITE_HIDE_TEST_DATA === '1';
export const isTestImage = (id: string) => id.startsWith('test-');

/** kcal, protein, carbohydrate, total sugars, added sugars, fibre, fat, saturated fat, trans fat, cholesterol (mg), sodium (mg) — per 100 g */
export type N = [number, number, number, number, number, number, number, number, number, number, number];

export interface TestLabel { ingredients: string; allergens: string; diet: 'veg' | 'vegan'; shelfLifeDays: number; n: N }

const COOKIE_ALLERGENS = 'Contains wheat (gluten) and milk. May contain nuts, peanuts and soy.';
const NUT_ALLERGENS = 'Contains tree nuts. May contain peanuts, sesame and gluten.';
const PANTRY_MAY = 'Packed in a facility that also handles wheat, peanuts, sesame and tree nuts.';

export const testLabels: Record<string, TestLabel> = {
  'Classic Chocolate Chip': { ingredients: 'Refined wheat flour, butter, brown sugar, dark chocolate chips (sugar, cocoa solids, cocoa butter, emulsifier (soy lecithin)), sugar, milk solids, raising agent (sodium bicarbonate), vanilla, salt.', allergens: COOKIE_ALLERGENS, diet: 'veg', shelfLifeDays: 60, n: [492, 5.8, 63, 32, 30, 2.1, 24, 14, 0, 38, 290] },
  'Mocha Me Happy': { ingredients: 'Refined wheat flour, butter, sugar, dark chocolate (sugar, cocoa solids, cocoa butter, emulsifier (soy lecithin)), cocoa powder, coffee (2%), milk solids, raising agent (sodium bicarbonate), salt.', allergens: COOKIE_ALLERGENS, diet: 'veg', shelfLifeDays: 60, n: [486, 6.2, 61, 30, 28, 3.4, 24, 14, 0, 36, 270] },
  'Red Velvet Melt': { ingredients: 'Refined wheat flour, butter, sugar, white chocolate chips (sugar, cocoa butter, milk solids, emulsifier (soy lecithin)), cocoa powder, milk solids, beetroot powder (for colour), raising agent (sodium bicarbonate), vanilla, salt.', allergens: COOKIE_ALLERGENS, diet: 'veg', shelfLifeDays: 60, n: [488, 5.5, 64, 34, 32, 1.6, 23, 14, 0, 35, 260] },
  'Nutella Brownie Bliss': { ingredients: 'Hazelnut cocoa spread (sugar, palm oil, hazelnuts 13%, skimmed milk powder, cocoa, emulsifier (soy lecithin), vanillin), refined wheat flour, butter, brown sugar, dark chocolate, cocoa powder, raising agent (sodium bicarbonate), salt.', allergens: 'Contains wheat (gluten), milk, hazelnuts and soy. May contain other nuts and peanuts.', diet: 'veg', shelfLifeDays: 45, n: [505, 6.4, 60, 36, 34, 2.8, 26, 13, 0, 30, 220] },
  'Carrot Crème Melt': { ingredients: 'Refined wheat flour, butter, brown sugar, carrot (10%), white chocolate (sugar, cocoa butter, milk solids, emulsifier (soy lecithin)), milk solids, cinnamon, nutmeg, raising agent (sodium bicarbonate), salt.', allergens: COOKIE_ALLERGENS, diet: 'veg', shelfLifeDays: 30, n: [468, 5.2, 62, 31, 29, 2.0, 22, 13, 0, 34, 240] },
  'Biscoff Indulgence': { ingredients: 'Refined wheat flour, butter, Biscoff spread (12%) (caramelised biscuits (wheat flour, sugar, vegetable oils, candy sugar syrup, raising agent, soy flour, salt, cinnamon), rapeseed oil, sugar, emulsifier (soy lecithin)), brown sugar, Biscoff biscuit pieces, milk solids, raising agent (sodium bicarbonate), salt.', allergens: COOKIE_ALLERGENS, diet: 'veg', shelfLifeDays: 60, n: [498, 5.0, 64, 33, 31, 1.5, 25, 13, 0, 32, 310] },
  'Berry Nutty About Pista': { ingredients: 'Refined wheat flour, butter, sugar, pistachios (10%), dried cranberries (8%) (cranberries, sugar, sunflower oil), white chocolate (sugar, cocoa butter, milk solids, emulsifier (soy lecithin)), milk solids, raising agent (sodium bicarbonate), cardamom, salt.', allergens: 'Contains wheat (gluten), milk, pistachios and soy. May contain other nuts and peanuts.', diet: 'veg', shelfLifeDays: 60, n: [484, 7.1, 59, 28, 26, 2.9, 24, 12, 0, 33, 230] },
  'Oreo Cookies n Cream': { ingredients: 'Refined wheat flour, butter, brown sugar, chocolate sandwich biscuit pieces (15%) (wheat flour, sugar, palm oil, cocoa, raising agents, salt, emulsifier (soy lecithin), vanillin), white chocolate (sugar, cocoa butter, milk solids, emulsifier (soy lecithin)), sugar, milk solids, raising agent (sodium bicarbonate), vanilla, salt.', allergens: COOKIE_ALLERGENS, diet: 'veg', shelfLifeDays: 60, n: [494, 5.4, 64, 33, 31, 1.8, 24, 14, 0, 34, 300] },
  'Assorted Cookie Gift Box': { ingredients: 'Assorted eggless cookies: Red Velvet Melt, Classic Chocolate Chip and Triple Choco Bliss. Refined wheat flour, butter, sugar, brown sugar, dark and white chocolate (sugar, cocoa solids, cocoa butter, milk solids, emulsifier (soy lecithin)), cocoa powder, milk solids, beetroot powder (for colour), raising agent (sodium bicarbonate), vanilla, salt.', allergens: COOKIE_ALLERGENS, diet: 'veg', shelfLifeDays: 45, n: [492, 5.7, 63, 33, 31, 2.2, 24, 14, 0, 35, 270] },
  'Jowar Jeera Delight (8 nos.)': { ingredients: 'Jowar (sorghum) flour (45%), whole wheat flour, butter, sugar, cumin seeds (2%), milk solids, raising agent (sodium bicarbonate), salt, ajwain.', allergens: 'Contains wheat (gluten) and milk. May contain nuts and sesame.', diet: 'veg', shelfLifeDays: 90, n: [468, 8.1, 63, 14, 12, 5.2, 20, 11, 0, 26, 380] },

  'Fruit & Nut Muesli': { ingredients: 'Rolled oats (40%), corn flakes (corn, sugar, salt), almonds (8%), raisins (7%), cashews (5%), pumpkin seeds, dried cranberries (cranberries, sugar, sunflower oil), honey, wheat flakes.', allergens: 'Contains oats and wheat (gluten), almonds and cashews. May contain peanuts, milk and sesame.', diet: 'veg', shelfLifeDays: 180, n: [402, 10.8, 63, 17, 9, 8.2, 12, 2.1, 0, 0, 95] },
  'Nutty Mango Millets & Nuts Muesli': { ingredients: 'Millet flakes (jowar, ragi, bajra) (38%), rolled oats, puffed amaranth, almonds (7%), cashews (5%), dried mango pieces (6%) (mango, sugar), pumpkin seeds, jaggery, natural mango flavour.', allergens: 'Contains oats (gluten), almonds and cashews. May contain peanuts, milk and sesame.', diet: 'vegan', shelfLifeDays: 180, n: [398, 10.2, 64, 16, 8, 8.6, 11, 1.9, 0, 0, 60] },
  'Nutty Orange Millets & Nuts Muesli': { ingredients: 'Millet flakes (jowar, ragi, bajra) (38%), rolled oats, puffed amaranth, almonds (7%), cashews (5%), candied orange peel (5%) (orange peel, sugar), pumpkin seeds, jaggery, natural orange flavour.', allergens: 'Contains oats (gluten), almonds and cashews. May contain peanuts, milk and sesame.', diet: 'vegan', shelfLifeDays: 180, n: [396, 10.1, 64, 15, 8, 8.8, 11, 1.9, 0, 0, 60] },
  'Crunchy Strawberry Millets & Nuts Muesli': { ingredients: 'Millet flakes (jowar, ragi, bajra) (36%), corn flakes, rolled oats, almonds (6%), cashews (5%), freeze-dried strawberry (4%), strawberry-flavoured cereal bites (rice flour, sugar, beetroot powder), pumpkin seeds, jaggery, natural strawberry flavour.', allergens: 'Contains oats (gluten), almonds and cashews. May contain peanuts, milk and sesame.', diet: 'vegan', shelfLifeDays: 180, n: [404, 9.6, 66, 18, 10, 7.9, 11, 1.8, 0, 0, 70] },

  'Peri Peri Veggie Chips': { ingredients: 'Sweet potato, beetroot, tapioca, carrot, sunflower oil, peri peri seasoning (6%) (chilli, garlic, onion, paprika, salt, sugar, citric acid, oregano).', allergens: 'May contain milk, gluten and sesame.', diet: 'vegan', shelfLifeDays: 120, n: [518, 4.6, 56, 9, 2, 9.4, 30, 3.6, 0, 0, 640] },
  'Pudina Millet Crunch': { ingredients: 'Jowar (sorghum) flour, ragi flour, bajra flour, chana dal flour, rice bran oil, mint (pudina) powder (3%), salt, dry mango powder, black salt, cumin, green chilli powder.', allergens: 'May contain wheat (gluten), peanuts and sesame.', diet: 'vegan', shelfLifeDays: 120, n: [476, 9.4, 59, 3, 1, 6.8, 22, 4.1, 0, 0, 720] },
  'Salted Nuts & Bean Crunch': { ingredients: 'Peanuts (30%), roasted green peas, almonds (12%), cashews (10%), roasted chana, moong dal, rice bran oil, salt.', allergens: 'Contains peanuts, almonds and cashews. May contain sesame and gluten.', diet: 'vegan', shelfLifeDays: 150, n: [528, 21, 29, 4, 0, 9.1, 36, 5.2, 0, 0, 480] },
  'Peri Peri Trail Mix': { ingredients: 'Almonds (20%), cashews (18%), peanuts, pumpkin seeds, sunflower seeds, raisins, roasted chana, rice bran oil, peri peri seasoning (4%) (chilli, garlic, onion, paprika, salt, sugar, citric acid).', allergens: NUT_ALLERGENS, diet: 'vegan', shelfLifeDays: 150, n: [534, 18, 31, 10, 3, 7.6, 38, 5.4, 0, 0, 520] },
  'Masala Protein Bean Mix': { ingredients: 'Roasted chana (40%), roasted soybeans (25%), roasted green peas, moong dal, rice bran oil, masala (chilli, coriander, cumin, dry mango powder, black salt, turmeric, salt).', allergens: 'Contains soy. May contain peanuts, gluten and sesame.', diet: 'vegan', shelfLifeDays: 150, n: [432, 23, 46, 4, 1, 13, 16, 2.6, 0, 0, 610] },

  'Multigrain Superseed Atta (MGA)': { ingredients: 'Whole wheat (60%), jowar, bajra, ragi, oats, soybean, chana, flaxseed (2%), chia seeds (1%), pumpkin seeds (1%).', allergens: `Contains wheat and oats (gluten) and soy. ${PANTRY_MAY}`, diet: 'vegan', shelfLifeDays: 120, n: [362, 13.4, 65, 1.6, 0, 11.2, 5.2, 0.9, 0, 0, 9] },
  'Gluten Free Superseed Atta': { ingredients: 'Jowar (35%), ragi (20%), bajra (15%), rice flour, chana dal, flaxseed (4%), chia seeds (2%), pumpkin seeds (2%), psyllium husk.', allergens: `Made without gluten-containing grains. ${PANTRY_MAY}`, diet: 'vegan', shelfLifeDays: 120, n: [378, 10.9, 66, 1.3, 0, 10.4, 7.6, 1.1, 0, 0, 12] },
  'Ragi Flour (Finger Millet)': { ingredients: 'Ragi (finger millet) (100%).', allergens: PANTRY_MAY, diet: 'vegan', shelfLifeDays: 120, n: [328, 7.3, 72, 0.6, 0, 11.5, 1.3, 0.3, 0, 0, 11] },
  'Bajra Flour (Pearl Millet)': { ingredients: 'Bajra (pearl millet) (100%).', allergens: PANTRY_MAY, diet: 'vegan', shelfLifeDays: 60, n: [361, 11.6, 67, 1.0, 0, 11.3, 5.0, 1.0, 0, 0, 10] },
  'White Jowar Flour (Sorghum)': { ingredients: 'Jowar (sorghum) (100%).', allergens: PANTRY_MAY, diet: 'vegan', shelfLifeDays: 120, n: [349, 10.4, 72.6, 1.5, 0, 9.7, 1.9, 0.3, 0, 0, 7] },
  'Whole-Chilka Sattu (Roasted Gram Flour)': { ingredients: 'Roasted Bengal gram (chana) (100%).', allergens: PANTRY_MAY, diet: 'vegan', shelfLifeDays: 120, n: [406, 22, 65, 2.0, 0, 18, 5.3, 0.7, 0, 0, 25] },

  'HP MultiMillet Instant Dosa Mix': { ingredients: 'Jowar flour, ragi flour, bajra flour, rice flour, urad dal flour (15%), fenugreek, salt, raising agent (sodium bicarbonate), cumin.', allergens: PANTRY_MAY, diet: 'vegan', shelfLifeDays: 120, n: [348, 11.2, 69, 1.4, 0, 8.1, 2.6, 0.5, 0, 0, 880] },
  'HP Multigrain Instant Dosa Mix': { ingredients: 'Rice flour, urad dal flour (18%), whole wheat flour, jowar flour, oats flour, chana dal flour, fenugreek, salt, raising agent (sodium bicarbonate).', allergens: `Contains wheat and oats (gluten). ${PANTRY_MAY}`, diet: 'vegan', shelfLifeDays: 120, n: [352, 12.4, 68, 1.6, 0, 6.9, 2.9, 0.6, 0, 0, 900] },
  'HP Instant Pesarattu Dosa Mix': { ingredients: 'Whole green gram (moong) flour (65%), rice flour, ginger powder, green chilli powder, cumin, salt, raising agent (sodium bicarbonate).', allergens: PANTRY_MAY, diet: 'vegan', shelfLifeDays: 120, n: [341, 21.6, 58, 2.1, 0, 12.3, 2.0, 0.4, 0, 0, 850] },
  'Signature Instant Peanut Putana Chutney': { ingredients: 'Roasted peanuts (45%), roasted gram (putana) dal (30%), dry red chilli, garlic, tamarind, curry leaves, salt, jaggery, rice bran oil.', allergens: 'Contains peanuts. May contain sesame and tree nuts.', diet: 'vegan', shelfLifeDays: 120, n: [522, 24, 30, 5, 2, 10.2, 34, 5.6, 0, 0, 1380] },
};
