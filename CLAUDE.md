# 영업 일일 보고 시스템 — 요구사항 정의

## 시스템 개요

영업사원이 매일 방문 활동, 문제/상담 내용, 익일 계획을 작성하고, 상급자가 피드백을 남길 수 있는 일일 보고 시스템입니다.

---

## 요구사항

### 마스터 관리

- **고객 마스터**: 회사명, 담당자, 연락처, 주소, 산업군 등을 관리합니다.
- **영업사원 마스터**: 이름, 소속팀, 직급, 상급자 정보 등을 관리합니다. 상급자는 동일 테이블의 자기 참조(self-reference)로 표현합니다.

### 일일 보고서 (Daily Report)

- 영업사원 1명이 하루에 1건의 보고서를 작성합니다 (`salesperson_id` + `report_date` = 유일키).
- 보고서에는 **Problem**(현재 과제/상담 내용)과 **Plan**(익일 할일) 항목을 포함합니다.

### 방문 기록 (Visit Log)

- 1건의 보고서에 복수의 방문 기록을 추가할 수 있습니다 (1:N).
- 각 방문 기록은 방문한 고객, 방문 시각, 방문 내용을 기록합니다.

### 댓글 (Comment)

- Problem 및 Plan 항목 각각에 상급자가 댓글을 달 수 있습니다.
- 댓글은 복수 작성 가능하며, 작성자(상급자)와 작성 시각이 기록됩니다.

---

## 주요 제약 조건

| 제약                                        | 내용                                     |
| ------------------------------------------- | ---------------------------------------- |
| `DAILY_REPORT(salesperson_id, report_date)` | UNIQUE — 하루 1보고서                    |
| `COMMENT.target_field`                      | CHECK IN (`'problem'`, `'plan'`)         |
| `SALESPERSON.manager_id`                    | 자기 참조 FK (NULL 허용 — 최상위 관리자) |
| `VISIT_LOG.report_id`                       | CASCADE DELETE 고려                      |

---

## 사용 기술

**언어:** TypeScript
**프레임워크:** Next.js(App Router)
**UI 컴포넌트:** shadcn/ui + Tailwind CSS
**API 스키마 정의:** OpenAPI(Zod에 의한 검증)
**DB 스키마 정의:** Prisma.js
**테스트:** Vitest
**배포:** 미정

## 참고 문서

- 화면 설계 : @doc/SCREEN_DESIGN.md
- API 명세서 : @doc/API_SCHEME.md
- 테스트 명세서 : @doc/TEST_DEFINITION.md
- ER 다이어그램 및 테이블 정의: @doc/ER_DIAGRAM.md
