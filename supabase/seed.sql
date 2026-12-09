-- The opening menu: six dishes. Run schema.sql first.
-- Safe to run again: a dish whose name is already in the table is skipped, never duplicated.

insert into public.menu_items (name, description, price, category, available, image, sort_order)
select dish.name, dish.description, dish.price, dish.category, true, dish.image, dish.sort_order
from (
  values
    ('סביח קלאסי', 'פיתה עם חציל מטוגן, ביצה חומה, תפוח אדמה, טחינה, סלט קצוץ ועמבה.', 32, 'סביחים', '/dishes/sabich-classic.webp', 1),
    ('סביח בצלחת', 'כל מה שיש בסביח הקלאסי, על צלחת, עם פיתה בצד.', 38, 'סביחים', '/dishes/sabich-plate.webp', 2),
    ('חצי מנה', 'חצי פיתה עם המילוי של הסביח הקלאסי.', 22, 'סביחים', '/dishes/sabich-half.webp', 3),
    ('עמבה בצד', 'כוסית עמבה ליד המנה.', 4, 'תוספות', '/dishes/amba-side.webp', 4),
    ('ביצה חומה', 'ביצה חומה שלמה, מבושלת כל הלילה.', 6, 'תוספות', '/dishes/brown-egg.webp', 5),
    ('לימונענע', 'לימון סחוט, נענע וקרח גרוס.', 12, 'שתייה', '/dishes/limonana.webp', 6)
) as dish (name, description, price, category, image, sort_order)
where not exists (
  select 1 from public.menu_items existing where existing.name = dish.name
);
