-- 익명 리뷰를 위해 reviews 테이블 수정 (user_id, child_id를 nullable로)
ALTER TABLE public.reviews
  ALTER COLUMN user_id DROP NOT NULL,
  ALTER COLUMN child_id DROP NOT NULL;

-- 기존 정책 삭제 후 재생성 (익명 리뷰 허용)
DROP POLICY IF EXISTS "Users can insert own reviews" ON public.reviews;
CREATE POLICY "Anyone can insert reviews" ON public.reviews
  FOR INSERT WITH CHECK (true);

-- 샘플 리뷰 데이터 삽입
-- 피셔프라이스 점퍼루 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 5, 9, 5, '6개월부터 사용했는데 아이가 정말 좋아해요! 다리 근육 발달에도 좋은 것 같아요. 점프할 때마다 깔깔대며 웃어요.', '근육발달 도움, 아이가 좋아함, 안전함', '부피가 큼'
FROM public.products p WHERE p.name = '점퍼루 레인포레스트' AND p.brand = 'Fisher-Price';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 4, 8, 4, '처음엔 발이 안 닿아서 수건 깔아줬어요. 6개월 넘으니까 완전 잘 놀아요. 가격대비 만족합니다.', '가성비 좋음, 오래 사용 가능', '초반에 발 안 닿음'
FROM public.products p WHERE p.name = '점퍼루 레인포레스트' AND p.brand = 'Fisher-Price';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 5, 10, 5, '점퍼루 중에 제일 인기 있는 거 맞네요. 조카한테 선물했는데 완전 좋아해요!', '선물용으로 좋음, 디자인 귀여움', '보관 공간 필요'
FROM public.products p WHERE p.name = '점퍼루 레인포레스트' AND p.brand = 'Fisher-Price';

-- 닥터브라운 젖병 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 6, 5, '배앓이 방지 효과가 정말 좋아요. 통기 빨대 덕분에 아이가 편하게 먹어요. 강추합니다!', '배앓이 방지, 통기 시스템', '부품 많아서 세척 번거로움'
FROM public.products p WHERE p.name = '옵션스+ 젖병 세트' AND p.brand = 'Dr. Browns';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 8, 4, '배앓이 때문에 닥브 쓰는데 효과는 좋아요. 근데 너무 무거워서 손목이 좀 아파요.', '배앓이 예방 효과', '무거움, 세척 부품 많음'
FROM public.products p WHERE p.name = '옵션스+ 젖병 세트' AND p.brand = 'Dr. Browns';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 12, 5, '입이 작은 아기라 다른 젖병은 안 먹었는데 닥터브라운은 잘 먹어요. 눈금도 세분화되어 있어서 편해요.', '작은 입 아기에게 적합, 세분화된 눈금', '가격이 비쌈'
FROM public.products p WHERE p.name = '옵션스+ 젖병 세트' AND p.brand = 'Dr. Browns';

-- 코모토모 젖병 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 6, 5, '젖병 거부 심했던 아기가 코모토모는 잘 물어요! 모유에서 젖병으로 전환할 때 정말 좋아요.', '모유 수유 전환 용이, 부드러운 촉감', '눈금이 잘 안 보임'
FROM public.products p WHERE p.name = '실리콘 젖병' AND p.brand = 'Comotomo';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 10, 4, '말랑말랑해서 아기가 좋아하고, 입구 넓어서 세척이 편해요. 다만 UV 소독기 사용 불가라서 아쉬워요.', '세척 편리, 안전한 소재', 'UV 소독 불가'
FROM public.products p WHERE p.name = '실리콘 젖병' AND p.brand = 'Comotomo';

