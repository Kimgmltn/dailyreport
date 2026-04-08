// 공통 API 응답 래퍼 타입

export type ApiSuccess<T> = {
  success: true;
  data: T;
  error: null;
};

export type ApiError = {
  success: false;
  data: null;
  error: {
    code: string;
    message: string;
    detail?: string;
  };
};

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// 페이지네이션 메타 타입
export type PaginationMeta = {
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
};

export type PaginatedData<T> = {
  items: T[];
  pagination: PaginationMeta;
};

// 역할(Role) 타입
export type Role = 'SALESPERSON' | 'MANAGER' | 'ADMIN';

// 보고서 상태 타입
export type ReportStatus = 'DRAFT' | 'SUBMITTED';

// 댓글 대상 필드 타입
export type TargetField = 'problem' | 'plan';
