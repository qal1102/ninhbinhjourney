// Lấy đánh giá mới của các điểm hot chín vùng trên Google Maps và Tripadvisor,
// nhờ Gemini chia khen chê theo chủ đề và dịch sang tiếng Việt, rồi ghi một tệp
// JSON cho trang chủ và trang vùng đọc. Chạy bằng GitHub Actions
// (`.github/workflows/danh-gia-ngoai.yml`), hai lần mỗi ngày.
//
// Lấy về từ PR #1 (27/11/2026), sửa theo kế hoạch VN mục 7.2 (29/11):
// - Khoá theo `vung` + `diem` (slug trong `content/viet-nam`), không còn `coSo`.
// - Google ghim theo mã nơi chốn (`placeId`) đã dò bằng lượt chạy thật, không
//   tìm bằng chữ (chữ tìm kiếm dễ ra nhầm nơi).
// - Mỗi nguồn MỘT lượt chạy Apify gộp mọi điểm, rồi tách kết quả về từng điểm
//   theo mã nơi chốn: ít lượt khởi động hơn, giữ trong 5 USD/tháng.
// - Chạy bất đồng bộ rồi hỏi trạng thái, vì gộp nhiều điểm thì quá 5 phút
//   của kiểu chờ đồng bộ.
//
// Không tốn một xu (luật chủ dự án 29/11/2026): chỉ dùng hạn mức miễn phí.
// - Apify gói miễn phí cho 5 USD mỗi tháng, tài khoản không gắn thẻ nên hết
//   hạn mức thì Apify tự chặn, không tính tiền.
// - Ngân sách đo từ lượt chạy thật đầu tiên (29/11): Google ~0,0006 USD/lời,
//   Tripadvisor ~0,004 USD/lời. Nên chạy MỖI NGÀY MỘT LƯỢT, mỗi điểm tối đa
//   SO_TOI_DA_GOOGLE (mặc định 6) và SO_TOI_DA_TRIPADVISOR (mặc định 10) lời;
//   18 điểm Google chạm trần mỗi ngày là ~0,065 USD, tức ~2 USD/tháng.
// - Lời đã có mà lấy lại vẫn bị tính tiền: mỗi điểm chỉ lấy từ ngày lời mới
//   nhất, không lùi quá 2 ngày (xem `ngayBatDau`). Ước ~2,3 USD/tháng.
// - Trước mỗi lượt hỏi Apify đã dùng bao nhiêu trong tháng; từ GIOI_HAN_USD
//   (mặc định 3 USD, trần 4) trở lên, hoặc không hỏi được, thì không cào.
// - Gemini dùng hạn mức miễn phí; mỗi yêu cầu gửi cả lô đánh giá.
// - Không lưu tên, ảnh, mã người viết: tắt dữ liệu cá nhân ở cả hai nguồn.
//
// Biến môi trường: APIFY_TOKEN (bắt buộc), GEMINI_API_KEY (không có thì vẫn
// lưu đánh giá, chỉ thiếu chủ đề và bản dịch), GEMINI_MODEL, DU_LIEU_TEP,
// SO_TOI_DA_GOOGLE, SO_TOI_DA_TRIPADVISOR, GIOI_HAN_USD.

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DAY_MS = 24 * 60 * 60 * 1000;
export const GIU_TOI_DA = 4000;
export const GIU_LAN_CHAY = 30;
const LO_PHAN_LOAI = 25;
const PHAN_LOAI_BU_TOI_DA = 75;
const CHO_TOI_DA_MS = 25 * 60 * 1000;
export const CAM_XUC = ["tich-cuc", "trung-lap", "tieu-cuc"];

const thuMuc = dirname(fileURLToPath(import.meta.url));

export async function docCauHinh() {
  return JSON.parse(await readFile(resolve(thuMuc, "../../config/danh-gia-ngoai.json"), "utf8"));
}

export function duLieuRong() {
  return { phienBan: 2, capNhat: null, banGhi: [], tongQuan: {}, lanChay: [] };
}

export async function docDuLieuCu(duongDan) {
  try {
    const tho = JSON.parse(await readFile(duongDan, "utf8"));
    if (!tho || !Array.isArray(tho.banGhi)) return duLieuRong();
    return {
      ...duLieuRong(),
      ...tho,
      // Bản ghi phiên bản 1 (khoá `coSo` của PR cũ) không còn khớp điểm nào: bỏ.
      banGhi: tho.banGhi.filter((bg) => bg && bg.vung && bg.diem),
      tongQuan: tho.tongQuan && typeof tho.tongQuan === "object" ? tho.tongQuan : {},
      lanChay: Array.isArray(tho.lanChay) ? tho.lanChay : [],
    };
  } catch {
    return duLieuRong();
  }
}

