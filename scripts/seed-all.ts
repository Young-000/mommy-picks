/**
 * 마스터 데이터 수집 스크립트
 *
 * 모든 데이터 수집 스크립트를 순차적으로 실행합니다.
 * 전체 데이터 새로고침 또는 초기 설정에 사용합니다.
 *
 * 실행: npx tsx scripts/seed-all.ts
 *
 * 옵션:
 *   --quick   빠른 수집 (기본 제품만)
 *   --full    전체 수집 (모든 스크립트)
 */

import { spawnSync } from 'child_process';
import * as path from 'path';

const SCRIPTS = {
  quick: [
    'seed-products.ts',
  ],
  full: [
    'seed-products.ts',
    'seed-brands.ts',
    'seed-by-age.ts',
    'seed-specialty.ts',
    'seed-seasonal.ts',
    'seed-premium.ts',
    'seed-boost-categories.ts',
    'seed-popular.ts',
    'seed-niche.ts',
    'seed-final.ts',
    'seed-complete.ts',
    'collect-trends.ts',
    'collect-extra-trends.ts',
    'create-collections.ts',
    'create-seasonal-collections.ts',
    'create-extra-collections.ts',
  ],
};

function runScript(scriptName: string): boolean {
  const scriptPath = path.resolve(__dirname, scriptName);
  console.log(`\n${'═'.repeat(60)}`);
  console.log(`🚀 실행: ${scriptName}`);
  console.log('═'.repeat(60));

  const result = spawnSync('npx', ['tsx', scriptPath], {
    stdio: 'inherit',
    cwd: path.resolve(__dirname, '..'),
    shell: true,
  });

  if (result.status === 0) {
    return true;
  } else {
    console.error(`❌ 오류 발생: ${scriptName}`);
    return false;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const mode = args.includes('--quick') ? 'quick' : 'full';

  console.log('\n');
  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║         🍼 Mommy Picks - 마스터 데이터 수집              ║');
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log(`\n📋 모드: ${mode.toUpperCase()}`);
  console.log(`📊 실행할 스크립트: ${SCRIPTS[mode].length}개`);

  const startTime = Date.now();
  let success = 0;
  let failed = 0;

  for (const script of SCRIPTS[mode]) {
    const result = runScript(script);
    if (result) {
      success++;
    } else {
      failed++;
    }

    // 스크립트 간 간격
    await new Promise(r => setTimeout(r, 1000));
  }

  const endTime = Date.now();
  const duration = Math.round((endTime - startTime) / 1000);

  console.log('\n');
  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║                    📊 최종 결과                          ║');
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log(`\n   ✅ 성공: ${success}개`);
  console.log(`   ❌ 실패: ${failed}개`);
  console.log(`   ⏱️  소요 시간: ${Math.floor(duration / 60)}분 ${duration % 60}초`);

  // 최종 데이터 확인
  console.log('\n\n📊 최종 데이터 확인 중...\n');
  spawnSync('npx', ['tsx', path.resolve(__dirname, 'check-categories.ts')], {
    stdio: 'inherit',
    cwd: path.resolve(__dirname, '..'),
    shell: true,
  });

  console.log('\n🎉 마스터 데이터 수집 완료!\n');
}

main().catch(console.error);
