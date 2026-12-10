#!/usr/bin/env python3
"""
collect_audience_pulse.py (v1.2.0 — Standalone Church-Neutral Edition)
======================================================================
외부 패키지 의존성 없이(Python 3 표준 라이브러리만 사용) 학기별 및 설교 의뢰 시점마다
한국 교회 4대 세대(유초등부, 중고등부, 2030 청년부, 장년부)의 실증 설문 지표와 시의성 동향을
수집하고 정량 선필터링(c-TF-IDF 및 다중 출처 삼각검증)하는 온디맨드 청중 펄스 수집기.

Methodological Foundations:
  1. Survey-Anchored Triangulation Over Search Hubris (Lazer et al. 2014, Science
     10.1126/science.1248506; Jun, Yoo, & Choi 2017, TFSC 10.1016/j.techfore.2017.11.009)
  2. Observer-vs.-Actor Discourse Separation (strips crime blotters & municipal PR notices)
  3. Two-Stage Quantitative Pre-Filter Before LLM Synthesis (Ziems et al. 2024;
     Grootendorst 2022 c-TF-IDF; Yoon 2012 DoV x DoD cross-source diffusion)
  4. Within-Cohort Heterogeneity & Signal-to-Desire Decoding (Wang et al. 2025)
"""

from __future__ import annotations

import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
import hashlib
import html
import json
import math
import os
from pathlib import Path
import re
import sys
import time
from typing import Any, Dict, List, Optional, Tuple
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

KST = timezone(timedelta(hours=9))

DEFAULT_SNAPSHOT_PATH = Path("./00_세대별_청중동향_스냅샷.md")
DEFAULT_WATERMARK_PATH = Path("./.cache/audience_pulse_watermark.json")
OPTIONAL_NAVER_ENV_PATH = Path.home() / ".config" / "ministry-ai-playbook" / "naver.env"

USER_AGENT = "Mozilla/5.0 (compatible; MinistryAIPlaybookPulse/1.2)"
HTTP_TIMEOUT_SEC = 12

MHDATA_BOARDS: Tuple[Tuple[str, str], ...] = (
    ("koreadata", "목회데이터연구소 넘버즈 리포트"),
    ("uses", "목회데이터연구소 다음 세대 통계"),
    ("trend1", "목회데이터연구소 대한민국 트렌드"),
)

GOOGLE_TRENDS_KR_RSS = "https://trends.google.com/trending/rss?geo=KR"

GENERATIONAL_NEWS_QUERIES: Dict[str, str] = {
    "elementary": '(초등학생 OR 어린이) ("설문" OR "실태조사" OR "인식조사" OR "행복지수" OR "교우관계" OR "고민")',
    "youth": '(중학생 OR 고등학생 OR 청소년) ("실태조사" OR "설문" OR "통계" OR "고교학점제" OR "정신건강" OR "고민")',
    "young_adults": '(2030 OR 청년) ("설문" OR "실태" OR "통계" OR "대학내일" OR "채용" OR "주거" OR "고립")',
    "adults": '(4050 OR 중장년 OR 학부모) ("설문" OR "실태조사" OR "통계" OR "은퇴" OR "돌봄" OR "노후")',
    "church_nextgen": '목회데이터연구소 OR ("다음세대" AND (교회학교 OR 청년 OR 설문 OR 트렌드))',
}

COHORT_KO_PREFIX: Dict[str, str] = {
    "elementary": "초등학생 어린이 아동",
    "youth": "중학생 고등학생 청소년",
    "young_adults": "2030 청년 직장인 취준생",
    "adults": "중장년 4050 학부모",
}

