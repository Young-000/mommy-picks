-- 영유아 그림책 및 전집 데이터 추가
INSERT INTO public.products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
-- 베스트셀러 그림책
('달님 안녕', '한림출판사', 'book', 0, 24, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('사과가 쿵!', '보림', 'book', 0, 36, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('구름빵', '한솔수북', 'book', 24, 72, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('손이 나왔네', '보림', 'book', 0, 24, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('누구야 누구', '보림', 'book', 0, 24, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('엄마랑 뽀뽀', '보물창고', 'book', 0, 36, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('아빠한테 찰딱', '보물창고', 'book', 0, 36, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('사랑해 사랑해 사랑해', '보물창고', 'book', 0, 48, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('누가 내 머리에 똥 쌌어?', '사계절', 'book', 24, 72, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('강아지똥', '길벗어린이', 'book', 36, 84, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('두드려 보아요', '비룡소', 'book', 0, 36, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('기차 ㄱㄴㄷ', '비룡소', 'book', 12, 48, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('괜찮아', '웅진주니어', 'book', 24, 60, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('까꿍', '보림', 'book', 0, 18, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('빠빠빠', '보림', 'book', 0, 24, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('응가하자 끙끙', '웅진주니어', 'book', 12, 36, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),

-- 0-3개월 초점책
('베이비 초점책 흑백', '꿈꾸는달팽이', 'book', 0, 3, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('아기 초점책 컬러', '애플비', 'book', 0, 6, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),

-- 촉감책/헝겊책
('아기 첫 촉감책', '삼성출판사', 'book', 0, 12, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('꼬리찾기 헝겊책', '졸리베이비', 'book', 3, 12, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('숨바꼭질 헝겊책', '졸리베이비', 'book', 3, 12, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),

-- 팝업북/플랩북
('팡팡 팝업북 세트', '블루래빗', 'book', 6, 36, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('까꿍 플랩북', '아람', 'book', 6, 24, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),

-- 전집 시리즈
('웅진 마술피리 그림책', '웅진북클럽', 'book', 24, 84, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('아람 바이킹 전집', '아람북스', 'book', 12, 60, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('그레이트북스 전래동화', '그레이트북스', 'book', 36, 84, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('블루래빗 우리아이 탄탄', '블루래빗', 'book', 12, 48, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('프뢰벨 영아다중 전집', '프뢰벨', 'book', 0, 24, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('프뢰벨 테마동화', '프뢰벨', 'book', 24, 72, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),

-- 영어 그림책
('Brown Bear What Do You See', 'Eric Carle', 'book', 12, 60, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('The Very Hungry Caterpillar', 'Eric Carle', 'book', 12, 60, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('Goodnight Moon', 'Margaret Wise Brown', 'book', 0, 36, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('Guess How Much I Love You', 'Sam McBratney', 'book', 12, 60, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('Dear Zoo', 'Rod Campbell', 'book', 6, 36, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),

-- 과학/자연관찰
('자연관찰 곤충 도감', '한솔교육', 'book', 36, 84, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('아기 동물 사전', '그린키즈', 'book', 12, 48, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),

-- 생활습관
('이 닦기 싫어', '국민서관', 'book', 18, 48, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'),
('화장실 갈 수 있어', '사파리', 'book', 18, 48, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400'),
('혼자 잘 수 있어', '한림출판사', 'book', 24, 60, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400');

-- 책 리뷰 데이터 추가
-- 달님 안녕 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 3, 12, 5, '아기가 달님 그림 보고 좋아해요! 잠자리 그림책으로 매일 읽어주고 있어요. 흑백 대비가 강해서 신생아때부터 볼 수 있어요.', '흑백 대비, 잠자리 그림책으로 좋음', '내용이 단순함'
FROM public.products p WHERE p.name = '달님 안녕' AND p.brand = '한림출판사';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 18, 5, '책육아 첫 시작으로 좋아요. 단순하지만 아기의 시선을 사로잡는 매력이 있어요.', '단순한 내용, 흑백 대비', '빨리 질릴 수 있음'
FROM public.products p WHERE p.name = '달님 안녕' AND p.brand = '한림출판사';

-- 사과가 쿵 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 24, 5, '사각사각, 야금야금, 냠냠냠 등 의성어가 많아서 아기가 너무 좋아해요! 사과 먹방 보여주면서 같이 읽으면 더 좋아요.', '다양한 의성어/의태어, 동물 그림', '페이지가 얇음'
FROM public.products p WHERE p.name = '사과가 쿵!' AND p.brand = '보림';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 4, 18, 5, '보드북이라 아기가 물어뜯어도 괜찮아요. 일러스트 그림 너무 귀엽고 아기가 좋아해요!', '튼튼한 보드북, 귀여운 그림', '구강기 아기는 책 모서리 빨기 바쁨'
FROM public.products p WHERE p.name = '사과가 쿵!' AND p.brand = '보림';

-- 구름빵 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 30, 60, 5, '백희나 작가님 그림책 중 최고예요! 인형으로 만든 독특한 그림체가 아이들 상상력을 자극해요. 애니메이션도 좋아해요.', '독특한 그림체, 상상력 자극', '영아에게는 어려울 수 있음'
FROM public.products p WHERE p.name = '구름빵' AND p.brand = '한솔수북';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 36, 72, 5, '아이가 구름빵 진짜 먹고 싶다고 해서 구름 모양 빵 만들어줬어요. 책읽고 놀이로 연결하기 좋아요.', '놀이 연계 가능, 따뜻한 스토리', '책이 좀 두꺼움'
FROM public.products p WHERE p.name = '구름빵' AND p.brand = '한솔수북';

-- 엄마랑 뽀뽀 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 24, 5, '뽀뽀할 때마다 아기가 깔깔 웃어요! 스킨십 놀이하면서 읽기 좋은 책이에요.', '스킨십 유도, 짧은 문장', '금방 끝남'
FROM public.products p WHERE p.name = '엄마랑 뽀뽀' AND p.brand = '보물창고';

-- 베이비 초점책 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 3, 5, '신생아때 흑백 초점책 보여주니까 눈을 고정하고 쳐다봐요! 시각 발달에 진짜 도움 되는 것 같아요.', '시각 발달 도움, 명암 대비', '사용 기간 짧음'
FROM public.products p WHERE p.name = '베이비 초점책 흑백' AND p.brand = '꿈꾸는달팽이';

-- 꼬리찾기 헝겊책 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 4, 12, 5, '세탁 가능해서 위생적이고, 촉감이 다양해서 아기가 만지작거리며 좋아해요. 구강기 아기한테 딱이에요!', '세탁 가능, 다양한 촉감', '빨면 좀 구겨짐'
FROM public.products p WHERE p.name = '꼬리찾기 헝겊책' AND p.brand = '졸리베이비';

-- 팡팡 팝업북 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 8, 30, 5, '그림이 튀어나오면 아기가 너무 신기해해요! 까꿍 놀이하듯이 읽어주면 좋아요.', '입체적 그림, 호기심 자극', '찢어질 수 있음'
FROM public.products p WHERE p.name = '팡팡 팝업북 세트' AND p.brand = '블루래빗';

-- 웅진 마술피리 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 30, 72, 5, '전집 중에 제일 무난하게 좋아요. 그림 퀄리티도 좋고 아이가 재미있게 잘 봐요. 책육아 첫 전집으로 추천!', '다양한 장르, 퀄리티 좋음', '가격이 비쌈'
FROM public.products p WHERE p.name = '웅진 마술피리 그림책' AND p.brand = '웅진북클럽';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 24, 60, 4, '웅진북클럽 방문교사가 같이 활용법 알려줘서 좋았어요. 다만 전집 구매 압박이 좀 있긴 해요.', '방문 독서지도, 활용법 제공', '추가 구매 권유'
FROM public.products p WHERE p.name = '웅진 마술피리 그림책' AND p.brand = '웅진북클럽';

-- 프뢰벨 영아다중 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 24, 5, '영아 전용이라 내용이 아기 눈높이에 딱 맞아요. 교구랑 연계되어서 놀이하기 좋아요.', '영아 맞춤, 교구 연계', '교구 별매'
FROM public.products p WHERE p.name = '프뢰벨 영아다중 전집' AND p.brand = '프뢰벨';

-- The Very Hungry Caterpillar 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 18, 48, 5, '영어 그림책 입문으로 최고예요! 색감이 예쁘고 구멍 뚫린 페이지가 아이들 호기심을 자극해요. 숫자, 요일, 음식 이름까지 배울 수 있어요.', '색감, 인터랙티브, 학습 요소', '페이지가 찢어지기 쉬움'
FROM public.products p WHERE p.name = 'The Very Hungry Caterpillar' AND p.brand = 'Eric Carle';

-- 응가하자 끙끙 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 18, 36, 5, '배변훈련할 때 이 책 읽어주니까 아이가 변기에 앉는 걸 무서워하지 않게 됐어요! 그림도 귀엽고 아이가 좋아해요.', '배변훈련 도움, 귀여운 그림', '특정 시기에만 유용'
FROM public.products p WHERE p.name = '응가하자 끙끙' AND p.brand = '웅진주니어';

-- 이 닦기 싫어 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 18, 48, 5, '양치질 싫어하는 아이한테 이 책 읽어주니까 이 닦으러 가자고 하더라고요! 생활습관 책으로 강추해요.', '생활습관 형성 도움', '내용이 단순'
FROM public.products p WHERE p.name = '이 닦기 싫어' AND p.brand = '국민서관';
