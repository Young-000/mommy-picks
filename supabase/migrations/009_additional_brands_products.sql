-- 009_additional_brands_products.sql
-- 추가 브랜드 제품 및 리뷰 (2025년 인기 브랜드 기준)

-- =====================================================
-- 유아 전집 브랜드: 웅진씽크빅, 키즈스콜레, 한솔교육, 꿈꾸는달팽이, 예림당
-- =====================================================

INSERT INTO products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
-- 웅진씽크빅
('사이언스 2025', '웅진씽크빅', 'book', 48, 96, NULL),
('곰돌이 베이비북', '웅진씽크빅', 'book', 0, 24, NULL),
('마술피리 그림책', '웅진씽크빅', 'book', 36, 72, NULL),
('신기한 스쿨버스', '웅진씽크빅', 'book', 48, 84, NULL),
('호기심 백과사전', '웅진씽크빅', 'book', 36, 72, NULL),

-- 키즈스콜레 (대교)
('두뇌발달 첫 그림책', '키즈스콜레', 'book', 0, 24, NULL),
('100일 독서 스타터', '키즈스콜레', 'book', 24, 48, NULL),
('창의력 동화 세트', '키즈스콜레', 'book', 36, 60, NULL),
('문해력 기초 전집', '키즈스콜레', 'book', 48, 84, NULL),
('자연생태 전집', '키즈스콜레', 'book', 36, 72, NULL),

-- 한솔교육
('신기한 한글나라', '한솔교육', 'book', 36, 60, NULL),
('수학나라', '한솔교육', 'book', 48, 84, NULL),
('영어나라', '한솔교육', 'book', 48, 84, NULL),
('베이비 한솔', '한솔교육', 'book', 0, 24, NULL),
('한솔 플레이북', '한솔교육', 'book', 24, 48, NULL),

-- 꿈꾸는달팽이 (대교)
('자연관찰 그림책', '꿈꾸는달팽이', 'book', 36, 60, NULL),
('창작그림책 세트', '꿈꾸는달팽이', 'book', 48, 84, NULL),
('생활동화 시리즈', '꿈꾸는달팽이', 'book', 24, 48, NULL),

-- 예림당
('Why? 시리즈', '예림당', 'book', 60, 144, NULL),
('삼국지 학습만화', '예림당', 'book', 72, 144, NULL),
('한국사 탐험대', '예림당', 'book', 72, 144, NULL);

-- =====================================================
-- 외출용품: 부가부, 마이크로, 뉴나, 삼천리, 디르로테
-- =====================================================

INSERT INTO products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
-- 부가부 (유모차)
('부가부 폭스5', '부가부', 'stroller', 0, 48, NULL),
('부가부 비6', '부가부', 'stroller', 0, 36, NULL),
('부가부 버터플라이', '부가부', 'stroller', 6, 48, NULL),
('부가부 드래곤플라이', '부가부', 'stroller', 0, 36, NULL),

-- 마이크로 (킥보드)
('미니 마이크로 디럭스', '마이크로', 'toy', 24, 60, NULL),
('맥시 마이크로 디럭스', '마이크로', 'toy', 60, 144, NULL),
('마이크로 스프라이트', '마이크로', 'toy', 72, 144, NULL),

-- 뉴나 (바운서/유모차)
('뉴나 리프 그로우', '뉴나', 'furniture', 0, 12, NULL),
('뉴나 트립 LX', '뉴나', 'stroller', 0, 36, NULL),
('뉴나 믹스트', '뉴나', 'stroller', 0, 48, NULL),

-- 삼천리 (자전거)
('삼천리 아이코닉 14', '삼천리', 'toy', 36, 60, NULL),
('삼천리 아이코닉 16', '삼천리', 'toy', 48, 84, NULL),
('삼천리 레스포 키즈', '삼천리', 'toy', 48, 96, NULL),