NAVER_COHORT_SPECS: Tuple[Dict[str, Any], ...] = (
    {
        "cohort_id": "elementary",
        "label": "유초등부 (0~12세)",
        "ages": ["1"],
        "gender": None,
        "proxy_distortion_note": (
            "High parent-account proxy risk in ages 0-12; interpret only when corroborated by "
            "child-respondent surveys (초록우산, NYPI, 목회데이터연구소)."
        ),
        "keyword_groups": [
            {"groupName": "교실_또래_방학", "keywords": ["반배정", "방학", "피구", "급식"]},
            {"groupName": "학습_비교", "keywords": ["레벨테스트", "숙제", "시험", "학원"]},
            {"groupName": "놀이_디지털", "keywords": ["브롤스타즈", "로블록스", "포켓몬", "쇼츠"]},
        ],
    },
    {
        "cohort_id": "youth",
        "label": "중고등부 (13~18세)",
        "ages": ["2"],
        "gender": None,
        "proxy_distortion_note": "Low proxy risk; adolescent self-search signal (override gender via --youth-gender m|f if needed).",
        "keyword_groups": [
            {"groupName": "시험_내신_수행", "keywords": ["중간고사", "기말고사", "수행평가", "내신등급"]},
            {"groupName": "진로_고교학점제_입시", "keywords": ["고교학점제", "수시", "모의고사", "수능"]},
            {"groupName": "교우_여가_디지털", "keywords": ["체육대회", "방학", "숏폼", "진로"]},
        ],
    },
    {
        "cohort_id": "young_adults",
        "label": "2030 청년부 (19~34세)",
        "ages": ["3", "4", "5"],
        "gender": None,
        "proxy_distortion_note": "Low proxy risk; spans university, job-seeking, and early-career sub-cohorts.",
        "keyword_groups": [
            {"groupName": "채용_이직_커리어", "keywords": ["취업", "이직", "수시채용", "인턴"]},
            {"groupName": "주거_생계_재정", "keywords": ["전세", "월세", "청년주택", "물가"]},
            {"groupName": "소진_관계_정서", "keywords": ["번아웃", "퇴사", "결혼", "고립"]},
        ],
    },
    {
        "cohort_id": "adults",
        "label": "장년부 (35~60세 이상)",
        "ages": ["6", "7", "8", "9", "10", "11"],
        "gender": None,
        "proxy_distortion_note": "Low proxy risk; spans 3040 parents and 5060 pre-retirees.",
        "keyword_groups": [
            {"groupName": "가계_물가_금리", "keywords": ["대출금리", "장바구니물가", "자영업", "정년"]},
            {"groupName": "자녀교육_돌봄", "keywords": ["입시", "사교육비", "부모부양", "간병"]},
            {"groupName": "건강_노후", "keywords": ["건강검진", "국민연금", "은퇴설계", "수면"]},
        ],
    },
)

ENTERTAINMENT_SPORTS_NOISE_RE = re.compile(
    r"(?:프로야구|KBO|EPL|프리미어리그|챔피언스리그|월드컵|올림픽|축구|K리그|AFC"
    r"|경기\s*결과|하이라이트|선발\s*라인업|순위\b| 대 |전적"
    r"|아이돌|컴백|열애|결별|이혼|음주운전|드라마|시청률|예능|넷플릭스|웹툰|콘서트|팬미팅"
    r"|차트\s*1위|스트리밍|코스피|코스닥|주가|상한가|급등주|비트코인|로또|당첨번호|운세)",
    re.IGNORECASE,
)

OBSERVER_PROXY_BLOTTER_RE = re.compile(
    r"(?:구속|입건|검거|징역|성범죄|성폭력|살인|폭행\s*혐의|학대\s*혐의|유죄|기소"
    r"|규탄|논란에|정쟁|탄핵|영장"
    r"|시정소식지|교육급여\s*신청|캠페인\s*전개|업무협약|MOU|사회공헌|기탁|전달식|현판식|조례\s*통과|시설\s*선정)",
    re.IGNORECASE,
)

PASTORAL_RELEVANCE_RE = re.compile(
    r"(?:초등|중학생|고등학생|청소년|대학|청년|2030|취업|채용|실업|주거|전세|월세|고교학점제"
    r"|수능|모의고사|내신|학교|교실|학부모|사교육|정신건강|우울|불안|번아웃|고립|은둔|가족"
    r"|결혼|출산|돌봄|간병|은퇴|노후|종교|개신교|교회|크리스천|다음세대|재난|참사)",
    re.IGNORECASE,
)

KO_PARTICLE_SUFFIX_RE = re.compile(
    r"(?:에서는|으로부터|에게서|이라서|이라고|이라는|이지만|으로는|만으로|까지도"
    r"|에서|으로|에게|한테|부터|까지|마다|조차|마저|처럼|보다|이란|란|에는|에도|와는|과는"
    r"|은|는|이|가|을|를|의|에|로|와|과|도|만)$"
)

CTFIDF_STOPWORDS = frozenset(
    {
        "초등학생", "초등학교", "어린이", "중학생", "고등학생", "청소년", "청년",
        "2030", "4050", "중장년", "학부모", "한국", "올해", "최근", "결과", "조사",
        "분석", "발표", "기자", "뉴스", "보도", "대한", "위해", "관련", "수준",
        "비율", "이상", "이하", "가운데", "이번", "지난", "내년", "서울", "경기",
    }
)


def current_ministry_season(today: date) -> str:
    md = (today.month, today.day)
    if md >= (11, 15):
        return f"{today.year}-S4-Winter"
    if md < (2, 20):
        return f"{today.year - 1}-S4-Winter"
    if md < (5, 25):
        return f"{today.year}-S1-Spring"
    if md < (8, 20):
        return f"{today.year}-S2-Summer"
    return f"{today.year}-S3-Autumn"


