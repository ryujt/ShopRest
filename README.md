# ShoppingMall API

**ShoppingMall API**는 JSONL 파일을 로컬 데이터베이스로 사용하는 학습용 쇼핑몰 REST API 서버입니다. 사용자 인증, 상품 관리, 장바구니, 주문, 리뷰 기능을 제공합니다.

## 디렉토리 구조

```
.
├── README.md          # 프로젝트 설명 문서
├── index.js           # 메인 애플리케이션 코드
├── package-lock.json  # 종속성 잠금 파일
├── package.json       # Node.js 설정 파일
├── users.jsonl        # 사용자 데이터 파일 (JSONL 형식)
├── products.jsonl     # 상품 데이터 파일 (JSONL 형식)
├── carts.jsonl        # 장바구니 데이터 파일 (JSONL 형식)
├── orders.jsonl       # 주문 데이터 파일 (JSONL 형식)
├── reviews.jsonl      # 리뷰 데이터 파일 (JSONL 형식)
└── images/            # 상품 이미지 폴더
    ├── 1.webp
    ├── 2.webp
    ├── 3.webp
    ├── 4.webp
    ├── 5.webp
    └── 6.webp
```

---

## 주요 기능

### 사용자
- **POST /users/signup**: 사용자 가입
- **POST /users/login**: 사용자 로그인

### 상품
- **GET /products**: 상품 조회 (검색, 필터링, 정렬, 페이지네이션 지원)
  - Query Parameters:
    - `category`: 카테고리별 필터링
    - `search`: 상품명/설명 검색
    - `minPrice`, `maxPrice`: 가격 범위 필터링
    - `sortBy`: 정렬 기준 (price, rating, createdAt 등)
    - `sortOrder`: 정렬 순서 (asc, desc)
    - `page`: 페이지 번호
    - `limit`: 페이지당 항목 수
- **GET /categories**: 카테고리 목록 조회
- **POST /products**: 새 상품 추가
- **GET /products/:id**: 특정 상품 조회
- **PUT /products/:id**: 상품 수정
- **DELETE /products/:id**: 상품 삭제

### 장바구니
- **GET /cart?userId=**: 사용자의 장바구니 조회
- **POST /cart**: 장바구니에 상품 추가
- **PUT /cart/:id**: 장바구니 상품 수량 수정
- **DELETE /cart/:id**: 장바구니 상품 삭제

### 주문
- **GET /orders?userId=**: 사용자의 주문 목록 조회
- **POST /orders**: 주문 생성 (재고 자동 차감)
- **GET /orders/:id**: 특정 주문 조회
- **PATCH /orders/:id/status**: 주문 상태 업데이트
- **DELETE /orders/:id**: 주문 취소 (재고 복구)

### 리뷰
- **GET /products/:id/reviews**: 특정 상품의 리뷰 조회
- **POST /reviews**: 리뷰 작성 (상품 평점 자동 재계산)
- **PUT /reviews/:id**: 리뷰 수정
- **DELETE /reviews/:id**: 리뷰 삭제

---

## 설치 및 실행

### 1. 저장소 클론
```bash
git clone https://github.com/username/ShoppingMallAPI.git
cd ShoppingMallAPI
```

### 2. 패키지 설치
```bash
npm install
```

### 3. 서버 실행
```bash
node index.js
```

**기본 포트**는 `3000`으로 설정되어 있습니다.

---

## API 사용 예시

### 사용자 관련

#### 1. 사용자 가입
```bash
curl -X POST http://localhost:3000/users/signup \
-H "Content-Type: application/json" \
-d '{"username": "홍길동", "password": "1234", "email": "hong@example.com", "phone": "010-1111-2222", "address": "서울시 종로구"}'
```

#### 2. 사용자 로그인
```bash
curl -X POST http://localhost:3000/users/login \
-H "Content-Type: application/json" \
-d '{"username": "류도영", "password": "1234"}'
```

### 상품 관련

#### 3. 모든 상품 조회 (기본)
```bash
curl -X GET http://localhost:3000/products
```

#### 4. 상품 검색 (키워드)
```bash
curl -X GET "http://localhost:3000/products?search=노트북"
```

#### 5. 카테고리별 필터링
```bash
curl -X GET "http://localhost:3000/products?category=전자기기"
```

#### 6. 가격 범위 필터링
```bash
curl -X GET "http://localhost:3000/products?minPrice=50000&maxPrice=150000"
```

#### 7. 정렬 (가격 오름차순)
```bash
curl -X GET "http://localhost:3000/products?sortBy=price&sortOrder=asc"
```

#### 8. 페이지네이션
```bash
curl -X GET "http://localhost:3000/products?page=1&limit=5"
```

#### 9. 복합 쿼리 (검색 + 필터링 + 정렬)
```bash
curl -X GET "http://localhost:3000/products?category=전자기기&minPrice=100000&sortBy=rating&sortOrder=desc&page=1&limit=10"
```

#### 10. 카테고리 목록 조회
```bash
curl -X GET http://localhost:3000/categories
```

#### 11. 특정 상품 조회
```bash
curl -X GET http://localhost:3000/products/1
```

