# dsh-image-integrity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 제로 의존성 8-bit PNG 이미지 무결성 검사: 영평균 NCC 검증으로 중복·미러 픽셀 블록을 탐지하고 REP v1 증거와 SARIF 2.1.0 보고서를 출력합니다.**

![dsh-image-integrity 도구 결과 카드](docs/assets/dsh-image-integrity-tool-card-2026-12-13.png)

### 먼저 시도해 보기

> `./fig1.png`에 `image_check`를 실행해 중복 또는 미러 영역을 선별하고 `image_report`로 결과를 정리해 줘.

## 개요

`dsh-image-integrity`는 과학 그림(8-bit 비인터레이스 PNG)에서 단일 이미지 내부 또는 동일 크기의 두 이미지 간 중복·미러 영역을 선별합니다. `node:zlib`만으로 런타임 의존성 없이 로컬 PNG를 디코딩하고, 평탄·근평면 그라데이션 블록을 건너뛰어 오탐을 줄이며, 해밍 거리와 영평균 정규화 상호상관(NCC)으로 후보 일치를 확인해 REP v1 증거와 Markdown/SARIF 2.1.0 보고서를 생성합니다.

픽셀 재사용은 사람의 육안 점검을 돕는 객관적 단서일 뿐 연구 부정행위의 자동 판정이 아닙니다.

## 빠른 시작

DeepSeek Harness 프로필에 `dsh-research-core`와 `dsh-image-integrity`를 설치합니다.

```bash
dsh plugin --profile <name> add dsh-research-core dsh-image-integrity
```

채팅에서 `Run image_check on ./fig1.png to screen for duplicated or mirrored regions and format the findings with image_report`처럼 실행해 보세요. 같은 크기의 PNG 두 장을 비교할 때는 `image_compare`를 사용합니다.

## 핵심 기능

- **단일 그림 중복·미러 탐지(`image_check`)**: 16×16 휘도 블록을 평균 임계값 비트 패턴으로 지문화하고 영평균 NCC로 반복·반전 블록을 확인합니다.
- **그림 간 블록 매칭(`image_compare`)**: 동일 해상도의 두 PNG 이미지 사이에서 공유되거나 좌우/상하 반전된 영역을 탐지합니다.
- **평탄·그라데이션 억제**: 평탄 블록과 근사 평면에 가까운 블록을 자동 제외해 부드러운 그라데이션이 중복으로 오탐지되지 않도록 합니다.
- **Markdown, SARIF 2.1.0 및 REP v1 내보내기(`image_report`)**: 영역 좌표, 일치 유형, 해밍 거리, NCC 점수를 출력하며 선택적 REP v1 증거 저장을 지원합니다.

## 동작 방식

![dsh-image-integrity PNG 블록 지문화 흐름](docs/assets/dsh-image-integrity-flow-v5-light.svg)

1. PNG 파서는 픽셀 압축 해제 **전에** 파일 크기와 IHDR 픽셀 상한을 검사하고 `inflateSync` 출력을 예상 바이트 길이로 제한합니다.
2. 디코딩된 픽셀을 휘도로 변환해 `blockSize × blockSize`(기본 `16×16`) 블록으로 분할하며 `minVariance` 미만의 평탄·근평면 블록은 건너뜁니다.
3. 남은 블록을 평균 임계값 비트 패턴으로 해싱하고 `maxShiftBits` 이내 후보를 영평균 NCC(기본 `>= 0.97`)로 확인한 뒤 `image_report`가 Markdown과 SARIF 2.1.0을 렌더링합니다.

## 명령, 도구 및 UI

| 도구 | 용도 |
| --- | --- |
| `image_check` | 단일 8-bit PNG 내 중복 또는 미러 텍스처 블록 탐지 |
| `image_compare` | 동일 크기 8-bit PNG 두 장 사이의 중복 또는 미러 블록 탐지 |
| `image_report` | 분석 결과를 Markdown 및 SARIF 2.1.0 경고로 렌더링 |

## 설정

임계값 기본값(`blockSize`, `maxShiftBits`, `minVariance`, `nccThreshold`), 바이트/픽셀 상한 및 오류 코드는 [docs/configuration.md](docs/configuration.md)에 문서화되어 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **이미지 읽기 전용 및 압축 해제 폭탄 방어**: 압축 해제 전 IHDR 픽셀 상한을 확인하고 `inflateSync` 출력을 제한하며 `workspaceRoot` 내부 `realpath` 경계를 강제하고 네트워크 요청을 전혀 보내지 않습니다.
- **8-bit 비인터레이스 PNG 전용**: JPEG, 16-bit, 인터레이스 PNG는 `UNSUPPORTED_IMAGE`로 거부하며 `image_compare`는 동일 해상도만 허용하고 리사이즈하지 않습니다.
- **부정행위 판정이 아닌 픽셀 단서**: 대조군, 스케일 바, 아이콘, 배경 패턴은 정당하게 픽셀을 공유할 수 있으며 심한 JPEG 재압축·크기 조절·회전·블렌딩은 블록 매칭을 회피할 수 있습니다.

## 호환성

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · 라이선스: Apache-2.0

## 확장 및 고급 사용법

- **합성 벤치마크**: `dsh-research-bench`의 100쌍 합성 데이터셋에 대해 `pnpm run bench:images`를 실행해 결정론적 정밀도와 재현율을 로컬에서 검증할 수 있습니다.

## 자주 묻는 질문

**`image_check`가 JPEG 그림을 거부하는 이유는 무엇인가요?**
손실 압축 아티팩트와 네이티브 디코더 의존성을 피하기 위해 8-bit 비인터레이스 PNG만 디코딩합니다. 검사 전에 무손실 PNG로 내보내세요.

**일치 영역이 발견되면 이미지 조작이 입증된 것인가요?**
아니요. 스케일 바, 대조 밴드, 아이콘 같은 정당한 반복 요소도 일치 블록을 생성할 수 있으므로 반드시 좌표를 육안으로 확인하세요.

## 생태계 및 상호운용성

`dsh-image-integrity`는 `dsh-research-core` 및 `dsh-research-bench`와 연동됩니다. 전체 플러그인 패밀리는 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 License](LICENSE)로 배포됩니다. 커뮤니티 플러그인이며 DeepSeek과 공식 제휴 관계가 없습니다.