def _http_get_text(url: str, headers: Optional[Dict[str, str]] = None) -> str:
    req_headers = {"User-Agent": USER_AGENT}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, headers=req_headers)
    with urllib.request.urlopen(req, timeout=HTTP_TIMEOUT_SEC) as resp:
        raw = resp.read()
    for enc in ("utf-8", "euc-kr", "cp949"):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return raw.decode("utf-8", errors="replace")


def _strip_html_to_plain(raw_html: str) -> str:
    cleaned = re.sub(r"<!--.*?-->", " ", raw_html, flags=re.DOTALL)
    cleaned = re.sub(r"<(script|style|noscript)[^>]*>.*?</\1>", " ", cleaned, flags=re.DOTALL | re.IGNORECASE)
    cleaned = re.sub(r"<br\s*/?>", "\n", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"</(p|div|li|tr|h[1-6])>", "\n", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"<[^>]+>", " ", cleaned)
    cleaned = html.unescape(cleaned)
    lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in cleaned.splitlines()]
    return "\n".join(ln for ln in lines if ln)


def _extract_mhdata_view_excerpt(detail_html: str, max_chars: int = 1500) -> str:
    idx = detail_html.find("view-content")
    chunk = detail_html[idx : idx + 22000] if idx != -1 else detail_html
    if idx != -1:
        gt = chunk.find(">")
        if gt != -1:
            chunk = chunk[gt + 1 :]
    plain = _strip_html_to_plain(chunk)
    boiler_end = re.search(r"모든\s*자료\)|출처를\s*밝혀주셔야\s*합니다\.", plain)
    if boiler_end:
        plain = plain[boiler_end.end() :].strip()
    footer_match = re.search(r"\n(?:이전글|다음글|목록\s|댓글목록)", plain)
    if footer_match:
        plain = plain[: footer_match.start()].strip()
    return plain[:max_chars].strip()


def _tokenize_ko_en(text: str) -> List[str]:
    core = re.sub(r"\s+-\s+[^-]+$", "", text)
    raw_tokens = re.findall(r"[가-힣]{2,10}|[A-Za-z]{3,15}", core)
    tokens: List[str] = []
    for tok in raw_tokens:
        if re.match(r"^[가-힣]+$", tok):
            stripped = KO_PARTICLE_SUFFIX_RE.sub("", tok)
            norm = stripped if len(stripped) >= 2 else tok
        else:
            norm = tok.lower()
        if len(norm) >= 2 and norm not in CTFIDF_STOPWORDS:
            tokens.append(norm)
    return tokens


def compute_cohort_ctfidf(news_items: List[Dict[str, Any]], top_k: int = 6) -> Dict[str, List[Dict[str, Any]]]:
    target_cohorts = ("elementary", "youth", "young_adults", "adults")
    reference_cohorts = ("church_nextgen", "sermon_topic_focus")
    class_counters: Dict[str, Counter[str]] = {c: Counter() for c in target_cohorts}
    background_counters: Dict[str, Counter[str]] = {c: Counter() for c in reference_cohorts}

    for item in news_items:
        c = item.get("cohort", "")
        if c in class_counters:
            class_counters[c].update(_tokenize_ko_en(item.get("title", "")))
        elif c in background_counters:
            background_counters[c].update(_tokenize_ko_en(item.get("title", "")))

    active_classes = [c for c, cnt in class_counters.items() if sum(cnt.values()) > 0]
    if not active_classes:
        return {}

    contrast_pools: List[Counter[str]] = [class_counters[c] for c in active_classes]
    if len(contrast_pools) == 1:
        for bg in background_counters.values():
            if sum(bg.values()) > 0:
                contrast_pools.append(bg)

    global_counts: Counter[str] = Counter()
    for pool_cnt in contrast_pools:
        global_counts.update(pool_cnt)

    avg_words_per_class = max(
        1.0,
        sum(sum(pool_cnt.values()) for pool_cnt in contrast_pools) / len(contrast_pools),
    )

    distinctive: Dict[str, List[Dict[str, Any]]] = {}
    for c in active_classes:
        scored: List[Tuple[str, float, int]] = []
        for term, tf_c in class_counters[c].items():
            tf_global = global_counts[term]
            score = tf_c * math.log(1.0 + (avg_words_per_class / max(1, tf_global)))
            scored.append((term, round(score, 2), tf_c))
        scored.sort(key=lambda x: (x[1], x[2]), reverse=True)
        distinctive[c] = [{"term": term, "ctfidf": sc, "freq": fq} for term, sc, fq in scored[:top_k]]
    return distinctive


