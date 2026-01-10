'use client';

import React from 'react';
import { Card, CardContent } from './Card';
import { Button } from './Button';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <Card className="border-red-100">
          <CardContent className="text-center py-12">
            <span className="text-5xl mb-4 block">😵</span>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              앗, 문제가 발생했어요
            </h2>
            <p className="text-gray-600 mb-6">
              페이지를 불러오는 중 오류가 발생했습니다.<br />
              잠시 후 다시 시도해주세요.
            </p>
            <Button onClick={this.handleRetry}>다시 시도</Button>
          </CardContent>
        </Card>
      );
    }

    return this.props.children;
  }
}

// 함수형 컴포넌트에서 사용하기 쉬운 래퍼
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: React.ReactNode
): React.FC<P> {
  return function WrappedComponent(props: P) {
    return (
      <ErrorBoundary fallback={fallback}>
        <Component {...props} />
      </ErrorBoundary>
    );
  };
}
