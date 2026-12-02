-- =============================================================================
-- MAMMOTH Cream of Rice (Hazelnut Praline Tart, 1 kg)
-- Checkout resolves every cart line against the `variants` table (orderService
-- createDraftOrder), so the storefront product in src/data/products.js needs a
-- matching row here or "Add to cart" cannot complete an order.
-- Safe to re-run: existing rows are left untouched.
--
-- Before running: confirm price / compare_at below (incl. the pack-of-2 and pack-of-3 deals), and set stock_qty to the
-- real units on hand (the column default of 999 is a placeholder).
-- =============================================================================

INSERT INTO products (id, slug, name, subtitle, tagline, image, gallery, category, category_label, tier, accent, bottle_type, badge, description, mckinsey, pdp)
VALUES (
  'mammoth-cream-of-rice', 'mammoth-cream-of-rice',
  'MAMMOTH', 'Cream of Rice · Hazelnut Praline Tart',
  '22 g fast carbs · 0 g added sugar',
  '/products/mammoth/12-front-gradient.jpg',
  ARRAY[
    '/products/mammoth/12-front-gradient.jpg',
    '/products/mammoth/14-pouring.jpg',
    '/products/mammoth/23-breakdown-square.jpg',
    '/products/mammoth/24-why-it-works.jpg',
    '/products/mammoth/15-premium-hero.jpg',
    '/products/mammoth/16-floating.jpg',
    '/products/mammoth/17-how-to-prepare.jpg',
    '/products/mammoth/18-benefits.jpg',
    '/products/mammoth/19-nutrition.jpg',
    '/products/mammoth/20-back.jpg'
  ],
  'fuel', 'Fuel', 'PERFORMANCE',
  'from-amber-light to-rust', 'pouch', 'New',
  'Instant cream of rice in hazelnut praline tart flavour. 22 g fast-digesting carbs per serve, zero added sugar. 1 kg, 33 servings.',
  '{"who":"Breakfast and training days","pain":"Quick, easy-to-digest carbs before or after training","proof":"22 g carbohydrates per serve, 0 g added sugar","protocol":"1 scoop (30 g) in hot water or milk","partner":"Hydra Muscle"}',
  '{"heroClaim":"Pre-cooked, finely milled rice that turns into a creamy bowl in minutes. 22 g fast-digesting carbs per serve, zero added sugar, and the taste of a hazelnut praline tart.","metrics":[{"label":"Carbs per serve","value":"22 g"},{"label":"Added sugar","value":"0 g"},{"label":"Servings","value":"33"},{"label":"Ready in","value":"60 sec"},{"label":"Gluten","value":"Free"}],"stackWith":["hydra-muscle","trex-liquid"]}'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO variants (id, product_id, label, sub, price, compare_at, save_label)
VALUES
  ('mammoth-1kg', 'mammoth-cream-of-rice', '1 kg pouch', '33 servings · hazelnut praline tart', 1599, 1800, 'Save ₹201'),
  -- Bundle deal prices are proposed, confirm before running.
  ('mammoth-2pk', 'mammoth-cream-of-rice', 'Pack of 2',  '2 kg · 66 servings', 2999, 3600, 'Save ₹601'),
  ('mammoth-3pk', 'mammoth-cream-of-rice', 'Pack of 3',  '3 kg · 99 servings', 4299, 5400, 'Save ₹1,101')
ON CONFLICT (id) DO NOTHING;