-- 스토케 트립트랩 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 36, 5, '왜 돌고돌아 결국엔 트립트랩이라 하는지 알겠어요. 조립해놓고 보니 흔들림없이 탄탄해요!', '안정적, 성장에 맞게 조절 가능', '가격이 비쌈'
FROM public.products p WHERE p.name = '트립트랩 하이체어' AND p.brand = 'Stokke';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 48, 5, '첫째때 사서 지금 둘째가 쓰고 있어요. 정말 튼튼하고 오래 써요. 투자 가치 있습니다.', '내구성 좋음, 오래 사용 가능', '초기 비용 부담'
FROM public.products p WHERE p.name = '트립트랩 하이체어' AND p.brand = 'Stokke';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 24, 4, '아기 앉은 자세가 정말 좋아요. 다만 가격이 많이 올라서... 중고로 알아보시는 것도 방법이에요.', '바른 자세 유지, 디자인 예쁨', '가격 인상'
FROM public.products p WHERE p.name = '트립트랩 하이체어' AND p.brand = 'Stokke';

-- 부가부 폭스5 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 24, 5, '출산 후 손목이 안 좋았는데 한 손으로만 밀어도 정말 부드럽게 잘 나가요. 주행감 최고!', '부드러운 주행감, 한손 조작', '무거움'
FROM public.products p WHERE p.name = '폭스 5' AND p.brand = 'Bugaboo';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 36, 5, '차양막이 엄청 길어서 별도의 햇빛 가리개 필요 없어요. 접고 펼기도 쉽고 셀프 스탠딩도 돼서 편해요.', '긴 차양막, 셀프 스탠딩, 원핸드 폴딩', '가격 비쌈'
FROM public.products p WHERE p.name = '폭스 5' AND p.brand = 'Bugaboo';

-- 에르고베이비 옴니360 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 3, 18, 5, '신생아부터 사용 가능하고 포지션도 다양해서 좋아요. 허리 지지력이 좋아서 오래 안아도 덜 피곤해요.', '허리 지지력, 다양한 포지션', '더운 날 덥다'
FROM public.products p WHERE p.name = '옴니 360 아기띠' AND p.brand = 'Ergobaby';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 2, 24, 5, '국제 고관절 이형성연구소 인증받은 제품이라 안심하고 써요. 아기 자세가 자연스러워요.', 'IHDI 인증, 인체공학적 설계', '착용법 익히기 필요'
FROM public.products p WHERE p.name = '옴니 360 아기띠' AND p.brand = 'Ergobaby';

-- 베이비브레짜 분유포트 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 12, 5, '밤중수유 할 때 정말 편해요! 버튼 하나로 분유가 나와서 아빠도 쉽게 할 수 있어요.', '야간 수유 편리, 간편한 조작', '청소 자주 해야 함'
FROM public.products p WHERE p.name = '포뮬러 프로 어드밴스드' AND p.brand = 'Baby Brezza';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 8, 4, '처음엔 좀 비싸다 싶었는데 쓰다보니 없으면 안될 것 같아요. 분유 농도 조절도 되고 편해요.', '시간 절약, 농도 조절 가능', '가격, 정기적 청소 필요'
FROM public.products p WHERE p.name = '포뮬러 프로 어드밴스드' AND p.brand = 'Baby Brezza';

-- 범보 플로어시트 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 4, 10, 5, '목 가누기 시작하면서부터 사용했어요. 앉히면 좋아하고 이유식 먹일 때도 편해요!', '안정적인 착석, 이유식 시 유용', '사용 기간 짧음'
FROM public.products p WHERE p.name = '범보 플로어시트' AND p.brand = 'Bumbo';

-- 바운서 블리스 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 12, 5, '아기가 스스로 발차기하면서 흔들리는 게 재밌는지 좋아해요. 디자인도 세련되고 접어서 보관도 편해요.', '자동 바운싱 아님 (아기가 스스로), 디자인', '가격 비쌈'
FROM public.products p WHERE p.name = '바운서 블리스' AND p.brand = 'BabyBjorn';

