export type PlayerRole = "frontend" | "backend" | "devops";

export type PartyRoomStatus =
  | "lobby"
  | "briefing"
  | "speaking"
  | "evaluating"
  | "resolved";

export interface RoleClue {
  role: PlayerRole;
  roleLabel: string;
  roleLabelVi: string;
  summary: string;
  summaryVi: string;
  metrics: string[];
  suspectedCause: string;
  suspectedCauseVi: string;
  targetKeywords: string[];
}

export interface PartyScenario {
  id: string;
  title: string;
  titleVi: string;
  severity: "SEV-1" | "SEV-2";
  summary: string;
  summaryVi: string;
  incidentContext: string;
  incidentContextVi: string;
  estimatedMinutes: number;
  targetKeywords: string[];
  clues: Record<PlayerRole, RoleClue>;
  resolutionChecklist: string[];
  resolutionChecklistVi: string[];
}

export interface PartyPlayerSlot {
  id: string;
  displayName: string;
  role: PlayerRole;
  isReady: boolean;
  transcript?: string;
  score?: number;
}

export interface TurnEvaluation {
  playerId: string;
  role: PlayerRole;
  transcript: string;
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  feedback: string;
  durationMs: number;
}

export interface PartyRoomState {
  roomCode: string;
  scenarioId: string;
  status: PartyRoomStatus;
  currentTurnRole: PlayerRole | null;
  players: PartyPlayerSlot[];
  evaluations: TurnEvaluation[];
  teamScore: number;
  createdAt: string;
  updatedAt: string;
}

