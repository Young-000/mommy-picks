'use client';

import { useState } from 'react';

type SafetyCertType = 'KC' | 'KPS' | 'CE' | 'ASTM' | string;

interface SafetyCertBadgeProps {
  certNumber: string | null;
  certType: SafetyCertType | null;
  manufacturer?: string | null;
  originCountry?: string | null;
  showDetails?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const CERT_INFO: Record<string, {
  name: string;
  fullName: string;
  description: string;
  color: string;
  bgColor: string;
  icon: string;
}> = {
  KC: {
    name: 'KC',
    fullName: 'Korea Certification',
    description: '국가통합인증마크. 어린이제품 안전특별법에 따른 안전인증을 받은 제품입니다.',
    color: 'text-green-700',
    bgColor: 'bg-green-50 border-green-200',
    icon: '🛡️',
  },
  KPS: {
    name: 'KPS',
    fullName: 'Korea Product Safety',
    description: '한국제품안전협회 인증. 제품의 안전성을 검증받은 제품입니다.',
    color: 'text-blue-700',
    bgColor: 'bg-blue-50 border-blue-200',
    icon: '✅',
  },
  CE: {
    name: 'CE',
    fullName: 'Conformité Européenne',
    description: '유럽연합 안전인증. EU 시장에서 판매 가능한 안전기준을 충족한 제품입니다.',
    color: 'text-indigo-700',
    bgColor: 'bg-indigo-50 border-indigo-200',
    icon: '🇪🇺',
  },
  ASTM: {
    name: 'ASTM',
    fullName: 'American Society for Testing and Materials',
    description: '미국재료시험협회 기준 충족. 미국 안전 표준을 준수한 제품입니다.',
    color: 'text-purple-700',
    bgColor: 'bg-purple-50 border-purple-200',
    icon: '🇺🇸',
  },
};

export function SafetyCertBadge({
  certNumber,
  certType,
  manufacturer,
  originCountry,
  showDetails = false,
  size = 'md',
}: SafetyCertBadgeProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // 인증 정보가 없으면 미인증 표시
  if (!certNumber && !certType) {
    return (
      <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-gray-100 border border-gray-200 ${
        size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'
      }`}>
        <span className="text-gray-400">⚠️</span>
        <span className="text-gray-500">안전인증 정보 없음</span>
      </div>
    );
  }

  const certInfo = certType ? CERT_INFO[certType.toUpperCase()] : null;
  const displayInfo = certInfo || {
    name: certType || '인증',
    fullName: certType || '안전인증',
    description: '안전인증을 받은 제품입니다.',
    color: 'text-gray-700',
    bgColor: 'bg-gray-50 border-gray-200',
    icon: '✓',
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2',
  };

  return (
    <div className="inline-block">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`inline-flex items-center gap-1.5 rounded-lg border transition-all ${displayInfo.bgColor} ${sizeClasses[size]} hover:shadow-sm`}
      >
        <span>{displayInfo.icon}</span>
        <span className={`font-semibold ${displayInfo.color}`}>{displayInfo.name}</span>
        {certNumber && size !== 'sm' && (
          <span className="text-gray-500">인증</span>
        )}
        {showDetails && (
          <svg
            className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </button>

      {/* 상세 정보 팝업 */}
      {isExpanded && showDetails && (
        <div className="mt-2 p-4 bg-white rounded-xl border border-gray-200 shadow-lg max-w-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">{displayInfo.icon}</span>
            <div>
              <h4 className={`font-bold ${displayInfo.color}`}>{displayInfo.name} 인증</h4>
              <p className="text-xs text-gray-500">{displayInfo.fullName}</p>
            </div>
          </div>

          <p className="text-sm text-gray-600 mb-3">{displayInfo.description}</p>

          <div className="space-y-2 text-sm">
            {certNumber && (
              <div className="flex items-center justify-between">
                <span className="text-gray-500">인증번호</span>
                <span className="font-mono text-gray-900 bg-gray-100 px-2 py-0.5 rounded">
                  {certNumber}
                </span>
              </div>
            )}
            {manufacturer && (
              <div className="flex items-center justify-between">
                <span className="text-gray-500">제조사</span>
                <span className="text-gray-900">{manufacturer}</span>
              </div>
            )}
            {originCountry && (
              <div className="flex items-center justify-between">
                <span className="text-gray-500">원산지</span>
                <span className="text-gray-900">{originCountry}</span>
              </div>
            )}
          </div>

          {certType === 'KC' && certNumber && (
            <a
              href={`https://www.safetykorea.kr/search/searchProduct.do?searchWord=${encodeURIComponent(certNumber)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 block text-center text-sm text-green-600 hover:text-green-700 hover:underline"
            >
              안전정보포털에서 확인하기 →
            </a>
          )}
        </div>
      )}
    </div>
  );
}

// 인증 정보 요약 컴포넌트
interface SafetyCertSummaryProps {
  certNumber: string | null;
  certType: string | null;
  manufacturer?: string | null;
  originCountry?: string | null;
}

export function SafetyCertSummary({
  certNumber,
  certType,
  manufacturer,
  originCountry,
}: SafetyCertSummaryProps) {
  const hasCert = certNumber || certType;

  return (
    <div className={`rounded-xl border p-4 ${hasCert ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
          hasCert ? 'bg-green-100' : 'bg-gray-100'
        }`}>
          <span className="text-xl">{hasCert ? '🛡️' : '❓'}</span>
        </div>
        <div>
          <h3 className={`font-bold ${hasCert ? 'text-green-800' : 'text-gray-700'}`}>
            {hasCert ? '안전인증 제품' : '인증정보 없음'}
          </h3>
          <p className="text-xs text-gray-500">
            {hasCert ? '안전 기준을 충족한 제품입니다' : '인증 정보가 등록되지 않았습니다'}
          </p>
        </div>
      </div>

      {hasCert && (
        <div className="grid grid-cols-2 gap-3 text-sm">
          {certType && (
            <div>
              <p className="text-gray-500 text-xs mb-0.5">인증 유형</p>
              <p className="font-medium text-gray-900">{certType}</p>
            </div>
          )}
          {certNumber && (
            <div>
              <p className="text-gray-500 text-xs mb-0.5">인증번호</p>
              <p className="font-mono text-gray-900 text-xs">{certNumber}</p>
            </div>
          )}
          {manufacturer && (
            <div>
              <p className="text-gray-500 text-xs mb-0.5">제조사</p>
              <p className="font-medium text-gray-900">{manufacturer}</p>
            </div>
          )}
          {originCountry && (
            <div>
              <p className="text-gray-500 text-xs mb-0.5">원산지</p>
              <p className="font-medium text-gray-900">{originCountry}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