-- 하기스 매직팬티 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 30, 5, '흡수력 좋고 샘 방지도 잘 되어 있어요. 밤새 차도 뽀송뽀송해요.', '흡수력, 샘 방지', '가격이 조금 있음'
FROM public.products p WHERE p.name = '매직팬티' AND p.brand = '하기스';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 8, 24, 4, '기저귀 중에 제일 무난하게 잘 맞아요. 피부 트러블도 없고요.', '피부 자극 적음, 착용감', '다른 브랜드보다 비쌈'
FROM public.products p WHERE p.name = '매직팬티' AND p.brand = '하기스';

-- 핑크퐁 사운드북 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 24, 5, '아기상어 노래 나오면 춤추면서 좋아해요! 버튼 누르는 것도 좋아하고 자기주도로 잘 놀아요.', '아이가 좋아함, 자기주도 놀이', '노래가 계속 맴돌아요'
FROM public.products p WHERE p.name = '사운드북 동요 모음' AND p.brand = '핑크퐁';

-- 소피 더 기린 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 2, 12, 5, '치발기로 최고예요! 천연고무라 안심되고, 아기가 쥐기 좋은 사이즈에요.', '천연고무, 치발기 역할', '가격 비쌈'
FROM public.products p WHERE p.name = '소피 더 기린' AND p.brand = 'Sophie la Girafe';

-- 베이비젠 요요2 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 36, 5, '여행 다닐 때 정말 좋아요! 기내 반입 가능하고 접으면 정말 작아져요.', '휴대성, 기내 반입 가능', '주행감은 디럭스보다 떨어짐'
FROM public.products p WHERE p.name = '요요2' AND p.brand = 'Babyzen';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 1, 30, 4, '세컨 유모차로 샀는데 지금은 이것만 써요. 가볍고 한손으로 접기 편해요.', '가벼움, 한손 폴딩', '배시넷 별매'
FROM public.products p WHERE p.name = '요요2' AND p.brand = 'Babyzen';

-- 사이벡스 카시트 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 9, 48, 5, '안전성 테스트 점수가 높아서 선택했어요. 아이도 편하게 잘 타고 장거리 드라이브도 문제 없어요.', '안전성, 편안함', '무거움'
FROM public.products p WHERE p.name = '카시트 팔라스 G' AND p.brand = 'Cybex';

-- 마마루 스윙 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 5, 5, '신생아때 정말 효자템이었어요! 5가지 움직임에 백색소음까지. 잠투정할 때 태워두면 바로 잠들어요.', '다양한 움직임, 백색소음', '사용기간 짧음, 가격'
FROM public.products p WHERE p.name = '마마루 스윙' AND p.brand = '4moms';

-- 유팡 젖병소독기 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 18, 5, 'UV 소독이라 안심되고, 건조까지 한번에 돼서 편해요. 용량도 넉넉해요.', 'UV 소독, 건조 기능, 넉넉한 용량', '전기세'
FROM public.products p WHERE p.name = 'UV 젖병소독기' AND p.brand = 'Upang';

-- 이지피지 이유식기 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 24, 5, '흡착력 좋아서 아기가 뒤집어도 안 떨어져요! 자기주도이유식 할 때 필수템이에요.', '흡착력, 자기주도이유식에 적합', '가격'
FROM public.products p WHERE p.name = '실리콘 이유식기 세트' AND p.brand = 'ezpz';

-- 아기체육관 리뷰
INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 1, 6, 5, '배밀이 시작 전까지 정말 잘 놀았어요. 발로 피아노 치면서 좋아하고 소근육 발달에도 좋은 것 같아요.', '소근육 발달, 다양한 자극', '사용기간 짧음'
FROM public.products p WHERE p.name = '디럭스 킥앤플레이 아기체육관' AND p.brand = 'Fisher-Price';

INSERT INTO public.reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 8, 4, '신생아때부터 잘 놀았어요. 누워서 발차기하면 음악 나오는 게 신기한지 좋아해요.', '신생아부터 사용 가능, 음악 기능', '배터리 빨리 닳음'
FROM public.products p WHERE p.name = '디럭스 킥앤플레이 아기체육관' AND p.brand = 'Fisher-Price';