export const khoaDiem = (vung, diem) => `${vung}/${diem}`;

/**
 * Ngày bắt đầu lấy cho một điểm và nguồn.
 * - Nguồn chưa có lời nào (lượt đầu): lùi 30 ngày để có dữ liệu gốc.
 * - Sau đó: ngày của lời mới nhất, nhưng không lùi quá 2 ngày. Lượt gộp mọi
 *   điểm lấy mốc sớm nhất, nên một điểm vắng lời (lời mới nhất từ đầu tháng)
 *   từng kéo cả lượt lấy lại cả tháng và trả tiền cho lời đã có (đo 29/11:
 *   43 lời Tripadvisor, 0 lời mới, 0,165 USD). Chạy mỗi ngày nên 2 ngày là đủ.
 */
export function ngayBatDau(banGhi, vung, diem, nguon, bayGio = new Date()) {
  let moiNhat = 0;
  let nguonDaCo = false;
  for (const bg of banGhi) {
    if (bg.nguon !== nguon) continue;
    nguonDaCo = true;
    if (bg.vung !== vung || bg.diem !== diem) continue;
    const t = Date.parse(bg.ngay);
    if (Number.isFinite(t) && t > moiNhat) moiNhat = t;
  }
  const moc = nguonDaCo ? Math.max(moiNhat, bayGio.getTime() - 2 * DAY_MS) : bayGio.getTime() - 30 * DAY_MS;
  return new Date(moc).toISOString().slice(0, 10);
}

/** Một lượt gộp nhiều điểm chỉ nhận một mốc ngày: lấy mốc sớm nhất, phần trùng bị bỏ khi gộp. */
export function ngaySomNhat(dsNgay) {
  return [...dsNgay].sort()[0];
}

function chuoi(v) {
  return typeof v === "string" ? v.trim() : "";
}

function saoHopLe(v) {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
}

function lienKetAnToan(v) {
  const s = chuoi(v);
  return s.startsWith("https://") ? s : null;
}

function ngonNgu(v) {
  const s = chuoi(v).toLowerCase();
  return s ? s.split(/[-_]/)[0] : "khac";
}

/** Mã địa điểm Tripadvisor trong đường dẫn: `...-d2484803-Reviews-...` → "2484803". */
export function maTripadvisor(url) {
  return /-d(\d+)-/.exec(url)?.[1] ?? null;
}

export function chuanHoaGoogle(item, muc) {
  const ma = chuoi(item?.reviewId);
  const ngay = Date.parse(item?.publishedAtDate);
  if (!ma || !Number.isFinite(ngay)) return null;
  return {
    id: `google:${ma}`,
    nguon: "google",
    vung: muc.vung,
    diem: muc.diem,
    sao: saoHopLe(item.stars),
    ngay: new Date(ngay).toISOString(),
    ngonNgu: ngonNgu(item.originalLanguage),
    noiDung: chuoi(item?.text).replace(/<br\s*\/?>/gi, "\n"),
    lienKet: lienKetAnToan(item.reviewUrl),
  };
}

export function chuanHoaTripadvisor(item, muc) {
  const ma = chuoi(String(item?.id ?? ""));
  const ngay = Date.parse(item?.publishedDate);
  const tieuDe = chuoi(item?.title);
  const than = chuoi(item?.text);
  if (!ma || !Number.isFinite(ngay)) return null;
  return {
    id: `tripadvisor:${ma}`,
    nguon: "tripadvisor",
    vung: muc.vung,
    diem: muc.diem,
    sao: saoHopLe(item.rating),
    ngay: new Date(ngay).toISOString(),
    ngonNgu: ngonNgu(item.originalLanguage || item.lang),
    noiDung: tieuDe && than ? `${tieuDe}. ${than}` : tieuDe || than,
    lienKet: lienKetAnToan(item.url),
  };
}

/** Tìm điểm cấu hình mà một kết quả Apify thuộc về. */
export function diemCuaKetQua(item, nguon, dsMuc) {
  if (nguon === "google") return dsMuc.find((m) => m.google && m.google === item?.placeId) ?? null;
  const ma = String(item?.placeInfo?.id ?? item?.locationId ?? "");
  return dsMuc.find((m) => m.tripadvisor && maTripadvisor(m.tripadvisor) === ma) ?? null;
}