-- 디르로테 (전동차)
('벤츠 AMG GT', '디르로테', 'toy', 24, 72, NULL),
('BMW i8', '디르로테', 'toy', 24, 72, NULL),
('람보르기니 우루스', '디르로테', 'toy', 24, 72, NULL);

-- =====================================================
-- 수유/이유식: 더블하트, 비앤비, 네이쳐러브메레, 모윰, 블루마마, 그로미미, 에디슨, 락앤락, 글라스락, 퍼기
-- =====================================================

INSERT INTO products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
-- 더블하트 (젖병세정제)
('더블하트 젖병세정제', '더블하트', 'feeding', 0, 36, NULL),
('더블하트 야채 세정제', '더블하트', 'feeding', 0, 36, NULL),

-- 비앤비 (세정제)
('비앤비 젖병세정제', '비앤비', 'feeding', 0, 36, NULL),
('비앤비 유아세탁세제', '비앤비', 'etc', 0, 36, NULL),
('비앤비 섬유유연제', '비앤비', 'etc', 0, 36, NULL),

-- 네이쳐러브메레 (세정/스킨케어)
('네이쳐러브메레 젖병세정제', '네이쳐러브메레', 'feeding', 0, 36, NULL),
('네이쳐러브메레 로션', '네이쳐러브메레', 'etc', 0, 36, NULL),

-- 모윰 (실리콘 식판)
('모윰 실리콘 흡착식판', '모윰', 'feeding', 6, 36, NULL),
('모윰 이유식 스푼', '모윰', 'feeding', 6, 24, NULL),
('모윰 턱받이', '모윰', 'feeding', 6, 24, NULL),

-- 블루마마 (이유식용품)
('블루마마 흡착식판', '블루마마', 'feeding', 6, 36, NULL),
('블루마마 빨대컵', '블루마마', 'feeding', 6, 36, NULL),

-- 그로미미 (식기)
('그로미미 PPSU 젖병', '그로미미', 'feeding', 0, 18, NULL),
('그로미미 실리콘 식판', '그로미미', 'feeding', 6, 36, NULL),
('그로미미 빨대컵', '그로미미', 'feeding', 6, 36, NULL),

-- 에디슨 (수저)
('에디슨 젓가락 1단계', '에디슨', 'feeding', 24, 48, NULL),
('에디슨 젓가락 2단계', '에디슨', 'feeding', 36, 60, NULL),
('에디슨 스푼포크세트', '에디슨', 'feeding', 12, 36, NULL),

-- 락앤락 (이유식용기)
('락앤락 이유식 보관용기', '락앤락', 'feeding', 6, 24, NULL),
('락앤락 유리 이유식용기', '락앤락', 'feeding', 6, 24, NULL),

-- 글라스락 (이유식용기)
('글라스락 이유식 세트', '글라스락', 'feeding', 6, 24, NULL),
('글라스락 미니 용기', '글라스락', 'feeding', 6, 24, NULL),

-- 퍼기 (이유식용기)
('퍼기 실리콘 보관용기', '퍼기', 'feeding', 6, 24, NULL);

-- =====================================================
-- 스킨케어: 몽디에스, 아토팜
-- =====================================================

INSERT INTO products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
-- 몽디에스
('몽디에스 수딩 로션', '몽디에스', 'etc', 0, 36, NULL),
('몽디에스 버블 클렌저', '몽디에스', 'etc', 0, 36, NULL),
('몽디에스 선크림', '몽디에스', 'etc', 6, 36, NULL),

-- 아토팜
('아토팜 MLE 로션', '아토팜', 'etc', 0, 36, NULL),
('아토팜 수딩 젤 로션', '아토팜', 'etc', 0, 36, NULL),
('아토팜 페이스 크림', '아토팜', 'etc', 0, 36, NULL);

-- =====================================================
-- 가구: 스토케, 디자인스킨
-- =====================================================

