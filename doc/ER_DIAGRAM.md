# 영업 일일 보고 시스템 — ER 다이어그램

**문서 버전**: v1.0  
**작성일**: 2025-06-10

---

## ER 다이어그램

```mermaid
erDiagram
  SALESPERSON {
    int salesperson_id PK
    string name
    string team
    string rank
    int manager_id FK
  }

  CUSTOMER {
    int customer_id PK
    string company_name
    string contact_name
    string phone
    string address
    string industry
  }

  DAILY_REPORT {
    int report_id PK
    int salesperson_id FK
    date report_date
    text problem
    text plan
    timestamp created_at
    timestamp updated_at
  }

  VISIT_LOG {
    int visit_id PK
    int report_id FK
    int customer_id FK
    time visit_time
    text content
  }

  COMMENT {
    int comment_id PK
    int report_id FK
    string target_field
    int commenter_id FK
    text content
    timestamp created_at
  }

  SALESPERSON ||--o{ DAILY_REPORT : "작성"
  SALESPERSON ||--o{ SALESPERSON : "관리 (상급자)"
  SALESPERSON ||--o{ COMMENT : "작성"
  DAILY_REPORT ||--o{ VISIT_LOG : "포함"
  DAILY_REPORT ||--o{ COMMENT : "수신"
  CUSTOMER ||--o{ VISIT_LOG : "방문됨"
```

---

## 테이블 정의

### SALESPERSON (영업사원 마스터)

영업사원 정보를 관리합니다. `manager_id`는 자기 참조 FK로 상급자를 표현하며, 최상위 관리자는 NULL을 허용합니다.

| 컬럼             | 타입        | 제약                 | 설명        |
| ---------------- | ----------- | -------------------- | ----------- |
| `salesperson_id` | INT         | PK                   | 영업사원 ID |
| `name`           | VARCHAR(50) | NOT NULL             | 이름        |
| `team`           | VARCHAR(50) | NOT NULL             | 소속 팀     |
| `rank`           | VARCHAR(30) | NOT NULL             | 직급        |
| `manager_id`     | INT         | FK (self), NULL 허용 | 상급자 ID   |

### CUSTOMER (고객 마스터)

방문 대상 고객 정보를 관리합니다.

| 컬럼           | 타입         | 제약             | 설명     |
| -------------- | ------------ | ---------------- | -------- |
| `customer_id`  | INT          | PK               | 고객 ID  |
| `company_name` | VARCHAR(100) | NOT NULL, UNIQUE | 회사명   |
| `contact_name` | VARCHAR(50)  | NULL 허용        | 담당자명 |
| `phone`        | VARCHAR(20)  | NULL 허용        | 연락처   |
| `address`      | VARCHAR(200) | NULL 허용        | 주소     |
| `industry`     | VARCHAR(50)  | NULL 허용        | 산업군   |

### DAILY_REPORT (일일 보고서)

영업사원이 하루 1건 작성하는 보고서입니다.

| 컬럼             | 타입      | 제약             | 설명             |
| ---------------- | --------- | ---------------- | ---------------- |
| `report_id`      | INT       | PK               | 보고서 ID        |
| `salesperson_id` | INT       | FK → SALESPERSON | 작성자 ID        |
| `report_date`    | DATE      | NOT NULL         | 보고 날짜        |
| `problem`        | TEXT      | NOT NULL         | 과제 / 상담 내용 |
| `plan`           | TEXT      | NOT NULL         | 내일 할 일       |
| `created_at`     | TIMESTAMP | NOT NULL         | 최초 작성 시각   |
| `updated_at`     | TIMESTAMP | NOT NULL         | 최종 수정 시각   |

> UNIQUE 제약: `(salesperson_id, report_date)`

### VISIT_LOG (방문 기록)

보고서 1건에 N건 연결되는 방문 기록입니다.

| 컬럼          | 타입 | 제약              | 설명         |
| ------------- | ---- | ----------------- | ------------ |
| `visit_id`    | INT  | PK                | 방문 기록 ID |
| `report_id`   | INT  | FK → DAILY_REPORT | 보고서 ID    |
| `customer_id` | INT  | FK → CUSTOMER     | 방문 고객 ID |
| `visit_time`  | TIME | NOT NULL          | 방문 시각    |
| `content`     | TEXT | NOT NULL          | 방문 내용    |

### COMMENT (댓글)

보고서의 Problem 또는 Plan 항목에 대한 상급자 댓글을 저장합니다.

| 컬럼           | 타입        | 제약                          | 설명           |
| -------------- | ----------- | ----------------------------- | -------------- |
| `comment_id`   | INT         | PK                            | 댓글 ID        |
| `report_id`    | INT         | FK → DAILY_REPORT             | 대상 보고서 ID |
| `target_field` | VARCHAR(10) | CHECK (`'problem'`, `'plan'`) | 댓글 대상 항목 |
| `commenter_id` | INT         | FK → SALESPERSON              | 댓글 작성자 ID |
| `content`      | TEXT        | NOT NULL                      | 댓글 내용      |
| `created_at`   | TIMESTAMP   | NOT NULL                      | 작성 시각      |
