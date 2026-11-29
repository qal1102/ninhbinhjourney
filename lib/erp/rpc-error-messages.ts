/**
 * Business rules live in PostgreSQL, so the reason a command was refused
 * arrives as a machine code raised by an RPC: `AP_MANAGER_ROLE_REQUIRED`,
 * `ACCOUNTING_PERIOD_IS_LOCKED`, and so on.
 *
 * Until this table existed, every one of those collapsed into the same
 * sentence at the action layer -- "Kho công nợ chưa phản hồi đầy đủ. Vui lòng
 * báo bộ phận hệ thống." That is wrong in two directions at once: it tells a
 * manager who simply lacks a permission that the system is broken, and it
 * hides a genuine outage inside a sentence people learn to ignore. It also
 * made the permission gate untestable from a browser, which is exactly how
 * three of four site managers stayed locked out of supplier AP unnoticed
 * (mục 3 in docs/HANDOFF.md).
 *
 * A refusal the user can act on is not an error message -- it is the product
 * working. Only codes absent from this table fall back to "contact support".
 */

const RPC_ERROR_MESSAGES: Readonly<Record<string, string>> = Object.freeze({
  // --- Quyền và phân tách nhiệm vụ ---
  AP_MANAGER_ROLE_REQUIRED:
    "Bạn chưa được ghi nhận là quản lý vận hành của cơ sở này nên không gửi được hóa đơn nhà cung cấp. Đề nghị giám đốc cấp lại vai trò trước khi thử lại.",
  AP_ACCOUNTANT_ROLE_REQUIRED:
    "Bước này thuộc về kế toán tổng hợp. Tài khoản của bạn chưa giữ vai trò đó.",
  AP_CHECKER_ROLE_REQUIRED:
    "Bước này thuộc về kế toán trưởng. Tài khoản của bạn chưa giữ vai trò đó.",
  AP_DIRECTOR_ROLE_REQUIRED:
    "Chỉ giám đốc mới quyết định được ngoại lệ này.",
  ACCOUNTING_MAKER_ROLE_REQUIRED:
    "Bước lập bút toán thuộc về kế toán tổng hợp. Tài khoản của bạn chưa giữ vai trò đó.",
  ACCOUNTING_CHECKER_ROLE_REQUIRED:
    "Bước duyệt bút toán thuộc về kế toán trưởng. Tài khoản của bạn chưa giữ vai trò đó.",
  ACCOUNTING_MAKER_CHECKER_SEPARATION_REQUIRED:
    "Người lập và người duyệt phải là hai người khác nhau. Xin chuyển hồ sơ cho người có quyền duyệt.",
  ACCOUNTING_RETURNED_JOURNAL_WRONG_MAKER:
    "Bút toán bị trả về phải do chính người lập ban đầu chỉnh sửa lại.",

  // --- Trạng thái hồ sơ ---
  AP_INVOICE_NOT_FOUND: "Không tìm thấy hóa đơn trong phạm vi được giao.",
  AP_INVOICE_ALREADY_POSTED:
    "Hóa đơn đã ghi sổ nên không sửa được nữa. Muốn điều chỉnh phải lập bút toán đảo.",
  AP_INVOICE_NOT_READY_FOR_ACCOUNTING:
    "Hóa đơn chưa ở trạng thái sẵn sàng cho kế toán. Xin tải lại danh sách.",
  AP_INVOICE_NOT_MATCH_EXCEPTION:
    "Hóa đơn không còn ở trạng thái lệch ba chiều. Xin tải lại danh sách.",
  AP_INVOICE_NOT_RETURNED_TO_MANAGER:
    "Hóa đơn không ở trạng thái bị trả về cho quản lý. Xin tải lại danh sách.",
  AP_INVOICE_NOT_PENDING_CHECKER:
    "Hóa đơn chưa chờ kế toán trưởng duyệt. Xin tải lại danh sách.",
  AP_INVOICE_NOT_DIRECTOR_EXCEPTION:
    "Hồ sơ không ở trạng thái chờ giám đốc quyết định.",
  AP_INVOICE_TRANSITION_NOT_ALLOWED:
    "Bước chuyển trạng thái này không hợp lệ với quy trình công nợ.",
  AP_JOURNAL_STATE_NOT_PREPARABLE:
    "Bút toán của hóa đơn này không ở trạng thái lập được.",
  AP_JOURNAL_ALREADY_PENDING_CHECKER:
    "Bút toán đã chờ kế toán trưởng duyệt rồi.",
  AP_JOURNAL_NOT_FOUND: "Chưa có bút toán gắn với hóa đơn này.",
  ACCOUNTING_JOURNAL_NOT_FOUND: "Không tìm thấy bút toán.",
  ACCOUNTING_JOURNAL_NOT_PENDING_CHECKER:
    "Bút toán chưa ở trạng thái chờ duyệt.",
  ACCOUNTING_JOURNAL_STATE_NOT_PREPARABLE:
    "Bút toán không ở trạng thái lập được.",
  ACCOUNTING_JOURNAL_ALREADY_REVERSED: "Bút toán này đã được đảo trước đó.",
  ACCOUNTING_JOURNAL_ALREADY_PENDING_CHECKER:
    "Bút toán đã chờ kế toán trưởng duyệt rồi.",
  ACCOUNTING_SOURCE_NOT_READY:
    "Chứng từ gốc chưa đủ điều kiện để hạch toán.",
  ACCOUNTING_SOURCE_NOT_IN_REVIEW:
    "Chứng từ gốc không ở bước soát xét kế toán.",
  ACCOUNTING_SOURCE_ALREADY_POSTED: "Chứng từ gốc đã được ghi sổ.",
  ACCOUNTING_SHIFT_CLOSE_NOT_FOUND: "Không tìm thấy phiếu chốt ca tương ứng.",
  ACCOUNTING_CASH_DEPOSIT_NOT_FOUND: "Không tìm thấy lượt nộp quỹ tương ứng.",

  // --- Kỳ kế toán ---
  ACCOUNTING_PERIOD_IS_LOCKED:
    "Kỳ kế toán đã khóa. Muốn ghi nhận vào kỳ này phải mở khóa kỳ trước.",
  ACCOUNTING_PERIOD_NOT_FOUND:
    "Chưa mở kỳ kế toán cho tháng của chứng từ này.",
  ACCOUNTING_PERIOD_ALREADY_LOCKED: "Kỳ kế toán đã ở trạng thái khóa.",
  ACCOUNTING_PERIOD_ALREADY_OPEN: "Kỳ kế toán đang mở.",
  ACCOUNTING_PERIOD_HAS_OPEN_JOURNALS:
    "Không khóa được kỳ khi vẫn còn bút toán chưa ghi sổ.",
  ACCOUNTING_PERIOD_HAS_OPEN_AP_INVOICES:
    "Không khóa được kỳ khi vẫn còn hóa đơn nhà cung cấp chưa xử lý xong.",

  // --- Dữ liệu và cấu hình ---
  AP_SUPPLIER_NOT_FOUND:
    "Nhà cung cấp không thuộc cơ sở này hoặc đã ngừng hoạt động.",
  AP_POSTING_RULE_NOT_FOUND:
    "Chưa có quy tắc hạch toán cho nhóm chi phí và ngày hóa đơn này. Đề nghị kế toán bổ sung quy tắc trước.",
  AP_DUPLICATE_INVOICE:
    "Hóa đơn này đã tồn tại theo mã số thuế, ký hiệu và số hóa đơn.",
  AP_INVOICE_LINES_DO_NOT_MATCH_HEADER:
    "Tổng các dòng hóa đơn không khớp với phần tổng ở đầu hóa đơn.",
  AP_JOURNAL_NOT_BALANCED: "Bút toán chưa cân giữa bên nợ và bên có.",
  ACCOUNTING_JOURNAL_NOT_BALANCED:
    "Bút toán chưa cân giữa bên nợ và bên có.",
  ACCOUNTING_REVERSAL_NOT_BALANCED: "Bút toán đảo chưa cân.",
  ACCOUNTING_SOURCE_AMOUNT_INVALID:
    "Số tiền trên chứng từ gốc không hợp lệ.",
  CAPACITY_THRESHOLD_NOT_FOUND:
    "Không tìm thấy ngưỡng sức chứa cần cập nhật.",
  CAPACITY_DIRECTOR_REQUIRED:
    "Chỉ giám đốc mới được thay đổi giả định sức chứa.",
  CAPACITY_INPUT_INVALID:
    "Thông tin phương tiện, số chỗ, thời gian vòng hoặc nguồn chưa hợp lệ.",
  CAPACITY_VERSION_CONFLICT:
    "Ngưỡng sức chứa vừa được người khác cập nhật. Xin tải lại trước khi tiếp tục.",
  CAPACITY_THRESHOLD_CODE_TAKEN:
    "Mã điểm nghẽn này đã có tại cơ sở. Xin chọn một mã khác.",
  SOP_ASSESSMENT_INPUT_INVALID:
    "Thông tin đánh giá mở cửa chưa hợp lệ hoặc không thuộc ngày vận hành hiện tại.",
  SOP_MANAGER_ROLE_REQUIRED:
    "Chỉ quản lý cơ sở được gửi bảng kiểm mở cửa.",
  SOP_SITE_TENANT_MISMATCH: "Cơ sở không thuộc đơn vị này.",
  SOP_CHECKLIST_NOT_CONFIGURED:
    "Cơ sở chưa có bảng kiểm mở cửa.",
  SOP_CHECKLIST_RESULT_INVALID:
    "Mời bạn trả lời đủ từng mục; mục không đạt hoặc không áp dụng thì ghi rõ lý do.",
  SOP_ASSESSMENT_ALREADY_SUBMITTED:
    "Bảng kiểm đã gửi và đang chờ giám đốc quyết định.",
  SOP_ASSESSMENT_ALREADY_FINAL:
    "Hôm nay giám đốc đã quyết định mở cửa hay chưa rồi.",
  SOP_DECISION_INPUT_INVALID: "Thông tin quyết định mở cửa chưa hợp lệ.",
  SOP_ASSESSMENT_NOT_FOUND: "Không tìm thấy bảng kiểm mở cửa này.",
  SOP_DIRECTOR_ROLE_REQUIRED:
    "Chỉ giám đốc được quyết định mở cửa.",
  SOP_MAKER_CHECKER_SEPARATION_REQUIRED:
    "Người gửi bảng kiểm và người quyết định phải là hai người khác nhau.",
  SOP_ASSESSMENT_ALREADY_DECIDED:
    "Bảng kiểm này đã có quyết định trước đó.",
  SOP_CRITICAL_ITEM_BLOCKS_GO:
    "Không thể chọn GO khi còn hạng mục an toàn trọng yếu chưa đạt. Chọn NO-GO hoặc chấp nhận rủi ro bằng văn bản.",
  SOP_RISK_ACCEPTANCE_INVALID:
    "Chấp nhận rủi ro chỉ dùng khi có mục trọng yếu chưa đạt và phải ghi rõ trách nhiệm bằng văn bản.",

  // --- Ngoại lệ và ngưỡng ---
  AP_EXCEPTION_BELOW_DIRECTOR_THRESHOLD:
    "Sai lệch chưa tới ngưỡng cần giám đốc. Quản lý và kế toán tự xử lý ở bước trước.",
  AP_EXCEPTION_MUST_RETURN_TO_MANAGER:
    "Ngoại lệ này phải trả về quản lý cơ sở xử lý, không chuyển tiếp lên trên.",
  AP_NON_MONETARY_EXCEPTION_NOT_APPROVABLE:
    "Ngoại lệ không phải sai lệch tiền thì không duyệt bằng cách này; phải bổ sung chứng từ.",
  AP_MATCH_OR_DIRECTOR_APPROVAL_REQUIRED:
    "Hóa đơn còn lệch ba chiều nên cần giám đốc phê duyệt trước khi ghi nhận công nợ.",
  ACCOUNTING_DIRECTOR_APPROVAL_REQUIRED_FOR_DIFFERENCE:
    "Chênh lệch vượt ngưỡng, cần giám đốc phê duyệt trước khi ghi sổ.",
  SHIFT_CLOSE_POST_REQUIRES_CHECKER_APPROVED_JOURNAL:
    "Phải có bút toán đã được kế toán trưởng duyệt trước khi ghi sổ phiếu chốt ca.",

  // --- Bất biến ---
  AP_AUDIT_IS_APPEND_ONLY:
    "Nhật ký kiểm toán chỉ ghi thêm, không sửa và không xóa.",
  ACCOUNTING_AUDIT_IS_APPEND_ONLY:
    "Nhật ký kiểm toán chỉ ghi thêm, không sửa và không xóa.",
  AP_INVOICE_DELETE_NOT_ALLOWED: "Không được xóa hóa đơn đã vào hệ thống.",
  AP_INVOICE_IDENTITY_IMMUTABLE:
    "Không được đổi định danh của hóa đơn đã tạo.",
  AP_POSTED_SOURCE_IMMUTABLE: "Chứng từ đã ghi sổ không sửa được.",
  AP_INVOICE_LINES_IMMUTABLE_AFTER_ACCOUNTING:
    "Không sửa được dòng hóa đơn sau khi kế toán đã tiếp nhận.",
  ACCOUNTING_POSTED_JOURNAL_IMMUTABLE: "Bút toán đã ghi sổ không sửa được.",
  ACCOUNTING_POSTED_JOURNAL_LINES_IMMUTABLE:
    "Dòng của bút toán đã ghi sổ không sửa được.",
  ACCOUNTING_JOURNAL_DELETE_NOT_ALLOWED: "Không được xóa bút toán.",
  ACCOUNTING_JOURNAL_IDENTITY_IMMUTABLE:
    "Không được đổi định danh của bút toán.",
  CAPACITY_AUDIT_IMMUTABLE:
    "Lịch sử cấu hình sức chứa chỉ ghi thêm, không sửa và không xoá.",
  SOP_AUDIT_IMMUTABLE:
    "Lịch sử quyết định mở cửa chỉ ghi thêm, không sửa và không xoá.",
  ACCOUNTING_PERIOD_DELETE_NOT_ALLOWED: "Không được xóa kỳ kế toán.",
  ACCOUNTING_PERIOD_IDENTITY_IMMUTABLE:
    "Không được đổi định danh của kỳ kế toán.",
  ACCOUNTING_ONLY_POSTED_ORIGINAL_CAN_BE_REVERSED:
    "Chỉ đảo được bút toán gốc đã ghi sổ.",
  ACCOUNTING_POSTED_SOURCE_REQUIRED_FOR_REVERSAL:
    "Phải có chứng từ gốc đã ghi sổ mới lập được bút toán đảo.",
  ACCOUNTING_REVERSAL_SOURCE_TYPE_NOT_SUPPORTED:
    "Nguồn bút toán này chưa hỗ trợ đảo bút toán.",
  AP_JOURNAL_REQUIRES_AP_WORKFLOW:
    "Bút toán công nợ phải đi theo quy trình hóa đơn nhà cung cấp.",

  // --- Đầu vào ---
  AP_SUBMIT_INPUT_INVALID: "Dữ liệu hóa đơn gửi lên chưa hợp lệ.",
  AP_RESUBMIT_INPUT_INVALID: "Dữ liệu bổ sung chưa hợp lệ.",
  AP_ESCALATE_INPUT_INVALID: "Dữ liệu chuyển cấp chưa hợp lệ.",
  AP_DIRECTOR_DECISION_INPUT_INVALID: "Dữ liệu quyết định chưa hợp lệ.",
  AP_ACCOUNTING_PREPARE_INPUT_INVALID: "Dữ liệu lập bút toán chưa hợp lệ.",
  AP_ACCOUNTING_REVIEW_INPUT_INVALID: "Dữ liệu soát xét chưa hợp lệ.",
  ACCOUNTING_PREPARE_INPUT_INVALID: "Dữ liệu lập bút toán chưa hợp lệ.",
  ACCOUNTING_REVIEW_INPUT_INVALID: "Dữ liệu soát xét chưa hợp lệ.",
  ACCOUNTING_REVERSAL_INPUT_INVALID: "Dữ liệu bút toán đảo chưa hợp lệ.",
  ACCOUNTING_PERIOD_COMMAND_INPUT_INVALID: "Dữ liệu thao tác kỳ chưa hợp lệ.",
  ATTENDANCE_INPUT_INVALID: "Dữ liệu chấm công chưa hợp lệ.",
  ATTENDANCE_ALREADY_CHECKED_IN: "Bạn đang trong ca, không cần chấm vào nữa.",
  ATTENDANCE_NO_OPEN_CHECK_IN: "Chưa có ca nào đang mở để chấm ra.",
  ATTENDANCE_SITE_TENANT_MISMATCH: "Cơ sở chấm công không thuộc đơn vị này.",
  EMPLOYEE_ACCESS_ACTOR_INVALID: "Tài khoản thao tác không hợp lệ.",
  EMPLOYEE_ACCESS_SITE_TENANT_MISMATCH: "Cơ sở không thuộc đơn vị này.",
  EMPLOYEE_ACCESS_TOO_MANY_MODULES:
    "Vượt quá số nghiệp vụ tối đa cấp được cho một người.",

  // --- Chốt ca ---
  SHIFT_CLOSE_WORKFLOW_NOT_FOUND: "Không tìm thấy phiếu chốt ca.",
  SHIFT_CLOSE_TRANSITION_NOT_ALLOWED:
    "Bước này không hợp lệ với trạng thái hiện tại của phiếu chốt ca.",
  SHIFT_CLOSE_ACTION_DOES_NOT_MATCH_ACTOR_ROLE:
    "Vai trò của bạn không thực hiện được bước này của quy trình chốt ca.",
  SHIFT_CLOSE_TRANSITION_ACTOR_IS_INVALID:
    "Người thực hiện bước chốt ca không hợp lệ.",
  SHIFT_CLOSE_CREATE_ROLE_OR_STATUS_IS_INVALID:
    "Vai trò hoặc trạng thái khởi tạo phiếu chốt ca không hợp lệ.",
  SHIFT_CLOSE_VERSION_CONFLICT:
    "Phiếu chốt ca vừa được người khác cập nhật. Xin tải lại trước khi tiếp tục.",
  SHIFT_CLOSE_VERSION_MUST_INCREMENT: "Phiên bản phiếu chốt ca phải tăng.",
  SHIFT_CLOSE_IDEMPOTENCY_CONFLICT:
    "Thao tác này đã được gửi với nội dung khác. Xin tải lại và thử lại.",
  SHIFT_CLOSE_IDENTITY_IS_IMMUTABLE:
    "Không được đổi định danh của phiếu chốt ca.",
  SHIFT_CLOSE_ID_AND_VERSION_ARE_REQUIRED:
    "Thiếu mã phiếu hoặc phiên bản phiếu chốt ca.",
  SHIFT_CLOSE_PAYLOAD_MUST_BE_AN_OBJECT: "Dữ liệu phiếu chốt ca không hợp lệ.",
  SHIFT_CLOSE_PRODUCT_MIX_OR_EVIDENCE_IS_INVALID:
    "Cơ cấu vé hoặc chứng từ kèm theo chưa hợp lệ.",
  SHIFT_CLOSE_SCOPE_AND_TIME_ARE_REQUIRED:
    "Thiếu phạm vi hoặc khung giờ của ca.",
  SHIFT_CLOSE_SCOPE_OR_TIME_IS_INVALID:
    "Phạm vi hoặc khung giờ của ca không hợp lệ.",
  SHIFT_CLOSE_TRANSITION_METADATA_IS_INVALID:
    "Thông tin kèm theo bước chuyển không hợp lệ.",
  SHIFT_CLOSE_ACTOR_OR_IDEMPOTENCY_IS_INVALID:
    "Người thao tác hoặc khóa chống trùng không hợp lệ.",
  SHIFT_CLOSE_SITE_TENANT_MISMATCH: "Cơ sở không thuộc đơn vị này.",

  // --- Phiếu công việc ---
  WORKDAY_NOT_FOUND: "Không tìm thấy phiếu công việc.",
  WORKDAY_WRONG_EMPLOYEE: "Phiếu công việc này không giao cho bạn.",
  WORKDAY_WRONG_MANAGER:
    "Chỉ quản lý đã giao phiếu này mới nghiệm thu được.",
  WORKDAY_ALREADY_ASSIGNED: "Phiếu công việc này đã được giao rồi.",
  WORKDAY_TRANSITION_NOT_ALLOWED:
    "Bước này không hợp lệ với trạng thái hiện tại của phiếu công việc.",
  WORKDAY_TRANSITION_INPUT_INVALID: "Dữ liệu chuyển bước chưa hợp lệ.",
  WORKDAY_ASSIGN_PAYLOAD_INVALID: "Dữ liệu giao việc chưa hợp lệ.",
  WORKDAY_ASSIGN_ACTOR_OR_KEY_INVALID:
    "Người giao việc hoặc khóa chống trùng không hợp lệ.",
  WORKDAY_PROGRESS_INVALID: "Tiến độ báo cáo không hợp lệ.",
  WORKDAY_EVIDENCE_REQUIRED:
    "Bước này bắt buộc có bằng chứng hiện trường kèm theo.",
  WORKDAY_FINAL_EVIDENCE_REQUIRED:
    "Phải có bằng chứng ở bước cuối trước khi kết thúc phiếu.",
  WORKDAY_EVIDENCE_MUST_BE_NEW:
    "Bằng chứng phải chụp mới, không dùng lại ảnh đã nộp.",
  WORKDAY_RETURNED_EVIDENCE_NOT_FRESH:
    "Phiếu bị trả về phải nộp bằng chứng mới, không dùng lại ảnh cũ.",
  WORKDAY_EVIDENCE_IMMUTABLE: "Bằng chứng đã nộp không sửa được.",
  WORKDAY_EVIDENCE_INVALID: "Bằng chứng kèm theo không hợp lệ.",
  WORKDAY_EVIDENCE_APPEND_INVALID: "Không thêm được bằng chứng vào phiếu này.",
  WORKDAY_EVIDENCE_IDENTITY_INVALID: "Định danh bằng chứng không hợp lệ.",
  WORKDAY_EVIDENCE_LOCATION_INVALID: "Tọa độ của bằng chứng không hợp lệ.",
  WORKDAY_EVIDENCE_OUTSIDE_GEOFENCE:
    "Bằng chứng được chụp ngoài phạm vi cho phép của cơ sở.",
  WORKDAY_CHECK_IN_OUTSIDE_GEOFENCE:
    "Bạn đang ở ngoài phạm vi cho phép của cơ sở nên chưa nhận việc được.",
  WORKDAY_CHECK_IN_ACCURACY_INVALID:
    "Định vị chưa đủ chính xác. Xin ra chỗ thoáng và thử lại.",
  WORKDAY_GEOFENCE_NOT_FOUND: "Cơ sở này chưa khai báo phạm vi định vị.",
  WORKDAY_LOCATION_INPUT_INVALID: "Dữ liệu định vị không hợp lệ.",
  WORKDAY_LOCATION_NOT_ALLOWED: "Vị trí này không được phép cho bước đang làm.",
  WORKDAY_VERSION_CONFLICT:
    "Phiếu công việc vừa được người khác cập nhật. Xin tải lại trước khi tiếp tục.",
  WORKDAY_VERSION_MUST_INCREMENT: "Phiên bản phiếu công việc phải tăng.",
  WORKDAY_IDEMPOTENCY_CONFLICT:
    "Thao tác này đã được gửi với nội dung khác. Xin tải lại và thử lại.",
  WORKDAY_IDENTITY_IS_IMMUTABLE: "Không được đổi định danh của phiếu công việc.",
  WORKDAY_SITE_TENANT_MISMATCH: "Cơ sở không thuộc đơn vị này.",

  // --- Sự cố ---
  INCIDENT_NOT_FOUND: "Không tìm thấy hồ sơ sự cố.",
  INCIDENT_NOT_ASSIGNED: "Hồ sơ sự cố này không được giao cho bạn.",
  INCIDENT_NO_TRANSITION:
    "Hồ sơ sự cố không chuyển tiếp được từ trạng thái hiện tại.",
  INCIDENT_ACTOR_INVALID: "Người xử lý sự cố không hợp lệ.",
  INCIDENT_SITE_INVALID: "Cơ sở của sự cố không hợp lệ.",
  INCIDENT_TENANT_MISMATCH: "Cơ sở không thuộc đơn vị này.",
  INCIDENT_CAMERA_INPUT_INVALID: "Dữ liệu cảnh báo camera chưa hợp lệ.",

  // --- Dự án và sự kiện ---
  PROJECT_WORK_ITEM_NOT_FOUND: "Không tìm thấy gói việc.",
  PROJECT_WORK_ITEM_NO_TRANSITION:
    "Gói việc không chuyển tiếp được từ trạng thái hiện tại.",
  PROJECT_WORK_ITEM_SELF_ACCEPT:
    "Người gửi nghiệm thu và người xác nhận phải là hai người khác nhau.",
  PROJECT_WORK_ITEM_DEPENDENCY_NOT_DONE:
    "Còn gói việc phụ thuộc chưa hoàn thành nên chưa gửi nghiệm thu được.",
  PROJECT_BLOCKER_REASON_REQUIRED: "Phải nêu lý do khi báo tắc.",
  PROJECT_ACTOR_INVALID: "Người thao tác không hợp lệ.",
  PROJECT_ACTOR_NOT_ALLOWED: "Vai trò của bạn không thực hiện được bước này.",
  PROJECT_CHANGE_NOT_FOUND: "Không tìm thấy yêu cầu thay đổi.",
  PROJECT_CHANGE_ALREADY_DECIDED: "Yêu cầu này đã được quyết định trước đó.",
  PROJECT_CHANGE_BUDGET_REQUIRED:
    "Yêu cầu đổi ngân sách phải ghi rõ mức ngân sách đề xuất.",
  PROJECT_CHANGE_DATE_REQUIRED:
    "Yêu cầu đổi mốc thời gian phải ghi rõ ngày đề xuất.",
  PROJECT_SETTLEMENT_NOT_ELIGIBLE:
    "Chỉ quyết toán được gói việc đã nghiệm thu và có yêu cầu quyết toán.",
  PROJECT_EVENT_TENANT_MISMATCH: "Sự kiện không thuộc đơn vị này.",

  // --- Hiện trường, cổng soát vé, đổi vai trò ---
  FIELD_REPORT_ACTOR_INVALID: "Người gửi báo cáo hiện trường không hợp lệ.",
  FIELD_REPORT_SITE_TENANT_MISMATCH: "Cơ sở không thuộc đơn vị này.",
  GATE_SCAN_CODE_INVALID: "Mã quét không hợp lệ.",
  GATE_SCAN_SITE_TENANT_MISMATCH: "Cơ sở không thuộc đơn vị này.",
  GATE_SCAN_IDEMPOTENCY_CONFLICT:
    "Mã chống trùng của lượt quét đã được dùng cho nội dung khác; cần tải lại trước khi thử tiếp.",
  GATE_OFFLINE_ACTOR_REQUIRED:
    "Tài khoản chưa được phân quyền quét vé ngoại tuyến tại cơ sở này.",
  GATE_OFFLINE_BATCH_INVALID:
    "Lô đồng bộ ngoại tuyến thiếu thông tin hoặc vượt giới hạn cho phép.",
  GATE_OFFLINE_BATCH_COLLISION:
    "Mã lô ngoại tuyến đã được dùng cho một nội dung khác; hàng đợi vẫn được giữ trên máy.",
  GATE_OFFLINE_MANIFEST_INVALID:
    "Bộ vé ngoại tuyến không còn hiệu lực hoặc không khớp thiết bị và cơ sở.",
  GATE_OFFLINE_ITEM_INVALID:
    "Một lượt quét trong lô ngoại tuyến không đúng hợp đồng dữ liệu.",
  ROLE_SWITCH_ACTOR_INVALID: "Tài khoản không được phép đổi vai trò trình diễn.",
  ROLE_SWITCH_TENANT_MISMATCH: "Cơ sở không thuộc đơn vị này.",

  // --- Khóa phiên bản và chống trùng ---
  AP_INVOICE_VERSION_CONFLICT:
    "Hồ sơ vừa được người khác cập nhật. Xin tải lại trước khi tiếp tục.",
  AP_INVOICE_VERSION_MUST_INCREMENT: "Phiên bản hóa đơn phải tăng.",
  AP_IDEMPOTENCY_CONFLICT:
    "Thao tác này đã được gửi với nội dung khác. Xin tải lại và thử lại.",
  ACCOUNTING_IDEMPOTENCY_CONFLICT:
    "Thao tác này đã được gửi với nội dung khác. Xin tải lại và thử lại.",
  SOP_IDEMPOTENCY_CONFLICT:
    "Quyết định mở cửa này đã được gửi với nội dung khác. Xin tải lại trang rồi thử lại.",
  SOP_ASSESSMENT_VERSION_CONFLICT:
    "Bảng kiểm vừa được người khác cập nhật. Xin tải lại trang rồi làm tiếp.",
  ACCOUNTING_JOURNAL_VERSION_CONFLICT:
    "Bút toán vừa được người khác cập nhật. Xin tải lại trước khi tiếp tục.",
  ACCOUNTING_JOURNAL_VERSION_MUST_INCREMENT: "Phiên bản bút toán phải tăng.",
  ACCOUNTING_JOURNAL_TRANSITION_NOT_ALLOWED:
    "Bước chuyển trạng thái này không hợp lệ với bút toán.",
  ACCOUNTING_PERIOD_VERSION_CONFLICT:
    "Kỳ kế toán vừa được người khác cập nhật. Xin tải lại trước khi tiếp tục.",
  ACCOUNTING_PERIOD_VERSION_MUST_INCREMENT: "Phiên bản kỳ kế toán phải tăng.",
  ACCOUNTING_PERIOD_TRANSITION_NOT_ALLOWED:
    "Bước chuyển trạng thái này không hợp lệ với kỳ kế toán.",
  ACCOUNTING_SOURCE_VERSION_CONFLICT:
    "Chứng từ gốc vừa được người khác cập nhật. Xin tải lại trước khi tiếp tục.",
  AP_EXCEPTION_REQUIRES_ACCOUNTANT_VERIFICATION:
    "Ngoại lệ phải được kế toán kiểm tra trước khi trình giám đốc.",

  // --- Thanh toán nhà cung cấp ---
  AP_INVOICE_NOT_PAYABLE:
    "Chỉ hóa đơn đã ghi nhận công nợ mới lập được đề nghị chi.",
  AP_INVOICE_NOT_PENDING_PAYMENT: "Hóa đơn không còn chờ duyệt chi.",
  AP_PAYMENT_INPUT_INVALID: "Thông tin đề nghị chi chưa hợp lệ.",
  AP_PAYMENT_AMOUNT_INVALID:
    "Số tiền chi phải lớn hơn 0 và không vượt giá trị hóa đơn.",

  // --- Bàn giao ca ---
  SHIFT_HANDOVER_NOT_FOUND: "Không tìm thấy phiếu bàn giao ca.",
  SHIFT_HANDOVER_INPUT_INVALID: "Dữ liệu bàn giao ca chưa hợp lệ.",
  SHIFT_HANDOVER_SAME_PERSON:
    "Người bàn giao và người nhận ca phải là hai người khác nhau.",
  SHIFT_HANDOVER_WRONG_ACTOR:
    "Chỉ người được bàn giao mới xác nhận nhận ca được.",
  SHIFT_HANDOVER_ALREADY_DECIDED: "Phiếu bàn giao này đã được xử lý.",
  SHIFT_HANDOVER_DISPUTE_NEEDS_REASON: "Từ chối nhận ca phải nêu lý do.",
  SHIFT_HANDOVER_VERSION_CONFLICT:
    "Phiếu bàn giao vừa được cập nhật. Xin tải lại trước khi tiếp tục.",
  SHIFT_HANDOVER_SITE_TENANT_MISMATCH: "Cơ sở không thuộc đơn vị này.",

  // --- Quản trị tài khoản ---
  ACCOUNT_ADMIN_ROLE_REQUIRED:
    "Chỉ tài khoản có quyền quản trị hệ thống mới tạo, khoá hoặc cấp vai trò được.",
  ACCOUNT_ADMIN_ACCOUNT_NOT_FOUND: "Không tìm thấy tài khoản này.",
  ACCOUNT_ADMIN_INPUT_INVALID: "Thông tin tài khoản chưa hợp lệ.",
  ACCOUNT_ADMIN_SITE_TENANT_MISMATCH: "Cơ sở không thuộc đơn vị này.",
  ACCOUNT_ADMIN_CANNOT_LOCK_SELF:
    "Không tự khoá hoặc tự thu hồi quyền quản trị của chính mình được — sẽ không còn đường mở lại.",
  ACCOUNT_ADMIN_EMAIL_ALREADY_LINKED:
    "Email này đã được dùng để đăng nhập cho một tài khoản khác.",
  ACCOUNT_ADMIN_SELF_LOGIN_CHANGE:
    "Không tự cấp lại mật khẩu hay tự gỡ đăng nhập của chính mình ở đây được. Mật khẩu của bạn đổi ở trang Đổi mật khẩu.",
  ACCOUNT_ADMIN_LOGIN_NOT_LINKED:
    "Tài khoản này chưa được cấp đăng nhập, nên chưa có mật khẩu để cấp lại hay đăng nhập để gỡ.",
  PROFILE_MANAGER_SCOPE_REQUIRED:
    "Bạn chỉ sửa được hồ sơ của nhân sự thuộc cơ sở mình quản lý.",
  PROFILE_INPUT_INVALID: "Thông tin hồ sơ chưa hợp lệ.",
  PROFILE_ACCOUNT_NOT_FOUND: "Không tìm thấy tài khoản này.",

  // --- Thương mại (stack /ops) ---
  CAPACITY_UNAVAILABLE: "Khung giờ này đã hết chỗ.",
  QUOTE_EXPIRED: "Báo giá đã hết hiệu lực. Xin tạo lại báo giá mới.",

  // --- Dữ liệu khách hàng (CUS-01) ---
  CUSTOMER_EVENT_ID_REQUIRED:
    "Event khách hàng thiếu mã event, mã ẩn danh hoặc mã phiên.",
  CUSTOMER_EVENT_SCHEMA_UNSUPPORTED:
    "Event khách hàng không thuộc phiên bản tracking contract đang hỗ trợ.",
  CUSTOMER_EVENT_TIME_INVALID:
    "Thời điểm event khách hàng quá cũ hoặc nằm trong tương lai.",
  CUSTOMER_EVENT_PAYLOAD_INVALID:
    "Payload event khách hàng sai định dạng hoặc vượt giới hạn kích thước.",
  CUSTOMER_EVENT_PII_FORBIDDEN:
    "Event analytics không được chứa email, số điện thoại, tên hoặc dữ liệu định danh trực tiếp.",
  CUSTOMER_ANALYTICS_CONSENT_REQUIRED:
    "Không được ghi hành vi khi khách chưa cho phép analytics theo chính sách hiện hành.",
  CUSTOMER_SESSION_ID_COLLISION:
    "Mã phiên khách hàng đã thuộc về một hồ sơ khác; không được tự ghép hai hồ sơ.",
  CUSTOMER_EVENT_ID_COLLISION:
    "Mã sự kiện này đã được dùng cho dữ liệu khác; hãy tạo mã mới thay vì ghi đè lịch sử.",
  CUSTOMER_PROFILE_NOT_FOUND:
    "Không tìm thấy hồ sơ khách hàng trong đơn vị hiện tại.",
  CUSTOMER_BOOKING_INPUT_INVALID:
    "Thông tin ngày đi, gói dịch vụ hoặc số khách chưa hợp lệ.",
  CUSTOMER_PAYMENT_INPUT_INVALID:
    "Yêu cầu xác nhận thanh toán mô phỏng chưa hợp lệ.",
  CUSTOMER_PRODUCT_UNAVAILABLE:
    "Gói dịch vụ này hiện chưa mở giữ chỗ.",
  CUSTOMER_CAPACITY_SOURCE_MISSING:
    "Gói dịch vụ chưa có nguồn sức chứa T11a cho khung giờ bán.",
  CUSTOMER_CAPACITY_UNAVAILABLE:
    "Khung giờ vừa hết chỗ cho số khách đã chọn.",
  CUSTOMER_BOOKING_SLOT_PAUSED:
    "Khung giờ đang tạm dừng nhận đặt chỗ.",
  CUSTOMER_BOOKING_SLOT_PAST:
    "Khung giờ đã qua hoặc quá gần giờ bắt đầu.",
  CUSTOMER_BOOKING_SLOT_NOT_OFFERED:
    "Khung giờ này không nằm trong lịch bán của gói dịch vụ.",
  DEMO_TICKET_REFRESH_DIRECTOR_ONLY:
    "Chỉ giám đốc mới làm mới được vé mẫu.",
  GROUP_INPUT_INVALID:
    "Thông tin trưởng đoàn chưa hợp lệ.",
  GROUP_ORDER_NOT_FOUND:
    "Không tìm thấy đơn đặt chỗ này.",
  GROUP_ORDER_NOT_CONFIRMED:
    "Đơn chưa xác nhận nên chưa có vé để chia mã cho từng người.",
  GROUP_OWNERSHIP_REQUIRED:
    "Đơn này không thuộc phiên khách hiện tại.",
  GROUP_MEMBER_NOT_FOUND:
    "Không tìm thấy mã khách này trong đoàn nào.",

  // TC-12 — danh gia co dau chan.
  REVIEW_INPUT_INVALID:
    "Yêu cầu gửi lên chưa hợp lệ.",
  REVIEW_RATING_INVALID:
    "Số sao phải từ 1 tới 5.",
  REVIEW_COMMENT_TOO_LONG:
    "Lời kể dài quá mức cho phép, xin rút ngắn lại.",
  REVIEW_MEMBER_NOT_FOUND:
    "Không tìm thấy mã khách này trong đoàn nào.",
  REVIEW_KHONG_CO_DAU_CHAN:
    "Nơi này chưa ghi nhận lượt vào bằng mã của khách, nên chưa gửi lời được.",
  REVIEW_TOO_MANY_SITES:
    "Hỏi quá nhiều nơi trong một lượt.",

  // TC-11 — du bao gio cham tran.
  FORECAST_INPUT_INVALID:
    "Ngày hoặc danh sách cơ sở gửi lên chưa hợp lệ.",
  FORECAST_TOO_MANY_SITES:
    "Hỏi quá nhiều cơ sở trong một lượt.",

  // TC-12 muc 3-4 — kiem duyet danh gia.
  REVIEW_MODERATION_INPUT_INVALID:
    "Yêu cầu ẩn đánh giá chưa hợp lệ.",
  REVIEW_MODERATION_REASON_REQUIRED:
    "Xin ghi rõ lý do ẩn (ít nhất 5 ký tự), vì mỗi lượt ẩn đều lưu lại tên người ẩn.",
  REVIEW_MODERATION_ROLE_REQUIRED:
    "Vai của bạn không ẩn được đánh giá của khách.",
  REVIEW_MODERATION_QUOTA_EXHAUSTED:
    "Bạn đã dùng hết hạn mức ẩn trong 30 ngày. Việc còn lại xin chuyển giám đốc.",
  REVIEW_MODERATION_TOAN_NAM_SAO:
    "Ẩn lời này thì nơi ấy chỉ còn toàn 5 sao. Một bảng điểm toàn năm sao trông giả, nên hệ thống giữ lại lời này.",
  REVIEW_MODERATION_ALREADY_HIDDEN:
    "Lời này đã được ẩn trước đó.",
  REVIEW_MODERATION_NOT_FOUND:
    "Không tìm thấy đánh giá này.",

  // TC-13 — ban giao ca "hom nay ai can de y".
  CA_TRUC_INPUT_INVALID:
    "Chưa rõ cơ sở hoặc ngày cần xem bản giao ca.",

  // So lien he nhan hang doi tac.
  DOI_TAC_INPUT_INVALID:
    "Xin điền tên nhãn hàng trước đã.",
  DOI_TAC_TEN_QUA_DAI:
    "Tên nhãn hàng dài quá, xin rút gọn lại.",
  DOI_TAC_GIAI_DOAN_INVALID:
    "Giai đoạn trao đổi không hợp lệ.",
  DOI_TAC_NOT_FOUND:
    "Dòng này không còn trong sổ nữa.",

  // Mach dan — tien do vong dan.
  HUONG_DAN_INPUT_INVALID:
    "Chưa rõ tài khoản hoặc vòng hướng dẫn cần ghi nhớ.",
  HUONG_DAN_CHANG_INVALID:
    "Số chặng của vòng hướng dẫn không hợp lệ.",

  // TC-18 — doan mua tai quay.
  GROUP_COUNTER_INPUT_INVALID:
    "Số người hoặc nhãn đoàn chưa hợp lệ.",
  GROUP_COUNTER_ACTOR_REQUIRED:
    "Tài khoản này chưa được phân công bán vé tại cơ sở này.",

  // TC-22 — dat cho truoc, tra tien tai diem.
  CUSTOMER_PAYMENT_MODE_INVALID:
    "Cách trả tiền gửi lên chưa hợp lệ.",
  CUSTOMER_PAYMENT_CONTACT_REQUIRED:
    "Chọn trả tiền tại điểm thì cần để lại số điện thoại hoặc email, để đội ngũ liên lạc được khi có việc.",
  CUSTOMER_PAYMENT_CONTACT_INVALID:
    "Số điện thoại hoặc email bạn để lại chưa đúng dạng. Bạn xem lại.",
  CUSTOMER_PAYMENT_UNPAID_LIMIT:
    "Số điện thoại này đang có ba chỗ giữ chưa trả tiền. Bạn đi một chuyến rồi đặt tiếp.",
  CUSTOMER_QR_LAPSE_LIMIT:
    "Số này đã giữ chỗ ba lần trong tuần mà chưa thanh toán. Để công bằng với khách khác, mời bạn tới quầy vé tại điểm để đặt trực tiếp.",
  ERP_DEMO_HISTORY_DAYS_INVALID:
    "Số ngày lịch sử mẫu phải từ 1 tới 90 ngày.",
  ERP_DEMO_ACTIVITY_DAYS_INVALID:
    "Số ngày hoạt động mẫu phải từ 1 tới 60 ngày.",
  HANG_CHO_KHONG_CO: "Nơi này chưa mở hàng chờ ảo.",
  HANG_CHO_TAM_DUNG: "Bến đang tạm dừng nhận số.",
  HANG_CHO_SO_KHACH: "Mỗi số thứ tự dành cho nhóm từ 1 tới 6 khách.",
  HANG_CHO_DAY: "Hàng chờ hôm nay đã đủ 400 nhóm.",
  HANG_CHO_SO_NHOM: "Mỗi lần gọi từ 1 tới 20 nhóm.",
  DAI_LY_TRUNG_MA: "Mã này đã có đại lý khác dùng. Chọn mã khác.",
  DAI_LY_DA_CHI: "Tháng này đã ghi chi cho đại lý này rồi.",
  DAI_LY_THANG_CHUA_KHEP: "Tháng chưa khép, chưa ghi chi được.",
  DAI_LY_KHONG_CO: "Không tìm thấy đại lý này.",
  DAI_LY_BUT_TOAN_PHAI_QUA_LUONG_DAI_LY: "Bút toán hoa hồng đại lý chỉ được kiểm tra qua màn Tài chính, không sửa trực tiếp.",
  DAI_LY_KHONG_CHIA_DUOC_CO_SO: "Không tìm thấy cổng nào khách của đại lý đã qua, nên chưa chia được bút toán theo cơ sở.",
  DAI_LY_CHIA_LECH: "Chia hoa hồng theo cơ sở bị lệch số, chưa ghi chi. Báo bộ phận kỹ thuật.",
  THUYEN_KHONG_CO_CHUYEN: "Không thấy chuyến thuyền này của bạn.",
  THUYEN_CHUYEN_DA_DONG: "Chuyến thuyền đã về bến. Bắt đầu chuyến mới nhé.",
  THUYEN_VI_TRI_SAI: "Vị trí gửi lên không hợp lệ.",
  VIEC_GHI_LOAI_SAI: "Loại ghi chép không hợp lệ.",
  VIEC_GHI_NGUOI_TAO_KHONG_HOP_LE: "Tài khoản của bạn không còn hoạt động.",
  VIEC_GHI_NGUOI_NHAN_KHONG_HOP_LE: "Người nhận không còn hoạt động trong sổ tài khoản.",
  VIEC_GHI_HAN_DA_QUA: "Hạn đã qua, chọn hạn muộn hơn.",
  VIEC_GHI_THIEU_NOI_DUNG: "Chưa có nội dung.",
  VIEC_GHI_KHONG_CO: "Không thấy việc này trong danh sách của bạn.",
  VIEC_GHI_TRANG_THAI_SAI: "Trạng thái không hợp lệ.",
  VIEC_GHI_CHI_NGUOI_GIAO_HUY: "Chỉ người giao mới huỷ được việc.",
  VIEC_GHI_DA_HUY: "Việc này đã huỷ.",
  PAYMENT_COLLECT_INPUT_INVALID:
    "Thời điểm thu tiền gửi lên chưa hợp lệ.",
  PAYMENT_COLLECT_ACTOR_REQUIRED:
    "Bạn chưa được phân công gác cổng này nên chưa thu tiền ở đây được.",
  PAYMENT_COLLECT_TICKET_NOT_FOUND:
    "Không tìm thấy tấm vé mang mã này.",
  PAYMENT_COLLECT_NOTHING_DUE:
    "Vé này không có khoản nào phải thu tại điểm.",
  CUSTOMER_BOOKING_PARTY_MIX_INVALID:
    "Số người lớn cộng số trẻ em phải đúng bằng tổng số khách, và mỗi đoàn cần ít nhất một người lớn.",
  CUSTOMER_BOOKING_HOLD_NOT_FOUND:
    "Không tìm thấy lượt giữ chỗ này.",
  CUSTOMER_BOOKING_HOLD_EXPIRED:
    "Lượt giữ chỗ đã hết hạn; hãy giữ lại khung giờ mới.",
  CUSTOMER_BOOKING_OWNERSHIP_REQUIRED:
    "Lượt giữ chỗ không thuộc phiên khách hiện tại.",
  CUSTOMER_BOOKING_ID_COLLISION:
    "Mã giữ chỗ đã được dùng cho một yêu cầu khác.",
  CUSTOMER_PAYMENT_ID_COLLISION:
    "Mã xác nhận đã được dùng cho một payment mô phỏng khác.",
  CUSTOMER_ORDER_ALREADY_CONFIRMED:
    "Đơn này đã được xác nhận bằng một yêu cầu khác.",
  CUSTOMER_ORDER_STATE_INVALID:
    "Đơn không còn ở trạng thái có thể xác nhận.",
  CUSTOMER_BOOKING_RATE_LIMITED:
    "Phiên khách đã tạo quá nhiều lượt giữ chỗ trong một giờ.",
  CUSTOMER_LOOKUP_INPUT_INVALID:
    "Yêu cầu tra cứu vé thiếu loại liên hệ, chuỗi băm liên hệ hoặc thời điểm hợp lệ.",
  CUSTOMER_RECOMMENDATION_TIME_INVALID:
    "Thời điểm làm mới gợi ý không hợp lệ; chỉ nhận tín hiệu hành trình trong khoảng thời gian cho phép.",
  CUSTOMER_RECOMMENDATION_UNAVAILABLE:
    "Gợi ý này đã hết hạn, không thuộc hồ sơ khách hiện tại hoặc không còn đủ điều kiện để tạo hành động.",
  CUSTOMER_OUTBOUND_DIRECTOR_REQUIRED:
    "Chỉ giám đốc có vai trò đang hiệu lực mới được đưa gợi ý vào hàng đợi marketing.",
  CUSTOMER_OUTBOUND_IDENTITY_REQUIRED:
    "Hồ sơ chưa có loại liên hệ đã bảo vệ phù hợp với kênh này; không thể đưa hành động ra hàng đợi.",
  CUSTOMER_OUTBOUND_INPUT_INVALID:
    "Kênh, mã chống trùng, mẫu nội dung hoặc phiên bản chính sách của hành động marketing chưa hợp lệ.",
  CUSTOMER_OUTBOUND_ID_COLLISION:
    "Mã chống trùng này đã thuộc một hành động marketing khác; hãy tải lại thay vì ghi đè.",
  CUSTOMER_IDENTITY_INPUT_INVALID:
    "Định danh khách hàng phải được băm và mã hóa đúng hợp đồng trước khi lưu.",
  CUSTOMER_IDENTITY_MERGE_REQUIRED:
    "Số điện thoại hoặc email này đã thuộc hồ sơ khác; cần đi qua luồng hợp nhất có kiểm soát.",
  CUSTOMER_CONSENT_INPUT_INVALID:
    "Bản ghi consent thiếu purpose, trạng thái, kênh, phiên bản chính sách hoặc thời điểm hợp lệ.",
  CUSTOMER_CONSENT_PII_FORBIDDEN:
    "Bằng chứng consent không được chứa email, số điện thoại, tên hoặc nội dung tự do của khách.",
  CUSTOMER_HISTORY_IMMUTABLE:
    "Lịch sử định danh, consent và event khách hàng chỉ được ghi thêm, không sửa hoặc xóa trực tiếp.",
  CUSTOMER_JOURNEY_ID_REQUIRED:
    "Hành trình khách hàng thiếu mã hành trình hoặc mã ẩn danh hợp lệ.",
  CUSTOMER_JOURNEY_PAYLOAD_INVALID:
    "Bản tóm tắt hành trình không đúng cấu trúc hoặc vượt giới hạn lưu trữ.",
  CUSTOMER_JOURNEY_PII_FORBIDDEN:
    "Hành trình chỉ được lưu tín hiệu đã cấu trúc, không chứa email, số điện thoại hay nội dung liên hệ trực tiếp.",
  CUSTOMER_JOURNEY_ID_COLLISION:
    "Mã hành trình đã được dùng cho nội dung khác; không được ghi đè lịch sử đã lưu.",
  CUSTOMER_PREFERENCES_INPUT_INVALID:
    "Lựa chọn quyền riêng tư thiếu mã khách ẩn danh, phiên bản chính sách hoặc trạng thái hợp lệ.",
  CUSTOMER_CONTACT_INPUT_INVALID:
    "Liên hệ khách hàng phải được chuẩn hóa, băm và mã hóa đúng hợp đồng trước khi lưu.",
  CUSTOMER_CONTACT_ID_COLLISION:
    "Mã gửi lại liên hệ đã được dùng cho một yêu cầu khác.",
  CUSTOMER_JOURNEY_OWNERSHIP_REQUIRED:
    "Hành trình không thuộc hồ sơ ẩn danh đang yêu cầu lưu liên hệ.",
  CUSTOMER_CONTACT_RATE_LIMITED:
    "Hành trình đã tạo quá nhiều yêu cầu nhận lại trong một giờ.",
  CUSTOMER_IDENTITY_MERGE_REVIEW_REQUIRED:
    "Hai hồ sơ đã có định danh riêng nên không được tự động hợp nhất; cần kiểm tra thủ công.",
  CUSTOMER_360_DIRECTOR_REQUIRED:
    "Chỉ giám đốc có vai trò đang hiệu lực mới được mở Customer 360.",
  MARKETING_CAMPAIGN_ID_REQUIRED:
    "Campaign marketing thiếu mã campaign hoặc người thực hiện hợp lệ.",
  MARKETING_CAMPAIGN_INPUT_INVALID:
    "Thông tin campaign marketing chưa đúng định dạng hoặc chứa dữ liệu không được phép.",
  MARKETING_CAMPAIGN_OCCASION_INVALID:
    "Dịp đã chọn không hợp lệ, xin chọn lại trong danh sách.",
  MARKETING_CAMPAIGN_NOT_FOUND:
    "Không tìm thấy campaign marketing trong đơn vị hiện tại.",
  MARKETING_QR_INPUT_INVALID:
    "Thông tin QR marketing hoặc đường dẫn đích nội bộ chưa hợp lệ.",
  MARKETING_QR_NOT_FOUND:
    "Không tìm thấy mã QR marketing này.",
  MARKETING_QR_VERSION_CONFLICT:
    "Mã QR vừa được cập nhật. Xin tải lại trước khi đổi đích.",
  MARKETING_QR_NOT_ACTIVE:
    "Mã QR hoặc campaign đang tạm dừng nên chưa thể chuyển hướng.",

  // --- Đối soát tiền mặt (T10b) ---
  CASH_DEPOSIT_INPUT_INVALID: "Thông tin lượt nộp quỹ chưa hợp lệ.",
  CASH_ACCOUNTANT_ROLE_REQUIRED:
    "Bạn chưa được ghi nhận là kế toán tại cơ sở này.",
  CASH_SHIFT_NOT_POSTED_OR_NOT_FOUND:
    "Có ca chưa chốt xong hoặc không thuộc cơ sở này trong danh sách chọn.",
  CASH_DEPOSIT_AMOUNT_MUST_BE_POSITIVE:
    "Tổng tiền mặt của các ca đã chọn phải lớn hơn 0.",
  CASH_SHIFT_ALREADY_DEPOSITED:
    "Có ca đã được gộp vào một lượt nộp khác rồi — mỗi ca chỉ nộp một lần.",
  CASH_DEPOSIT_NOT_FOUND: "Không tìm thấy lượt nộp quỹ này.",
  CASH_DEPOSIT_VERSION_CONFLICT:
    "Lượt nộp quỹ vừa được cập nhật. Xin tải lại trước khi tiếp tục.",
  CASH_DEPOSIT_NOT_MATCHABLE:
    "Lượt nộp quỹ không còn ở trạng thái chờ đối khớp.",
  CASH_STATEMENT_LINE_INPUT_INVALID: "Thông tin dòng sao kê chưa hợp lệ.",
  CASH_STATEMENT_LINE_NOT_FOUND: "Không tìm thấy dòng sao kê này.",
  CASH_STATEMENT_LINE_ACCOUNT_MISMATCH:
    "Dòng sao kê không cùng tài khoản ngân hàng hoặc cơ sở với lượt nộp.",
  CASH_STATEMENT_LINE_VERSION_CONFLICT:
    "Dòng sao kê vừa được cập nhật. Xin tải lại trước khi tiếp tục.",
  CASH_STATEMENT_LINE_NOT_AVAILABLE:
    "Dòng sao kê này đã được khớp với một lượt nộp khác.",
  CASH_MATCH_INPUT_INVALID: "Thông tin đối khớp chưa hợp lệ.",
  CASH_JOURNAL_REQUIRES_CASH_WORKFLOW:
    "Bút toán của lượt nộp quỹ chỉ được sửa qua luồng đối soát tiền mặt.",
  CASH_EXCEPTION_INPUT_INVALID: "Thông tin quyết định ngoại lệ chưa hợp lệ.",
  CASH_CHECKER_OR_DIRECTOR_ROLE_REQUIRED:
    "Chỉ kế toán trưởng hoặc giám đốc mới quyết định được ngoại lệ chênh lệch.",
  CASH_DEPOSIT_NOT_PENDING_EXCEPTION_DECISION:
    "Lượt nộp quỹ không còn chờ quyết định ngoại lệ.",
  CASH_REVIEW_INPUT_INVALID: "Thông tin duyệt bút toán chưa hợp lệ.",
  CASH_CHECKER_ROLE_REQUIRED:
    "Bạn chưa được ghi nhận là kế toán trưởng tại cơ sở này.",
  CASH_DEPOSIT_NOT_PENDING_REVIEW:
    "Lượt nộp quỹ không còn chờ kế toán trưởng ghi sổ.",
  CASH_JOURNAL_NOT_PENDING_CHECKER: "Bút toán không còn chờ duyệt.",
  CASH_JOURNAL_VERSION_CONFLICT:
    "Bút toán vừa được cập nhật. Xin tải lại trước khi tiếp tục.",
  CASH_JOURNAL_NOT_BALANCED: "Bút toán chưa cân đối Nợ và Có.",
  // --- Bán vé tại quầy (QA-ERP-POS-04) ---
  COUNTER_SALE_INPUT_INVALID: "Số vé hoặc số tiền chưa hợp lệ. Xin kiểm tra lại rồi bấm lần nữa.",
  COUNTER_SALE_ACTOR_REQUIRED: "Tài khoản này chưa được phân công bán vé tại cơ sở này.",
  COUNTER_SALE_CASH_NOT_CONFIRMED:
    "Chưa đánh dấu đã đếm tiền và bỏ vào quỹ, nên phiếu chưa được lưu.",
  COUNTER_SALE_CASH_SHORT: "Số tiền khách đưa chưa đủ tổng theo bảng giá hôm nay.",
  COUNTER_SALE_PRICE_MISSING: "Quầy chưa có giá cho loại vé này. Xin báo quản lý.",
  COUNTER_COSTUME_CODE_INVALID: "Mã cổ phục này không có, hoặc tiệm đang tạm dừng. Soát lại mã trên thẻ của tiệm, hoặc bán giá thường.",
  COUNTER_COSTUME_SITE_NOT_ELIGIBLE: "Mã cổ phục chỉ giảm vé Tràng An và Bái Đính.",
  COSTUME_SHOP_INPUT_INVALID: "Thông tin tiệm chưa đủ hoặc chưa đúng khuôn. Soát lại tên, địa chỉ, số điện thoại.",
  COSTUME_SHOP_QUEUE_FULL: "Đang có quá nhiều tiệm chờ duyệt. Mời tiệm gửi lại sau ít hôm.",
  COSTUME_SHOP_DECISION_INVALID: "Phần trăm giảm cần từ 5 tới 30.",
  COSTUME_SHOP_NOT_FOUND: "Không tìm thấy tiệm này.",
  CUSTOMER_COSTUME_CODE_INVALID: "Mã cổ phục này không có, hoặc tiệm đang tạm dừng. Xem lại mã, hoặc xoá ô mã để đặt giá thường.",
  CUSTOMER_COSTUME_NOT_APPLICABLE: "Mã cổ phục chỉ giảm vé Tràng An, Bái Đính; gói này không có hai điểm ấy.",
  GROUP_SALE_INPUT_INVALID:
    "Vé đoàn cần từ 2 đến 45 người và tên trưởng đoàn; xuất hoá đơn thì phải chọn công ty. Số điện thoại chỉ gồm chữ số.",
  COMP_SALE_INPUT_INVALID: "Vé mời tối đa 20 khách một phiếu và cần ghi lý do mời, ít nhất năm ký tự.",
  COMP_SALE_INVITER_INVALID: "Người mời phải là một tài khoản đang làm việc trong hệ thống.",
  LOYALTY_INPUT_INVALID: "Số điện thoại hoặc mã chưa hợp lệ.",
  LOYALTY_CODE_NOT_FOUND: "Không tìm thấy mã vé này. Xin kiểm tra lại mã trên vé.",
  LOYALTY_CODE_ALREADY_CLAIMED: "Mã này đã gắn với một số điện thoại khác. Mỗi mã vé chỉ tích điểm cho một người.",
  LOYALTY_TICKET_VOID: "Vé này đã huỷ nên không tích điểm được.",
  LOYALTY_RATE_LIMITED: "Số này đã gắn quá nhiều mã trong hôm nay. Xin thử lại ngày mai.",
  CUSTOMER_REFERRAL_CODE_INVALID: "Mã mời này không có trong hệ thống. Xem lại mã, hoặc xoá ô mã mời để đặt giá thường.",
  CUSTOMER_REFERRAL_NOT_APPLICABLE: "Mã mời chỉ áp cho vé và gói tham quan, không áp cho dịch vụ này.",
  REFERRAL_CODE_EXHAUSTED: "Chưa tạo được mã mời lúc này. Xin thử lại sau ít phút.",
  CUSTOMER_PHONE_INPUT_INVALID: "Số điện thoại chưa hợp lệ.",
  SU_KIEN_DIRECTOR_REQUIRED: "Chỉ giám đốc tạo sự kiện và rút thăm.",
  SU_KIEN_DATES_INVALID: "Hạn đăng ký phải sau lúc này và không muộn hơn giờ diễn ra.",
  SU_KIEN_SLUG_TAKEN: "Đường dẫn này đã có sự kiện khác dùng. Đặt đường dẫn khác.",
  SU_KIEN_INPUT_INVALID: "Thông tin sự kiện chưa hợp lệ: xem lại tên, khách mời, số giải (1–200) và giải thưởng.",
  SU_KIEN_NOT_FOUND: "Không tìm thấy sự kiện này.",
  SU_KIEN_DA_DONG: "Sự kiện đã hết hạn đăng ký.",
  SU_KIEN_DA_RUT: "Sự kiện này đã rút thăm rồi; kết quả không đổi được.",
  SU_KIEN_CHUA_HET_HAN: "Chưa hết hạn đăng ký nên chưa rút thăm được.",
  THI_ANH_DU_BA_ANH: "Mỗi số điện thoại gửi tối đa 3 ảnh mỗi tháng. Tháng sau bạn gửi tiếp nhé.",
  THI_ANH_INPUT_INVALID: "Bài dự thi chưa hợp lệ: xem lại tên hiển thị, chú thích và ảnh.",
  THI_ANH_DIRECTOR_REQUIRED: "Chỉ giám đốc duyệt ảnh và chấm giải.",
  THI_ANH_NOT_FOUND: "Không tìm thấy ảnh này.",
  TRA_KHACH_ROLE_REQUIRED: "Chỉ giám đốc và quản lý cơ sở tra được hồ sơ khách.",
  TRA_KHACH_INPUT_INVALID: "Gõ số điện thoại hoặc một mã vé, mã đơn, mã phiếu thu.",
  DOAN_ROLE_REQUIRED: "Chỉ giám đốc và quản lý cơ sở xem được danh sách đoàn.",
  DOAN_INPUT_INVALID: "Khoảng ngày chưa hợp lệ (tối đa 120 ngày).",
  THI_ANH_HET_GIAI: "Giải này đã có đủ người trong tháng (1 nhất, 1 nhì, 1 ba, 5 khuyến khích).",
  LOYALTY_PHONE_MISMATCH: "Số điện thoại không khớp với số đã gắn vào mã này.",
  LOYALTY_VOUCHER_NOT_FOUND: "Không tìm thấy voucher này.",
  LOYALTY_VOUCHER_REDEEMED: "Voucher này đã được đổi rồi.",
  LOYALTY_VOUCHER_EXPIRED: "Voucher này đã hết hạn.",
  KHAN_CAP_INPUT_INVALID: "Thiếu loại việc khẩn cấp. Chọn một loại rồi gửi lại.",
  KHAN_CAP_ACTOR_NOT_AT_SITE: "Tài khoản này không được phân công ở cơ sở ấy. Gọi thẳng cấp trên.",
  KHAN_CAP_SITE_INVALID: "Cơ sở này chưa nhận báo khẩn cấp qua hệ thống. Gọi thẳng cấp trên.",
  KHAN_CAP_NOT_FOUND: "Không tìm thấy báo động này.",
  KHAN_CAP_NOT_SUPERVISOR: "Chỉ giám đốc và quản lý của cơ sở ấy nhận được báo động.",
  KHAN_CAP_APPEND_ONLY: "Báo động đã ghi thì không sửa được; chỉ nhận một lần và ghi đã gọi một lần.",
  LOYALTY_APPEND_ONLY: "Liên kết tích điểm và voucher đã ghi thì không sửa được; voucher chỉ đổi được một lần.",
  TRAVEL_COMPANY_INPUT_INVALID:
    "Thông tin công ty chưa hợp lệ: tên ít nhất hai ký tự, mã số thuế 10 số (hoặc 10 số kèm -3 số), email và số điện thoại đúng dạng.",
  TRAVEL_COMPANY_NOT_FOUND: "Không tìm thấy công ty lữ hành này. Xin tải lại trang.",
  TRAVEL_COMPANY_DISCOUNT_DIRECTOR_ONLY: "Chỉ giám đốc được đặt mức ưu đãi riêng cho công ty.",
  COUNTER_SALE_VOID_REASON_REQUIRED: "Xin ghi lý do huỷ, ít nhất mười ký tự.",
  COUNTER_SALE_VOID_NOT_ALLOWED: "Chỉ quản lý cơ sở hoặc giám đốc được huỷ vé.",
  COUNTER_SALE_VOID_OWN_SALE:
    "Không huỷ được phiếu do chính mình bán. Xin nhờ một quản lý khác.",
  COUNTER_SALE_VOID_DAY_CLOSED:
    "Phiếu của ngày trước đã vào chốt ca, không huỷ ở đây được. Xin làm điều chỉnh qua kế toán.",
  COUNTER_SALE_ALREADY_ADMITTED: "Vé của phiếu này đã quét qua cổng, nên không huỷ được.",
  COUNTER_SALE_NOT_FOUND: "Không tìm thấy phiếu này ở cơ sở đang xem.",
  COUNTER_SALE_PAYMENT_INVALID:
    "Phương thức trả tiền hoặc nội dung chuyển khoản chưa hợp lệ. Nội dung chỉ gồm chữ in hoa không dấu, số và gạch nối.",
  COUNTER_PRICE_INPUT_INVALID: "Giá hoặc loại vé chưa hợp lệ. Giá là số nguyên từ 0 tới 10.000.000 đồng.",
  COUNTER_PRICE_DATE_INVALID:
    "Ngày áp dụng phải từ hôm nay trở đi và không quá một năm. Không đặt giá lùi ngày.",
  COUNTER_PRICE_NOT_ALLOWED: "Chỉ giám đốc được đặt giá vé quầy.",
  COUNTER_SALE_APPEND_ONLY:
    "Phiếu bán và nhật ký quầy không sửa hay xoá được. Muốn đổi, xin huỷ phiếu và bán lại.",
  // QA-P2-09: bộ đếm đăng nhập sai. Lỗi này không bao giờ khoá người dùng —
  // `lib/erp/login-throttle.ts` ghi lỗi rồi cho qua — nhưng bảng phải đủ mã.
  LOGIN_THROTTLE_INPUT_INVALID: "Chưa ghi được lượt đăng nhập. Xin thử lại.",
  // Migration 134: bộ đếm lượt gọi API. Cũng không bao giờ chặn người dùng —
  // `lib/bao-mat/gioi-han-api.ts` lỗi kho thì đếm trong bộ nhớ.
  GIOI_HAN_LUOT_INPUT_INVALID: "Chưa ghi được lượt gọi. Xin thử lại.",
  // ERP-DE-XUAT-01: đề xuất & phê duyệt.
  STAFF_REQUEST_INPUT_INVALID: "Đề xuất chưa đủ thông tin. Xin kiểm lại rồi gửi lại.",
  STAFF_REQUEST_DETAILS_INVALID: "Nội dung đề xuất chưa đúng: xem lại ngày, số tiền và lý do.",
  STAFF_REQUEST_SUBMIT_NOT_ALLOWED: "Tài khoản này chưa được gửi đề xuất ở cơ sở này.",
  STAFF_REQUEST_DUPLICATE_VOID: "Phiếu này đã có một đề xuất huỷ đang chờ duyệt.",
  STAFF_REQUEST_REASON_REQUIRED: "Từ chối thì ghi lý do, ít nhất năm ký tự, để người gửi biết đường sửa.",
  STAFF_REQUEST_NOT_FOUND: "Không tìm thấy đề xuất này.",
  STAFF_REQUEST_OWN_REQUEST: "Không ai tự duyệt hay tự chi đề xuất của chính mình.",
  STAFF_REQUEST_DECIDE_NOT_ALLOWED: "Chỉ quản lý cơ sở hoặc giám đốc được duyệt đề xuất này.",
  STAFF_REQUEST_DIRECTOR_ONLY: "Khoản này vượt ngưỡng, chỉ giám đốc được duyệt.",
  STAFF_REQUEST_NOT_PENDING: "Đề xuất này đã có người xét rồi. Xin tải lại trang để xem bước mới nhất.",
  STAFF_REQUEST_CANCEL_NOT_ALLOWED: "Chỉ người gửi được rút đề xuất.",
  STAFF_REQUEST_COMPLETION_NOTE_REQUIRED: "Ghi đã chi hay đã sửa thế nào, ít nhất năm ký tự.",
  STAFF_REQUEST_NOT_COMPLETABLE: "Đề xuất này chưa tới bước ghi hoàn tất.",
  STAFF_REQUEST_COMPLETE_NOT_ALLOWED: "Tạm ứng và đề xuất mua do kế toán ghi đã chi; sửa chữa do quản lý cơ sở ghi đã sửa.",
  // QA-DON-DU-LIEU-10: đóng khoản trả tại điểm vì khách không đến.
  ON_SITE_NO_SHOW_INPUT_INVALID: "Mã đơn hoặc thông tin đóng khoản chưa đúng.",
  ON_SITE_NO_SHOW_REASON_REQUIRED: "Ghi lý do, ít nhất mười ký tự: đã gọi khách chưa, khách nói gì.",
  ON_SITE_NO_SHOW_NOT_ALLOWED: "Chỉ quản lý của cơ sở này hoặc giám đốc được đóng khoản trả tại điểm.",
  ON_SITE_NO_SHOW_ORDER_NOT_FOUND: "Không tìm thấy đơn này ở cơ sở đang xem.",
  ON_SITE_NO_SHOW_NOTHING_DUE: "Đơn này không còn khoản nào chờ thu tại điểm.",
  ON_SITE_NO_SHOW_TOO_EARLY: "Còn trong ngày đi, khách vẫn có thể tới. Qua hết ngày mới đóng được.",
  ON_SITE_NO_SHOW_ALREADY_ADMITTED: "Khách đã vào cổng, không phải không đến. Xin thu tiền ở cổng.",
  STAFF_REQUEST_APPEND_ONLY: "Đề xuất đã gửi không sửa hay xoá được. Muốn đổi nội dung, xin rút rồi gửi đề xuất mới.",
  // Văn bản & hợp đồng, cổng nhận văn bản (migration 132).
  VAN_BAN_ROLE_REQUIRED: "Tài khoản của bạn không phát hành hay nhận được loại văn bản này.",
  VAN_BAN_DA_NOP: "Văn bản mang mã phát hành này đã nộp rồi. Mỗi bản phát hành chỉ nộp được một lần.",
  VAN_BAN_KHONG_THAY: "Không thấy mã phát hành này trong sổ.",
  VAN_BAN_DA_DUYET: "Văn bản này đã có người duyệt rồi.",
  VAN_BAN_CAN_LY_DO: "Trả lại thì xin ghi vài chữ lý do.",
  VAN_BAN_KET_QUA: "Kết quả soát không hợp lệ. Xin soát lại tệp.",
  VAN_BAN_TIEN_TO: "Loại văn bản này chưa có tiền tố số hợp lệ.",
  // Trò chuyện (migration 133).
  TC_KHONG_PHAI_THANH_VIEN: "Bạn không ở trong cuộc trò chuyện này.",
  TC_NGUOI_KHONG_HOP_LE: "Chọn một người khác để nhắn.",
  TC_TEN_NHOM: "Đặt tên nhóm, tối đa 80 chữ.",
  TC_THANH_VIEN: "Chọn từ 1 tới 40 người cho nhóm.",
});

/**
 * Codes that mean "you cannot do this", as opposed to "the system is having a
 * problem". They are shown verbatim to the user and must never be logged as
 * an incident: a refused command is a normal outcome of a controlled workflow.
 */
export function isBusinessRuleCode(code: string): boolean {
  return Object.hasOwn(RPC_ERROR_MESSAGES, code);
}

/**
 * Pulls the first known business code out of whatever PostgREST handed back --
 * `error.message`, `error.details` or `error.hint`, since the wrapping differs
 * per transport -- and returns the sentence for it.
 */
export function findRpcBusinessMessage(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;
  const source = error as {
    message?: unknown;
    details?: unknown;
    hint?: unknown;
  };
  const haystack = [source.message, source.details, source.hint]
    .filter((value): value is string => typeof value === "string")
    .join(" | ");
  if (!haystack) return null;

  // Longest first, so `AP_INVOICE_NOT_READY_FOR_ACCOUNTING` is never matched
  // as the shorter `AP_INVOICE_NOT_FOUND`-style prefix of another code.
  const match = Object.keys(RPC_ERROR_MESSAGES)
    .sort((left, right) => right.length - left.length)
    .find((code) => haystack.includes(code));
  return match ? RPC_ERROR_MESSAGES[match] : null;
}