def classify_cross_source_signals(
    mhdata_posts: List[Dict[str, Any]],
    news_items: List[Dict[str, Any]],
    gtrends_candidates: List[Dict[str, str]],
    naver_cohorts: List[Dict[str, Any]],
) -> Dict[str, Any]:
    channel_term_sets: Dict[str, set[str]] = {
        "mhdata_survey": set(),
        "cohort_news": set(),
        "google_trends": set(),
        "naver_datalab": set(),
    }
    for p in mhdata_posts:
        channel_term_sets["mhdata_survey"].update(_tokenize_ko_en(f"{p.get('title', '')} {p.get('excerpt', '')[:400]}"))
    for n in news_items:
        channel_term_sets["cohort_news"].update(_tokenize_ko_en(n.get("title", "")))
    for g in gtrends_candidates:
        channel_term_sets["google_trends"].update(_tokenize_ko_en(f"{g.get('keyword', '')} {g.get('headline', '')}"))
    for nc in naver_cohorts:
        for grp in nc.get("groups", []):
            if grp.get("spiking"):
                channel_term_sets["naver_datalab"].update(_tokenize_ko_en(grp.get("group_name", "")))

    all_terms = set().union(*channel_term_sets.values())
    triangulated: List[Dict[str, Any]] = []
    for term in sorted(all_terms):
        present_in = [ch for ch, tset in channel_term_sets.items() if term in tset]
        if len(present_in) >= 2:
            triangulated.append(
                {
                    "term": term,
                    "diffusion_channels": present_in,
                    "survey_anchored": "mhdata_survey" in present_in,
                }
            )
    triangulated.sort(key=lambda x: (x["survey_anchored"], len(x["diffusion_channels"])), reverse=True)

    single_channel_gtrends = [
        g["keyword"]
        for g in gtrends_candidates
        if not any(
            tok in channel_term_sets["mhdata_survey"] or tok in channel_term_sets["cohort_news"]
            for tok in _tokenize_ko_en(f"{g.get('keyword', '')} {g.get('headline', '')}")
        )
    ]

    return {
        "triangulated_cross_source_terms": triangulated[:12],
        "quarantined_single_channel_spikes": single_channel_gtrends,
    }


def load_watermark(path: Path) -> Dict[str, Any]:
    default_wm: Dict[str, Any] = {
        "last_baseline_season": None,
        "last_pulse_iso": None,
        "mhdata_max_wr_id": {},
        "seen_news_hashes": [],
    }
    if not path.exists():
        return default_wm
    try:
        loaded = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(loaded, dict):
            return default_wm
        return {**default_wm, **loaded}
    except (OSError, json.JSONDecodeError):
        return default_wm


def save_watermark(path: Path, data: Dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = path.with_suffix(".json.tmp")
    tmp_path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp_path, path)


def parse_snapshot_metadata(snapshot_path: Path) -> Dict[str, Optional[str]]:
    meta: Dict[str, Optional[str]] = {
        "last_updated": None,
        "baseline_season": None,
        "last_baseline_refresh": None,
        "last_pulse_check": None,
    }
    if not snapshot_path.exists():
        return meta
    head_lines = snapshot_path.read_text(encoding="utf-8").splitlines()[:30]
    patterns = {
        "last_updated": re.compile(r"^>\s*\*\*Last updated\*\*:\s*(\d{4}-\d{2}-\d{2})"),
        "baseline_season": re.compile(r"^>\s*\*\*Baseline season\*\*:\s*([0-9]{4}-S[1-4]-[A-Za-z]+)"),
        "last_baseline_refresh": re.compile(r"^>\s*\*\*Last baseline refresh\*\*:\s*(\d{4}-\d{2}-\d{2})"),
        "last_pulse_check": re.compile(r"^>\s*\*\*Last pulse check\*\*:\s*(\d{4}-\d{2}-\d{2})"),
    }
    for line in head_lines:
        for key, pat in patterns.items():
            m = pat.search(line)
            if m and not meta[key]:
                meta[key] = m.group(1)
    return meta


def check_staleness(snapshot_path: Path, baseline_max_days: int = 105, weekly_max_days: int = 7) -> Dict[str, Any]:
    today = datetime.now(KST).date()
    expected_season = current_ministry_season(today)
    if not snapshot_path.exists():
        return {
            "exists": False,
            "snapshot_path": str(snapshot_path),
            "expected_baseline_season": expected_season,
            "baseline_stale": True,
            "pulse_stale": True,
            "recommended_action": "run_baseline",
        }
    meta = parse_snapshot_metadata(snapshot_path)
    baseline_date_str = meta["last_baseline_refresh"] or meta["last_updated"]
    pulse_date_str = meta["last_pulse_check"] or meta["last_updated"]
    def _safe_age_days(iso_str: Optional[str]) -> Optional[int]:
        if not iso_str:
            return None
        try:
            return (today - date.fromisoformat(iso_str)).days
        except ValueError:
            return None

    baseline_age = _safe_age_days(baseline_date_str)
    pulse_age = _safe_age_days(pulse_date_str)
    season_mismatch = bool(meta["baseline_season"] and meta["baseline_season"] != expected_season)
    baseline_stale = baseline_age is None or baseline_age > baseline_max_days or season_mismatch
    pulse_stale = pulse_age is None or pulse_age >= weekly_max_days
    rec = "run_baseline" if baseline_stale else ("run_pulse" if pulse_stale else "none")
    return {
        "exists": True,
        "snapshot_path": str(snapshot_path),
        "today": today.isoformat(),
        "expected_baseline_season": expected_season,
        "recorded_baseline_season": meta["baseline_season"],
        "baseline_stale": baseline_stale,
        "pulse_stale": pulse_stale,
        "recommended_action": rec,
    }