export const PARTY_SCENARIOS: PartyScenario[] = [
  {
    id: "production-database-deadlock",
    title: "Production Database Deadlock",
    titleVi: "Khóa chết Cơ sở dữ liệu Production (Deadlock)",
    severity: "SEV-1",
    summary:
      "Checkout requests are timing out across all regions while PostgreSQL lock waits spike on the orders table.",
    summaryVi:
      "Các yêu cầu thanh toán bị timeout trên toàn hệ thống trong khi thời gian chờ khóa PostgreSQL trên bảng orders tăng vọt.",
    incidentContext:
      "At 14:05 UTC, payment confirmations began hanging for 30 seconds before returning 504 Gateway Timeout. Support reports duplicate retry clicks from users.",
    incidentContextVi:
      "Lúc 14:05 UTC, xác nhận thanh toán bắt đầu treo 30 giây rồi trả về lỗi 504 Gateway Timeout. Bộ phận hỗ trợ báo cáo người dùng bấm thử lại nhiều lần gây trùng lặp.",
    estimatedMinutes: 6,
    targetKeywords: [
      "deadlock",
      "transaction",
      "lock contention",
      "connection pool",
      "rollback",
      "idempotency",
      "index",
      "timeout",
    ],
    clues: {
      frontend: {
        role: "frontend",
        roleLabel: "Frontend Engineer",
        roleLabelVi: "Kỹ sư Frontend",
        summary:
          "Checkout button stays enabled during slow requests, causing users to fire overlapping POST /checkout calls.",
        summaryVi:
          "Nút thanh toán vẫn bấm được khi mạng chậm, khiến người dùng gửi chồng chéo nhiều request POST /checkout.",
        metrics: [
          "Client retry burst: 4.2x duplicate submits per user",
          "504 timeout rate on /api/checkout: 68%",
        ],
        suspectedCause:
          "Missing submit lock and idempotency key on the client checkout form.",
        suspectedCauseVi:
          "Thiếu khóa nút gửi (submit lock) và idempotency key ở form thanh toán phía client.",
        targetKeywords: ["idempotency", "timeout", "retry", "checkout"],
      },
      backend: {
        role: "backend",
        roleLabel: "Backend Engineer",
        roleLabelVi: "Kỹ sư Backend",
        summary:
          "Two concurrent transactions update inventory and orders rows in opposite lock order without row-level timeout.",
        summaryVi:
          "Hai transaction chạy song song cập nhật bảng inventory và orders theo thứ tự khóa ngược nhau mà không có timeout ở mức dòng.",
        metrics: [
          "PostgreSQL deadlock_detected errors: 410/min",
          "Avg transaction duration: 24.8s",
        ],
        suspectedCause:
          "Inconsistent lock acquisition order inside multi-table payment transaction.",
        suspectedCauseVi:
          "Thứ tự chiếm khóa (lock order) không nhất quán trong transaction thanh toán nhiều bảng.",
        targetKeywords: ["deadlock", "transaction", "lock contention", "rollback"],
      },
      devops: {
        role: "devops",
        roleLabel: "DevOps / SRE",
        roleLabelVi: "Kỹ sư DevOps / SRE",
        summary:
          "PgBouncer connection pool is saturated at 100% and read replicas show normal CPU while primary is blocked on locks.",
        summaryVi:
          "Connection pool PgBouncer bị bão hòa 100%, read replica có CPU bình thường trong khi DB chính bị nghẽn khóa.",
        metrics: [
          "Active DB connections: 200/200 exhausted",
          "Replica lag: 120ms (healthy)",
        ],
        suspectedCause:
          "Connection pool starvation caused by long-running locked transactions on primary.",
        suspectedCauseVi:
          "Cạn kiệt connection pool do các transaction bị khóa kéo dài trên DB chính.",
        targetKeywords: ["connection pool", "timeout", "index", "rollback"],
      },
    },
    resolutionChecklist: [
      "Terminate blocking queries and restore connection pool headroom",
      "Enforce consistent lock ordering and statement_timeout in transaction",
      "Add client submit debounce and server-side idempotency key",
    ],
    resolutionChecklistVi: [
      "Ngắt các truy vấn đang gây nghẽn và khôi phục dung lượng connection pool",
      "Áp dụng thứ tự khóa nhất quán và đặt statement_timeout trong transaction",
      "Thêm khóa chống bấm đúp ở client và idempotency key ở server",
    ],
  },
  {
    id: "api-memory-leak-storm",
    title: "API Memory Leak Storm",
    titleVi: "Bão rò rỉ bộ nhớ API (Memory Leak)",
    severity: "SEV-1",
    summary:
      "Node.js API pods are crash-looping with OOMKilled every 12 minutes right after a streaming export feature shipped.",
    summaryVi:
      "Các pod API Node.js liên tục sập với lỗi OOMKilled mỗi 12 phút ngay sau khi phát hành tính năng xuất báo cáo dạng stream.",
    incidentContext:
      "Latency spikes precede container restarts across the API cluster. Autoscaler keeps spinning up new pods that immediately climb to 4GB RSS.",
    incidentContextVi:
      "Độ trễ tăng vọt trước khi container khởi động lại trên toàn cụm API. Autoscaler liên tục tạo pod mới nhưng RAM nhanh chóng chạm ngưỡng 4GB RSS.",
    estimatedMinutes: 6,
    targetKeywords: [
      "memory leak",
      "heap",
      "oomkilled",
      "garbage collection",
      "stream",
      "buffer",
      "autoscaling",
      "heap snapshot",
    ],
    clues: {
      frontend: {
        role: "frontend",
        roleLabel: "Frontend Engineer",
        roleLabelVi: "Kỹ sư Frontend",
        summary:
          "Dashboard polling keeps re-opening report export sockets whenever a previous request aborts.",
        summaryVi:
          "Dashboard liên tục mở lại kết nối xuất báo cáo mỗi khi request trước bị hủy giữa chừng.",
        metrics: [
          "Aborted /api/reports/export calls: 190/min",
          "Client reconnect loop interval: 2s",
        ],
        suspectedCause:
          "AbortController signal is ignored, leaving orphaned export requests hammering the API.",
        suspectedCauseVi:
          "Tín hiệu AbortController bị bỏ qua, để lại các request xuất dữ liệu mồ côi dồn dập vào API.",
        targetKeywords: ["stream", "reconnect", "abort", "latency"],
      },
      backend: {
        role: "backend",
        roleLabel: "Backend Engineer",
        roleLabelVi: "Kỹ sư Backend",
        summary:
          "Export route buffers entire CSV payloads in an unbounded module-level Map instead of piping streams.",
        summaryVi:
          "Route xuất dữ liệu gom toàn bộ file CSV vào một Map toàn cục không giới hạn thay vì pipe stream trực tiếp.",
        metrics: [
          "V8 heap used: 3.85GB / 4.0GB limit",
          "GC pause time: 1.9s per cycle",
        ],
        suspectedCause:
          "Unbounded in-memory cache and unclosed stream listeners retaining large buffers.",
        suspectedCauseVi:
          "Bộ nhớ đệm trong RAM không giới hạn và stream listener chưa đóng giữ lại các buffer lớn.",
        targetKeywords: ["memory leak", "heap", "garbage collection", "buffer"],
      },
      devops: {
        role: "devops",
        roleLabel: "DevOps / SRE",
        roleLabelVi: "Kỹ sư DevOps / SRE",
        summary:
          "Kubernetes events show repeated OOMKilled exit code 137 while HPA scales pods from 6 to 24.",
        summaryVi:
          "Sự kiện Kubernetes ghi nhận lỗi OOMKilled mã 137 liên tục trong khi HPA mở rộng từ 6 lên 24 pod.",
        metrics: [
          "Pod restarts (last 30m): 47 OOMKilled",
          "Cluster node memory pressure: 92%",
        ],
        suspectedCause:
          "Container memory limit hit due to steep RSS growth under concurrent export traffic.",
        suspectedCauseVi:
          "Vượt giới hạn RAM container do mức tiêu thụ RSS tăng dựng đứng khi nhiều người xuất dữ liệu cùng lúc.",
        targetKeywords: ["oomkilled", "autoscaling", "heap snapshot", "stream"],
      },
    },
    resolutionChecklist: [
      "Stream export chunks directly instead of buffering in memory",
      "Clean up event listeners and cache entries on request close",
      "Capture heap snapshot in staging and cap HPA burst",
    ],
    resolutionChecklistVi: [
      "Truyền dữ liệu xuất (stream) từng phần trực tiếp thay vì gom hết vào RAM",
      "Dọn dẹp event listener và cache ngay khi request đóng",
      "Chụp heap snapshot trên staging và giới hạn ngưỡng bung HPA",
    ],
  },
  {
    id: "leaked-cloud-key-breach",
    title: "Leaked Cloud Key Breach",
    titleVi: "Rò rỉ Khóa Cloud (Cloud Key Breach)",
    severity: "SEV-1",
    summary:
      "An AWS access key was accidentally bundled into a public client build and unauthorized S3 list calls appeared within minutes.",
    summaryVi:
      "Một khóa truy cập AWS bị đóng gói nhầm vào bản build client công khai và xuất hiện các lệnh gọi S3 trái phép chỉ sau vài phút.",
    incidentContext:
      "Security telemetry flagged unusual GetObject and ListBuckets calls from an unknown ASN using credentials tied to the staging/prod CI role.",
    incidentContextVi:
      "Hệ thống bảo mật cảnh báo các lệnh GetObject và ListBuckets bất thường từ một ASN lạ sử dụng khóa gắn với role CI staging/prod.",
    estimatedMinutes: 7,
    targetKeywords: [
      "revoke",
      "rotate",
      "iam",
      "least privilege",
      "environment variable",
      "audit log",
      "secret",
      "blast radius",
    ],
    clues: {
      frontend: {
        role: "frontend",
        roleLabel: "Frontend Engineer",
        roleLabelVi: "Kỹ sư Frontend",
        summary:
          "A NEXT_PUBLIC_ prefix was added to the cloud secret variable, exposing the key in the browser JS bundle.",
        summaryVi:
          "Tiền tố NEXT_PUBLIC_ đã được gắn nhầm vào biến bí mật cloud, làm lộ key trong gói JS trên trình duyệt.",
        metrics: [
          "Exposed bundle hash: main-8f31c.js",
          "Public source map deployed to CDN",
        ],
        suspectedCause:
          "Client-exposed environment variable leaked private credentials in static assets.",
        suspectedCauseVi:
          "Biến môi trường công khai phía client làm lộ thông tin xác thực mật trong tài nguyên tĩnh.",
        targetKeywords: ["environment variable", "secret", "bundle", "revoke"],
      },
      backend: {
        role: "backend",
        roleLabel: "Backend Engineer",
        roleLabelVi: "Kỹ sư Backend",
        summary:
          "Upload presigned URL generator shares the same broad IAM user key instead of a short-lived scoped STS token.",
        summaryVi:
          "Hàm tạo presigned URL tải lên dùng chung khóa IAM quyền rộng thay vì token STS ngắn hạn giới hạn phạm vi.",
        metrics: [
          "Unauthorized S3 requests: 1,420 calls",
          "Affected bucket: speakit-user-artifacts",
        ],
        suspectedCause:
          "Over-privileged static credentials used in server upload helper.",
        suspectedCauseVi:
          "Sử dụng khóa tĩnh có quyền quá rộng trong module hỗ trợ upload phía server.",
        targetKeywords: ["iam", "least privilege", "rotate", "secret"],
      },
      devops: {
        role: "devops",
        roleLabel: "DevOps / SRE",
        roleLabelVi: "Kỹ sư DevOps / SRE",
        summary:
          "CloudTrail shows the leaked key originated from CI/CD secrets and lacks IP or condition restrictions.",
        summaryVi:
          "CloudTrail cho thấy khóa bị lộ xuất phát từ secret của CI/CD và không có giới hạn IP hay điều kiện truy cập.",
        metrics: [
          "First suspicious API call: 4m after deploy",
          "CloudTrail anomalous IPs: 3 external regions",
        ],
        suspectedCause:
          "Missing secret scanning gate in CI and overly wide IAM policy blast radius.",
        suspectedCauseVi:
          "Thiếu bước quét secret trong CI và phạm vi ảnh hưởng (blast radius) của chính sách IAM quá rộng.",
        targetKeywords: ["revoke", "rotate", "audit log", "blast radius"],
      },
    },
    resolutionChecklist: [
      "Immediately revoke and rotate the compromised IAM credentials",
      "Purge exposed JS bundles and remove NEXT_PUBLIC_ secret prefix",
      "Audit CloudTrail logs and enforce least-privilege IAM + CI secret scan",
    ],
    resolutionChecklistVi: [
      "Thu hồi (revoke) và xoay vòng (rotate) ngay lập tức khóa IAM bị lộ",
      "Xóa sạch bản JS bundle bị lộ trên CDN và gỡ tiền tố NEXT_PUBLIC_ khỏi biến mật",
      "Kiểm tra nhật ký CloudTrail và áp dụng quyền tối thiểu (least-privilege) + quét secret trong CI",
    ],
  },
  {
    id: "cdn-cache-poisoning",
    title: "CDN Cache Poisoning",
    titleVi: "Nhiễm độc Bộ nhớ đệm CDN (Cache Poisoning)",
    severity: "SEV-2",
    summary:
      "Logged-in users are seeing another user's personalized dashboard JSON served directly from edge cache.",
    summaryVi:
      "Người dùng đã đăng nhập đang nhìn thấy dữ liệu JSON trang cá nhân của người khác được trả về trực tiếp từ edge cache.",
    incidentContext:
      "Support received screenshots of mismatched user profiles on /api/session after an edge caching rule update went live.",
    incidentContextVi:
      "Bộ phận hỗ trợ nhận nhiều ảnh chụp màn hình hiển thị sai hồ sơ người dùng tại /api/session sau khi cập nhật quy tắc cache trên CDN.",
    estimatedMinutes: 5,
    targetKeywords: [
      "cache-control",
      "vary",
      "edge cache",
      "purge",
      "authorization",
      "private",
      "cache key",
      "stale",
    ],
    clues: {
      frontend: {
        role: "frontend",
        roleLabel: "Frontend Engineer",
        roleLabelVi: "Kỹ sư Frontend",
        summary:
          "Client fetch sends Authorization header without cache-busting or no-store, receiving 200 OK with X-Cache: HIT.",
        summaryVi:
          "Client gọi API kèm header Authorization nhưng không có no-store, nhận về 200 OK cùng X-Cache: HIT.",
        metrics: [
          "Edge HIT ratio on /api/session: 84%",
          "Cross-user profile mismatch reports: 23",
        ],
        suspectedCause:
          "Authenticated user endpoints are hitting shared edge cache instead of bypassing it.",
        suspectedCauseVi:
          "Các endpoint cần xác thực đang đi qua bộ nhớ đệm dùng chung thay vì bỏ qua cache.",
        targetKeywords: ["edge cache", "authorization", "stale", "private"],
      },
      backend: {
        role: "backend",
        roleLabel: "Backend Engineer",
        roleLabelVi: "Kỹ sư Backend",
        summary:
          "Session API omits Cache-Control: private, no-store and does not return Vary: Authorization, Cookie.",
        summaryVi:
          "API phiên đăng nhập thiếu header Cache-Control: private, no-store và không trả về Vary: Authorization, Cookie.",
        metrics: [
          "Response header: Cache-Control: public, max-age=300",
          "Missing Vary header on auth routes",
        ],
        suspectedCause:
          "Default public caching middleware applied to authenticated JSON endpoints.",
        suspectedCauseVi:
          "Middleware cache công khai mặc định bị áp dụng nhầm cho các endpoint JSON yêu cầu đăng nhập.",
        targetKeywords: ["cache-control", "vary", "private", "authorization"],
      },
      devops: {
        role: "devops",
        roleLabel: "DevOps / SRE",
        roleLabelVi: "Kỹ sư DevOps / SRE",
        summary:
          "CDN rule ignores Authorization and Cookie headers in the cache key for all /api/* paths.",
        summaryVi:
          "Quy tắc CDN bỏ qua header Authorization và Cookie trong cache key cho toàn bộ đường dẫn /api/*.",
        metrics: [
          "Global edge POPs serving stale payload: 18",
          "Purge propagation time: 45s",
        ],
        suspectedCause:
          "Wildcard CDN cache key configuration caches personalized responses globally.",
        suspectedCauseVi:
          "Cấu hình cache key dạng wildcard trên CDN lưu trữ phản hồi cá nhân hóa trên toàn cầu.",
        targetKeywords: ["cache key", "purge", "edge cache", "cache-control"],
      },
    },
    resolutionChecklist: [
      "Execute immediate full edge cache purge for /api/*",
      "Set Cache-Control: private, no-store on all authenticated endpoints",
      "Restrict CDN caching rules to static/public routes with proper Vary headers",
    ],
    resolutionChecklistVi: [
      "Thực hiện xóa sạch (purge) edge cache ngay lập tức cho /api/*",
      "Đặt Cache-Control: private, no-store trên toàn bộ endpoint cần xác thực",
      "Giới hạn quy tắc cache CDN chỉ cho route tĩnh/công khai kèm header Vary chuẩn",
    ],
  },
  {
    id: "friday-deploy-rollback",
    title: "Friday Deploy Rollback",
    titleVi: "Lỗi Triển khai Chiều Thứ 6 (Rollback)",
    severity: "SEV-2",
    summary:
      "A Friday 17:30 release introduced a backward-incompatible schema migration that broke older mobile and web clients.",
    summaryVi:
      "Bản phát hành lúc 17:30 thứ Sáu chứa migration schema không tương thích ngược khiến ứng dụng web và mobile cũ đồng loạt lỗi.",
    incidentContext:
      "Error rates jumped to 35% right after deployment. Simply reverting the app container fails because a column was renamed in production.",
    incidentContextVi:
      "Tỷ lệ lỗi tăng vọt lên 35% ngay sau khi deploy. Việc quay lại container cũ thất bại vì một cột trong DB production đã bị đổi tên.",
    estimatedMinutes: 6,
    targetKeywords: [
      "rollback",
      "migration",
      "backward compatible",
      "canary",
      "feature flag",
      "hotfix",
      "schema",
      "blue-green",
    ],
    clues: {
      frontend: {
        role: "frontend",
        roleLabel: "Frontend Engineer",
        roleLabelVi: "Kỹ sư Frontend",
        summary:
          "Cached web tabs still send the old payload field name, triggering 400 validation errors on the new API.",
        summaryVi:
          "Các tab web đang mở sẵn vẫn gửi tên trường dữ liệu cũ, gây lỗi kiểm tra 400 Bad Request trên API mới.",
        metrics: [
          "400 Bad Request rate from cached clients: 35%",
          "Old bundle active share: 42% of sessions",
        ],
        suspectedCause:
          "Client payload contract changed abruptly without dual-field support.",
        suspectedCauseVi:
          "Định dạng payload phía client bị đổi đột ngột mà không hỗ trợ song song cả hai tên trường.",
        targetKeywords: ["backward compatible", "schema", "feature flag", "hotfix"],
      },
      backend: {
        role: "backend",
        roleLabel: "Backend Engineer",
        roleLabelVi: "Kỹ sư Backend",
        summary:
          "Database migration renamed display_name to full_name directly instead of using an expand-and-contract pattern.",
        summaryVi:
          "Migration DB đổi tên trực tiếp cột display_name thành full_name thay vì dùng mẫu expand-and-contract.",
        metrics: [
          "500 SQL column-not-found errors on rollback attempt",
          "Affected endpoints: /api/profile, /api/leaderboard",
        ],
        suspectedCause:
          "Destructive schema rename prevents clean container rollback.",
        suspectedCauseVi:
          "Việc đổi tên cột phá hủy cấu trúc cũ khiến không thể rollback container về bản trước.",
        targetKeywords: ["migration", "rollback", "backward compatible", "schema"],
      },
      devops: {
        role: "devops",
        roleLabel: "DevOps / SRE",
        roleLabelVi: "Kỹ sư DevOps / SRE",
        summary:
          "Deployment skipped canary traffic shifting and pushed 100% traffic to the new release right before weekend.",
        summaryVi:
          "Quy trình deploy bỏ qua bước thử nghiệm canary và đẩy 100% lưu lượng sang bản mới ngay trước cuối tuần.",
        metrics: [
          "Canary stage: bypassed",
          "Blue-green target group switched 100% at 17:32",
        ],
        suspectedCause:
          "Zero-canary rollout paired with non-reversible migration blocked instant rollback.",
        suspectedCauseVi:
          "Đẩy thẳng 100% không qua canary kết hợp migration không thể đảo ngược đã chặn đứng việc rollback tức thì.",
        targetKeywords: ["canary", "blue-green", "rollback", "hotfix"],
      },
    },
    resolutionChecklist: [
      "Deploy backward-compatible hotfix supporting both old and new column names",
      "Restore blue-green / canary traffic gate before weekend freezes",
      "Adopt expand-and-contract database migrations for future releases",
    ],
    resolutionChecklistVi: [
      "Triển khai hotfix tương thích ngược hỗ trợ cả tên cột cũ và mới",
      "Khôi phục cổng kiểm soát canary / blue-green trước lệnh đóng băng cuối tuần",
      "Áp dụng quy trình migration expand-and-contract cho các bản phát hành sau",
    ],
  },
];

export function findPartyScenarioById(id: string): PartyScenario | undefined {
  return PARTY_SCENARIOS.find((scenario) => scenario.id === id);
}