/** Điểm và số đánh giá tổng của cả nơi (không chỉ lượt mới), nếu nguồn trả về. */
export function tongQuanTuKetQua(item, nguon) {
  const diem = Number(nguon === "google" ? item?.totalScore : item?.placeInfo?.rating);
  const so = Number(nguon === "google" ? item?.reviewsCount : item?.placeInfo?.numberOfReviews);
  if (!Number.isFinite(diem) || diem <= 0 || diem > 5 || !Number.isFinite(so) || so <= 0) return null;
  const lienKet = lienKetAnToan(nguon === "google" ? item?.url : item?.placeInfo?.webUrl);
  return { diem: Math.round(diem * 10) / 10, soDanhGia: Math.round(so), ...(lienKet ? { lienKet } : {}) };
}

export function dauVaoGoogle(dsMuc, tuNgay, soToiDa) {
  return {
    placeIds: dsMuc.map((m) => m.google),
    maxReviews: soToiDa,
    reviewsSort: "newest",
    reviewsStartDate: tuNgay,
    language: "vi",
    reviewsOrigin: "google",
    personalData: false,
  };
}

export function dauVaoTripadvisor(dsMuc, tuNgay, soToiDa) {
  return {
    startUrls: dsMuc.map((m) => ({ url: m.tripadvisor })),
    maxItemsPerQuery: soToiDa,
    lastReviewDate: tuNgay,
    scrapeReviewerInfo: false,
    disableMachineTranslations: true,
  };
}

/** Được cào tiếp không: chỉ khi đọc được số đã dùng và số ấy dưới giới hạn. */
export function duocCao(hanMuc, gioiHanUsd) {
  const daDung = Number(hanMuc?.data?.current?.monthlyUsageUsd);
  if (!Number.isFinite(daDung)) return { duoc: false, lyDo: "Không đọc được số tiền Apify đã dùng trong tháng, dừng cho chắc." };
  if (daDung >= gioiHanUsd) return { duoc: false, lyDo: `Apify đã dùng ${daDung.toFixed(2)} USD tháng này, chạm giới hạn ${gioiHanUsd} USD, dừng tới tháng sau.` };
  return { duoc: true, daDung };
}