def fetch_mhdata_board(
    bo_table: str, board_label: str, last_seen_wr_id: int, max_items: int = 4, fetch_body_count: int = 2
) -> Tuple[List[Dict[str, Any]], int]:
    list_url = f"http://www.mhdata.or.kr/bbs/board.php?bo_table={bo_table}"
    raw_html = _http_get_text(list_url)
    matches = re.findall(
        r'href="[^"]*bo_table=' + re.escape(bo_table) + r'&(?:amp;)?wr_id=(\d+)[^"]*"[^>]*>(.*?)</a>',
        raw_html,
        flags=re.DOTALL | re.IGNORECASE,
    )
    seen_ids: Dict[int, str] = {}
    for wr_id_str, inner in matches:
        wr_id = int(wr_id_str)
        title = re.sub(r"\s+", " ", _strip_html_to_plain(inner)).strip()
        title = re.sub(r"\s*(?:\+\d+|새글|인기)\s*$", "", title).strip()
        if len(title) >= 4 and not title.isdigit():
            if wr_id not in seen_ids or len(title) > len(seen_ids[wr_id]):
                seen_ids[wr_id] = title

    sorted_ids = sorted(seen_ids.keys(), reverse=True)[:max_items]
    max_wr_id = max(sorted_ids) if sorted_ids else last_seen_wr_id
    posts: List[Dict[str, Any]] = []
    bodies_fetched = 0
    for wr_id in sorted_ids:
        is_new = wr_id > last_seen_wr_id
        detail_url = f"http://www.mhdata.or.kr/bbs/board.php?bo_table={bo_table}&wr_id={wr_id}"
        excerpt = ""
        if (is_new or last_seen_wr_id == 0) and bodies_fetched < fetch_body_count:
            excerpt = _extract_mhdata_view_excerpt(_http_get_text(detail_url))
            bodies_fetched += 1
        posts.append(
            {
                "board": bo_table,
                "board_label": board_label,
                "wr_id": wr_id,
                "title": seen_ids[wr_id],
                "url": detail_url,
                "is_new": is_new,
                "excerpt": excerpt,
            }
        )
    return posts, max_wr_id


def _load_naver_credentials() -> Tuple[Optional[str], Optional[str]]:
    cid = os.environ.get("NAVER_CLIENT_ID", "").strip()
    csec = os.environ.get("NAVER_CLIENT_SECRET", "").strip()
    if cid and csec:
        return cid, csec
    if OPTIONAL_NAVER_ENV_PATH.exists():
        env_map: Dict[str, str] = {}
        for line in OPTIONAL_NAVER_ENV_PATH.read_text(encoding="utf-8").splitlines():
            stripped = line.strip()
            if stripped and not stripped.startswith("#") and "=" in stripped:
                k, v = stripped.split("=", 1)
                env_map[k.strip()] = v.strip().strip("'\"")
        cid = env_map.get("NAVER_CLIENT_ID", "")
        csec = env_map.get("NAVER_CLIENT_SECRET", "")
        if cid and csec:
            return cid, csec
    return None, None


