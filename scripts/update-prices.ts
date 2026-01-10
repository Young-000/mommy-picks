#!/usr/bin/env npx ts-node
/**
 * 가격 자동 업데이트 스크립트
 *
 * 실행: npx ts-node scripts/update-prices.ts
 *
 * 기능:
 * - 모든 제품의 최신 가격 조회
 * - 가격 변동 감지 및 히스토리 저장
 * - 가격 하락 시 알림 트리거
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const naverClientId = process.env.NAVER_CLIENT_ID;
const naverClientSecret = process.env.NAVER_CLIENT_SECRET;

const supabase = createClient(supabaseUrl, supabaseKey);

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

interface PriceUpdate {
  productId: string;
  productName: string;
  oldPrice: number | null;
  newPrice: number;
  change: number;
  changePercent: number;
}

async function searchNaverPrice(query: string): Promise<{ lowest: number; highest: number } | null> {
  if (!naverClientId || !naverClientSecret) {
    return null;
  }

  const url = new URL('https://openapi.naver.com/v1/search/shop.json');
  url.searchParams.set('query', query);
  url.searchParams.set('display', '1');
  url.searchParams.set('sort', 'sim');

  try {
    const response = await fetch(url.toString(), {
      headers: {
        'X-Naver-Client-Id': naverClientId,
        'X-Naver-Client-Secret': naverClientSecret,
      },
    });

    if (!response.ok) return null;

    const data = await response.json();
    if (data.items && data.items.length > 0) {
      const item = data.items[0];
      return {
        lowest: parseInt(item.lprice, 10) || 0,
        highest: parseInt(item.hprice, 10) || parseInt(item.lprice, 10) || 0,
      };
    }
  } catch (error) {
    console.error('가격 조회 실패:', error);
  }

  return null;
}

async function updateProductPrices(): Promise<PriceUpdate[]> {
  console.log('📊 가격 업데이트 시작...\n');

  // 모든 제품 조회
  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, brand, lowest_price')
    .order('name');

  if (error || !products) {
    console.error('제품 조회 실패:', error);
    return [];
  }

  console.log(`📦 총 ${products.length}개 제품 가격 업데이트\n`);

  const updates: PriceUpdate[] = [];
  let processed = 0;

  for (const product of products) {
    processed++;
    const progress = Math.round((processed / products.length) * 100);

    // 제품명 + 브랜드로 검색
    const searchQuery = `${product.brand} ${product.name}`.substring(0, 50);
    const price = await searchNaverPrice(searchQuery);

    if (price && price.lowest > 0) {
      const oldPrice = product.lowest_price;
      const newPrice = price.lowest;

      // 가격이 변경되었으면 업데이트
      if (oldPrice !== newPrice) {
        const change = newPrice - (oldPrice || newPrice);
        const changePercent = oldPrice ? ((change / oldPrice) * 100) : 0;

        await supabase
          .from('products')
          .update({
            lowest_price: newPrice,
            highest_price: price.highest,
            price_updated_at: new Date().toISOString(),
          })
          .eq('id', product.id);

        // 가격 히스토리 저장
        await supabase.from('price_history').insert({
          product_id: product.id,
          external_source: 'naver',
          lowest_price: newPrice,
          highest_price: price.highest,
        });

        updates.push({
          productId: product.id,
          productName: product.name,
          oldPrice,
          newPrice,
          change,
          changePercent,
        });

        const emoji = change < 0 ? '📉' : change > 0 ? '📈' : '➖';
        console.log(`  ${emoji} ${product.name}: ${oldPrice?.toLocaleString() || '없음'}원 → ${newPrice.toLocaleString()}원 (${changePercent > 0 ? '+' : ''}${changePercent.toFixed(1)}%)`);

        // 가격 하락 시 알림 체크
        if (change < 0) {
          await checkPriceAlerts(product.id, newPrice);
        }
      }
    }

    // Rate limiting
    await sleep(150);

    // 진행상황 출력 (10% 단위)
    if (processed % Math.ceil(products.length / 10) === 0) {
      console.log(`\n⏳ 진행률: ${progress}% (${processed}/${products.length})\n`);
    }
  }

  return updates;
}

async function checkPriceAlerts(productId: string, currentPrice: number): Promise<void> {
  // 활성 가격 알림 조회
  const { data: alerts } = await supabase
    .from('price_alerts')
    .select('id, user_id, target_price')
    .eq('product_id', productId)
    .eq('is_active', true)
    .lte('target_price', currentPrice);

  if (alerts && alerts.length > 0) {
    console.log(`    🔔 ${alerts.length}개 가격 알림 트리거됨!`);

    // 알림 트리거 처리 (실제로는 이메일/푸시 발송)
    for (const alert of alerts) {
      await supabase
        .from('price_alerts')
        .update({
          triggered_at: new Date().toISOString(),
          is_active: false,
        })
        .eq('id', alert.id);
    }
  }
}

async function generateReport(updates: PriceUpdate[]): Promise<void> {
  console.log('\n' + '='.repeat(60));
  console.log('📋 가격 업데이트 리포트');
  console.log('='.repeat(60));

  if (updates.length === 0) {
    console.log('\n✅ 가격 변동 없음');
    return;
  }

  const priceDrops = updates.filter(u => u.change < 0);
  const priceIncreases = updates.filter(u => u.change > 0);

  console.log(`\n📉 가격 하락: ${priceDrops.length}개`);
  priceDrops.slice(0, 10).forEach(u => {
    console.log(`  - ${u.productName}: ${u.changePercent.toFixed(1)}% 하락`);
  });

  console.log(`\n📈 가격 상승: ${priceIncreases.length}개`);
  priceIncreases.slice(0, 5).forEach(u => {
    console.log(`  - ${u.productName}: +${u.changePercent.toFixed(1)}% 상승`);
  });

  // 최대 하락 제품
  if (priceDrops.length > 0) {
    const maxDrop = priceDrops.reduce((max, u) => u.changePercent < max.changePercent ? u : max);
    console.log(`\n🏆 최대 할인: ${maxDrop.productName} (${maxDrop.changePercent.toFixed(1)}%)`);
  }
}

async function main() {
  console.log('🚀 가격 업데이트 스크립트 시작');
  console.log('시작 시간:', new Date().toLocaleString('ko-KR'));
  console.log('='.repeat(60) + '\n');

  if (!naverClientId || !naverClientSecret) {
    console.log('⚠️  네이버 API 키가 설정되지 않았습니다.');
    console.log('환경변수를 설정해주세요:');
    console.log('  NAVER_CLIENT_ID=your_client_id');
    console.log('  NAVER_CLIENT_SECRET=your_client_secret');
    console.log('\n종료합니다.');
    return;
  }

  const updates = await updateProductPrices();
  await generateReport(updates);

  console.log('\n완료 시간:', new Date().toLocaleString('ko-KR'));
}

main().catch(console.error);
