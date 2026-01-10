import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

type ProductInput = {
  name: string;
  brand: string;
  category: 'toy' | 'book' | 'feeding' | 'diaper' | 'clothing' | 'stroller' | 'furniture' | 'etc';
  recommended_age_start?: number;
  recommended_age_end?: number;
};

const products: ProductInput[] = [
  // 장난감 (toy)
  { name: '점퍼루 레인포레스트', brand: 'Fisher-Price', category: 'toy', recommended_age_start: 4, recommended_age_end: 12 },
  { name: '바운스 바운스 점퍼루', brand: 'Bright Starts', category: 'toy', recommended_age_start: 4, recommended_age_end: 12 },
  { name: '디럭스 킥앤플레이 아기체육관', brand: 'Fisher-Price', category: 'toy', recommended_age_start: 0, recommended_age_end: 12 },
  { name: '짐니 토탈 플레이그라운드', brand: 'Tiny Love', category: 'toy', recommended_age_start: 0, recommended_age_end: 18 },
  { name: '레인보우 스태커', brand: 'Fisher-Price', category: 'toy', recommended_age_start: 6, recommended_age_end: 36 },
  { name: '듀플로 놀이상자', brand: 'LEGO', category: 'toy', recommended_age_start: 18, recommended_age_end: 60 },
  { name: '말하는 뽀로로', brand: '뽀로로', category: 'toy', recommended_age_start: 12, recommended_age_end: 48 },
  { name: '미니 피아노', brand: 'Fisher-Price', category: 'toy', recommended_age_start: 6, recommended_age_end: 36 },
  { name: '오볼 클래식', brand: 'Oball', category: 'toy', recommended_age_start: 0, recommended_age_end: 24 },
  { name: '맨하탄 토이 윙클', brand: 'Manhattan Toy', category: 'toy', recommended_age_start: 0, recommended_age_end: 24 },
  { name: '소피 더 기린', brand: 'Sophie la Girafe', category: 'toy', recommended_age_start: 0, recommended_age_end: 24 },
  { name: '뉴 매직 사운드블럭', brand: 'K\'s Kids', category: 'toy', recommended_age_start: 12, recommended_age_end: 36 },

  // 수유용품 (feeding)
  { name: '옵션스+ 젖병 세트', brand: "Dr. Brown's", category: 'feeding', recommended_age_start: 0, recommended_age_end: 12 },
  { name: '내추럴 젖병', brand: 'Philips Avent', category: 'feeding', recommended_age_start: 0, recommended_age_end: 12 },
  { name: '실리콘 젖병', brand: 'Comotomo', category: 'feeding', recommended_age_start: 0, recommended_age_end: 12 },
  { name: 'PPSU 젖병', brand: 'Hegen', category: 'feeding', recommended_age_start: 0, recommended_age_end: 12 },
  { name: '원터치 젖병', brand: 'MotherK', category: 'feeding', recommended_age_start: 0, recommended_age_end: 12 },
  { name: '포뮬러 프로 어드밴스드', brand: 'Baby Brezza', category: 'feeding', recommended_age_start: 0, recommended_age_end: 24 },
  { name: 'UV 젖병소독기', brand: 'Upang', category: 'feeding', recommended_age_start: 0, recommended_age_end: 24 },
  { name: '스팀 젖병소독기', brand: 'Cocomam', category: 'feeding', recommended_age_start: 0, recommended_age_end: 24 },
  { name: '이유식 마스터', brand: 'Beaba', category: 'feeding', recommended_age_start: 4, recommended_age_end: 24 },
  { name: '실리콘 이유식기 세트', brand: 'ezpz', category: 'feeding', recommended_age_start: 4, recommended_age_end: 36 },
  { name: '360 빨대컵', brand: 'Munchkin', category: 'feeding', recommended_age_start: 6, recommended_age_end: 48 },
  { name: '푸드 피더', brand: 'Nuby', category: 'feeding', recommended_age_start: 6, recommended_age_end: 24 },

  // 유모차 (stroller)
  { name: '폭스 5', brand: 'Bugaboo', category: 'stroller', recommended_age_start: 0, recommended_age_end: 48 },
  { name: '익스플로리 X', brand: 'Stokke', category: 'stroller', recommended_age_start: 0, recommended_age_end: 48 },
  { name: '퀴드 2', brand: 'Inglesina', category: 'stroller', recommended_age_start: 0, recommended_age_end: 48 },
  { name: '밀로스 Z2', brand: 'Cybex', category: 'stroller', recommended_age_start: 0, recommended_age_end: 48 },
  { name: '원픽스 360', brand: 'Daiichi', category: 'stroller', recommended_age_start: 0, recommended_age_end: 48 },
  { name: '요요2', brand: 'Babyzen', category: 'stroller', recommended_age_start: 0, recommended_age_end: 48 },
  { name: '레볼루션 플렉스', brand: 'BOB', category: 'stroller', recommended_age_start: 0, recommended_age_end: 48 },
  { name: '시티 미니 GT2', brand: 'Baby Jogger', category: 'stroller', recommended_age_start: 0, recommended_age_end: 48 },
  { name: '해피 2 절충형', brand: 'Combi', category: 'stroller', recommended_age_start: 1, recommended_age_end: 36 },
  { name: '젠 A3', brand: 'Aprica', category: 'stroller', recommended_age_start: 0, recommended_age_end: 36 },

  // 기저귀 (diaper)
  { name: '매직팬티', brand: '하기스', category: 'diaper', recommended_age_start: 0, recommended_age_end: 36 },
  { name: '네이처메이드', brand: '하기스', category: 'diaper', recommended_age_start: 0, recommended_age_end: 36 },
  { name: '퓨어앤내추럴', brand: 'Pampers', category: 'diaper', recommended_age_start: 0, recommended_age_end: 36 },
  { name: '프리미엄 스킨케어', brand: 'Pampers', category: 'diaper', recommended_age_start: 0, recommended_age_end: 36 },
  { name: '천연코튼', brand: '보솜이', category: 'diaper', recommended_age_start: 0, recommended_age_end: 36 },
  { name: '피부사랑', brand: '마미포코', category: 'diaper', recommended_age_start: 0, recommended_age_end: 36 },
  { name: '오가닉코튼 기저귀', brand: 'GOO.N', category: 'diaper', recommended_age_start: 0, recommended_age_end: 36 },
  { name: '컴포트 터치', brand: 'Libero', category: 'diaper', recommended_age_start: 0, recommended_age_end: 36 },

  // 책 (book)
  { name: '아기 첫 그림책 세트', brand: '웅진주니어', category: 'book', recommended_age_start: 0, recommended_age_end: 24 },
  { name: '사운드북 동요 모음', brand: '핑크퐁', category: 'book', recommended_age_start: 0, recommended_age_end: 36 },
  { name: '한글이 야호 세트', brand: 'EBS', category: 'book', recommended_age_start: 24, recommended_age_end: 72 },
  { name: '뽀로로 첫 낱말 사전', brand: '뽀로로', category: 'book', recommended_age_start: 12, recommended_age_end: 48 },
  { name: '아기 촉감책 세트', brand: '아람', category: 'book', recommended_age_start: 0, recommended_age_end: 24 },
  { name: '세계명작 전집', brand: '한솔교육', category: 'book', recommended_age_start: 36, recommended_age_end: 84 },
  { name: '자연관찰 전집', brand: '한솔교육', category: 'book', recommended_age_start: 24, recommended_age_end: 72 },
  { name: '수학동화 세트', brand: '웅진주니어', category: 'book', recommended_age_start: 36, recommended_age_end: 84 },
  { name: '영어동화 파닉스', brand: 'Oxford', category: 'book', recommended_age_start: 36, recommended_age_end: 84 },
  { name: '잠자리 그림책', brand: '비룡소', category: 'book', recommended_age_start: 0, recommended_age_end: 48 },

  // 의류 (clothing)
  { name: '오가닉 바디수트 세트', brand: 'GAP Baby', category: 'clothing', recommended_age_start: 0, recommended_age_end: 24 },
  { name: '코튼 스냅 바디수트', brand: "Carter's", category: 'clothing', recommended_age_start: 0, recommended_age_end: 24 },
  { name: '에어리즘 메쉬 바디수트', brand: 'UNIQLO Baby', category: 'clothing', recommended_age_start: 0, recommended_age_end: 24 },
  { name: '오가닉 코튼 슬리퍼', brand: 'MUJI Baby', category: 'clothing', recommended_age_start: 0, recommended_age_end: 24 },
  { name: '토끼 우주복', brand: 'Blue Dog', category: 'clothing', recommended_age_start: 0, recommended_age_end: 12 },
  { name: '플리스 방한우주복', brand: 'Petit Bateau', category: 'clothing', recommended_age_start: 0, recommended_age_end: 24 },
  { name: '겨울 패딩 점프수트', brand: 'North Face', category: 'clothing', recommended_age_start: 6, recommended_age_end: 36 },
  { name: '수영복 래쉬가드 세트', brand: 'Speedo', category: 'clothing', recommended_age_start: 6, recommended_age_end: 48 },

  // 가구 (furniture)
  { name: '트립트랩 하이체어', brand: 'Stokke', category: 'furniture', recommended_age_start: 6, recommended_age_end: 120 },
  { name: '범보 플로어시트', brand: 'Bumbo', category: 'furniture', recommended_age_start: 3, recommended_age_end: 14 },
  { name: '노미 하이체어', brand: 'Evomove', category: 'furniture', recommended_age_start: 0, recommended_age_end: 120 },
  { name: '콩 하이체어', brand: 'Beaba', category: 'furniture', recommended_age_start: 6, recommended_age_end: 36 },
  { name: '벨라 하이체어', brand: 'Peg Perego', category: 'furniture', recommended_age_start: 0, recommended_age_end: 36 },
  { name: '아기침대 원목', brand: 'Boori', category: 'furniture', recommended_age_start: 0, recommended_age_end: 36 },
  { name: '슬리피 미니', brand: 'Stokke', category: 'furniture', recommended_age_start: 0, recommended_age_end: 6 },
  { name: '바운서 블리스', brand: 'BabyBjorn', category: 'furniture', recommended_age_start: 0, recommended_age_end: 24 },
  { name: '마마루 스윙', brand: '4moms', category: 'furniture', recommended_age_start: 0, recommended_age_end: 6 },
  { name: '러브투드림 스와들업', brand: 'Love To Dream', category: 'furniture', recommended_age_start: 0, recommended_age_end: 6 },

  // 기타 (etc)
  { name: '아기띠 원', brand: 'BabyBjorn', category: 'etc', recommended_age_start: 0, recommended_age_end: 36 },
  { name: '옴니 360 아기띠', brand: 'Ergobaby', category: 'etc', recommended_age_start: 0, recommended_age_end: 48 },
  { name: '힙시트 캐리어', brand: 'Pognae', category: 'etc', recommended_age_start: 4, recommended_age_end: 36 },
  { name: '카시트 팔라스 G', brand: 'Cybex', category: 'etc', recommended_age_start: 0, recommended_age_end: 144 },
  { name: '360 회전 카시트', brand: 'Daiichi', category: 'etc', recommended_age_start: 0, recommended_age_end: 48 },
  { name: '베이비 모니터', brand: 'Owlet', category: 'etc', recommended_age_start: 0, recommended_age_end: 18 },
  { name: '백색소음기', brand: 'Hatch', category: 'etc', recommended_age_start: 0, recommended_age_end: 60 },
  { name: '기저귀가방 백팩', brand: 'Skip Hop', category: 'etc', recommended_age_start: 0, recommended_age_end: 36 },
  { name: '수유쿠션 C형', brand: 'Boppy', category: 'etc', recommended_age_start: 0, recommended_age_end: 12 },
  { name: '아기 체온계', brand: 'Braun', category: 'etc', recommended_age_start: 0, recommended_age_end: 120 },
];

async function seedProducts() {
  console.log('Starting to seed products...');
  console.log(`Total products to insert: ${products.length}`);

  const { data, error } = await supabase
    .from('products')
    .insert(products)
    .select();

  if (error) {
    console.error('Error inserting products:', error);
    return;
  }

  console.log(`Successfully inserted ${data.length} products!`);
  console.log('Sample inserted products:');
  data.slice(0, 5).forEach((p) => {
    console.log(`  - ${p.brand} ${p.name} (${p.category})`);
  });
}

seedProducts();