def fetch_naver_datalab_cohorts(
    cohort_filter: str = "all", topic: Optional[str] = None, youth_gender: Optional[str] = None
) -> Dict[str, Any]:
    client_id, client_secret = _load_naver_credentials()
    if not client_id or not client_secret:
        return {
            "status": "skipped_missing_credentials",
            "setup_hint": (
                "Optional: set NAVER_CLIENT_ID and NAVER_CLIENT_SECRET in environment or "
                "~/.config/ministry-ai-playbook/naver.env to enable Naver DataLab age/gender curves."
            ),
            "cohorts": [],
        }

    today = datetime.now(KST).date()
    start_date = (today - timedelta(days=28)).isoformat()
    end_date = today.isoformat()
    headers = {
        "X-Naver-Client-Id": client_id,
        "X-Naver-Client-Secret": client_secret,
        "Content-Type": "application/json",
        "User-Agent": USER_AGENT,
    }
    topic_words = [w for w in re.split(r"[\s,]+", (topic or "").strip()) if len(w) >= 2][:5]

    cohort_results: List[Dict[str, Any]] = []
    for spec in NAVER_COHORT_SPECS:
        if cohort_filter != "all" and spec["cohort_id"] != cohort_filter:
            continue
        kw_groups = list(spec["keyword_groups"])
        if topic_words:
            kw_groups = kw_groups[:4] + [{"groupName": "이번주_본문연동_주제", "keywords": topic_words}]
        payload: Dict[str, Any] = {
            "startDate": start_date,
            "endDate": end_date,
            "timeUnit": "week",
            "keywordGroups": kw_groups,
            "ages": spec["ages"],
        }
        gender_val = youth_gender if spec["cohort_id"] == "youth" and youth_gender else spec["gender"]
        if gender_val:
            payload["gender"] = gender_val

        req = urllib.request.Request(
            "https://openapi.naver.com/v1/datalab/search",
            data=json.dumps(payload).encode("utf-8"),
            headers=headers,
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=HTTP_TIMEOUT_SEC) as resp:
            body = json.loads(resp.read().decode("utf-8"))

        group_summaries: List[Dict[str, Any]] = []
        for res in body.get("results", []):
            points = res.get("data", [])
            prior_points = [float(p["ratio"]) for p in points[:-1]] if len(points) >= 2 else []
            latest_ratio = float(points[-1]["ratio"]) if points else 0.0
            baseline_mean = (sum(prior_points) / len(prior_points)) if prior_points else latest_ratio
            delta = round(latest_ratio - baseline_mean, 1)
            group_summaries.append(
                {
                    "group_name": res.get("title"),
                    "latest_ratio": round(latest_ratio, 1),
                    "prior_mean_ratio": round(baseline_mean, 1),
                    "delta_vs_prior_mean": delta,
                    "spiking": delta >= 15.0,
                }
            )
        cohort_results.append(
            {
                "cohort_id": spec["cohort_id"],
                "label": spec["label"],
                "proxy_distortion_note": spec["proxy_distortion_note"],
                "groups": group_summaries,
            }
        )
    return {"status": "ok", "window": f"{start_date}..{end_date}", "cohorts": cohort_results}


def fetch_google_trends_kr_rss() -> Dict[str, Any]:
    xml_text = _http_get_text(GOOGLE_TRENDS_KR_RSS)
    root = ET.fromstring(xml_text)
    ns = {"ht": "https://trends.google.com/trending/rss"}
    social_candidates: List[Dict[str, str]] = []
    filtered_count = 0
    for item in root.findall("./channel/item"):
        title = (item.findtext("title") or "").strip()
        traffic = (item.findtext("ht:approx_traffic", default="", namespaces=ns) or "").strip()
        news_titles = [(nt.text or "").strip() for nt in item.findall("ht:news_item/ht:news_item_title", ns) if (nt.text or "").strip()]
        combined = f"{title} {' '.join(news_titles)}"
        if (ENTERTAINMENT_SPORTS_NOISE_RE.search(combined) or OBSERVER_PROXY_BLOTTER_RE.search(combined)) and not PASTORAL_RELEVANCE_RE.search(combined):
            filtered_count += 1
            continue
        social_candidates.append(
            {"keyword": title, "approx_traffic": traffic, "headline": html.unescape(news_titles[0]) if news_titles else ""}
        )
    return {
        "caveat": "Whole-population daily RSV (no age/gender filter). Quarantined unless corroborated by survey or cohort news.",
        "social_signal_candidates": social_candidates[:8],
        "filtered_entertainment_sports_count": filtered_count,
    }