async function apify(duong, token, init = {}) {
  const res = await fetch(`https://api.apify.com/v2${duong}`, {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...(init.headers ?? {}) },
    signal: AbortSignal.timeout(90_000),
  });
  if (!res.ok) throw new Error(`Apify ${duong.split("?")[0]} trả ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

async function docHanMucApify(token) {
  return apify("/users/me/limits", token);
}

/** Chạy một actor, chờ xong, trả kết quả và số USD lượt ấy tốn. */
async function chayActor(actor, dauVao, token) {
  let run = (await apify(`/acts/${actor}/runs?waitForFinish=60`, token, { method: "POST", body: JSON.stringify(dauVao) })).data;
  const batDau = Date.now();
  while (!["SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"].includes(run.status)) {
    if (Date.now() - batDau > CHO_TOI_DA_MS) throw new Error(`${actor} chạy quá ${CHO_TOI_DA_MS / 60000} phút`);
    run = (await apify(`/actor-runs/${run.id}?waitForFinish=60`, token)).data;
  }
  if (run.status !== "SUCCEEDED") throw new Error(`${actor} kết thúc ${run.status}`);
  const items = await apify(`/datasets/${run.defaultDatasetId}/items?clean=true&format=json`, token);
  return { items: Array.isArray(items) ? items : [], usd: Number(run.usageTotalUsd) || 0 };
}

/** Gộp bản ghi mới vào cũ, bỏ trùng theo mã; giữ phần phân loại đã có. */
export function gop(cu, moi) {
  const theoMa = new Map(cu.map((bg) => [bg.id, bg]));
  const themMoi = [];
  for (const bg of moi) {
    if (!bg || theoMa.has(bg.id)) continue;
    theoMa.set(bg.id, bg);
    themMoi.push(bg);
  }
  const tatCa = [...theoMa.values()].sort((a, b) => Date.parse(b.ngay) - Date.parse(a.ngay)).slice(0, GIU_TOI_DA);
  return { tatCa, themMoi };
}

export function loiNhacPhanLoai(lo, chuDe) {
  const danhSach = Object.entries(chuDe)
    .map(([k, ten]) => `- ${k}: ${ten}`)
    .join("\n");
  const banGhi = lo.map((bg) => ({ id: bg.id, sao: bg.sao, ngonNgu: bg.ngonNgu, noiDung: bg.noiDung.slice(0, 1500) }));
  return [
    "Bạn đọc đánh giá của du khách về các điểm du lịch ở Việt Nam.",
    "Với mỗi đánh giá, trả về:",
    "- camXuc: tich-cuc, trung-lap hoặc tieu-cuc (dựa vào nội dung, số sao chỉ để tham khảo).",
    "- chuDe: các chủ đề được nhắc tới, mỗi chủ đề ghi tot=true nếu khen, tot=false nếu chê. Chỉ dùng mã trong danh sách. Không nhắc thì để mảng rỗng.",
    "- banDich: nếu đánh giá không viết bằng tiếng Việt thì dịch sang tiếng Việt tự nhiên, gọn; nếu đã là tiếng Việt thì để chuỗi rỗng.",
    "- banDichEn: nếu đánh giá không viết bằng tiếng Anh thì dịch sang tiếng Anh tự nhiên, gọn; nếu đã là tiếng Anh thì để chuỗi rỗng.",
    "Danh sách chủ đề:",
    danhSach,
    "Đánh giá (JSON):",
    JSON.stringify(banGhi),
  ].join("\n");
}

export function luocDoPhanLoai(chuDe) {
  return {
    type: "ARRAY",
    items: {
      type: "OBJECT",
      properties: {
        id: { type: "STRING" },
        camXuc: { type: "STRING", enum: CAM_XUC },
        chuDe: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: { k: { type: "STRING", enum: Object.keys(chuDe) }, tot: { type: "BOOLEAN" } },
            required: ["k", "tot"],
          },
        },
        banDich: { type: "STRING" },
        banDichEn: { type: "STRING" },
      },
      required: ["id", "camXuc", "chuDe"],
    },
  };
}

/** Lọc câu trả lời của mô hình: chỉ nhận mã có trong lô, cảm xúc và chủ đề hợp lệ. */
export function docKetQuaPhanLoai(ketQua, maTrongLo, chuDe) {
  const ra = new Map();
  if (!Array.isArray(ketQua)) return ra;
  for (const dong of ketQua) {
    if (!dong || !maTrongLo.has(dong.id) || !CAM_XUC.includes(dong.camXuc)) continue;
    const daGap = new Set();
    const cacChuDe = (Array.isArray(dong.chuDe) ? dong.chuDe : []).filter((c) => {
      if (!c || !(c.k in chuDe) || typeof c.tot !== "boolean" || daGap.has(c.k)) return false;
      daGap.add(c.k);
      return true;
    });
    const banDich = chuoi(dong.banDich).slice(0, 2000);
    const banDichEn = chuoi(dong.banDichEn).slice(0, 2000);
    ra.set(dong.id, {
      camXuc: dong.camXuc,
      chuDe: cacChuDe.map((c) => ({ k: c.k, tot: c.tot })),
      ...(banDich ? { banDich } : {}),
      ...(banDichEn ? { banDichEn } : {}),
    });
  }
  return ra;
}

async function goiGemini(lo, chuDe, khoa, moHinh) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${moHinh}:generateContent`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": khoa },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: loiNhacPhanLoai(lo, chuDe) }] }],
      generationConfig: { responseMimeType: "application/json", responseSchema: luocDoPhanLoai(chuDe), temperature: 0.2 },
    }),
    signal: AbortSignal.timeout(120_000),
  });
  if (!res.ok) throw new Error(`Gemini trả ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = await res.json();
  const chu = json?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  return JSON.parse(chu);
}

async function phanLoai(banGhi, chuDe, khoa, moHinh, loi) {
  let xong = 0;
  for (let i = 0; i < banGhi.length; i += LO_PHAN_LOAI) {
    const lo = banGhi.slice(i, i + LO_PHAN_LOAI).filter((bg) => bg.noiDung);
    if (lo.length === 0) continue;
    try {
      const ketQua = docKetQuaPhanLoai(await goiGemini(lo, chuDe, khoa, moHinh), new Set(lo.map((bg) => bg.id)), chuDe);
      for (const bg of lo) {
        const kq = ketQua.get(bg.id);
        if (kq) {
          Object.assign(bg, kq);
          xong += 1;
        }
      }
    } catch (error) {
      loi.push(`Phân loại: ${error instanceof Error ? error.message : String(error)}`);
      break;
    }
    // Hạn mức miễn phí tính theo phút: nghỉ giữa các lô.
    if (i + LO_PHAN_LOAI < banGhi.length) await new Promise((r) => setTimeout(r, 7000));
  }
  return xong;
}

export async function chay({ env = process.env, bayGio = new Date(), log = console.log } = {}) {
  const cauHinh = await docCauHinh();
  const duongDan = resolve(env.DU_LIEU_TEP || "du-lieu/danh-gia-ngoai.json");
  const token = env.APIFY_TOKEN;
  if (!token) throw new Error("Thiếu APIFY_TOKEN trong Secrets của repo.");
  const soToiDa = {
    google: Math.max(1, Math.min(30, Number(env.SO_TOI_DA_GOOGLE) || 6)),
    tripadvisor: Math.max(1, Math.min(30, Number(env.SO_TOI_DA_TRIPADVISOR) || 10)),
  };
  const gioiHanUsd = Math.min(4, Math.max(0, Number(env.GIOI_HAN_USD) || 3));

  const cu = await docDuLieuCu(duongDan);
  const loi = [];
  const moi = [];
  const tongQuan = { ...cu.tongQuan };
  let usdLuotNay = 0;
  let duoc = { duoc: false, lyDo: "" };
  try {
    duoc = duocCao(await docHanMucApify(token), gioiHanUsd);
  } catch (error) {
    duoc = { duoc: false, lyDo: `Không hỏi được hạn mức Apify (${error instanceof Error ? error.message : String(error)}), dừng cho chắc.` };
  }
  if (!duoc.duoc) loi.push(duoc.lyDo);
  else log(`Apify đã dùng ${duoc.daDung.toFixed(4)} USD tháng này trước lượt chạy.`);

  for (const nguon of duoc.duoc ? Object.keys(cauHinh.nguon) : []) {
    const dsMuc = cauHinh.diem.filter((m) => m[nguon]);
    if (dsMuc.length === 0) continue;
    try {
      const tuNgay = ngaySomNhat(dsMuc.map((m) => ngayBatDau(cu.banGhi, m.vung, m.diem, nguon, bayGio)));
      const dauVao = nguon === "google" ? dauVaoGoogle(dsMuc, tuNgay, soToiDa.google) : dauVaoTripadvisor(dsMuc, tuNgay, soToiDa.tripadvisor);
      const { items, usd } = await chayActor(cauHinh.nguon[nguon].actor, dauVao, token);
      usdLuotNay += usd;
      let khongKhop = 0;
      const chuanHoa = nguon === "google" ? chuanHoaGoogle : chuanHoaTripadvisor;
      for (const item of items) {
        const muc = diemCuaKetQua(item, nguon, dsMuc);
        if (!muc) {
          khongKhop += 1;
          continue;
        }
        const tq = tongQuanTuKetQua(item, nguon);
        if (tq) tongQuan[khoaDiem(muc.vung, muc.diem)] = { ...tongQuan[khoaDiem(muc.vung, muc.diem)], [nguon]: { ...tq, luc: bayGio.toISOString() } };
        moi.push(chuanHoa(item, muc));
      }
      log(`${nguon}: ${items.length} kết quả từ ${dsMuc.length} điểm (từ ${tuNgay}), tốn ${usd.toFixed(4)} USD.`);
      if (khongKhop) loi.push(`${nguon}: ${khongKhop} kết quả không khớp điểm nào, đã bỏ.`);
    } catch (error) {
      loi.push(`${nguon}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  const { tatCa, themMoi } = gop(cu.banGhi, moi);
  let daPhanLoai = 0;
  if (env.GEMINI_API_KEY) {
    const chuaPhanLoai = [...themMoi, ...tatCa.filter((bg) => !bg.camXuc && !themMoi.includes(bg)).slice(0, PHAN_LOAI_BU_TOI_DA)];
    daPhanLoai = await phanLoai(chuaPhanLoai, cauHinh.chuDe, env.GEMINI_API_KEY, env.GEMINI_MODEL || "gemini-3.5-flash-lite", loi);
  } else {
    loi.push("Chưa có GEMINI_API_KEY: đánh giá mới chưa được chia chủ đề.");
  }

  const lan = { luc: bayGio.toISOString(), them: themMoi.length, phanLoai: daPhanLoai, usd: Math.round(usdLuotNay * 10000) / 10000, loi };
  const duLieu = {
    phienBan: 2,
    capNhat: bayGio.toISOString(),
    banGhi: tatCa,
    tongQuan,
    lanChay: [lan, ...cu.lanChay].slice(0, GIU_LAN_CHAY),
  };
  await mkdir(dirname(duongDan), { recursive: true });
  await writeFile(duongDan, `${JSON.stringify(duLieu)}\n`, "utf8");
  return lan;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  chay()
    .then((lan) => {
      console.log(`Thêm ${lan.them} đánh giá, phân loại ${lan.phanLoai}, tốn ${lan.usd} USD lượt này.`);
      for (const dong of lan.loi) console.warn(`Lưu ý: ${dong}`);
    })
    .catch((error) => {
      console.error(error instanceof Error ? error.message : error);
      process.exit(1);
    });
}