INSERT INTO products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
-- 스토케
('스토케 트립트랩', '스토케', 'furniture', 6, 144, NULL),
('스토케 슬리피', '스토케', 'furniture', 0, 120, NULL),
('스토케 플렉시바스', '스토케', 'furniture', 0, 48, NULL),
('스토케 스텝스', '스토케', 'furniture', 0, 36, NULL),

-- 디자인스킨
('디자인스킨 케이크 소파', '디자인스킨', 'furniture', 12, 72, NULL),
('디자인스킨 폴더매트', '디자인스킨', 'furniture', 0, 72, NULL),
('디자인스킨 범퍼침대', '디자인스킨', 'furniture', 0, 60, NULL),
('디자인스킨 터널 소파', '디자인스킨', 'furniture', 12, 72, NULL);

-- =====================================================
-- 완구: 헬로카봇, 미미월드
-- =====================================================

INSERT INTO products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
-- 헬로카봇 (초이락)
('헬로카봇 스톰X', '초이락', 'toy', 36, 96, NULL),
('헬로카봇 마이티K', '초이락', 'toy', 36, 96, NULL),
('헬로카봇 댄디', '초이락', 'toy', 36, 84, NULL),
('헬로카봇 에이스', '초이락', 'toy', 36, 84, NULL),
('헬로카봇 아머', '초이락', 'toy', 36, 96, NULL),

-- 미미월드
('미미 시크릿쥬쥬 인형', '미미월드', 'toy', 36, 84, NULL),
('미미 캐리 소꿉놀이', '미미월드', 'toy', 36, 72, NULL),
('미미 멜로디 피아노', '미미월드', 'toy', 24, 60, NULL),
('미미 뷰티 화장대', '미미월드', 'toy', 36, 84, NULL),
('미미 병원놀이', '미미월드', 'toy', 36, 72, NULL);

-- =====================================================
-- 침구류: 밤부베베
-- =====================================================

INSERT INTO products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
('밤부베베 대나무 이불', '밤부베베', 'etc', 0, 36, NULL),
('밤부베베 낮잠이불 세트', '밤부베베', 'etc', 12, 72, NULL),
('밤부베베 속싸개', '밤부베베', 'etc', 0, 6, NULL),
('밤부베베 베개', '밤부베베', 'etc', 6, 36, NULL);

-- =====================================================
-- 의류: 베베드피노, 모이몰른, 슈슈앤크라
-- =====================================================

INSERT INTO products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
-- 베베드피노
('베베드피노 클래식 맨투맨', '베베드피노', 'clothing', 12, 96, NULL),
('베베드피노 조거팬츠', '베베드피노', 'clothing', 12, 96, NULL),
('베베드피노 패딩점퍼', '베베드피노', 'clothing', 12, 96, NULL),

-- 모이몰른
('모이몰른 오가닉 바디수트', '모이몰른', 'clothing', 0, 24, NULL),
('모이몰른 플리스 아우터', '모이몰른', 'clothing', 6, 72, NULL),
('모이몰른 내복 세트', '모이몰른', 'clothing', 12, 72, NULL),

-- 슈슈앤크라
('슈슈앤크라 원피스', '슈슈앤크라', 'clothing', 12, 84, NULL),
('슈슈앤크라 레깅스', '슈슈앤크라', 'clothing', 12, 84, NULL);

-- =====================================================
-- 안전용품: 아누리
-- =====================================================

INSERT INTO products (name, brand, category, recommended_age_start, recommended_age_end, image_url) VALUES
('아누리 안전문', '아누리', 'furniture', 6, 36, NULL),
('아누리 모서리 보호대', '아누리', 'etc', 6, 36, NULL),
('아누리 콘센트 커버', '아누리', 'etc', 6, 36, NULL),
('아누리 서랍 잠금장치', '아누리', 'etc', 6, 36, NULL);

-- =====================================================
-- 추가 리뷰 (70개)
-- =====================================================

