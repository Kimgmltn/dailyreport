# 영업 일일 보고 시스템 — API 명세서

**문서 버전**: v1.0  
**작성일**: 2025-06-10  
**Base URL**: `https://api.example.com/v1`  
**인증 방식**: Bearer Token (JWT)

---

## 목차

1. [공통 규약](#1-공통-규약)
2. [인증 API](#2-인증-api)
3. [보고서 API](#3-보고서-api)
4. [방문 기록 API](#4-방문-기록-api)
5. [댓글 API](#5-댓글-api)
6. [고객 마스터 API](#6-고객-마스터-api)
7. [영업사원 마스터 API](#7-영업사원-마스터-api)
8. [공통 코드 API](#8-공통-코드-api)
9. [에러 코드 정의](#9-에러-코드-정의)

---

## 1. 공통 규약

### 요청 헤더

| 헤더            | 필수                | 설명                    |
| --------------- | ------------------- | ----------------------- |
| `Authorization` | ✅ (인증 제외)      | `Bearer {access_token}` |
| `Content-Type`  | ✅ (POST/PUT/PATCH) | `application/json`      |
| `Accept`        | ❌                  | `application/json`      |

### 응답 포맷

모든 API는 다음 공통 래퍼 구조로 응답합니다.

```json
{
  "success": true,
  "data": { ... },
  "error": null
}
```

오류 시:

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "REPORT_NOT_FOUND",
    "message": "보고서를 찾을 수 없습니다.",
    "detail": null
  }
}
```

### 페이지네이션

목록 조회 API는 공통 페이지네이션 파라미터를 사용합니다.

**요청 쿼리 파라미터**

| 파라미터 | 타입    | 기본값 | 설명                     |
| -------- | ------- | ------ | ------------------------ |
| `page`   | integer | 1      | 페이지 번호 (1부터 시작) |
| `size`   | integer | 20     | 페이지당 건수 (최대 100) |

**응답 `data` 구조**

```json
{
  "items": [ ... ],
  "pagination": {
    "page": 1,
    "size": 20,
    "totalItems": 142,
    "totalPages": 8
  }
}
```

### 날짜 / 시간 포맷

| 타입       | 포맷                                  | 예시                   |
| ---------- | ------------------------------------- | ---------------------- |
| 날짜       | `YYYY-MM-DD`                          | `2025-06-10`           |
| 시각       | `HH:MM`                               | `09:30`                |
| 타임스탬프 | `YYYY-MM-DDTHH:MM:SSZ` (ISO 8601 UTC) | `2025-06-10T00:30:00Z` |

---

## 2. 인증 API

### POST /auth/login — 로그인

```
POST /auth/login
```

**Request Body**

```json
{
  "employeeId": "S001",
  "password": "P@ssw0rd!"
}
```

| 필드         | 타입   | 필수 | 설명                 |
| ------------ | ------ | ---- | -------------------- |
| `employeeId` | string | ✅   | 사원번호 또는 이메일 |
| `password`   | string | ✅   | 비밀번호             |

**Response 200**

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci...",
    "expiresIn": 3600,
    "salesperson": {
      "salespersonId": 1,
      "name": "홍길동",
      "team": "영업1팀",
      "rank": "팀장",
      "role": "MANAGER"
    }
  },
  "error": null
}
```

| 필드               | 타입    | 설명                                |
| ------------------ | ------- | ----------------------------------- |
| `accessToken`      | string  | JWT Access Token (유효기간 1시간)   |
| `refreshToken`     | string  | JWT Refresh Token (유효기간 7일)    |
| `expiresIn`        | integer | Access Token 만료까지 남은 초       |
| `salesperson.role` | string  | `SALESPERSON` / `MANAGER` / `ADMIN` |

**오류 응답**

| HTTP | 에러 코드             | 설명                        |
| ---- | --------------------- | --------------------------- |
| 401  | `INVALID_CREDENTIALS` | 아이디 또는 비밀번호 불일치 |
| 403  | `ACCOUNT_LOCKED`      | 5회 연속 실패로 계정 잠금   |

---

### POST /auth/logout — 로그아웃

```
POST /auth/logout
```

**Request Body**

```json
{
  "refreshToken": "eyJhbGci..."
}
```

**Response 200**

```json
{
  "success": true,
  "data": null,
  "error": null
}
```

---

### POST /auth/token/refresh — 토큰 갱신

```
POST /auth/token/refresh
```

**Request Body**

```json
{
  "refreshToken": "eyJhbGci..."
}
```

**Response 200**

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGci...",
    "expiresIn": 3600
  },
  "error": null
}
```

**오류 응답**

| HTTP | 에러 코드               | 설명                        |
| ---- | ----------------------- | --------------------------- |
| 401  | `INVALID_REFRESH_TOKEN` | Refresh Token 유효하지 않음 |
| 401  | `EXPIRED_REFRESH_TOKEN` | Refresh Token 만료          |

---

## 3. 보고서 API

### GET /reports — 보고서 목록 조회

```
GET /reports
```

**Query Parameters**

| 파라미터        | 타입    | 필수 | 설명                                         |
| --------------- | ------- | ---- | -------------------------------------------- |
| `startDate`     | string  | ❌   | 조회 시작일 (`YYYY-MM-DD`), 기본값: 당월 1일 |
| `endDate`       | string  | ❌   | 조회 종료일 (`YYYY-MM-DD`), 기본값: 오늘     |
| `salespersonId` | integer | ❌   | 영업사원 ID 필터 (관리자/상급자만 사용 가능) |
| `status`        | string  | ❌   | `DRAFT` / `SUBMITTED` / 미지정(전체)         |
| `page`          | integer | ❌   | 페이지 번호 (기본값: 1)                      |
| `size`          | integer | ❌   | 페이지 크기 (기본값: 20)                     |

**Response 200**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "reportId": 101,
        "reportDate": "2025-06-10",
        "salesperson": {
          "salespersonId": 1,
          "name": "홍길동",
          "team": "영업1팀"
        },
        "visitCount": 3,
        "status": "SUBMITTED",
        "commentCount": 2,
        "hasUnreadComment": true,
        "createdAt": "2025-06-10T09:00:00Z",
        "updatedAt": "2025-06-10T17:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "totalItems": 45,
      "totalPages": 3
    }
  },
  "error": null
}
```

**권한 규칙**

| 역할          | 조회 범위               |
| ------------- | ----------------------- |
| `SALESPERSON` | 본인 보고서만           |
| `MANAGER`     | 본인 + 직속 팀원 보고서 |
| `ADMIN`       | 전체 보고서             |

---

### GET /reports/{reportId} — 보고서 상세 조회

```
GET /reports/{reportId}
```

**Path Parameters**

| 파라미터   | 타입    | 설명      |
| ---------- | ------- | --------- |
| `reportId` | integer | 보고서 ID |

**Response 200**

```json
{
  "success": true,
  "data": {
    "reportId": 101,
    "reportDate": "2025-06-10",
    "salesperson": {
      "salespersonId": 1,
      "name": "홍길동",
      "team": "영업1팀",
      "rank": "팀장"
    },
    "status": "SUBMITTED",
    "problem": "LG전자 계약 단가 협의 난항. 경쟁사 대비 가격 경쟁력 확보 필요.",
    "plan": "삼성전자 후속 미팅 일정 확인 및 제안서 발송 예정.",
    "visitLogs": [
      {
        "visitId": 201,
        "customer": {
          "customerId": 10,
          "companyName": "삼성전자",
          "contactName": "박과장"
        },
        "visitTime": "09:30",
        "content": "신제품 제안 미팅 진행. 담당자 관심도 높음."
      },
      {
        "visitId": 202,
        "customer": {
          "customerId": 11,
          "companyName": "LG전자",
          "contactName": "최대리"
        },
        "visitTime": "14:00",
        "content": "계약 조건 재협의. 단가 10% 인하 요청."
      }
    ],
    "problemComments": [
      {
        "commentId": 301,
        "commenter": {
          "salespersonId": 5,
          "name": "김부장"
        },
        "content": "가격 정책팀과 협의해서 할인 한도 확인해보세요.",
        "createdAt": "2025-06-10T17:20:00Z"
      }
    ],
    "planComments": [],
    "createdAt": "2025-06-10T09:00:00Z",
    "updatedAt": "2025-06-10T17:00:00Z"
  },
  "error": null
}
```

**오류 응답**

| HTTP | 에러 코드          | 설명           |
| ---- | ------------------ | -------------- |
| 404  | `REPORT_NOT_FOUND` | 보고서 없음    |
| 403  | `ACCESS_DENIED`    | 조회 권한 없음 |

---

### POST /reports — 보고서 생성

```
POST /reports
```

**권한**: `SALESPERSON`, `MANAGER`, `ADMIN`

**Request Body**

```json
{
  "reportDate": "2025-06-10",
  "problem": "LG전자 계약 단가 협의 난항.",
  "plan": "삼성전자 후속 미팅 일정 확인.",
  "status": "DRAFT",
  "visitLogs": [
    {
      "customerId": 10,
      "visitTime": "09:30",
      "content": "신제품 제안 미팅 진행."
    },
    {
      "customerId": 11,
      "visitTime": "14:00",
      "content": "계약 조건 재협의."
    }
  ]
}
```

| 필드                     | 타입    | 필수 | 설명                                    |
| ------------------------ | ------- | ---- | --------------------------------------- |
| `reportDate`             | string  | ✅   | 보고 날짜 (`YYYY-MM-DD`), 미래 불가     |
| `problem`                | string  | ✅   | 과제/상담 내용 (최대 2000자)            |
| `plan`                   | string  | ✅   | 내일 할 일 (최대 2000자)                |
| `status`                 | string  | ✅   | `DRAFT` (임시저장) / `SUBMITTED` (제출) |
| `visitLogs`              | array   | ✅   | 방문 기록 목록 (1건 이상)               |
| `visitLogs[].customerId` | integer | ✅   | 고객 ID                                 |
| `visitLogs[].visitTime`  | string  | ✅   | 방문 시각 (`HH:MM`)                     |
| `visitLogs[].content`    | string  | ✅   | 방문 내용 (최대 500자)                  |

**Response 201**

```json
{
  "success": true,
  "data": {
    "reportId": 101
  },
  "error": null
}
```

**오류 응답**

| HTTP | 에러 코드               | 설명                       |
| ---- | ----------------------- | -------------------------- |
| 409  | `REPORT_ALREADY_EXISTS` | 해당 날짜 보고서 이미 존재 |
| 400  | `INVALID_REPORT_DATE`   | 미래 날짜 지정             |
| 400  | `VISIT_LOG_REQUIRED`    | 방문 기록 0건              |
| 404  | `CUSTOMER_NOT_FOUND`    | 유효하지 않은 고객 ID      |

---

### PUT /reports/{reportId} — 보고서 수정

```
PUT /reports/{reportId}
```

**권한**: 보고서 작성자 본인 (`SUBMITTED` 상태는 `ADMIN`만 수정 가능)

**Request Body**

```json
{
  "problem": "수정된 과제 내용.",
  "plan": "수정된 내일 할 일.",
  "status": "SUBMITTED",
  "visitLogs": [
    {
      "visitId": 201,
      "customerId": 10,
      "visitTime": "09:30",
      "content": "수정된 방문 내용."
    },
    {
      "customerId": 12,
      "visitTime": "16:00",
      "content": "신규 방문 추가."
    }
  ]
}
```

> `visitLogs`를 전달하면 기존 방문 기록 전체를 교체합니다. `visitId`가 있는 항목은 수정, 없는 항목은 신규 추가로 처리합니다.

**Response 200**

```json
{
  "success": true,
  "data": {
    "reportId": 101
  },
  "error": null
}
```

**오류 응답**

| HTTP | 에러 코드                  | 설명                                     |
| ---- | -------------------------- | ---------------------------------------- |
| 404  | `REPORT_NOT_FOUND`         | 보고서 없음                              |
| 403  | `ACCESS_DENIED`            | 수정 권한 없음                           |
| 403  | `REPORT_ALREADY_SUBMITTED` | 제출 완료 보고서 수정 불가 (관리자 제외) |

---

### PATCH /reports/{reportId}/submit — 보고서 제출

```
PATCH /reports/{reportId}/submit
```

**권한**: 보고서 작성자 본인

**Request Body**: 없음

**Response 200**

```json
{
  "success": true,
  "data": {
    "reportId": 101,
    "status": "SUBMITTED"
  },
  "error": null
}
```

**오류 응답**

| HTTP | 에러 코드                  | 설명               |
| ---- | -------------------------- | ------------------ |
| 404  | `REPORT_NOT_FOUND`         | 보고서 없음        |
| 409  | `REPORT_ALREADY_SUBMITTED` | 이미 제출된 보고서 |

---

### GET /reports/today — 오늘 보고서 조회

```
GET /reports/today
```

**설명**: 로그인한 사용자의 오늘 날짜 보고서를 반환합니다. 없으면 `data: null`을 반환합니다 (404 아님).

**Response 200**

```json
{
  "success": true,
  "data": {
    "reportId": 101,
    "status": "DRAFT",
    "visitCount": 2
  },
  "error": null
}
```

---

## 4. 방문 기록 API

> 방문 기록의 생성 / 수정 / 삭제는 보고서 PUT API(`PUT /reports/{reportId}`)를 통해 일괄 처리하는 것을 원칙으로 합니다. 아래 API는 단건 조작이 필요한 경우에 사용합니다.

### POST /reports/{reportId}/visit-logs — 방문 기록 단건 추가

```
POST /reports/{reportId}/visit-logs
```

**권한**: 보고서 작성자 본인 (DRAFT 상태만)

**Request Body**

```json
{
  "customerId": 12,
  "visitTime": "16:00",
  "content": "신규 방문."
}
```

**Response 201**

```json
{
  "success": true,
  "data": {
    "visitId": 203
  },
  "error": null
}
```

---

### PUT /reports/{reportId}/visit-logs/{visitId} — 방문 기록 수정

```
PUT /reports/{reportId}/visit-logs/{visitId}
```

**Request Body**

```json
{
  "customerId": 12,
  "visitTime": "16:30",
  "content": "수정된 방문 내용."
}
```

**Response 200**

```json
{
  "success": true,
  "data": {
    "visitId": 203
  },
  "error": null
}
```

---

### DELETE /reports/{reportId}/visit-logs/{visitId} — 방문 기록 삭제

```
DELETE /reports/{reportId}/visit-logs/{visitId}
```

**Response 200**

```json
{
  "success": true,
  "data": null,
  "error": null
}
```

**오류 응답**

| HTTP | 에러 코드                  | 설명                         |
| ---- | -------------------------- | ---------------------------- |
| 409  | `VISIT_LOG_MINIMUM`        | 마지막 방문 기록은 삭제 불가 |
| 403  | `REPORT_ALREADY_SUBMITTED` | 제출 완료 보고서 수정 불가   |

---

## 5. 댓글 API

### GET /reports/{reportId}/comments — 댓글 목록 조회

```
GET /reports/{reportId}/comments
```

**Query Parameters**

| 파라미터      | 타입   | 필수 | 설명                              |
| ------------- | ------ | ---- | --------------------------------- |
| `targetField` | string | ❌   | `problem` / `plan` / 미지정(전체) |

**Response 200**

```json
{
  "success": true,
  "data": {
    "problemComments": [
      {
        "commentId": 301,
        "commenter": {
          "salespersonId": 5,
          "name": "김부장",
          "rank": "부장"
        },
        "content": "가격 정책팀과 협의해서 할인 한도 확인해보세요.",
        "createdAt": "2025-06-10T17:20:00Z"
      }
    ],
    "planComments": []
  },
  "error": null
}
```

---

### POST /reports/{reportId}/comments — 댓글 등록

```
POST /reports/{reportId}/comments
```

**권한**: `MANAGER`, `ADMIN`

**Request Body**

```json
{
  "targetField": "problem",
  "content": "가격 정책팀과 협의해서 할인 한도 확인해보세요."
}
```

| 필드          | 타입   | 필수 | 설명                   |
| ------------- | ------ | ---- | ---------------------- |
| `targetField` | string | ✅   | `problem` / `plan`     |
| `content`     | string | ✅   | 댓글 내용 (최대 500자) |

**Response 201**

```json
{
  "success": true,
  "data": {
    "commentId": 301
  },
  "error": null
}
```

**오류 응답**

| HTTP | 에러 코드              | 설명                             |
| ---- | ---------------------- | -------------------------------- |
| 404  | `REPORT_NOT_FOUND`     | 보고서 없음                      |
| 403  | `ACCESS_DENIED`        | 댓글 작성 권한 없음              |
| 400  | `INVALID_TARGET_FIELD` | `targetField` 값이 올바르지 않음 |

---

### DELETE /reports/{reportId}/comments/{commentId} — 댓글 삭제

```
DELETE /reports/{reportId}/comments/{commentId}
```

**권한**: 댓글 작성자 본인 또는 `ADMIN`

**Response 200**

```json
{
  "success": true,
  "data": null,
  "error": null
}
```

**오류 응답**

| HTTP | 에러 코드           | 설명           |
| ---- | ------------------- | -------------- |
| 404  | `COMMENT_NOT_FOUND` | 댓글 없음      |
| 403  | `ACCESS_DENIED`     | 삭제 권한 없음 |

---

## 6. 고객 마스터 API

### GET /customers — 고객 목록 조회

```
GET /customers
```

**Query Parameters**

| 파라미터   | 타입    | 필수 | 설명                              |
| ---------- | ------- | ---- | --------------------------------- |
| `keyword`  | string  | ❌   | 회사명 / 담당자명 검색 (2자 이상) |
| `industry` | string  | ❌   | 산업군 필터                       |
| `page`     | integer | ❌   | 기본값: 1                         |
| `size`     | integer | ❌   | 기본값: 20                        |

**Response 200**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "customerId": 10,
        "companyName": "삼성전자",
        "contactName": "박과장",
        "phone": "010-1234-5678",
        "address": "서울시 강남구",
        "industry": "IT",
        "createdAt": "2025-01-15T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "totalItems": 87,
      "totalPages": 5
    }
  },
  "error": null
}
```

---

### GET /customers/search — 고객 자동완성 검색

```
GET /customers/search
```

**설명**: 보고서 작성 시 고객명 자동완성에 사용합니다. 최대 10건 반환.

**Query Parameters**

| 파라미터  | 타입   | 필수 | 설명              |
| --------- | ------ | ---- | ----------------- |
| `keyword` | string | ✅   | 검색어 (2자 이상) |

**Response 200**

```json
{
  "success": true,
  "data": [
    { "customerId": 10, "companyName": "삼성전자", "contactName": "박과장" },
    { "customerId": 13, "companyName": "삼성SDI", "contactName": "이부장" }
  ],
  "error": null
}
```

---

### GET /customers/{customerId} — 고객 상세 조회

```
GET /customers/{customerId}
```

**Response 200**

```json
{
  "success": true,
  "data": {
    "customerId": 10,
    "companyName": "삼성전자",
    "contactName": "박과장",
    "phone": "010-1234-5678",
    "address": "서울시 강남구 삼성로 123",
    "industry": "IT",
    "createdAt": "2025-01-15T00:00:00Z",
    "updatedAt": "2025-03-20T00:00:00Z"
  },
  "error": null
}
```

---

### POST /customers — 고객 등록

```
POST /customers
```

**권한**: `ADMIN`

**Request Body**

```json
{
  "companyName": "현대자동차",
  "contactName": "정차장",
  "phone": "010-9876-5432",
  "address": "서울시 서초구 헌릉로 12",
  "industry": "자동차"
}
```

| 필드          | 타입   | 필수 | 설명                           |
| ------------- | ------ | ---- | ------------------------------ |
| `companyName` | string | ✅   | 회사명 (최대 100자, 중복 불가) |
| `contactName` | string | ❌   | 담당자명 (최대 50자)           |
| `phone`       | string | ❌   | 연락처                         |
| `address`     | string | ❌   | 주소 (최대 200자)              |
| `industry`    | string | ❌   | 산업군 코드                    |

**Response 201**

```json
{
  "success": true,
  "data": {
    "customerId": 15
  },
  "error": null
}
```

**오류 응답**

| HTTP | 에러 코드                 | 설명                  |
| ---- | ------------------------- | --------------------- |
| 409  | `CUSTOMER_NAME_DUPLICATE` | 동일 회사명 이미 존재 |

---

### PUT /customers/{customerId} — 고객 수정

```
PUT /customers/{customerId}
```

**권한**: `ADMIN`

**Request Body**: POST와 동일 구조

**Response 200**

```json
{
  "success": true,
  "data": {
    "customerId": 10
  },
  "error": null
}
```

---

### DELETE /customers/{customerId} — 고객 삭제

```
DELETE /customers/{customerId}
```

**권한**: `ADMIN`

**Response 200**

```json
{
  "success": true,
  "data": null,
  "error": null
}
```

**오류 응답**

| HTTP | 에러 코드            | 설명                                |
| ---- | -------------------- | ----------------------------------- |
| 409  | `CUSTOMER_IN_USE`    | 방문 기록에 연결된 고객은 삭제 불가 |
| 404  | `CUSTOMER_NOT_FOUND` | 고객 없음                           |

---

## 7. 영업사원 마스터 API

### GET /salespersons — 영업사원 목록 조회

```
GET /salespersons
```

**권한**: `ADMIN`

**Query Parameters**

| 파라미터  | 타입    | 필수 | 설명                 |
| --------- | ------- | ---- | -------------------- |
| `keyword` | string  | ❌   | 이름 / 사원번호 검색 |
| `team`    | string  | ❌   | 팀 필터              |
| `page`    | integer | ❌   | 기본값: 1            |
| `size`    | integer | ❌   | 기본값: 20           |

**Response 200**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "salespersonId": 1,
        "employeeId": "S001",
        "name": "홍길동",
        "team": "영업1팀",
        "rank": "팀장",
        "role": "MANAGER",
        "manager": {
          "salespersonId": 5,
          "name": "김부장"
        },
        "createdAt": "2024-01-02T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "totalItems": 32,
      "totalPages": 2
    }
  },
  "error": null
}
```

---

### GET /salespersons/{salespersonId} — 영업사원 상세 조회

```
GET /salespersons/{salespersonId}
```

**권한**: `ADMIN` 또는 본인

**Response 200**

```json
{
  "success": true,
  "data": {
    "salespersonId": 1,
    "employeeId": "S001",
    "name": "홍길동",
    "email": "hong@example.com",
    "team": "영업1팀",
    "rank": "팀장",
    "role": "MANAGER",
    "manager": {
      "salespersonId": 5,
      "name": "김부장",
      "rank": "부장"
    },
    "createdAt": "2024-01-02T00:00:00Z",
    "updatedAt": "2025-03-01T00:00:00Z"
  },
  "error": null
}
```

---

### POST /salespersons — 영업사원 등록

```
POST /salespersons
```

**권한**: `ADMIN`

**Request Body**

```json
{
  "employeeId": "S010",
  "name": "이철수",
  "email": "lee@example.com",
  "team": "영업2팀",
  "rank": "사원",
  "role": "SALESPERSON",
  "managerId": 1,
  "initialPassword": "P@ssw0rd!"
}
```

| 필드              | 타입    | 필수 | 설명                                         |
| ----------------- | ------- | ---- | -------------------------------------------- |
| `employeeId`      | string  | ✅   | 사원번호 (중복 불가)                         |
| `name`            | string  | ✅   | 이름 (최대 50자)                             |
| `email`           | string  | ✅   | 이메일 (중복 불가)                           |
| `team`            | string  | ✅   | 팀 코드                                      |
| `rank`            | string  | ✅   | 직급 코드                                    |
| `role`            | string  | ✅   | `SALESPERSON` / `MANAGER` / `ADMIN`          |
| `managerId`       | integer | ❌   | 상급자 ID (본인 ID 불가)                     |
| `initialPassword` | string  | ✅   | 초기 비밀번호 (8자 이상, 영문+숫자+특수문자) |

**Response 201**

```json
{
  "success": true,
  "data": {
    "salespersonId": 10
  },
  "error": null
}
```

**오류 응답**

| HTTP | 에러 코드                  | 설명                      |
| ---- | -------------------------- | ------------------------- |
| 409  | `EMPLOYEE_ID_DUPLICATE`    | 사원번호 중복             |
| 409  | `EMAIL_DUPLICATE`          | 이메일 중복               |
| 400  | `SELF_MANAGER_NOT_ALLOWED` | 본인을 상급자로 지정 불가 |
| 400  | `WEAK_PASSWORD`            | 비밀번호 정책 미충족      |

---

### PUT /salespersons/{salespersonId} — 영업사원 수정

```
PUT /salespersons/{salespersonId}
```

**권한**: `ADMIN`

**Request Body**: `initialPassword` 제외한 POST 구조와 동일 (`employeeId` 수정 불가)

**Response 200**

```json
{
  "success": true,
  "data": {
    "salespersonId": 1
  },
  "error": null
}
```

---

### DELETE /salespersons/{salespersonId} — 영업사원 삭제

```
DELETE /salespersons/{salespersonId}
```

**권한**: `ADMIN`

**Response 200**

```json
{
  "success": true,
  "data": null,
  "error": null
}
```

**오류 응답**

| HTTP | 에러 코드                 | 설명                               |
| ---- | ------------------------- | ---------------------------------- |
| 409  | `SALESPERSON_IN_USE`      | 작성된 보고서가 존재하여 삭제 불가 |
| 403  | `SELF_DELETE_NOT_ALLOWED` | 본인 계정 삭제 불가                |

---

### GET /salespersons/me — 내 정보 조회

```
GET /salespersons/me
```

**설명**: 로그인한 사용자 본인의 정보를 반환합니다.

**Response 200**: `GET /salespersons/{salespersonId}`와 동일

---

### PATCH /salespersons/me/password — 비밀번호 변경

```
PATCH /salespersons/me/password
```

**Request Body**

```json
{
  "currentPassword": "OldP@ss1!",
  "newPassword": "NewP@ss2!"
}
```

**Response 200**

```json
{
  "success": true,
  "data": null,
  "error": null
}
```

**오류 응답**

| HTTP | 에러 코드                    | 설명                    |
| ---- | ---------------------------- | ----------------------- |
| 400  | `INCORRECT_CURRENT_PASSWORD` | 현재 비밀번호 불일치    |
| 400  | `WEAK_PASSWORD`              | 새 비밀번호 정책 미충족 |
| 400  | `SAME_AS_CURRENT_PASSWORD`   | 현재와 동일한 비밀번호  |

---

## 8. 공통 코드 API

### GET /codes — 공통 코드 목록 조회

```
GET /codes
```

**Query Parameters**

| 파라미터    | 타입   | 필수 | 설명      |
| ----------- | ------ | ---- | --------- |
| `groupCode` | string | ✅   | 코드 그룹 |

**그룹 코드 목록**

| `groupCode` | 설명    |
| ----------- | ------- |
| `INDUSTRY`  | 산업군  |
| `TEAM`      | 팀 목록 |
| `RANK`      | 직급    |

**Response 200**

```json
{
  "success": true,
  "data": [
    { "code": "IT", "label": "IT / 소프트웨어" },
    { "code": "AUTO", "label": "자동차" },
    { "code": "ELEC", "label": "전자" },
    { "code": "CHEM", "label": "화학" }
  ],
  "error": null
}
```

---

### GET /dashboard/summary — 대시보드 요약 정보

```
GET /dashboard/summary
```

**Response 200**

```json
{
  "success": true,
  "data": {
    "monthlyVisitCount": 38,
    "unsubmittedReportCount": 2,
    "unreadCommentCount": 5
  },
  "error": null
}
```

**권한 규칙**

| 역할          | 집계 범위           |
| ------------- | ------------------- |
| `SALESPERSON` | 본인 기준           |
| `MANAGER`     | 직속 팀원 전체 기준 |
| `ADMIN`       | 전사 기준           |

---

## 9. 에러 코드 정의

### HTTP 상태 코드

| 상태 코드 | 의미                            |
| --------- | ------------------------------- |
| 200       | 성공                            |
| 201       | 생성 성공                       |
| 400       | 요청 오류 (유효성 검사 실패 등) |
| 401       | 인증 실패                       |
| 403       | 권한 없음                       |
| 404       | 리소스 없음                     |
| 409       | 충돌 (중복, 상태 충돌 등)       |
| 500       | 서버 내부 오류                  |

### 에러 코드 전체 목록

| 에러 코드                    | HTTP | 설명                              |
| ---------------------------- | ---- | --------------------------------- |
| `INVALID_CREDENTIALS`        | 401  | 아이디 또는 비밀번호 불일치       |
| `ACCOUNT_LOCKED`             | 403  | 계정 잠금                         |
| `INVALID_REFRESH_TOKEN`      | 401  | Refresh Token 유효하지 않음       |
| `EXPIRED_REFRESH_TOKEN`      | 401  | Refresh Token 만료                |
| `ACCESS_DENIED`              | 403  | 접근 권한 없음                    |
| `REPORT_NOT_FOUND`           | 404  | 보고서 없음                       |
| `REPORT_ALREADY_EXISTS`      | 409  | 해당 날짜 보고서 이미 존재        |
| `REPORT_ALREADY_SUBMITTED`   | 403  | 제출 완료 보고서 수정 불가        |
| `INVALID_REPORT_DATE`        | 400  | 미래 날짜 보고 불가               |
| `VISIT_LOG_REQUIRED`         | 400  | 방문 기록 1건 이상 필수           |
| `VISIT_LOG_MINIMUM`          | 409  | 마지막 방문 기록 삭제 불가        |
| `CUSTOMER_NOT_FOUND`         | 404  | 고객 없음                         |
| `CUSTOMER_NAME_DUPLICATE`    | 409  | 고객 회사명 중복                  |
| `CUSTOMER_IN_USE`            | 409  | 방문 기록 연결된 고객 삭제 불가   |
| `COMMENT_NOT_FOUND`          | 404  | 댓글 없음                         |
| `INVALID_TARGET_FIELD`       | 400  | 댓글 대상 필드 값 오류            |
| `EMPLOYEE_ID_DUPLICATE`      | 409  | 사원번호 중복                     |
| `EMAIL_DUPLICATE`            | 409  | 이메일 중복                       |
| `SELF_MANAGER_NOT_ALLOWED`   | 400  | 본인을 상급자로 지정 불가         |
| `SELF_DELETE_NOT_ALLOWED`    | 403  | 본인 계정 삭제 불가               |
| `SALESPERSON_IN_USE`         | 409  | 보고서 작성 이력이 있어 삭제 불가 |
| `INCORRECT_CURRENT_PASSWORD` | 400  | 현재 비밀번호 불일치              |
| `SAME_AS_CURRENT_PASSWORD`   | 400  | 현재와 동일한 비밀번호            |
| `WEAK_PASSWORD`              | 400  | 비밀번호 정책 미충족              |
| `INTERNAL_SERVER_ERROR`      | 500  | 서버 내부 오류                    |

---

_본 문서는 시스템 개발 초기 단계의 API 명세서이며, 개발 진행에 따라 내용이 변경될 수 있습니다._
