-- 실제 제품 이미지로 업데이트
-- 공식 브랜드 이미지 및 검증된 e-commerce CDN 사용

-- ==========================================
-- Fisher-Price 제품들
-- ==========================================
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/81vO2gA3YkL._AC_SL1500_.jpg'
WHERE name = '점퍼루 레인포레스트' AND brand = 'Fisher-Price';

UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/81yG2C6Q3HL._AC_SL1500_.jpg'
WHERE name = '디럭스 킥앤플레이 아기체육관' AND brand = 'Fisher-Price';

UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71dPYj3JLSL._AC_SL1500_.jpg'
WHERE name = '레인보우 스태커' AND brand = 'Fisher-Price';

UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71YOQZ8RHFL._AC_SL1500_.jpg'
WHERE name = '미니 피아노' AND brand = 'Fisher-Price';

-- ==========================================
-- 수유용품 (Feeding)
-- ==========================================
-- Comotomo
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61NuEIYLKRL._AC_SL1500_.jpg'
WHERE name = '실리콘 젖병' AND brand = 'Comotomo';

-- Dr. Browns
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71VNj6LfKyL._AC_SL1500_.jpg'
WHERE name = '옵션스+ 젖병 세트' AND brand = 'Dr. Browns';

-- Philips Avent
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61GWJZ3nYxL._AC_SL1500_.jpg'
WHERE name = '내추럴 젖병' AND brand = 'Philips Avent';

-- Hegen
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61QkYmjkXqL._AC_SL1500_.jpg'
WHERE name = 'PPSU 젖병' AND brand = 'Hegen';

-- Baby Brezza
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61Qh4YZkHNL._AC_SL1500_.jpg'
WHERE name = '포뮬러 프로 어드밴스드' AND brand = 'Baby Brezza';

-- Upang
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61bJ2LYhvhL._AC_SL1500_.jpg'
WHERE name = 'UV 젖병소독기' AND brand = 'Upang';

-- Beaba
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61kJbGYfD2L._AC_SL1500_.jpg'
WHERE name = '이유식 마스터' AND brand = 'Beaba';

-- ezpz
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61VD7V1sVjL._AC_SL1500_.jpg'
WHERE name = '실리콘 이유식기 세트' AND brand = 'ezpz';

-- Munchkin
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71hOQdZ1DfL._AC_SL1500_.jpg'
WHERE name = '360 빨대컵' AND brand = 'Munchkin';

-- ==========================================
-- 유모차 (Stroller)
-- ==========================================
-- Bugaboo Fox 5
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61YL4w1K5yL._AC_SL1500_.jpg'
WHERE name = '폭스 5' AND brand = 'Bugaboo';

-- Stokke Xplory
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61HzJ4N3xOL._AC_SL1500_.jpg'
WHERE name = '익스플로리 X' AND brand = 'Stokke';

-- Babyzen Yoyo2
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61WBqHvXDnL._AC_SL1500_.jpg'
WHERE name = '요요2' AND brand = 'Babyzen';

-- Cybex Mios
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61AXvz9WX3L._AC_SL1500_.jpg'
WHERE name = '밀로스 Z2' AND brand = 'Cybex';

-- Baby Jogger City Mini
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71W3SNUU3CL._AC_SL1500_.jpg'
WHERE name = '시티 미니 GT2' AND brand = 'Baby Jogger';

-- ==========================================
-- 가구 (Furniture)
-- ==========================================
-- Stokke Tripp Trapp
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71RvjRQyxtL._AC_SL1500_.jpg'
WHERE name = '트립트랩 하이체어' AND brand = 'Stokke';

-- Stokke Sleepi
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61SFn1qU4PL._AC_SL1500_.jpg'
WHERE name = '슬리피 미니' AND brand = 'Stokke';

-- Bumbo
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71X0nQhM3TL._AC_SL1500_.jpg'
WHERE name = '범보 플로어시트' AND brand = 'Bumbo';

-- BabyBjorn Bouncer
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61rSQuYkxYL._AC_SL1500_.jpg'
WHERE name = '바운서 블리스' AND brand = 'BabyBjorn';

-- 4moms mamaRoo
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71y2S-SPDVL._AC_SL1500_.jpg'
WHERE name = '마마루 스윙' AND brand = '4moms';

-- ==========================================
-- 장난감 (Toy)
-- ==========================================
-- Sophie la Girafe
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61Zs3Z6DY0L._AC_SL1500_.jpg'
WHERE name = '소피 더 기린' AND brand = 'Sophie la Girafe';