-- 웅진씽크빅 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 60, 72, 5, '웅진씽크빅 책이 정말 좋아요. 아이가 과학에 관심을 많이 갖게 됐어요.', '과학 흥미 유발, 내용 풍부', '가격이 비쌈'
FROM products p WHERE p.name = '사이언스 2025' AND p.brand = '웅진씽크빅';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 24, 5, '첫 그림책으로 딱 좋아요. 색감도 예쁘고 내용도 재미있어요.', '영아에게 적합, 색감 예쁨', '책이 두꺼워 무거움'
FROM products p WHERE p.name = '곰돌이 베이비북' AND p.brand = '웅진씽크빅';

-- 키즈스콜레 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 36, 60, 4, '키즈스콜레 책 품질이 정말 좋습니다. 가격대비 만족해요.', '품질 좋음, 내용 알참', '전집이라 양 많음'
FROM products p WHERE p.name = '100일 독서 스타터' AND p.brand = '키즈스콜레';

-- 한솔교육 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 48, 60, 5, '한글나라로 한글 뗐어요! 정말 감사합니다.', '한글 학습 효과 좋음', '가격이 비쌈'
FROM products p WHERE p.name = '신기한 한글나라' AND p.brand = '한솔교육';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 48, 60, 5, '한솔 수학나라로 숫자 개념 잡았어요.', '수학 기초 탄탄', '학습량 많음'
FROM products p WHERE p.name = '수학나라' AND p.brand = '한솔교육';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 60, 72, 5, '한솔 영어나라 파닉스 배우기 좋아요.', '영어 입문용으로 좋음', '원어민 발음은 아님'
FROM products p WHERE p.name = '영어나라' AND p.brand = '한솔교육';

-- 예림당 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 84, 108, 5, 'Why 시리즈는 초등학생 필독서에요. 아이가 정말 좋아해요.', '학습만화로 재미있게 공부', '시리즈가 많아 모으기 부담'
FROM products p WHERE p.name = 'Why? 시리즈' AND p.brand = '예림당';

-- 꿈꾸는달팽이 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 42, 54, 4, '꿈꾸는달팽이 자연관찰 그림책 사진도 선명하고 좋아요.', '사진 퀄리티 좋음', '양이 적음'
FROM products p WHERE p.name = '자연관찰 그림책' AND p.brand = '꿈꾸는달팽이';

-- 부가부 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 36, 5, '부가부 유모차 5년째 1위인 이유가 있어요. 최고입니다.', '품질 최고, 디자인 좋음', '가격이 비쌈'
FROM products p WHERE p.name = '부가부 폭스5' AND p.brand = '부가부';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 12, 36, 5, '휴대용으로 부가부 버터플라이 강추! 진짜 가볍고 접기 편해요.', '초경량, 접기 편리', '수납공간 작음'
FROM products p WHERE p.name = '부가부 버터플라이' AND p.brand = '부가부';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 24, 4, '부가부 비6 가성비 최고 유모차에요.', '가성비 좋음, 편안함', '폭스보다 기능 적음'
FROM products p WHERE p.name = '부가부 비6' AND p.brand = '부가부';

-- 마이크로 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 36, 60, 5, '마이크로 킥보드는 품질이 다릅니다. 안전하고 튼튼해요.', '품질 좋음, 안전', '가격이 비쌈'
FROM products p WHERE p.name = '미니 마이크로 디럭스' AND p.brand = '마이크로';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 72, 96, 5, '맥시 마이크로 초등학생 아이가 매일 타요.', '튼튼함, 오래 사용 가능', '무거움'
FROM products p WHERE p.name = '맥시 마이크로 디럭스' AND p.brand = '마이크로';