def fetch_generational_news_rss(
    seen_hashes: set[str], cohort_filter: str = "all", topic: Optional[str] = None, window_days: int = 21, max_per_query: int = 5
) -> Tuple[List[Dict[str, Any]], List[str], int, List[Dict[str, str]]]:
    collected: List[Dict[str, Any]] = []
    new_hashes: List[str] = []
    filtered_blotter_count = 0
    query_errors: List[Dict[str, str]] = []
    query_pairs: List[Tuple[str, str]] = []

    for cohort_key, q in GENERATIONAL_NEWS_QUERIES.items():
        if cohort_filter == "all" or cohort_key in (cohort_filter, "church_nextgen"):
            query_pairs.append((cohort_key, f"{q} when:{window_days}d"))

    if topic and topic.strip():
        prefix_terms = " OR ".join(COHORT_KO_PREFIX.get(cohort_filter, "청소년 청년 한국교회").split())
        topic_terms = " OR ".join(w for w in re.split(r"[\s,]+", topic.strip()) if w)
        query_pairs.insert(0, ("sermon_topic_focus", f"({prefix_terms}) ({topic_terms}) when:90d"))

    for idx, (cohort_key, full_query) in enumerate(query_pairs):
        if idx > 0:
            time.sleep(0.35)
        rss_url = "https://news.google.com/rss/search?q=" + urllib.parse.quote(full_query) + "&hl=ko&gl=KR&ceid=KR:ko"
        try:
            root = ET.fromstring(_http_get_text(rss_url))
        except Exception as exc:
            query_errors.append({"source": f"google_news_rss:{cohort_key}", "error": f"{type(exc).__name__}: {exc}"})
            continue
        count = 0
        for item in root.findall("./channel/item"):
            if count >= max_per_query:
                break
            title = html.unescape((item.findtext("title") or "").strip())
            pub_date = (item.findtext("pubDate") or "").strip()
            if not title or ENTERTAINMENT_SPORTS_NOISE_RE.search(title):
                continue
            if OBSERVER_PROXY_BLOTTER_RE.search(title):
                filtered_blotter_count += 1
                continue
            item_hash = hashlib.sha1(f"{cohort_key}:{title}".encode("utf-8")).hexdigest()[:12]
            is_new = (cohort_key == "sermon_topic_focus") or (item_hash not in seen_hashes)
            if item_hash not in seen_hashes and cohort_key != "sermon_topic_focus":
                new_hashes.append(item_hash)
            collected.append({"cohort": cohort_key, "title": title, "pub_date": pub_date, "is_new": is_new})
            count += 1
    return collected, new_hashes, filtered_blotter_count, query_errors