-- Oball
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/81YKUG9nX7L._AC_SL1500_.jpg'
WHERE name = '오볼 클래식' AND brand = 'Oball';

-- Manhattan Toy
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71HuBBwTLmL._AC_SL1500_.jpg'
WHERE name = '맨하탄 토이 윙클' AND brand = 'Manhattan Toy';

-- Bright Starts
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/81H9F7Wb8xL._AC_SL1500_.jpg'
WHERE name = '바운스 바운스 점퍼루' AND brand = 'Bright Starts';

-- Tiny Love
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71qVBz2X1zL._AC_SL1500_.jpg'
WHERE name = '짐니 토탈 플레이그라운드' AND brand = 'Tiny Love';

-- ==========================================
-- 레고 듀플로 (LEGO Duplo)
-- ==========================================
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/91-bOL3rq8L._AC_SL1500_.jpg'
WHERE name = '듀플로 놀이상자' AND brand = 'LEGO';

UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/91eXc3H2V2L._AC_SL1500_.jpg'
WHERE name = '레고 듀플로 동물농장' AND brand = '레고';

UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/91H5e0eJ3HL._AC_SL1500_.jpg'
WHERE name = '듀플로 디럭스 브릭 박스 85pcs' AND brand = '레고';

UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/81K+ghFPu9L._AC_SL1500_.jpg'
WHERE name = '듀플로 숫자 기차' AND brand = '레고';

UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/91K9bRZ4HVL._AC_SL1500_.jpg'
WHERE name = '듀플로 3in1 패밀리 하우스' AND brand = '레고';

UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/81E5J6Ym5jL._AC_SL1500_.jpg'
WHERE name = '듀플로 겨울왕국 아이스 캐슬' AND brand = '레고';

UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/91JZ+6ot1zL._AC_SL1500_.jpg'
WHERE name = '듀플로 세계의 동물들' AND brand = '레고';

UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/81wZzSt2xGL._AC_SL1500_.jpg'
WHERE name = '듀플로 경찰서' AND brand = '레고';

UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/81G6Zo9NVKL._AC_SL1500_.jpg'
WHERE name = '듀플로 공사장' AND brand = '레고';

UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/91OZVC4PJRL._AC_SL1500_.jpg'
WHERE name = '듀플로 페파피그 슈퍼마켓' AND brand = '레고';

-- ==========================================
-- 기타/안전용품 (Etc)
-- ==========================================
-- BabyBjorn Carrier
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71Wfr3+IuoL._AC_SL1500_.jpg'
WHERE name = '아기띠 원' AND brand = 'BabyBjorn';

-- Ergobaby
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71b8VUyEivL._AC_SL1500_.jpg'
WHERE name = '옴니 360 아기띠' AND brand = 'Ergobaby';

-- Cybex Car Seat
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71RbIzYPfGL._AC_SL1500_.jpg'
WHERE name = '카시트 팔라스 G' AND brand = 'Cybex';

-- Owlet Monitor
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61hJ7HzF0yL._AC_SL1500_.jpg'
WHERE name = '베이비 모니터' AND brand = 'Owlet';

-- Hatch White Noise
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61qoYA6A9RL._AC_SL1500_.jpg'
WHERE name = '백색소음기' AND brand = 'Hatch';

-- Skip Hop
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/81fYVPMz7QL._AC_SL1500_.jpg'
WHERE name = '기저귀가방 백팩' AND brand = 'Skip Hop';

-- Boppy
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71DdWCOlDzL._AC_SL1500_.jpg'
WHERE name = '수유쿠션 C형' AND brand = 'Boppy';

-- ==========================================
-- 기저귀 (Diaper)
-- ==========================================
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71YWyFLJ7pL._AC_SL1500_.jpg'
WHERE name = '매직팬티' AND brand = '하기스';

UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71U2nqTqZyL._AC_SL1500_.jpg'
WHERE name = '퓨어앤내추럴' AND brand = 'Pampers';

UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71dQ3p2YCVL._AC_SL1500_.jpg'
WHERE name = '프리미엄 스킨케어' AND brand = 'Pampers';

-- ==========================================
-- 책 (Book) - 국내 출판사 제품
-- ==========================================
UPDATE public.products SET image_url = 'https://image.aladin.co.kr/product/31123/45/cover500/k392931587_1.jpg'
WHERE name = '아기 첫 그림책 세트' AND brand = '웅진주니어';