-- 뉴나 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 2, 10, 5, '뉴나 바운서에서 아기가 잠을 정말 잘 자요.', '안정감, 디자인 좋음', '가격이 비쌈'
FROM products p WHERE p.name = '뉴나 리프 그로우' AND p.brand = '뉴나';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 30, 5, '뉴나 트립 여행용으로 딱이에요. 접으면 정말 작아져요.', '휴대 편리, 가벼움', '수납 공간 작음'
FROM products p WHERE p.name = '뉴나 트립 LX' AND p.brand = '뉴나';

-- 삼천리 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 48, 72, 4, '삼천리 자전거 튼튼하고 좋아요. 국산 브랜드라 AS도 편해요.', 'AS 좋음, 튼튼함', '디자인 평범'
FROM products p WHERE p.name = '삼천리 아이코닉 14' AND p.brand = '삼천리';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 60, 84, 5, '삼천리 16인치 유치원생 아이가 잘 타요.', '안정적, 크기 적당', '색상 선택폭 좁음'
FROM products p WHERE p.name = '삼천리 아이코닉 16' AND p.brand = '삼천리';

-- 디르로테 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 36, 60, 5, '디르로테 전동차 아이가 정말 좋아해요! 실물이 더 멋져요.', '실물 멋짐, 아이 좋아함', '충전 오래 걸림'
FROM products p WHERE p.name = '벤츠 AMG GT' AND p.brand = '디르로테';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 36, 60, 5, 'BMW 전동차 실물이 진짜 멋있어요!', '디자인 좋음', '보관 공간 필요'
FROM products p WHERE p.name = 'BMW i8' AND p.brand = '디르로테';

-- 더블하트 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 18, 5, '더블하트 세정제 잔여물 없이 깔끔해요. 향도 순해요.', '세척력 좋음, 향 순함', '용량 작음'
FROM products p WHERE p.name = '더블하트 젖병세정제' AND p.brand = '더블하트';

-- 비앤비 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 24, 5, '비앤비 세탁세제 아기 피부에 자극없어요. 향도 좋고요.', '순한 성분, 향 좋음', '세척력 약간 약함'
FROM products p WHERE p.name = '비앤비 유아세탁세제' AND p.brand = '비앤비';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 12, 5, '비앤비 젖병세정제 거품도 잘나고 헹굼도 깨끗해요.', '거품 좋음, 헹굼 깔끔', '펌프 고장 가끔'
FROM products p WHERE p.name = '비앤비 젖병세정제' AND p.brand = '비앤비';

-- 네이쳐러브메레 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 12, 4, '네이쳐러브메레 천연성분이라 안심이에요.', '천연 성분', '가격이 비쌈'
FROM products p WHERE p.name = '네이쳐러브메레 젖병세정제' AND p.brand = '네이쳐러브메레';

-- 모윰 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 8, 26, 5, '모윰 흡착식판 진짜 잘 붙어요! 아기가 못 떼어내요.', '흡착력 좋음, 디자인 예쁨', '세척시 조심해야함'
FROM products p WHERE p.name = '모윰 실리콘 흡착식판' AND p.brand = '모윰';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 7, 19, 5, '모윰 이유식 스푼 부드러워서 아기 입에 상처 안나요.', '부드러움, 안전함', '작아서 많이 못 뜸'
FROM products p WHERE p.name = '모윰 이유식 스푼' AND p.brand = '모윰';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 8, 20, 5, '모윰 턱받이 정말 많이 받아줘요. 방수도 잘 돼요.', '방수 좋음, 양 많이 받음', '목 부분 조금 불편'
FROM products p WHERE p.name = '모윰 턱받이' AND p.brand = '모윰';

-- 블루마마 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 10, 28, 4, '블루마마 식판 디자인도 예쁘고 기능도 좋아요.', '디자인 예쁨', '흡착력 모윰보다 약함'
FROM products p WHERE p.name = '블루마마 흡착식판' AND p.brand = '블루마마';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 12, 30, 4, '블루마마 빨대컵 디자인 예쁘고 기능도 좋아요.', '디자인 예쁨', '뚜껑 닫기 살짝 어려움'
FROM products p WHERE p.name = '블루마마 빨대컵' AND p.brand = '블루마마';