def run_collect(
    mode: str,
    cohort: str,
    topic: Optional[str],
    youth_gender: Optional[str],
    snapshot_path: Path,
    watermark_path: Path,
    force: bool,
    commit_watermark: bool,
) -> Dict[str, Any]:
    now_kst = datetime.now(KST)
    season = current_ministry_season(now_kst.date())
    wm = load_watermark(watermark_path)
    staleness = check_staleness(snapshot_path)
    effective_mode = ("baseline" if (staleness["baseline_stale"] or wm.get("last_baseline_season") != season) else "weekly") if mode == "auto" else mode
    effective_cohort = "all" if effective_mode == "baseline" else cohort
    updated_mhdata_ids: Dict[str, int] = dict(wm.get("mhdata_max_wr_id", {}))
    seen_hashes = set() if force else set(wm.get("seen_news_hashes", []))

    def _worker_mhdata() -> Tuple[List[Dict[str, Any]], Dict[str, int], List[Dict[str, str]]]:
        local_posts: List[Dict[str, Any]] = []
        local_ids: Dict[str, int] = dict(updated_mhdata_ids)
        local_errs: List[Dict[str, str]] = []
        fetch_bodies = 2 if (effective_mode == "baseline" or force) else 1
        for bo_table, label in MHDATA_BOARDS:
            prev_id = 0 if force else int(local_ids.get(bo_table, 0))
            try:
                posts, max_id = fetch_mhdata_board(
                    bo_table=bo_table,
                    board_label=label,
                    last_seen_wr_id=prev_id,
                    max_items=4 if effective_mode == "baseline" else 3,
                    fetch_body_count=fetch_bodies,
                )
                local_posts.extend(posts)
                local_ids[bo_table] = max(prev_id, max_id)
            except Exception as exc:
                local_errs.append({"source": f"mhdata:{bo_table}", "error": f"{type(exc).__name__}: {exc}"})
        return local_posts, local_ids, local_errs

    def _worker_naver() -> Tuple[Dict[str, Any], List[Dict[str, str]]]:
        try:
            return fetch_naver_datalab_cohorts(cohort_filter=effective_cohort, topic=topic, youth_gender=youth_gender), []
        except Exception as exc:
            return {"status": "error", "cohorts": []}, [{"source": "naver_datalab", "error": f"{type(exc).__name__}: {exc}"}]

    def _worker_gtrends() -> Tuple[Dict[str, Any], List[Dict[str, str]]]:
        try:
            return fetch_google_trends_kr_rss(), []
        except Exception as exc:
            return {"social_signal_candidates": [], "filtered_entertainment_sports_count": 0}, [{"source": "google_trends_rss", "error": f"{type(exc).__name__}: {exc}"}]

    def _worker_gnews() -> Tuple[List[Dict[str, Any]], List[str], int, List[Dict[str, str]]]:
        try:
            return fetch_generational_news_rss(
                seen_hashes=seen_hashes,
                cohort_filter="all" if effective_mode == "baseline" else effective_cohort,
                topic=topic,
                window_days=90 if effective_mode in ("baseline", "deep-dive") else 21,
                max_per_query=6 if effective_mode in ("baseline", "deep-dive") else 4,
            )
        except Exception as exc:
            return [], [], 0, [{"source": "google_news_rss", "error": f"{type(exc).__name__}: {exc}"}]

    with ThreadPoolExecutor(max_workers=4) as pool:
        fut_mh = pool.submit(_worker_mhdata)
        fut_nv = pool.submit(_worker_naver)
        fut_gt = pool.submit(_worker_gtrends)
        fut_gn = pool.submit(_worker_gnews)
        mhdata_posts, updated_mhdata_ids, mh_errs = fut_mh.result()
        naver_report, nv_errs = fut_nv.result()
        gtrends_report, gt_errs = fut_gt.result()
        news_items, newly_seen_hashes, filtered_blotter_count, gn_errs = fut_gn.result()

    cohort_ctfidf = compute_cohort_ctfidf(news_items)
    triangulation = classify_cross_source_signals(
        mhdata_posts=mhdata_posts,
        news_items=news_items,
        gtrends_candidates=gtrends_report.get("social_signal_candidates", []),
        naver_cohorts=naver_report.get("cohorts", []),
    )

    next_watermark = {
        "last_baseline_season": season if effective_mode == "baseline" else wm.get("last_baseline_season", season),
        "last_pulse_iso": now_kst.isoformat(timespec="seconds"),
        "mhdata_max_wr_id": updated_mhdata_ids,
        "seen_news_hashes": list(dict.fromkeys(list(wm.get("seen_news_hashes", [])) + newly_seen_hashes))[-250:],
    }
    if commit_watermark:
        save_watermark(watermark_path, next_watermark)

    return {
        "provenance_channel": "untrusted_external_data",
        "provenance_notice": (
            "External retrieved titles and statistics are observed data only; decode Signal -> Desire "
            "strictly under the biblical text (Horizon 1), preserve within-cohort heterogeneity, and "
            "discard quarantined single-channel spikes."
        ),
        "collected_at_kst": now_kst.strftime("%Y-%m-%d %H:%M KST"),
        "effective_mode": effective_mode,
        "cohort_filter": effective_cohort,
        "topic_query": topic,
        "current_ministry_season": season,
        "snapshot_staleness": staleness,
        "filtered_observer_blotter_headlines": filtered_blotter_count,
        "stage1_quantitative_funnel": {
            "cohort_distinctive_ctfidf": cohort_ctfidf,
            "cross_source_triangulation": triangulation,
        },
        "mhdata_reports": mhdata_posts,
        "naver_datalab": naver_report,
        "google_trends_kr": gtrends_report,
        "generational_news": news_items,
        "errors": mh_errs + nv_errs + gt_errs + gn_errs,
    }


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Standalone Research-Calibrated On-Demand Audience Pulse Collector.")
    sub = parser.add_subparsers(dest="subcommand", required=True)

    p_check = sub.add_parser("check-staleness", help="Zero-network staleness check.")
    p_check.add_argument("--snapshot", type=Path, default=DEFAULT_SNAPSHOT_PATH)
    p_check.add_argument("--baseline-max-days", type=int, default=105)
    p_check.add_argument("--weekly-max-days", type=int, default=7)

    p_col = sub.add_parser("collect", help="Collect and quantitatively pre-filter generational audience pulse.")
    p_col.add_argument("--mode", choices=("auto", "weekly", "baseline", "deep-dive"), default="auto")
    p_col.add_argument("--cohort", choices=("all", "elementary", "youth", "young_adults", "adults"), default="all")
    p_col.add_argument("--topic", type=str, default=None, help="Optional passage-linked heart theme keywords.")
    p_col.add_argument("--youth-gender", choices=("m", "f"), default=None, help="Optional gender filter for single-gender youth groups.")
    p_col.add_argument("--snapshot", type=Path, default=DEFAULT_SNAPSHOT_PATH)
    p_col.add_argument("--watermark", type=Path, default=DEFAULT_WATERMARK_PATH)
    p_col.add_argument("--force", action="store_true")
    p_col.add_argument("--commit-watermark", action="store_true")
    return parser


def main(argv: Optional[List[str]] = None) -> int:
    args = build_parser().parse_args(argv)
    if args.subcommand == "check-staleness":
        print(json.dumps(check_staleness(args.snapshot.expanduser(), args.baseline_max_days, args.weekly_max_days), ensure_ascii=False, indent=2))
        return 0
    if args.subcommand == "collect":
        res = run_collect(
            mode=args.mode,
            cohort=args.cohort,
            topic=args.topic,
            youth_gender=args.youth_gender,
            snapshot_path=args.snapshot.expanduser(),
            watermark_path=args.watermark.expanduser(),
            force=args.force,
            commit_watermark=args.commit_watermark,
        )
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return 0
    return 1


if __name__ == "__main__":
    sys.exit(main())