#### 12. 상품 추가
```bash
curl -X POST http://localhost:3000/products \
-H "Content-Type: application/json" \
-d '{
  "name": "무선마우스",
  "price": 35000,
  "category": "컴퓨터주변기기",
  "description": "조용한 클릭 무선 마우스",
  "stock": 100,
  "rating": 4.5
}'
```

### 장바구니 관련

#### 13. 장바구니 조회
```bash
curl -X GET "http://localhost:3000/cart?userId=do"
```

#### 14. 장바구니에 상품 추가
```bash
curl -X POST http://localhost:3000/cart \
-H "Content-Type: application/json" \
-d '{"userId": "do", "productId": "1", "quantity": 2}'
```

#### 15. 장바구니 수량 수정
```bash
curl -X PUT http://localhost:3000/cart/CART_ID \
-H "Content-Type: application/json" \
-d '{"quantity": 5}'
```

### 주문 관련

#### 16. 주문 생성
```bash
curl -X POST http://localhost:3000/orders \
-H "Content-Type: application/json" \
-d '{
  "userId": "do",
  "items": [
    {"productId": "1", "quantity": 1},
    {"productId": "5", "quantity": 2}
  ],
  "shippingAddress": "서울시 강남구"
}'
```

#### 17. 사용자의 주문 목록 조회
```bash
curl -X GET "http://localhost:3000/orders?userId=do"
```

#### 18. 특정 주문 조회
```bash
curl -X GET http://localhost:3000/orders/order001
```

#### 19. 주문 상태 업데이트
```bash
curl -X PATCH http://localhost:3000/orders/order001/status \
-H "Content-Type: application/json" \
-d '{"status": "배송중"}'
```

#### 20. 주문 취소
```bash
curl -X DELETE http://localhost:3000/orders/order001
```

### 리뷰 관련

#### 21. 특정 상품의 리뷰 조회
```bash
curl -X GET http://localhost:3000/products/1/reviews
```

#### 22. 리뷰 작성
```bash
curl -X POST http://localhost:3000/reviews \
-H "Content-Type: application/json" \
-d '{
  "productId": "1",
  "userId": "do",
  "rating": 5,
  "comment": "정말 좋은 상품입니다!"
}'
```

#### 23. 리뷰 수정
```bash
curl -X PUT http://localhost:3000/reviews/review001 \
-H "Content-Type: application/json" \
-d '{"rating": 4, "comment": "좋은 상품이네요."}'
```

#### 24. 리뷰 삭제
```bash
curl -X DELETE http://localhost:3000/reviews/review001
```

---

## 초기 데이터

### 상품 데이터 (`products.jsonl`)
- 총 25개의 샘플 상품
- 카테고리: 전자기기, 컴퓨터주변기기, 음향기기, 저장장치, 가구, 패션, 생활용품, 스포츠
- 각 상품은 이름, 가격, 카테고리, 설명, 재고, 평점 정보 포함

### 사용자 데이터 (`users.jsonl`)
- 총 6명의 샘플 사용자
- 각 사용자는 이름, 이메일, 전화번호, 주소 정보 포함

### 주문 데이터 (`orders.jsonl`)
- 샘플 주문 3건
- 주문 상태: 주문완료, 배송중, 배송완료

### 리뷰 데이터 (`reviews.jsonl`)
- 샘플 리뷰 6건
- 다양한 상품에 대한 평점 및 코멘트

---

## 개발 환경

- Node.js (v14 이상)
- Express (최신 버전)
- CORS 지원

---

## 주요 특징

### 1. 검색 및 필터링
- 상품명/설명 키워드 검색
- 카테고리별 필터링
- 가격 범위 필터링
- 다중 필터 조합 가능

### 2. 정렬 및 페이지네이션
- 가격, 평점, 생성일 기준 정렬
- 오름차순/내림차순 지원
- 페이지 기반 데이터 로딩
- 총 페이지 수 및 항목 수 정보 제공

### 3. 재고 관리
- 주문 시 자동 재고 차감
- 주문 취소 시 자동 재고 복구
- 재고 부족 시 주문 차단

### 4. 리뷰 시스템
- 사용자별 리뷰 작성
- 리뷰 작성/수정/삭제 시 상품 평점 자동 재계산
- 리뷰는 사용자 정보와 함께 저장

### 5. 주문 관리
- 장바구니 기반 주문 생성
- 주문 상태 추적 (주문완료, 배송중, 배송완료)
- 주문 취소 기능

---

## 학습 포인트

이 프로젝트는 다음을 학습하기에 적합합니다:

1. **RESTful API 설계**: CRUD 작업을 위한 HTTP 메서드 활용
2. **쿼리 파라미터 활용**: 검색, 필터링, 정렬, 페이지네이션
3. **데이터 관계**: 사용자-주문-상품-리뷰 간의 관계 처리
4. **비즈니스 로직**: 재고 관리, 평점 계산 등
5. **파일 기반 데이터베이스**: JSONL 형식을 활용한 데이터 영속성
6. **CORS**: 프론트엔드와의 통신을 위한 CORS 설정

---

## 라이센스

MIT
