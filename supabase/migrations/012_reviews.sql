-- DayPic 012 — 후기 모음(reviews) 테이블
-- 2026-11-26
--
-- 원칙
--  · 정직한 데이터: 아쉬운 점도 함께 저장, 업체는 후기를 수정·삭제할 수 없음(답글만 가능)
--  · 계약자 이름·연락처는 PII → anon/authenticated 접근 불가, 서버(service_role)만 조회
--  · 공개는 status='verified' AND consent<>'stats_only' 인 것만 (API에서 필터)

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  artist_id TEXT REFERENCES artists(id) ON DELETE SET NULL,  -- 업체 링크로 들어왔거나 운영자가 매칭한 경우
  vendor_name TEXT NOT NULL,                                 -- 고객이 직접 적은 업체 이름
  source TEXT NOT NULL DEFAULT 'general'
    CHECK (source IN ('artist_link', 'general')),

  wedding_period TEXT NOT NULL
    CHECK (wedding_period IN ('최근 3개월 안', '3~6개월 전', '6개월~1년 전', '1년도 더 전')),
  products TEXT[] NOT NULL DEFAULT '{}',

  -- 계약자 정보 (PII)
  contractor_name TEXT NOT NULL,
  contractor_role TEXT NOT NULL CHECK (contractor_role IN ('신부', '신랑', '가족')),
  contractor_phone TEXT NOT NULL,
  privacy_agreed_at TIMESTAMPTZ NOT NULL,

  -- 응답
  expectation TEXT NOT NULL
    CHECK (expectation IN ('훨씬 기대 이상이었어요', '기대 이상이었어요', '기대만큼이었어요', '기대보다 아쉬웠어요')),
  sentiment TEXT GENERATED ALWAYS AS
    (CASE WHEN expectation = '기대보다 아쉬웠어요' THEN 'neg' ELSE 'pos' END) STORED,
  keywords TEXT[] NOT NULL DEFAULT '{}',      -- neg면 아쉬운 점, pos면 좋았던 점
  follow_ups TEXT[] NOT NULL DEFAULT '{}',
  opposite TEXT[] NOT NULL DEFAULT '{}',      -- 반대쪽 질문 (pos→아쉬운 점, neg→좋았던 점)
  scenes TEXT[] NOT NULL DEFAULT '{}',
  scene_reasons TEXT[] NOT NULL DEFAULT '{}',
  q7_type TEXT NOT NULL CHECK (q7_type IN ('rechoose', 'portfolio_match')),
  q7_answer TEXT NOT NULL,
  summary TEXT NOT NULL,
  consent TEXT NOT NULL CHECK (consent IN ('initial', 'anonymous', 'stats_only')),

  -- 업체 확인 / 답글
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  verified_at TIMESTAMPTZ,
  vendor_reply TEXT,
  vendor_replied_at TIMESTAMPTZ,

  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_artist ON reviews (artist_id, status);
CREATE INDEX IF NOT EXISTS idx_reviews_vendor_name ON reviews (lower(vendor_name));
CREATE INDEX IF NOT EXISTS idx_reviews_created ON reviews (created_at DESC);

-- 같은 연락처로 같은 업체에 중복 후기 방지
CREATE UNIQUE INDEX IF NOT EXISTS reviews_phone_vendor_uniq
  ON reviews (contractor_phone, lower(vendor_name));

DROP TRIGGER IF EXISTS trg_reviews_set_updated_at ON reviews;
CREATE TRIGGER trg_reviews_set_updated_at
  BEFORE UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS: 정책 없음 = anon/authenticated 전면 차단. 서버(service_role)만 접근.
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON reviews FROM anon;
REVOKE ALL ON reviews FROM authenticated;

-- ============================================================
-- 검증
-- ============================================================
SELECT 'reviews table exists?' AS check,
  EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'reviews') AS exists;
-- ↑ true 여야 성공
