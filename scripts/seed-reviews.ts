import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

const REVIEW_TEMPLATES = {
  positive: [
    '정말 잘 샀어요! 아이가 너무 좋아해요.',
    '가성비 최고입니다. 추천합니다.',
    '품질이 좋고 오래 쓸 수 있을 것 같아요.',
    '선물로 받았는데 너무 만족합니다.',
    '배송도 빠르고 제품도 좋아요!',
    '사용감이 좋고 아이가 편안해해요.',
    '두번째 구매인데 역시 좋네요.',
    '다른 분들께도 추천드려요!',
    '기대 이상으로 좋았습니다.',
    '매일 사용하는데 튼튼해요.',
  ],
  neutral: [
    '괜찮아요. 무난하게 사용 중입니다.',
    '가격 대비 나쁘지 않아요.',
    '보통이에요. 기대만큼은 아니었어요.',
    '디자인은 예쁜데 실용성은 보통.',
    '다른 제품과 비교해보면 그냥 그래요.',
    '아이가 그냥 그런 듯요.',
    '사용하다보니 익숙해지네요.',
  ],
  negative: [
    '기대보다 별로였어요.',
    '가격에 비해 품질이 아쉬워요.',
    '내구성이 좀 약한 것 같아요.',
    '아이가 금방 싫증내네요.',
  ],
};

const DETAIL_TEMPLATES = {
  toy: [
    '아이 발달에 도움이 되는 것 같아요.',
    '색감이 예쁘고 안전해 보여요.',
    '소리가 나서 아이가 좋아해요.',
    '세척이 편리해서 좋아요.',
    '크기가 적당해서 아이 손에 딱 맞아요.',
  ],
  feeding: [
    '세척이 편하고 위생적이에요.',
    '아이가 거부감 없이 잘 물어요.',
    '누출이 없어서 좋아요.',
    '온도 유지가 잘 돼요.',
    '디자인이 예쁘고 실용적이에요.',
  ],
  stroller: [
    '접이가 편하고 가벼워요.',
    '주행이 부드럽고 조용해요.',
    '통풍이 잘 돼서 여름에도 괜찮아요.',
    '수납공간이 넉넉해요.',
    '디자인이 세련됐어요.',
  ],
  diaper: [
    '통기성이 좋아요.',
    '샘 방지가 잘 돼요.',
    '피부 자극이 없어요.',
    '흡수력이 좋아요.',
    '밤새 사용해도 괜찮아요.',
  ],
  book: [
    '그림이 예쁘고 아이 시선을 끌어요.',
    '종이 질이 좋고 튼튼해요.',
    '내용이 재미있어서 아이가 좋아해요.',
    '반복해서 읽어달라고 해요.',
    '글씨 크기가 적당해요.',
  ],
  clothing: [
    '촉감이 부드럽고 편안해 보여요.',
    '세탁 후에도 형태가 유지돼요.',
    '사이즈가 정확해요.',
    '신축성이 좋아서 활동하기 편해요.',
    '디자인이 귀여워요.',
  ],
  furniture: [
    '조립이 쉬웠어요.',
    '안정감이 있어요.',
    '높이 조절이 편리해요.',
    '오래 사용할 수 있을 것 같아요.',
    '공간 차지가 적어서 좋아요.',
  ],
  etc: [
    '실용적이고 편리해요.',
    '필수템인 것 같아요.',
    '다양하게 활용 가능해요.',
    '품질이 좋아요.',
    '가격 대비 만족스러워요.',
  ],
};

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomRating(): number {
  const weights = [1, 2, 5, 15, 25]; // 1점~5점 가중치
  const total = weights.reduce((a, b) => a + b, 0);
  let random = Math.random() * total;

  for (let i = 0; i < weights.length; i++) {
    random -= weights[i];
    if (random <= 0) return i + 1;
  }
  return 5;
}

function generateReview(category: string) {
  const rating = getRandomRating();
  let comment = '';

  if (rating >= 4) {
    comment = getRandomElement(REVIEW_TEMPLATES.positive);
    const details = DETAIL_TEMPLATES[category as keyof typeof DETAIL_TEMPLATES] || DETAIL_TEMPLATES.etc;
    if (Math.random() > 0.3) {
      comment += ' ' + getRandomElement(details);
    }
  } else if (rating === 3) {
    comment = getRandomElement(REVIEW_TEMPLATES.neutral);
  } else {
    comment = getRandomElement(REVIEW_TEMPLATES.negative);
  }

  return { rating, comment };
}

async function seedReviews() {
  console.log('Fetching products...');

  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('id, name, brand, category, recommended_age_start, recommended_age_end');

  if (productsError || !products) {
    console.error('Error fetching products:', productsError);
    return;
  }

  console.log(`Found ${products.length} products`);

  // 테스트 유저 생성 또는 가져오기
  const testUserIds: string[] = [];
  for (let i = 1; i <= 20; i++) {
    const email = `test${i}@mommy-picks.com`;

    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      testUserIds.push(existingUser.id);
    } else {
      const { data: newUser, error: userError } = await supabase
        .from('users')
        .insert({
          email,
          nickname: `테스트맘${i}`,
          children: [{ name: `아이${i}`, birth_month: Math.floor(Math.random() * 48) }],
        })
        .select('id')
        .single();

      if (newUser) {
        testUserIds.push(newUser.id);
      } else {
        console.error('Error creating user:', userError);
      }
    }
  }

  console.log(`Using ${testUserIds.length} test users`);

  // 각 제품에 대해 리뷰 생성
  const reviews: {
    product_id: string;
    user_id: string;
    rating: number;
    comment: string;
    start_age_month: number;
    end_age_month: number;
  }[] = [];

  for (const product of products) {
    // 제품당 3~8개의 리뷰 생성
    const reviewCount = 3 + Math.floor(Math.random() * 6);

    for (let i = 0; i < reviewCount; i++) {
      const userId = getRandomElement(testUserIds);
      const { rating, comment } = generateReview(product.category);

      // 사용 시작/종료 월령 계산
      const ageStart = product.recommended_age_start || 0;
      const ageEnd = product.recommended_age_end || 36;
      const startAge = ageStart + Math.floor(Math.random() * Math.min(6, ageEnd - ageStart));
      const usagePeriod = 1 + Math.floor(Math.random() * 12);
      const endAge = Math.min(startAge + usagePeriod, ageEnd);

      reviews.push({
        product_id: product.id,
        user_id: userId,
        rating,
        comment,
        start_age_month: startAge,
        end_age_month: endAge,
      });
    }
  }

  console.log(`Generated ${reviews.length} reviews, inserting...`);

  // 배치로 리뷰 삽입
  const batchSize = 50;
  let insertedCount = 0;

  for (let i = 0; i < reviews.length; i += batchSize) {
    const batch = reviews.slice(i, i + batchSize);
    const { error: insertError } = await supabase
      .from('reviews')
      .insert(batch);

    if (insertError) {
      console.error('Error inserting reviews:', insertError);
    } else {
      insertedCount += batch.length;
      console.log(`Inserted ${insertedCount}/${reviews.length} reviews`);
    }
  }

  console.log('Done seeding reviews!');

  // 통계 출력
  const { data: stats } = await supabase
    .from('reviews')
    .select('rating');

  if (stats) {
    const ratingCounts = [0, 0, 0, 0, 0];
    stats.forEach((r: { rating: number }) => ratingCounts[r.rating - 1]++);
    console.log('\nRating distribution:');
    for (let i = 5; i >= 1; i--) {
      console.log(`  ${i}점: ${ratingCounts[i - 1]}개`);
    }
  }
}

seedReviews();
