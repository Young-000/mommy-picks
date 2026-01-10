-- 상품 이미지 URL 업데이트
-- Fisher-Price 제품들
UPDATE public.products SET image_url = 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400' WHERE brand = 'Fisher-Price' AND category = 'toy';

-- 젖병/수유용품 이미지
UPDATE public.products SET image_url = 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400' WHERE category = 'feeding' AND image_url IS NULL;

-- 유모차 이미지
UPDATE public.products SET image_url = 'https://images.unsplash.com/photo-1590604580288-a127c1e27a72?w=400' WHERE category = 'stroller' AND image_url IS NULL;

-- 기저귀 이미지
UPDATE public.products SET image_url = 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400' WHERE category = 'diaper' AND image_url IS NULL;

-- 책 이미지
UPDATE public.products SET image_url = 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400' WHERE category = 'book' AND image_url IS NULL;

-- 의류 이미지
UPDATE public.products SET image_url = 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400' WHERE category = 'clothing' AND image_url IS NULL;

-- 가구 이미지
UPDATE public.products SET image_url = 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400' WHERE category = 'furniture' AND image_url IS NULL;

-- 기타 이미지
UPDATE public.products SET image_url = 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400' WHERE category = 'etc' AND image_url IS NULL;

-- 특정 인기 상품들 개별 이미지 설정
-- 스토케 트립트랩
UPDATE public.products SET image_url = 'https://www.stokke.com/media/catalog/product/t/r/tripp-trapp-chair-warm-red_1.png' WHERE name = '트립트랩 하이체어' AND brand = 'Stokke';

-- 부가부 폭스5
UPDATE public.products SET image_url = 'https://cdn.shopify.com/s/files/1/0550/7223/8757/products/bugaboo-fox-5-pram.png' WHERE name = '폭스 5' AND brand = 'Bugaboo';

-- 소피 더 기린 (공식 이미지)
UPDATE public.products SET image_url = 'https://sophielagirafe.fr/wp-content/uploads/2023/01/sophie-la-girafe-original.png' WHERE name = '소피 더 기린';

-- 에르고베이비
UPDATE public.products SET image_url = 'https://ergobaby.com/media/catalog/product/o/m/omni360_pearl_grey_1.png' WHERE name = '옴니 360 아기띠' AND brand = 'Ergobaby';

-- 베이비젠 요요2
UPDATE public.products SET image_url = 'https://www.babyzen.com/media/catalog/product/y/o/yoyo2-stroller-black.png' WHERE name = '요요2' AND brand = 'Babyzen';
