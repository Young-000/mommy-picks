-- 추가 육아용품 데이터 (2024-2025 인기 제품)
-- 장난감, 유모차, 카시트, 수유용품, 기저귀, 스킨케어, 가구 등

-- ==========================================
-- 장난감/완구 (toy)
-- ==========================================
INSERT INTO public.products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
-- 레고 시리즈
('레고 시티 긴급출동 센터', '레고', 'toy', 48, 144, 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400'),
('레고 듀플로 동물농장', '레고', 'toy', 18, 60, 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400'),
('레고 프렌즈 하트레이크 시티', '레고', 'toy', 72, 144, 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400'),
('레고 테크닉 Mercedes AMG', '레고', 'toy', 108, 192, 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400'),
('레고 마인크래프트 엔더 드래곤', '레고', 'toy', 96, 168, 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400'),

-- 타요/뽀로로 시리즈
('타요 긴급출동 센터 플레이세트', '아이코닉스', 'toy', 36, 72, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),
('타요 소방센터 디럭스', '아이코닉스', 'toy', 36, 72, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),
('타요 컨트롤 주차타워', '아이코닉스', 'toy', 36, 72, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),
('뽀로로 병원놀이 세트', '미미월드', 'toy', 36, 72, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),
('뽀로로 코딩컴퓨터', '미미월드', 'toy', 36, 84, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),
('뽀로로 큐티 붕붕 플러스', '구트', 'toy', 12, 48, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),
('뽀로로 하우스', '원더키드', 'toy', 24, 60, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),

-- 핑크퐁 시리즈
('핑크퐁 전화기', '미미월드', 'toy', 12, 48, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),
('핑크퐁 아기상어 코딩컴퓨터', '더핑크퐁컴퍼니', 'toy', 36, 84, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),
('핑크퐁 아기상어 댄싱패드', '더핑크퐁컴퍼니', 'toy', 36, 84, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),
('핑크퐁 한글버스', '더핑크퐁컴퍼니', 'toy', 24, 72, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),

-- 교육완구
('리틀퓨처북 뽀로로펜 코딩S', '토이트론', 'toy', 36, 84, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),
('하베브릭스 원목블록 100pcs', '하베브릭스', 'toy', 12, 72, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),
('브라이트스타트 오볼', '브라이트스타트', 'toy', 0, 24, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),

-- 킥보드
('마이크로 미니 디럭스', '마이크로', 'toy', 24, 60, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),
('마이크로 맥시 디럭스', '마이크로', 'toy', 60, 144, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),
('스쿳앤라이드 하이웨이킥', '스쿳앤라이드', 'toy', 12, 60, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400'),
('글로버 프리모', '글로버', 'toy', 36, 72, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400');

-- ==========================================
-- 유모차 (stroller)
-- ==========================================
INSERT INTO public.products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
('폭스 5', '부가부', 'stroller', 0, 48, 'https://images.unsplash.com/photo-1590604580288-a127c1e27a72?w=400'),
('버터플라이', '부가부', 'stroller', 6, 48, 'https://images.unsplash.com/photo-1590604580288-a127c1e27a72?w=400'),
('비 6', '부가부', 'stroller', 0, 48, 'https://images.unsplash.com/photo-1590604580288-a127c1e27a72?w=400'),
('익스플로러 X', '스토케', 'stroller', 0, 48, 'https://images.unsplash.com/photo-1590604580288-a127c1e27a72?w=400'),
('프리아 울트라 라이트', '사이벡스', 'stroller', 6, 48, 'https://images.unsplash.com/photo-1590604580288-a127c1e27a72?w=400'),
('뮤즈 S 럭스', '사이벡스', 'stroller', 0, 48, 'https://images.unsplash.com/photo-1590604580288-a127c1e27a72?w=400'),
('에어 Z 2', '줄즈', 'stroller', 6, 48, 'https://images.unsplash.com/photo-1590604580288-a127c1e27a72?w=400'),
('버싯 울트라', '줄즈', 'stroller', 0, 48, 'https://images.unsplash.com/photo-1590604580288-a127c1e27a72?w=400'),
('뉴 퀴드2', '잉글레시나', 'stroller', 6, 48, 'https://images.unsplash.com/photo-1590604580288-a127c1e27a72?w=400'),
('스프린터', '뉴나', 'stroller', 0, 48, 'https://images.unsplash.com/photo-1590604580288-a127c1e27a72?w=400'),
('픽시 3', '뉴나', 'stroller', 0, 48, 'https://images.unsplash.com/photo-1590604580288-a127c1e27a72?w=400'),
('미키 2', '뉴나', 'stroller', 6, 48, 'https://images.unsplash.com/photo-1590604580288-a127c1e27a72?w=400');

-- ==========================================
-- 카시트 (etc - 카시트 카테고리로)
-- ==========================================
INSERT INTO public.products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
('스핀360 클래식', '조이', 'etc', 0, 48, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('아이스핀 360', '조이', 'etc', 0, 48, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('트릴로 LX', '조이', 'etc', 48, 144, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('제로나 플러스', '사이벡스', 'etc', 0, 48, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('솔루션 제트픽스', '사이벡스', 'etc', 36, 144, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('시로나 Z2 아이사이즈', '사이벡스', 'etc', 0, 48, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('미카 프로 에코 360', '맥시코시', 'etc', 0, 48, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('카브리오픽스', '맥시코시', 'etc', 0, 18, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('코랄 360', '맥시코시', 'etc', 0, 48, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('시로나 T 아이사이즈', '사이벡스', 'etc', 0, 48, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400');

-- ==========================================
-- 아기띠/힙시트 (etc)
-- ==========================================
INSERT INTO public.products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
('옴니 브리즈', '에르고베이비', 'etc', 0, 48, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('옴니 360', '에르고베이비', 'etc', 0, 48, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('뉴본', '에르고베이비', 'etc', 0, 48, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('베이비 캐리어 미니', '베이비뵨', 'etc', 0, 12, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('베이비 캐리어 원 카이', '베이비뵨', 'etc', 0, 36, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('베이비 캐리어 하모니', '베이비뵨', 'etc', 0, 36, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('코니 아기띠 플렉스', '코니', 'etc', 0, 24, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('코니 아기띠 오리지널', '코니', 'etc', 0, 20, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('넘버5 플러스', '포그내', 'etc', 4, 36, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('올인원360', '포그내', 'etc', 0, 36, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('미니힙', '아이엔젤', 'etc', 0, 36, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400');

-- ==========================================
-- 젖병/수유용품 (feeding)
-- ==========================================
INSERT INTO public.products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
('옵션스 플러스 와이드넥', '닥터브라운', 'feeding', 0, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('스탠다드 젖병 세트', '닥터브라운', 'feeding', 0, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('내추럴 젖병 세트', '필립스아벤트', 'feeding', 0, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('앤티콜릭 젖병', '필립스아벤트', 'feeding', 0, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('모유실감 젖병 PPSU', '더블하트', 'feeding', 0, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('헤겐 젖병 150ml', '헤겐', 'feeding', 0, 12, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('헤겐 젖병 240ml', '헤겐', 'feeding', 0, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('트루 젖병', '그린맘', 'feeding', 0, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('마미', '코모토모', 'feeding', 0, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('젖병소독기 슈퍼19+', '유팡', 'feeding', 0, 36, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('디지털 젖병워머', '필립스아벤트', 'feeding', 0, 36, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400');

-- ==========================================
-- 분유 (feeding)
-- ==========================================
INSERT INTO public.products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
('앱솔루트 명작 2FL 1단계', '매일유업', 'feeding', 0, 6, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('앱솔루트 명작 2FL 2단계', '매일유업', 'feeding', 6, 12, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('앱솔루트 산양분유', '매일유업', 'feeding', 0, 12, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('임페리얼 XO 1단계', '남양유업', 'feeding', 0, 6, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('임페리얼 XO 2단계', '남양유업', 'feeding', 6, 12, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('압타밀 프로누트라 1단계', '압타밀', 'feeding', 0, 6, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('압타밀 프로푸트라 2단계', '압타밀', 'feeding', 6, 12, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('위드맘', '파스퇴르', 'feeding', 0, 12, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('하이문 프리미엄', '일동후디스', 'feeding', 0, 12, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400');

-- ==========================================
-- 기저귀 (diaper)
-- ==========================================
INSERT INTO public.products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
('네이처메이드 밴드형', '하기스', 'diaper', 0, 36, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('보송보송 팬티형', '하기스', 'diaper', 12, 48, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('맥스드라이', '하기스', 'diaper', 0, 36, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('베이비 드라이 팬츠', '팸퍼스', 'diaper', 12, 48, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('아르모니 테이프형', '팸퍼스', 'diaper', 0, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('순수한면 스와들러', '팸퍼스', 'diaper', 0, 12, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('액션핏앤모션 팬티', '보솜이', 'diaper', 12, 48, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('라이트터치 밴드형', '보솜이', 'diaper', 0, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('미라클 팬티', '페넬로페', 'diaper', 12, 48, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('미라클 올데이 밴드', '페넬로페', 'diaper', 0, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('리얼소프트 팬티', '슈퍼대디', 'diaper', 12, 48, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('리얼소프트 밴드', '슈퍼대디', 'diaper', 0, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('프리미엄 올데이', '킨도', 'diaper', 0, 36, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('업 앤 플레이 팬츠', '킨도', 'diaper', 12, 48, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('코지 밴드형', '나비잠', 'diaper', 0, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400');

-- ==========================================
-- 스킨케어 (etc)
-- ==========================================
INSERT INTO public.products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
('MLE 로션', '아토팜', 'etc', 0, 72, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('MLE 크림', '아토팜', 'etc', 0, 72, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('베이비 데일리 로션', '세타필', 'etc', 0, 72, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('베이비 에크즈마 크림', '세타필', 'etc', 0, 72, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('트릭세라 밤', '아벤느', 'etc', 0, 72, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('제라캄 AD', '아벤느', 'etc', 0, 72, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('세라마이드 아토 로션', '일리윤', 'etc', 0, 72, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('세라마이드 아토 크림', '일리윤', 'etc', 0, 72, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('AI 로션', '피지오겔', 'etc', 0, 72, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'),
('베이비 에크즈마 릴리프', '유세린', 'etc', 0, 72, 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400');

-- ==========================================
-- 가구 (furniture)
-- ==========================================
INSERT INTO public.products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
('트립트랩', '스토케', 'furniture', 0, 999, 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400'),
('클릭', '스토케', 'furniture', 6, 36, 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400'),
('레모 하이체어', '사이벡스', 'furniture', 6, 999, 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400'),
('안틸롭', '이케아', 'furniture', 6, 36, 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400'),
('멀티레벨Z 하이체어', '본베베', 'furniture', 6, 84, 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400'),
('월드스타 클린 범퍼침대', '꿈비', 'furniture', 0, 48, 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400'),
('멀티 가드업 범퍼침대', '도노도노', 'furniture', 0, 48, 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400'),
('유아용 멀티 범퍼침대', '밀로앤개비', 'furniture', 0, 48, 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400'),
('내추럴 범퍼침대', '쁘띠베이비', 'furniture', 0, 48, 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400');

-- ==========================================
-- 이유식 용품 (feeding)
-- ==========================================
INSERT INTO public.products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
('실리콘 턱받이', '모윰', 'feeding', 4, 36, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('이유식 냄비세트', '모윰', 'feeding', 4, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('실리콘 이유식 그릇세트', '모윰', 'feeding', 4, 36, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('빙수 이유식 스푼', '옥소', 'feeding', 4, 24, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('실리콘 이유식 턱받이', '두리', 'feeding', 4, 36, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400'),
('베이비 첫 식기세트', '에디슨', 'feeding', 4, 36, 'https://images.unsplash.com/photo-1584839404042-8bc02dd17c30?w=400');

-- ==========================================
-- 리뷰 데이터
-- ==========================================

-- 레고 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 48, 96, 5, '아이가 레고에 완전 빠졌어요! 창의력도 좋아지고 집중력도 늘었어요. 가격이 비싸지만 그만한 가치가 있어요.', '창의력 발달, 집중력 향상', '가격이 비쌈'
FROM public.products p WHERE p.name = '레고 시티 긴급출동 센터' AND p.brand = '레고';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 24, 48, 5, '듀플로는 영유아한테 딱이에요! 크기가 커서 삼킬 위험도 없고, 조립도 쉬워서 아이가 혼자 잘 놀아요.', '안전한 크기, 쉬운 조립', '일반 레고와 호환 안됨'
FROM public.products p WHERE p.name = '레고 듀플로 동물농장' AND p.brand = '레고';

-- 타요/뽀로로 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 36, 60, 5, '타요 좋아하는 아이라면 무조건 추천! 소방차, 경찰차 다 들어있어서 역할놀이하기 좋아요.', '다양한 차량 구성, 역할놀이', '부품이 많아 정리 필요'
FROM public.products p WHERE p.name = '타요 긴급출동 센터 플레이세트' AND p.brand = '아이코닉스';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 36, 72, 4, '코딩 교육용으로 좋아요. 게임하면서 자연스럽게 코딩 개념을 익힐 수 있어요.', '놀면서 배우는 코딩', '화면이 작은 편'
FROM public.products p WHERE p.name = '뽀로로 코딩컴퓨터' AND p.brand = '미미월드';

-- 킥보드 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 30, 60, 5, '마이크로 킥보드 정말 좋아요! 스위스제라 튼튼하고, 바퀴도 부드러워요. 아이가 매일 타요.', '튼튼한 품질, 부드러운 주행', '가격이 비쌈'
FROM public.products p WHERE p.name = '마이크로 미니 디럭스' AND p.brand = '마이크로';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 18, 48, 5, '1살부터 타기 좋아요! 앉아서 타다가 서서 타는 것으로 변환도 되고, 오래 쓸 수 있어요.', '변환 가능, 오래 사용', '무게가 좀 있음'
FROM public.products p WHERE p.name = '스쿳앤라이드 하이웨이킥' AND p.brand = '스쿳앤라이드';

-- 유모차 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 36, 5, '부가부 폭스5 최고예요! 주행감이 정말 부드럽고, 한 손 조작도 편해요. 비싸지만 후회 없어요.', '부드러운 주행감, 한 손 조작', '가격이 비쌈, 무거움'
FROM public.products p WHERE p.name = '폭스 5' AND p.brand = '부가부';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 36, 4, '휴대용으로 좋아요! 폴딩이 쉽고 캐노피 색상도 예뻐요. 다만 145도까지만 눕혀져서 아쉬워요.', '간편한 폴딩, 다양한 색상', '각도 제한, 무게'
FROM public.products p WHERE p.name = '버터플라이' AND p.brand = '부가부';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 36, 5, '잉글레시나 가성비 최고! 5kg대로 가볍고, 175도까지 눕혀져요. 부가부 대신 이걸로 만족해요.', '가벼움, 넓은 각도, 가성비', '브랜드 인지도'
FROM public.products p WHERE p.name = '뉴 퀴드2' AND p.brand = '잉글레시나';

-- 카시트 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 36, 5, '조이 스핀360 좋아요! 회전이 되어서 아이 태우기 편하고, 가격도 합리적이에요.', '회전 기능, 합리적 가격', '등받이 각도 제한'
FROM public.products p WHERE p.name = '스핀360 클래식' AND p.brand = '조이';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 36, 5, '사이벡스 제로나 정말 안전해보여요! 독일 브랜드라 믿음이 가고, 디자인도 예뻐요.', '안전성, 디자인', '가격이 높음'
FROM public.products p WHERE p.name = '제로나 플러스' AND p.brand = '사이벡스';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 48, 120, 5, '주니어 카시트로 트릴로 가성비 좋아요! ADAC 점수도 좋고, 10만원대라 부담없어요.', '가성비, 안전 인증', '쿠션이 얇음'
FROM public.products p WHERE p.name = '트릴로 LX' AND p.brand = '조이';

-- 아기띠 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 36, 5, '에르고베이비 옴니360 최고예요! 신생아때부터 쓸 수 있고, 고관절에도 좋대요. 허리도 안 아파요.', '신생아 사용 가능, 편안함', '가격, 여름에 더움'
FROM public.products p WHERE p.name = '옴니 360' AND p.brand = '에르고베이비';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 12, 5, '베이비뵨 미니 신생아때 딱이에요! 착용도 쉽고, 아기가 편안해해요. 가벼워서 좋아요.', '착용 간편, 가벼움', '사용 기간 짧음'
FROM public.products p WHERE p.name = '베이비 캐리어 미니' AND p.brand = '베이비뵨';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 18, 5, '코니 아기띠 정말 편해요! 티셔츠처럼 입는 거라 착용이 쉽고, 아기가 잘 자요.', '착용 간편, 디자인', '지지력 약함'
FROM public.products p WHERE p.name = '코니 아기띠 플렉스' AND p.brand = '코니';

-- 젖병 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 12, 5, '배앓이 있던 아기한테 닥터브라운 효과 좋았어요! 통기 빨대 덕분에 공기를 안 먹어요.', '배앓이 감소, 눈금 선명', '세척 번거로움'
FROM public.products p WHERE p.name = '옵션스 플러스 와이드넥' AND p.brand = '닥터브라운';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 18, 5, '돌고 돌아 더블하트! 모유실감 젖꼭지가 모유 수유하는 것처럼 편해요. 세척도 쉬워요.', '모유 수유 호환, 세척 용이', '가격'
FROM public.products p WHERE p.name = '모유실감 젖병 PPSU' AND p.brand = '더블하트';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 12, 4, '헤겐 젖병 손목이 안 아파요! 젖꼭지가 한쪽으로 쏠려있어서 새벽수유 때 좋아요.', '손목 편함, 넓은 입구', '후드 열기 불편, 가격'
FROM public.products p WHERE p.name = '헤겐 젖병 150ml' AND p.brand = '헤겐';

-- 분유 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 6, 5, '앱솔루트 명작 분유 국내 1위 답게 좋아요! MFGM 성분이 들어있어서 두뇌 발달에 좋대요.', '두뇌 발달 성분, 시장 점유율 1위', '가격'
FROM public.products p WHERE p.name = '앱솔루트 명작 2FL 1단계' AND p.brand = '매일유업';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 6, 5, '임페리얼 XO 배앓이 없어요! 장내미생물 비율이 모유 수유아랑 비슷하대요.', '소화 편함, 장 건강', '용해 속도'
FROM public.products p WHERE p.name = '임페리얼 XO 1단계' AND p.brand = '남양유업';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 6, 5, '압타밀 수입분유 중 1위! 유럽에서 인기 많고, 성분도 좋아요.', '유럽 인기 제품, 프리미엄 성분', '가격 비쌈'
FROM public.products p WHERE p.name = '압타밀 프로누트라 1단계' AND p.brand = '압타밀';

-- 기저귀 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 24, 5, '하기스 네이처메이드 신생아 기저귀로 최고! 샘방지 포켓이 있어서 묽은 변도 잘 잡아요.', '샘 방지, 부드러움', '가격'
FROM public.products p WHERE p.name = '네이처메이드 밴드형' AND p.brand = '하기스';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 18, 36, 5, '팸퍼스 흡수력 최고! 밤새 차도 보송보송해요. 발진도 없고 피부에 좋아요.', '흡수력, 피부 순함', '가격 비쌈'
FROM public.products p WHERE p.name = '베이비 드라이 팬츠' AND p.brand = '팸퍼스';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 24, 5, '보솜이 100% 코튼이라 순해요! 10초만에 보송해지고, 옆샘도 안 새요.', '순면, 빠른 흡수', '브랜드 인지도'
FROM public.products p WHERE p.name = '라이트터치 밴드형' AND p.brand = '보솜이';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 18, 36, 4, '페넬로페 가성비 좋아요! 촉감도 부드럽고, 흡수력도 괜찮아요.', '가성비, 부드러움', '두께'
FROM public.products p WHERE p.name = '미라클 팬티' AND p.brand = '페넬로페';

-- 스킨케어 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 36, 5, '아토팜 MLE 로션 아토피 피부에 최고! 피부 장벽 강화해주고, 가려움도 줄었어요.', '피부 장벽 강화, 저자극', '가격'
FROM public.products p WHERE p.name = 'MLE 로션' AND p.brand = '아토팜';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 36, 5, '세타필 베이비 무향이라 좋아요! 24시간 보습되고, 소아과에서도 추천받았어요.', '무향, 소아과 추천', '펌프 불편'
FROM public.products p WHERE p.name = '베이비 데일리 로션' AND p.brand = '세타필';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 48, 5, '일리윤 세라마이드 가성비 최고! 대용량이라 듬뿍 쓸 수 있고, 가려움도 진정돼요.', '가성비, 대용량', '향이 있음'
FROM public.products p WHERE p.name = '세라마이드 아토 로션' AND p.brand = '일리윤';

-- 하이체어 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 120, 5, '트립트랩 10년째 쓰고 있어요! 성인까지 쓸 수 있고, 중고로 팔아도 20만원 받아요.', '내구성, 리세일 가치', '가격 비쌈'
FROM public.products p WHERE p.name = '트립트랩' AND p.brand = '스토케';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 36, 4, '이케아 안틸롭 만원대인데 충분해요! 트립트랩이랑 기능은 비슷한데 가격은 1/20이에요.', '가성비 최고, 세척 쉬움', '플라스틱 재질'
FROM public.products p WHERE p.name = '안틸롭' AND p.brand = '이케아';

-- 범퍼침대 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 36, 5, '꿈비 범퍼침대 좋아요! 크기가 커서 오래 쓸 수 있고, 매트리스도 포함이에요.', '넓은 크기, 매트리스 포함', '공간 차지'
FROM public.products p WHERE p.name = '월드스타 클린 범퍼침대' AND p.brand = '꿈비';

-- 이유식 용품 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 24, 5, '모윰 실리콘 턱받이 색감 너무 예뻐요! 목사이즈 조절도 가능해서 아기한테 딱 맞아요.', '예쁜 디자인, 사이즈 조절', '세척 후 건조 필요'
FROM public.products p WHERE p.name = '실리콘 턱받이' AND p.brand = '모윰';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 18, 5, '모윰 이유식 냄비 튼튼하고 인덕션에서도 돼요! 이유식 만들기 편해요.', '인덕션 호환, 튼튼함', '가격'
FROM public.products p WHERE p.name = '이유식 냄비세트' AND p.brand = '모윰';