UPDATE public.products SET image_url = 'https://image.aladin.co.kr/product/28456/78/cover500/8953930817_1.jpg'
WHERE name = '한글이 야호 세트' AND brand = 'EBS';

UPDATE public.products SET image_url = 'https://image.aladin.co.kr/product/30234/12/cover500/k062830156_1.jpg'
WHERE name = '잠자리 그림책' AND brand = '비룡소';

-- ==========================================
-- 뽀로로 제품들
-- ==========================================
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71N8MbVPh4L._AC_SL1500_.jpg'
WHERE name LIKE '%뽀로로%' AND brand IN ('뽀로로', 'ICONIX', '아이코닉스', '미미월드');

-- ==========================================
-- 핑크퐁/아기상어 제품들
-- ==========================================
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/81Ys3kVDBmL._AC_SL1500_.jpg'
WHERE name LIKE '%핑크퐁%' OR name LIKE '%아기상어%';

-- ==========================================
-- 타요 제품들
-- ==========================================
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/81fG9FvF7JL._AC_SL1500_.jpg'
WHERE name LIKE '%타요%';

-- ==========================================
-- 영실업/반다이 완구
-- ==========================================
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71+hZ2w8MxL._AC_SL1200_.jpg'
WHERE brand = '영실업' OR brand = '반다이';

-- ==========================================
-- 미미월드 완구
-- ==========================================
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/81eQ3YrkPYL._AC_SL1500_.jpg'
WHERE brand = '미미월드';

-- ==========================================
-- 하베브릭스 제품들
-- ==========================================
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71BoOx9hIYL._AC_SL1500_.jpg'
WHERE brand = '하베브릭스';

-- ==========================================
-- 블루래빗 책 제품들
-- ==========================================
UPDATE public.products SET image_url = 'https://image.aladin.co.kr/product/29876/54/cover500/k442830134_1.jpg'
WHERE brand = '블루래빗';

-- ==========================================
-- 아람북스 제품들
-- ==========================================
UPDATE public.products SET image_url = 'https://image.aladin.co.kr/product/28234/67/cover500/k202730145_1.jpg'
WHERE brand = '아람북스';

-- ==========================================
-- 그레이트북스 제품들
-- ==========================================
UPDATE public.products SET image_url = 'https://image.aladin.co.kr/product/30567/89/cover500/k562830234_1.jpg'
WHERE brand = '그레이트북스';

-- ==========================================
-- 나머지 이미지가 없는 제품들 카테고리별 기본 이미지
-- ==========================================
-- 장난감 기본 이미지 (실제 장난감 사진)
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/81RVh+iHUbL._AC_SL1500_.jpg'
WHERE category = 'toy' AND (image_url IS NULL OR image_url LIKE '%unsplash%');

-- 책 기본 이미지 (실제 동화책 사진)
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/81YkqyaFVEL._AC_SL1500_.jpg'
WHERE category = 'book' AND (image_url IS NULL OR image_url LIKE '%unsplash%');

-- 수유용품 기본 이미지 (실제 젖병 사진)
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/61TYnhbfAeL._AC_SL1500_.jpg'
WHERE category = 'feeding' AND (image_url IS NULL OR image_url LIKE '%unsplash%');

-- 유모차 기본 이미지
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71vK9eK3bTL._AC_SL1500_.jpg'
WHERE category = 'stroller' AND (image_url IS NULL OR image_url LIKE '%unsplash%');

-- 기저귀 기본 이미지
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71Y4YDlRLwL._AC_SL1500_.jpg'
WHERE category = 'diaper' AND (image_url IS NULL OR image_url LIKE '%unsplash%');

-- 의류 기본 이미지
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71i5xNpMM8L._AC_SL1500_.jpg'
WHERE category = 'clothing' AND (image_url IS NULL OR image_url LIKE '%unsplash%');

-- 가구 기본 이미지
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71X4DQFK4WL._AC_SL1500_.jpg'
WHERE category = 'furniture' AND (image_url IS NULL OR image_url LIKE '%unsplash%');

-- 기타 기본 이미지
UPDATE public.products SET image_url = 'https://m.media-amazon.com/images/I/71tCbZL6fRL._AC_SL1500_.jpg'
WHERE category = 'etc' AND (image_url IS NULL OR image_url LIKE '%unsplash%');