-- 그로미미 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 2, 14, 5, '그로미미 젖병 역류 방지 기능이 정말 좋아요.', '역류 방지, 안전함', '부품 많음'
FROM products p WHERE p.name = '그로미미 PPSU 젖병' AND p.brand = '그로미미';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 12, 30, 5, '그로미미 빨대컵 새지 않아서 외출할 때 꼭 챙겨요.', '누수 방지, 휴대 편리', '세척 어려움'
FROM products p WHERE p.name = '그로미미 빨대컵' AND p.brand = '그로미미';

-- 에디슨 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 30, 42, 5, '에디슨 젓가락으로 젓가락질 금방 배웠어요!', '젓가락 교육용 최고', '손가락 구멍 아이에 따라 맞지 않을 수 있음'
FROM products p WHERE p.name = '에디슨 젓가락 1단계' AND p.brand = '에디슨';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 42, 54, 5, '에디슨 2단계로 업그레이드했어요. 젓가락질 완성!', '단계별 학습 가능', '플라스틱 재질'
FROM products p WHERE p.name = '에디슨 젓가락 2단계' AND p.brand = '에디슨';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 18, 36, 5, '에디슨 스푼포크 세트 아이 손에 딱 맞아요.', '사이즈 적당, 잡기 편함', '스테인리스가 아님'
FROM products p WHERE p.name = '에디슨 스푼포크세트' AND p.brand = '에디슨';

-- 락앤락 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 18, 5, '락앤락 이유식용기 밀폐력 최고예요.', '밀폐력 좋음, 가격 적당', '플라스틱 냄새'
FROM products p WHERE p.name = '락앤락 이유식 보관용기' AND p.brand = '락앤락';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 7, 19, 5, '락앤락 유리용기 열탕소독도 되고 좋아요.', '열탕소독 가능, 안전함', '무거움'
FROM products p WHERE p.name = '락앤락 유리 이유식용기' AND p.brand = '락앤락';

-- 글라스락 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 18, 4, '글라스락 유리용기 전자레인지 사용해도 안전해서 좋아요.', '전자레인지 사용 가능', '유리라 조심해야함'
FROM products p WHERE p.name = '글라스락 이유식 세트' AND p.brand = '글라스락';

-- 퍼기 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 8, 20, 5, '퍼기 실리콘 용기 전자레인지에 바로 돌릴 수 있어서 편해요.', '전자레인지 사용 가능, 부드러움', '뚜껑 헐거움'
FROM products p WHERE p.name = '퍼기 실리콘 보관용기' AND p.brand = '퍼기';

-- 몽디에스 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 2, 26, 5, '몽디에스 로션 민감한 아기 피부에 자극 없어요.', '순한 성분, 흡수 빠름', '가격이 비쌈'
FROM products p WHERE p.name = '몽디에스 수딩 로션' AND p.brand = '몽디에스';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 12, 36, 5, '몽디에스 선크림 발림성 좋고 백탁 없어요.', '백탁 없음, 순함', '지속력 짧음'
FROM products p WHERE p.name = '몽디에스 선크림' AND p.brand = '몽디에스';

-- 아토팜 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 36, 5, '아토팜 로션은 아토피 있는 아이한테 정말 좋아요.', '아토피에 효과', '양 적음'
FROM products p WHERE p.name = '아토팜 MLE 로션' AND p.brand = '아토팜';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 3, 27, 5, '아토팜 젤로션 촉촉하고 흡수 빨라요.', '흡수 빠름, 가벼움', '겨울에 보습 부족'
FROM products p WHERE p.name = '아토팜 수딩 젤 로션' AND p.brand = '아토팜';

-- 스토케 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 66, 5, '트립트랩 의자 신생아때부터 지금까지 계속 쓰고 있어요. 진짜 평생의자!', '성장에 따라 조절, 튼튼함', '가격이 비쌈'
FROM products p WHERE p.name = '스토케 트립트랩' AND p.brand = '스토케';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 48, 5, '스토케 슬리피 침대 디자인도 예쁘고 오래 써요.', '디자인 좋음, 오래 사용', '가격 비쌈'
FROM products p WHERE p.name = '스토케 슬리피' AND p.brand = '스토케';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 0, 36, 5, '스토케 플렉시바스 접어서 보관하기 편해요.', '접이식, 보관 편리', '작은 아기에겐 큼'
FROM products p WHERE p.name = '스토케 플렉시바스' AND p.brand = '스토케';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 36, 5, '스토케 스텝스 하이체어 디자인 예쁘고 안정적이에요.', '안정적, 디자인 좋음', '조립 복잡'
FROM products p WHERE p.name = '스토케 스텝스' AND p.brand = '스토케';

-- 디자인스킨 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 18, 54, 5, '디자인스킨 소파 아이가 뛰어놀아도 안전해요.', '안전함, 쿠션감 좋음', '먼지 잘 붙음'
FROM products p WHERE p.name = '디자인스킨 케이크 소파' AND p.brand = '디자인스킨';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 42, 5, '디자인스킨 매트 두께감 있고 쿠션감 좋아요.', '두께 적당, 접이식', '무거움'
FROM products p WHERE p.name = '디자인스킨 폴더매트' AND p.brand = '디자인스킨';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 12, 48, 5, '디자인스킨 범퍼침대 안전하고 예뻐요.', '안전함, 디자인 좋음', '공간 많이 차지'
FROM products p WHERE p.name = '디자인스킨 범퍼침대' AND p.brand = '디자인스킨';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 24, 48, 5, '디자인스킨 터널소파 아이가 숨바꼭질해요.', '놀이용으로 좋음', '청소 어려움'
FROM products p WHERE p.name = '디자인스킨 터널 소파' AND p.brand = '디자인스킨';

-- 헬로카봇 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 48, 72, 5, '헬로카봇 아들이 너무 좋아해요! 변신하는게 신기하대요.', '아이가 좋아함, 변신 재미', '부품 잃어버리기 쉬움'
FROM products p WHERE p.name = '헬로카봇 스톰X' AND p.brand = '초이락';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 48, 60, 5, '헬로카봇 마이티K 대형이라 더 멋있어요.', '크기 큼, 멋있음', '가격 비쌈'
FROM products p WHERE p.name = '헬로카봇 마이티K' AND p.brand = '초이락';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 42, 54, 5, '헬로카봇 댄디 아들 생일선물로 대성공!', '선물용 좋음', '작은 부품 있음'
FROM products p WHERE p.name = '헬로카봇 댄디' AND p.brand = '초이락';

-- 미미월드 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 48, 72, 5, '미미월드 인형 딸아이 최애템이에요.', '디자인 예쁨, 아이 좋아함', '옷 별매'
FROM products p WHERE p.name = '미미 시크릿쥬쥬 인형' AND p.brand = '미미월드';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 42, 66, 5, '미미 소꿉놀이 세트 완전 알차요.', '구성 알참', '플라스틱 냄새'
FROM products p WHERE p.name = '미미 캐리 소꿉놀이' AND p.brand = '미미월드';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 30, 54, 5, '미미 피아노 건반 누르면 불 들어와서 아이가 좋아해요.', '불빛, 소리 좋음', '배터리 소모 빠름'
FROM products p WHERE p.name = '미미 멜로디 피아노' AND p.brand = '미미월드';

-- 밤부베베 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 6, 30, 5, '밤부베베 이불 여름에도 시원하고 좋아요.', '통기성 좋음, 시원함', '가격 비쌈'
FROM products p WHERE p.name = '밤부베베 대나무 이불' AND p.brand = '밤부베베';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 24, 48, 5, '밤부베베 낮잠이불 어린이집에서 칭찬받았어요.', '품질 좋음, 휴대 편리', '세탁 조심해야함'
FROM products p WHERE p.name = '밤부베베 낮잠이불 세트' AND p.brand = '밤부베베';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 12, 36, 4, '밤부베베 베개 통기성 좋아서 여름에도 시원해요.', '통기성 좋음', '높이 낮음'
FROM products p WHERE p.name = '밤부베베 베개' AND p.brand = '밤부베베';

-- 베베드피노 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 24, 60, 5, '베베드피노 옷 품질이 정말 좋아요. 세탁해도 안 줄어요.', '품질 좋음, 세탁에 강함', '가격 비쌈'
FROM products p WHERE p.name = '베베드피노 클래식 맨투맨' AND p.brand = '베베드피노';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 30, 54, 5, '베베드피노 조거팬츠 활동하기 편해서 자주 입혀요.', '편안함, 활동성 좋음', '색상 빨리 바램'
FROM products p WHERE p.name = '베베드피노 조거팬츠' AND p.brand = '베베드피노';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 36, 48, 4, '베베드피노 패딩 따뜻하고 가벼워요.', '가벼움, 따뜻함', '비쌈'
FROM products p WHERE p.name = '베베드피노 패딩점퍼' AND p.brand = '베베드피노';

-- 모이몰른 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 3, 15, 5, '모이몰른 바디수트 오가닉이라 안심돼요.', '오가닉 소재, 순함', '가격 비쌈'
FROM products p WHERE p.name = '모이몰른 오가닉 바디수트' AND p.brand = '모이몰른';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 24, 48, 5, '모이몰른 내복 부드럽고 아이가 편해해요.', '부드러움, 편안함', '사이즈 작은편'
FROM products p WHERE p.name = '모이몰른 내복 세트' AND p.brand = '모이몰른';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 18, 30, 5, '모이몰른 플리스 아우터 가볍고 따뜻해요.', '가벼움, 보온성', '정전기'
FROM products p WHERE p.name = '모이몰른 플리스 아우터' AND p.brand = '모이몰른';

-- 슈슈앤크라 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 36, 60, 4, '슈슈앤크라 원피스 예뻐서 선물용으로도 좋아요.', '디자인 예쁨', '세탁 조심'
FROM products p WHERE p.name = '슈슈앤크라 원피스' AND p.brand = '슈슈앤크라';

-- 아누리 리뷰
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 10, 34, 5, '아누리 안전문 설치 쉽고 튼튼해요.', '설치 쉬움, 안전함', '문 열때 소음'
FROM products p WHERE p.name = '아누리 안전문' AND p.brand = '아누리';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 8, 30, 5, '아누리 모서리보호대 6년 연속 1위답게 품질 좋아요.', '품질 좋음, 잘 붙음', '떼어내기 어려움'
FROM products p WHERE p.name = '아누리 모서리 보호대' AND p.brand = '아누리';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 10, 30, 5, '아누리 콘센트커버 필수템이에요. 안전 최고!', '안전함, 필수템', '콘센트 모양에 따라 안 맞을 수 있음'
FROM products p WHERE p.name = '아누리 콘센트 커버' AND p.brand = '아누리';

-- 추가 리뷰들
INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 48, 72, 5, '웅진 마술피리 그림책 클래식 명작이 다 있어서 좋아요.', '명작 전집, 그림 예쁨', '두꺼워서 무거움'
FROM products p WHERE p.name = '마술피리 그림책' AND p.brand = '웅진씽크빅';

INSERT INTO reviews (product_id, start_age_month, end_age_month, rating, comment, pros, cons)
SELECT p.id, 60, 72, 5, '키즈스콜레 문해력 전집 학교 가기 전 필수에요.', '문해력 향상', '분량 많음'
FROM products p WHERE p.name = '문해력 기초 전집' AND p.brand = '키즈스콜레';
