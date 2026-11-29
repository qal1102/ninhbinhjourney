import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PACKAGES } from "@/content/packages";
import { goiDaHetMua } from "@/content/packages-en";
import { isMidAutumnSeasonOpen } from "@/lib/seasonal/mid-autumn-season";
import { loiVaoMua } from "@/lib/seasonal/trang-mua";

// T2 removed "/demo/ops": it is the console of the abandoned stack and now
// answers 404 in production. Auditing the accessibility of a page nobody can
// reach was measuring the wrong thing.
const criticalRoutes = ["/", "/explore", "/packages", "/plan"] as const;

// WEB-PERF-01 (31/08): màn mở đầu nay nhớ bằng `sessionStorage` nên nó chỉ
// chạy một lần cho mỗi lượt vào thăm (F5/quay lại vẫn nhớ, tab mới thì
// không). Playwright Test đã cấp một context/tab MỚI cho mỗi test nên
// `sessionStorage` vốn đã trống, nhưng dọn tường minh trước mỗi lần `goto`
// dưới đây để bài kiểm không bao giờ phụ thuộc ngầm vào việc đó.
async function clearIntroSession(page: import("@playwright/test").Page) {
  await page.addInitScript(() => {
    try {
      window.sessionStorage.removeItem("nbj-intro-played");
    } catch {
      // Chế độ riêng tư chặn sessionStorage -- không sao, intro vẫn chạy.
    }
  });
}

/**
 * Keep public-home regression tests read-only even when they are pointed at
 * production. The consent choice prevents the client tracker from emitting,
 * while the route interception is a second line of defence against writes.
 * Marking the intro as seen also lets layout assertions begin from a stable
 * document rather than a six-second fixed overlay.
 */
async function prepareReadOnlyHome(page: import("@playwright/test").Page) {
  await page.route("**/api/customer-events", async (route) => {
    await route.fulfill({ status: 204 });
  });
  await page.addInitScript(() => {
    window.sessionStorage.setItem("nbj-intro-played", "1");
    window.localStorage.setItem(
      "nbj-customer-analytics-consent",
      JSON.stringify({
        product_analytics: "denied",
        marketing_communications: "denied",
        policy_version: "xuan-truong-analytics-draft-v1",
      }),
    );
  });
}

async function waitForHomeLayout(page: import("@playwright/test").Page) {
  await expect(page.getByTestId("opening-intro")).toHaveCount(0, {
    // Production can take longer than local to hydrate the server-rendered
    // intro shell before it reads the already-seen session flag.
    timeout: 12000,
  });
  await expect(page.locator('[data-experience-portal="travel"]')).toHaveCount(2);
  await page.waitForLoadState("load");
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) => {
      window.requestAnimationFrame(() =>
        window.requestAnimationFrame(() => resolve()),
      );
    });
  });
}

test("home intro keeps all four identity words with separated timing, offers a skip button, then auto-dismisses", async ({
  page,
}) => {
  await clearIntroSession(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/ninh-binh?lang=vi&presentation=1", {
    waitUntil: "domcontentloaded",
  });

  const intro = page.getByTestId("opening-intro");
  const words = page.locator(
    '[data-testid="opening-intro"] .opening-sequence span',
  );

  /*
   * Kiểm phần NHẠY THỜI GIAN trước tiên: màn intro chỉ sống 6,5 giây, nên
   * mọi khẳng định "nó vẫn còn đó" phải chạy ngay đầu. Trước đây khối này
   * nằm sau các phép đo chữ và độ trễ, và khi trang nặng thêm (nạp sẵn cả
   * ba trình phát video từ 06/08) thì tới lượt nó intro đã tự tắt -- bài
   * test đỏ vì đua thời gian chứ không phải vì sản phẩm sai.
   *
   * Từ 07/10/2026 có nút "Bỏ qua" (chủ dự án): trang chủ chỉ còn một MP4
   * tự host nên không phải chờ trình phát YouTube nữa. Bấm vào giữa màn
   * hình thì vẫn không tắt, để khách không lỡ tay bỏ qua.
   */
  await expect(intro).toHaveCount(1);
  await expect(intro.locator(".opening-palette")).toHaveCount(1);
  const openingImageOpacity = await intro
    .locator(".opening-image")
    .evaluate((element) => Number.parseFloat(getComputedStyle(element).opacity));
  expect(openingImageOpacity).toBeGreaterThan(0.7);
  await expect(page.getByTestId("opening-skip")).toHaveText(/Bỏ qua/);
  // Bấm bằng chuột vào giữa màn hình thay vì `locator.click()`: đây đúng
  // là thứ khách làm khi muốn bỏ qua, và không vướng phép kiểm "visible"
  // của Playwright trên một lớp phủ đang chạy animation.
  const box = page.viewportSize()!;
  await page.mouse.click(box.width / 2, box.height / 2);
  await expect(intro).toHaveCount(1);

  await expect(words).toHaveCount(4);
  await expect(words).toHaveText(["Ninh Bình", "Thiên nhiên", "Di sản", "Kỳ quan"]);

  const delays = await words.evaluateAll((items) =>
    items.map((item) => Number.parseFloat(getComputedStyle(item).animationDelay)),
  );
  expect(delays).toEqual([0.35, 1.55, 2.75, 3.95]);

  // Tự tắt đúng lúc animation CSS kết thúc (~6,5s) -- không phải hẹn giờ
  // đoán mò trong bài test.
  await expect(intro).toHaveCount(0, { timeout: 12000 });
});

test("nút Bỏ qua và phím Escape tắt màn mở đầu ngay", async ({ page }) => {
  await clearIntroSession(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/ninh-binh?lang=vi", { waitUntil: "domcontentloaded" });
  const intro = page.getByTestId("opening-intro");
  await expect(intro).toHaveCount(1);
  // Nút chạy cả trước khi trang nạp xong JavaScript (CSS giấu màn ngay), nên
  // một cú bấm là đủ; hạn 5 giây để chắc là nút tắt màn chứ không phải màn tự
  // tắt lúc 6,5 giây. Trước 11/10/2026 bài bấm lặp chờ hydrate và đỏ 4/6 lần
  // khi máy chạy nhiều luồng.
  await page.getByTestId("opening-skip").click();
  await expect(intro).toBeHidden({ timeout: 1500 });
  await expect(intro).toHaveCount(0, { timeout: 15000 });
  await expect(page.getByText("Lập hành trình", { exact: true }).first()).toBeVisible();

  // clearIntroSession xoá cờ ở mọi lần nạp trang, nên lượt sau là lượt ghé mới.
  await page.goto("/ninh-binh?lang=en", { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("opening-skip")).toHaveText(/Skip/);
  await expect(async () => {
    await page.keyboard.press("Escape");
    await expect(intro).toHaveCount(0, { timeout: 500 });
  }).toPass({ timeout: 5000 });
});

test("home intro does not replay on reload or back-navigation within the same tab", async ({
  page,
}) => {
  await clearIntroSession(page);
  // Chế độ giảm chuyển động (mặc định của config) cho tắt nhanh ở 900ms,
  // đủ để bài kiểm chờ intro chạy xong lần đầu mà không phải đợi 6,5 giây.
  await page.goto("/ninh-binh?lang=vi&presentation=1", { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("opening-intro")).toHaveCount(0, { timeout: 4000 });

  // F5: sessionStorage của tab vẫn còn nguyên qua một lần tải lại trang.
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("opening-intro")).toHaveCount(0);

  // Bấm "quay lại" sau khi rời trang: vẫn cùng một tab, sessionStorage vẫn
  // còn, nên intro không được chạy lại lần nữa.
  await page.goto("/explore?lang=vi", { waitUntil: "domcontentloaded" });
  await page.goBack({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("opening-intro")).toHaveCount(0);
});

test("home keeps tourism complete by default and moves seasonal material to its own route", async ({
  page,
}) => {
  await prepareReadOnlyHome(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ninh-binh?lang=vi&presentation=1", { waitUntil: "domcontentloaded" });
  await waitForHomeLayout(page);

  const hero = page.locator("main > section").first();
  await expect(hero).not.toContainText("Thiên nhiên. Di sản. Kỳ quan.");

  const sectionOrder = await page
    .locator(
      "#destinations-highlights, #all-destinations, #destination-index, #curated-routes, #packages, #ai, #itinerary",
    )
    .evaluateAll((sections) => sections.map((section) => section.id));
  expect(sectionOrder).toEqual([
    "destinations-highlights",
    "all-destinations",
    "destination-index",
    "curated-routes",
    "packages",
    "ai",
    "itinerary",
  ]);
  await expect(page.locator("#curated-routes .route-progress-track")).toHaveCount(1);
  await expect(page.locator("#mid-autumn")).toHaveCount(0);
});

test("top experience portal keeps tourism closed by default and preserves language and source", async ({ page }) => {
  await prepareReadOnlyHome(page);
  await page.goto("/ninh-binh?lang=en&source=editorial-invite", { waitUntil: "domcontentloaded" });
  await waitForHomeLayout(page);

  const portals = page.locator('[data-experience-portal]');
  await expect(portals).toHaveCount(2 * 4);
  const visiblePortalDestinations = await portals.evaluateAll((links) =>
    links
      .filter((link) => {
        const rect = link.getBoundingClientRect();
        const style = window.getComputedStyle(link);
        return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
      })
      .map((link) => link.getAttribute("data-experience-portal"))
      .sort(),
  );
  expect(visiblePortalDestinations).toEqual(["booking", "collaboration", "seasonal", "travel"]);
  await expect(portals.filter({ hasText: "Ninh Binh travel" }).first()).toHaveAttribute("href", "#destinations-highlights");
  await expect(portals.filter({ hasText: "Brand collaborations" }).first()).toHaveAttribute(
    "href",
    "/collaborations?lang=en&source=editorial-invite",
  );
  // Cổng mùa đổi theo mùa (lib/seasonal/trang-mua.ts): hết Trung thu
  // (27/09/2026) thì cổng dẫn về kệ mùa, Trung thu đã khép vẫn hiện ở đó.
  await expect(
    portals.filter({ hasText: isMidAutumnSeasonOpen() ? "Seasonal occasions · Mid-Autumn" : "Seasonal occasions · Lilies, Mid-Autumn" }).first(),
  ).toHaveAttribute("href", `${loiVaoMua(isMidAutumnSeasonOpen())}?lang=en&source=editorial-invite`);
  await expect(portals.filter({ hasText: "Reserve" }).first()).toHaveAttribute(
    "href",
    "/packages?lang=en&source=editorial-invite",
  );

  await page.getByRole("link", { name: "Brand collaborations" }).first().click();
  await expect(page).toHaveURL(/\/collaborations\?lang=en&source=editorial-invite/);
  await expect(page.locator("[data-collaboration-disclaimer]")).toContainText("independent creative study");
  await expect(page.locator("[data-collaboration-dossier]")).toHaveAttribute("data-dossier-active", "celine");
  await expect(page.locator("[data-dossier-chapter]")).toHaveCount(5);
  await expect(page.locator("[data-dossier-final]")).toHaveAttribute("data-dossier-chapter", "hermes");
  await expect(page.locator("[data-luxury-contact-sheet] [data-archive-frame]")).toHaveCount(12);
  for (const brand of ["Celine", "Chanel", "Prada", "Bottega Veneta", "Hermès", "BVLGARI", "Cartier", "Dior", "Gucci", "Rolex", "Vacheron Constantin"]) {
    await expect(page.locator("[data-collaboration-dossier]")).toContainText(brand);
  }
  await page.locator("#dossier-prada").scrollIntoViewIfNeeded();
  await expect(page.locator("[data-collaboration-dossier]")).toHaveAttribute("data-dossier-active", "prada");
  const pradaCopyOpacity = await page.locator("#dossier-prada [data-dossier-copy]").evaluate((copyBlock) =>
    [copyBlock, ...Array.from(copyBlock.children)].map((element) => Number(window.getComputedStyle(element).opacity)),
  );
  expect(pradaCopyOpacity.every((opacity) => opacity >= 0.99)).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator("#dossier-hermes").scrollIntoViewIfNeeded();
  await expect(page.locator("[data-collaboration-dossier]")).toHaveAttribute("data-dossier-active", "hermes");
  await expect
    .poll(() => page.locator("#dossier-hermes [data-dossier-copy]").evaluate((copyBlock) => window.getComputedStyle(copyBlock).transform))
    .toBe("none");
  await expect(page.locator("body")).not.toContainText("Moonrise over the Ngo Dong River");

  await page.goto("/ninh-binh?lang=en&source=editorial-invite", { waitUntil: "domcontentloaded" });
  await waitForHomeLayout(page);
  await page
    .getByRole("link", { name: isMidAutumnSeasonOpen() ? "Seasonal occasions · Mid-Autumn" : "Seasonal occasions · Lilies, Mid-Autumn" })
    .first()
    .click();
  if (isMidAutumnSeasonOpen()) {
    await expect(page).toHaveURL(/\/seasonal\/mid-autumn\?lang=en&source=editorial-invite/);
    await expect(page.locator("#mid-autumn")).toBeVisible();
  } else {
    await expect(page).toHaveURL(/\/seasonal\?lang=en&source=editorial-invite/);
    await expect(page.getByTestId("trang-cac-mua")).toBeVisible();
    await expect(page.locator('[data-mua="mid-autumn"]')).toHaveAttribute("data-trang-thai-mua", "da-khep");
  }
});

test("journey concierge leads to real tourism chapters", async ({
  page,
}) => {
  await prepareReadOnlyHome(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ninh-binh?lang=en&presentation=1", { waitUntil: "domcontentloaded" });
  await waitForHomeLayout(page);

  // QA-P2-09: nút nổi nhường chỗ khi vừa cuộn xuống; nhích lên một chút là nó
  // hiện lại — đúng như người đọc thật làm khi muốn tìm mục lục.
  const trigger = page.getByRole("button", { name: "Open journey concierge" });
  await page.mouse.wheel(0, -60);
  await expect(trigger).toBeVisible();
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Where would you like to go?" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link", { name: /First time in Ninh Binh/ })).toHaveAttribute(
    "href",
    "#destinations-highlights",
  );
  await expect(dialog.getByRole("link", { name: /Choose a ready-made package/ })).toHaveAttribute(
    "href",
    "#packages",
  );
  await expect(dialog.getByRole("link", { name: /Brand dossier/ })).toHaveAttribute(
    "href",
    "/collaborations?lang=en",
  );
  await expect(
    dialog.getByRole("link", { name: isMidAutumnSeasonOpen() ? /Moon Season 2026/ : /Tam Coc lilies, Mid-Autumn 2026/ }),
  ).toHaveAttribute("href", `${loiVaoMua(isMidAutumnSeasonOpen())}?lang=en`);
  await expect(dialog.getByRole("link", { name: /Reservations/ })).toHaveAttribute(
    "href",
    "/packages?lang=en",
  );

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await page.mouse.wheel(0, -60);
  await trigger.click();
  await page.getByRole("dialog").getByRole("link", { name: /First time in Ninh Binh/ }).click();
  await expect(page).toHaveURL(/#destinations-highlights$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("home typography, package actions and animated chapters stay inside exact viewports", async ({
  page,
}) => {
  test.slow();
  await prepareReadOnlyHome(page);
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const width of [224, 320, 390, 1023, 1574]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/ninh-binh?lang=en&presentation=1", { waitUntil: "domcontentloaded" });
    await waitForHomeLayout(page);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(1);

    const chapterOrder = await page.locator("#packages").evaluateAll((sections) => sections.map((section) => section.id));
    expect(chapterOrder).toEqual(["packages"]);

    if (width === 1023 || width === 1574) {
      const actions = page.locator(
        '#packages a[data-customer-content-type="package"]',
      );
      // Trang chủ chỉ trưng gói còn bán (gói hết mùa như Bàn Trăng bị lọc);
      // vé lẻ không thuộc khối gói (13/10/2026).
      await expect(actions).toHaveCount(PACKAGES.filter((goi) => goi.loai !== "ve" && !goiDaHetMua(goi)).length);
      const withinCards = await actions.evaluateAll((links) =>
        links.every((link) => {
          const card = link.closest(".reveal-on-scroll");
          if (!card) return false;
          const linkRect = link.getBoundingClientRect();
          const cardRect = card.getBoundingClientRect();
          return (
            linkRect.left >= cardRect.left - 1 &&
            linkRect.right <= cardRect.right + 1 &&
            linkRect.width > 0
          );
        }),
      );
      expect(withinCards, `package actions at ${width}px`).toBe(true);
    }
  }
});

test("Mid-Autumn campaign is a dedicated seasonal route with its own service layouts", async ({
  page,
}) => {
  test.slow();
  await page.addInitScript(() => {
    localStorage.setItem("nbj-customer-analytics-consent", JSON.stringify({
      product_analytics: "denied",
      marketing_communications: "denied",
      policy_version: "xuan-truong-analytics-draft-v1",
    }));
  });
  await page.goto("/seasonal/mid-autumn?lang=en", { waitUntil: "domcontentloaded" });

  const campaign = page.locator("#mid-autumn");
  await expect(campaign.getByRole("heading", { name: /Moonrise over the Ngo Dong River/i })).toBeVisible();
  await expect(campaign.getByRole("link", { name: "Explore by occasion" })).toHaveAttribute("href", "#seasonal-moon-gifts");
  await expect(campaign.getByRole("link", { name: "Plan a moonlit journey" })).toHaveAttribute(
    "href",
    "/plan?lang=en&source=mid-autumn-2026",
  );
  await expect(campaign).toContainText("VND 390,000");
  await expect(campaign).toContainText("VND 2,480,000 / table");
  // 31 thẻ trước ngày 13/09/2026; hai khối thương hiệu (13 thẻ) đã gỡ vì ảnh
  // in thẳng logo của hãng — xem hàng BRAND-LEGAL-01 trong docs/HANDOFF.md.
  await expect(campaign.locator("[data-seasonal-card]")).toHaveCount(18);
  await expect(campaign.getByRole("heading", { name: "When the landscape becomes part of dinner." })).toBeVisible();
  await expect(campaign.getByRole("heading", { name: "Heritage, seen in another light." })).toBeVisible();
  await expect(campaign.getByRole("heading", { name: "Ninh Binh is an open invitation." })).toBeVisible();
  await expect(campaign.getByRole("heading", { name: "When a house finds a landscape of its own." })).toHaveCount(0);
  await expect(campaign.getByRole("heading", { name: "Five perspectives, one heritage landscape." })).toHaveCount(0);

  const serviceLayouts = await campaign.locator("[data-seasonal-layout]").evaluateAll((layouts) =>
    layouts.map((layout) => layout.getAttribute("data-seasonal-layout")),
  );
  expect(serviceLayouts).toEqual(["catalog", "feature", "stories", "mosaic", "index"]);

  const separatePlanes = await campaign.locator("[data-seasonal-card]").evaluateAll((cards) =>
    cards.every((card) => {
      const button = card.querySelector(":scope > button");
      const media = button?.querySelector(":scope > [data-seasonal-card-media]");
      const copy = button?.querySelector(":scope > [data-seasonal-card-copy]");
      return Boolean(media && copy && media.parentElement === copy.parentElement);
    }),
  );
  expect(separatePlanes).toBe(true);

  await campaign.getByRole("button", { name: "Open details: Moon Table by the Ngo Dong" }).click();
  const bookingDialog = page.getByRole("dialog");
  await expect(bookingDialog.getByRole("heading", { name: "Moon Table by the Ngo Dong" })).toBeVisible();
  if (isMidAutumnSeasonOpen()) {
    await expect(bookingDialog.getByRole("link", { name: "View dates and hold a table" })).toHaveAttribute(
      "href",
      "/packages/ban-trang-tam-coc-2026?lang=en&source=mid-autumn-2026",
    );
  } else {
    // Hết mùa: hộp nói thẳng Bàn Trăng đã khép và dẫn sang các gói đang bán.
    await expect(bookingDialog.locator('[data-seasonal-booking-closed="moon-table-ngo-dong"]')).toBeVisible();
  }
  await page.keyboard.press("Escape");
  await expect(bookingDialog).toHaveCount(0);

  // Khối Hợp tác dựng kiểu danh mục: chọn tên trước, rồi mới mở chi tiết.
  await campaign.getByRole("button", { name: "Select story: The Ninh Binh gift atelier" }).click();
  await campaign.getByRole("button", { name: "Open details: The Ninh Binh gift atelier" }).click();
  const contactDialog = page.getByRole("dialog");
  await expect(contactDialog.getByRole("heading", { name: "The Ninh Binh gift atelier" })).toBeVisible();
  await expect(contactDialog.getByRole("button", { name: "Close" })).toBeFocused();
  await expect(contactDialog.getByRole("link", { name: "Start a conversation" })).toHaveAttribute("href", /^mailto:xuantruong_nb@hn\.vnn\.vn/);
  await expect(contactDialog.getByRole("link", { name: "Call the team" })).toHaveAttribute("href", "tel:+842293876930");
  // Thẻ ý tưởng mở phải nói thẳng đây chưa phải hợp tác đã ký.
  await expect(contactDialog).toContainText("does not announce an established commercial partnership");
  await page.keyboard.press("Shift+Tab");
  await expect(contactDialog.getByRole("link", { name: "Send an email" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(contactDialog).toHaveCount(0);
  await expect(campaign.getByRole("button", { name: "Open details: The Ninh Binh gift atelier" })).toBeFocused();
});

test("vertical scrolling keeps the document geometry stable after content settles", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await prepareReadOnlyHome(page);
  await page.goto("/ninh-binh?lang=en&presentation=1", { waitUntil: "load" });
  await waitForHomeLayout(page);
  await page.waitForTimeout(1_000);

  // `behavior: "instant"` chứ KHÔNG phải `"auto"`.
  //
  // Theo chuẩn CSSOM, `"auto"` nghĩa là *theo đúng `scroll-behavior` của
  // CSS* — mà `app/layout.tsx` đặt `scroll-smooth` trên thẻ <html> (cố ý, để
  // các nút nhảy mục đi mượt). Nên cú nhảy này cuộn ÊM, và mười bốn lần lấy
  // mẫu ngay sau đó chụp đúng cú cuộn của chính bài kiểm: vị trí bò từ 0 lên
  // 25.943 và bài đỏ với sai lệch hơn hai vạn pixel.
  //
  // Đã bắt tận tay: gài bẫy quanh `window.scrollTo` và `scrollIntoView` rồi
  // đo lại — **không một lời gọi nào** từ mã sản phẩm, tức là trang không tự
  // chạy; chỉ có cú cuộn êm của bài kiểm đang dở dang.
  await page.evaluate(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: max * 0.7, behavior: "instant" });
  });

  const samples: Array<{ y: number; height: number }> = [];
  for (let index = 0; index < 14; index += 1) {
    await page.waitForTimeout(100);
    samples.push(await page.evaluate(() => ({
      y: window.scrollY,
      height: document.documentElement.scrollHeight,
    })));
  }

  const scrollPositions = samples.map((sample) => sample.y);
  const documentHeights = samples.map((sample) => sample.height);
  expect(Math.max(...scrollPositions) - Math.min(...scrollPositions)).toBeLessThanOrEqual(2);
  expect(Math.max(...documentHeights) - Math.min(...documentHeights)).toBeLessThanOrEqual(2);
});

test("mobile gives privacy the fixed layer before revealing the concierge", async ({ page }) => {
  test.skip(
    process.env.NBJ_E2E_CUSTOMER_IDENTITY !== "1",
    "Consent management is disabled outside the customer-identity test environment.",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/customer-events", async (route) => {
    await route.fulfill({ status: 204 });
  });
  await page.route("**/api/customer-consents", async (route) => {
    const body = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({
      status: 202,
      contentType: "application/json",
      body: JSON.stringify({
        accepted: true,
        consent: {
          product_analytics: body.product_analytics ? "granted" : "denied",
          marketing_communications: "denied",
          essential_service: "not-requested",
          policy_version: "xuan-truong-analytics-draft-v1",
          marketing_policy_version: "xuan-truong-marketing-draft-v1",
        },
      }),
    });
  });
  await page.addInitScript(() => {
    window.sessionStorage.setItem("nbj-intro-played", "1");
  });
  await page.goto("/ninh-binh?lang=en", { waitUntil: "domcontentloaded" });
  await waitForHomeLayout(page);

  const banner = page.getByRole("complementary", { name: "Privacy choice" });
  const trigger = page.getByRole("button", { name: "Open journey concierge" });
  await expect(banner).toBeVisible();
  await expect(trigger).toBeHidden();

  // QA-P2-09: dải quyền riêng tư không được đè nút chính của màn đầu trang.
  const cta = page.locator('[data-customer-track="home-hero-plan"]');
  await expect
    .poll(async () => {
      const [nut, dai] = await Promise.all([cta.boundingBox(), banner.boundingBox()]);
      return nut && dai ? Math.round(dai.y - (nut.y + nut.height)) : -999;
    })
    .toBeGreaterThanOrEqual(0);

  // QA-P2-09: người tìm menu trên điện thoại thấy ngay nút "Menu" ở đầu trang,
  // và hộp mục lục mở từ đó nằm trên dải quyền riêng tư, không bị dải che.
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.click();
  const hopMucLuc = page.getByRole("dialog", { name: "Where would you like to go?" });
  await expect(hopMucLuc).toBeVisible();
  const lopTrenCung = await hopMucLuc.evaluate((dialog) => {
    const r = dialog.getBoundingClientRect();
    const el = document.elementFromPoint(r.left + r.width / 2, r.bottom - 12);
    return Boolean(el && dialog.contains(el));
  });
  expect(lopTrenCung).toBe(true);
  await page.keyboard.press("Escape");
  await expect(hopMucLuc).toHaveCount(0);
  await expect(menu).toBeFocused();

  await banner.getByRole("button", { name: "Essential only" }).click();
  await expect(banner).toBeHidden();
  await expect(trigger).toBeVisible();
  await trigger.click();
  await expect(
    page.getByRole("dialog", { name: "Where would you like to go?" }),
  ).toBeVisible();
});

test("cinematic panel uses local MP4 without embedded player controls", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/ninh-binh?lang=vi&presentation=1", { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("opening-intro")).toHaveCount(0, { timeout: 12000 });

  // WEB-PERF-01 (31/08): chỉ còn ĐÚNG MỘT băng video nền -- chủ dự án yêu
  // cầu bỏ hai băng phía dưới trang, hai tệp .mp4 tương ứng cũng đã bị xoá
  // khỏi public/.
  const panels = page.locator(".cinematic-frame");
  const videos = panels.locator("video");
  await expect(panels).toHaveCount(1);
  await expect(videos).toHaveCount(1, { timeout: 10000 });
  await expect(panels.locator("iframe")).toHaveCount(0);

  const sources = await videos.evaluateAll((items) =>
    items.map((item) => ({
      controls: (item as HTMLVideoElement).controls,
      path: new URL((item as HTMLVideoElement).currentSrc).pathname,
    })),
  );
  expect(sources).toEqual([
    { controls: false, path: "/videos/cinematic/ninh-binh-water.mp4" },
  ]);

  await expect(panels.nth(0)).toContainText("Đỉnh Ngọa Long · Hang Múa");
});

test("route showcase changes image and label with the selected stop", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ninh-binh?lang=vi&presentation=1", { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("opening-intro")).toHaveCount(0, { timeout: 4000 });

  const routes = page.locator("#curated-routes [data-route-card]");
  await expect(routes).toHaveCount(4);

  const waterRoute = routes.nth(0);
  await waterRoute.scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  await expect(waterRoute).toHaveAttribute("data-active-stop", "trang_an");
  await waterRoute.getByRole("button", { name: /Tam Cốc/ }).click();
  await expect(waterRoute).toHaveAttribute("data-active-stop", "tam_coc");
  await expect(waterRoute.getByRole("img", { name: "Tam Cốc" })).toBeVisible();

  const eveningRoute = routes.nth(3);
  await eveningRoute.scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  await eveningRoute.getByRole("button", { name: /Phố cổ Hoa Lư/ }).click();
  await expect(eveningRoute).toHaveAttribute("data-active-stop", "hoa_lu_old_town");
  await expect(eveningRoute.getByRole("img", { name: "Phố cổ Hoa Lư" })).toBeVisible();
});

test("language switch updates immediately, persists and preserves source", async ({
  page,
}) => {
  // Không còn nút bỏ qua intro -- dùng reduced-motion để đi qua khung
  // intro nhanh (CSS rút còn 1,4s), không phải để kiểm reduced-motion.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ninh-binh?lang=vi&source=trang_an");
  await expect(page.getByTestId("opening-intro")).toHaveCount(0, { timeout: 4000 });
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Ninh Bình",
    }),
  ).toBeVisible();

  // `exact` tránh bắt nhầm nút "Open Next.js Dev Tools" của môi trường
  // development, vốn cũng chứa chuỗi "en" khi Playwright so khớp mờ.
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Ninh Binh",
    }),
  ).toBeVisible();
  await expect(page).toHaveURL(/lang=en/);
  await expect(page).toHaveURL(/source=trang_an/);

  await page.reload();
  await expect(page.getByTestId("opening-intro")).toHaveCount(0, { timeout: 4000 });
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Ninh Binh",
    }),
  ).toBeVisible();
});

test("Build a route opens the real planner", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ninh-binh?lang=vi&source=trang_an");
  await expect(page.getByTestId("opening-intro")).toHaveCount(0, { timeout: 4000 });
  await page.getByRole("link", { name: "Lập hành trình" }).first().click();
  await expect(page).toHaveURL(/\/plan\?lang=vi&source=trang_an/);
  await expect(page.getByRole("main")).toBeVisible();
});

for (const route of criticalRoutes) {
  test(`${route} has no critical accessibility violation or overflow`, async ({
    page,
  }) => {
    // KHÔNG dùng `networkidle` cho các trang này. Từ 06/08 trang chủ nạp
    // sẵn cả ba trình phát YouTube ngay khi mở (để cụm nút khởi động kịp
    // tan trước khi khách cuộn tới), nên luồng mạng gần như không bao giờ
    // "rảnh" và `networkidle` sẽ chờ tới hết giờ. Chờ theo trạng thái DOM
    // rồi để yên một nhịp cho bố cục ổn định là đủ cho axe.
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("load");
    await page.waitForTimeout(2500);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      results.violations.filter(
        (violation) =>
          violation.impact === "critical" || violation.impact === "serious",
      ),
    ).toEqual([]);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
}

/*
 * Đọc lại cấu hình mà chính trang đang khai ra DOM. Hai thuộc tính này do
 * `config/experience.ts#getExperienceSurfaceAttributes` sinh ra, dùng chung
 * cho `/`, `/plan` và `/packages`, nên bài kiểm không phải đoán xem máy chủ
 * đang chạy biến môi trường nào.
 */
async function readSurfaceConfig(page: import("@playwright/test").Page) {
  const root = page.locator("[data-experience-mode]");
  // Đúng một phần tử gốc được khai, không hơn: nếu một khối con nào đó cũng
  // tự khai mode thì cả bài kiểm dưới đây đang đọc nhầm chỗ.
  await expect(root).toHaveCount(1);
  const mode = await root.getAttribute("data-experience-mode");
  const checkout = await root.getAttribute("data-checkout-available");
  expect(["client-demo", "production"]).toContain(mode);
  expect(["true", "false"]).toContain(checkout);
  return { mode, checkoutAvailable: checkout === "true" };
}

/*
 * NBJ-I06. Bài này trước đây tên là "production mode hides concept and
 * demonstration controls" và ĐỎ ở mọi đợt deploy suốt nhiều tháng, vì nó ôm
 * một kỳ vọng cũ: hễ chạy trên production thì `NEXT_PUBLIC_EXPERIENCE_MODE`
 * phải là `production`. Thực tế `vercel.json` cố ý build `client-demo` và bật
 * `CUSTOMER_BOOKING_ENABLED` để luồng trình diễn và giữ chỗ chạy được — nút
 * "Run demo command" và "Chọn gói" hiện ra là ĐÚNG ý chủ dự án. Một bài kiểm
 * đỏ vĩnh viễn thì không ai còn nhìn nó nữa, và nó che mất lỗi thật; chính
 * kiểu này đã đẻ ra một báo cáo "lỗi nghiêm trọng" sai trong dự án.
 *
 * Nay bài kiểm đọc cấu hình trang tự khai rồi khẳng định theo đúng nhánh đó.
 * Cả hai nhánh đều có thể đỏ: khai `production` mà còn nút demo là sai, khai
 * `client-demo` mà nút biến mất cũng sai.
 *
 * Hai khẳng định cũ trên `/` đã bỏ vì chúng không bao giờ đỏ được: chữ
 * "Concept Collaborations" nằm trong một tệp trang chủ cũ (nay đã gỡ)
 * mà không file nào import, còn nhãn "Client demonstration" chỉ dựng ở
 * `/explore`. Đếm trên trang chủ thì cả hai luôn bằng 0, bất kể cấu hình nào.
 */
test("NBJ-I06 public surfaces match the experience mode they declare", async ({
  page,
}) => {
  // `domcontentloaded` chứ không chờ `load`: hai thuộc tính cần đọc đều do máy
  // chủ dựng sẵn trong HTML, trong khi trang chủ còn kéo băng video nền nên sự
  // kiện `load` có khi mãi không tới (cùng lý do đã ghi ở bài axe phía trên).
  await page.goto("/plan", { waitUntil: "domcontentloaded" });
  const plan = await readSurfaceConfig(page);
  const demoCommand = page.getByRole("button", { name: "Chạy câu nói mẫu" });
  if (plan.mode === "production") {
    await expect(demoCommand).toHaveCount(0);
  } else {
    // Nút nạp transcript mẫu là thứ giữ cho buổi trình diễn chạy được khi
    // micro không dùng được. Mất nó trên bản demo là mất một đường lui.
    await expect(demoCommand.first()).toBeAttached();
  }

  await page.goto("/packages", { waitUntil: "domcontentloaded" });
  const packages = await readSurfaceConfig(page);
  const choosePackage = page.getByRole("link", { name: /Chọn gói/i });
  if (packages.checkoutAvailable) {
    await expect(choosePackage.first()).toBeAttached();
  } else {
    await expect(choosePackage).toHaveCount(0);
  }
  // Chế độ trình diễn luôn kèm thanh toán sandbox, nên đã khai `client-demo`
  // thì không có cách nào khoá đường đi tiếp của khách.
  if (packages.mode === "client-demo") {
    expect(packages.checkoutAvailable).toBe(true);
  }

  await page.goto("/ninh-binh", { waitUntil: "domcontentloaded" });
  const home = await readSurfaceConfig(page);
  // Ba bề mặt cùng đọc một hàm nên phải khai giống nhau. Lệch nhau nghĩa là
  // có trang tự dựng logic riêng, đúng cái bẫy đã làm bài này đỏ trường kỳ.
  expect(home.mode).toBe(plan.mode);
  expect(home.checkoutAvailable).toBe(packages.checkoutAvailable);
});

test("discovery list mode works without waiting on the map", async ({
  page,
}) => {
  await page.goto("/explore");
  await expect(page.getByRole("main")).toBeVisible();
  // Thanh đầu trang chung (07/10/2026): các lối chính, trang đang ở được đánh dấu.
  const lienKetChinh = page.getByRole("navigation", { name: "Các phần chính" });
  await expect(lienKetChinh.getByRole("link", { name: "Lập lịch" })).toBeVisible();
  await expect(lienKetChinh.getByRole("link", { name: "Khám phá" })).toHaveAttribute("aria-current", "page");
  await page.getByRole("button", { name: "Danh sách" }).click();
  await expect(page.locator("article").first()).toBeVisible();
});

test("discovery map mode renders a real interactive map, not a static canvas", async ({
  page,
}) => {
  await page.goto("/explore");
  await page.getByRole("button", { name: "Bản đồ", exact: true }).click();
  await expect(page.locator("[data-brand-map]")).toBeVisible();
  await expect(page.locator(".nb-marker").first()).toBeVisible();
  // Bản đồ vector vẽ lên canvas. Không có canvas nghĩa là chỉ còn cái khung
  // rỗng — đúng cái trạng thái "bản đồ hỏng" mà khách nhìn thấy.
  await expect(page.locator("canvas.maplibregl-canvas")).toBeVisible();
});

test("captures local responsive evidence", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ninh-binh?lang=vi");
  await expect(page.getByTestId("opening-intro")).toHaveCount(0, { timeout: 4000 });
  await page.screenshot({
    path: testInfo.outputPath("home-full-page.png"),
    fullPage: true,
  });

  await page.goto("/explore");
  await page.waitForLoadState("networkidle");
  await page.screenshot({
    path: testInfo.outputPath("explore-full-page.png"),
    fullPage: true,
  });
});

/*
 * BRAND-LEGAL-01 · 13/09/2026 — trang có bán vé không được mang tên hay ảnh
 * của thương hiệu thời trang, trang sức, đồng hồ nào mà dự án không có hợp
 * đồng. Hai khối cũ in thẳng logo của hãng trong ảnh, nên gỡ cả chữ lẫn ảnh.
 * Bài này đọc toàn bộ HTML (chữ, mã neo, đường dẫn ảnh), không chỉ chữ hiện ra.
 */
const THUONG_HIEU_BEN_THU_BA =
  /celine|chanel|prada|bottega|herm[eè]s|bvlgari|bulgari|cartier|\bdior\b|gucci|rolex|vacheron|louis vuitton|officiel/i;

for (const lang of ["vi", "en"] as const) {
  test(`trang chủ ${lang} không còn tên hay ảnh của thương hiệu bên thứ ba`, async ({ page }) => {
    await prepareReadOnlyHome(page);
    await page.goto(`/ninh-binh?lang=${lang}&presentation=1`, { waitUntil: "domcontentloaded" });
    await waitForHomeLayout(page);
    const html = await page.content();
    const trung = html.match(THUONG_HIEU_BEN_THU_BA);
    expect(trung?.[0] ?? null, "trang chủ còn dấu vết thương hiệu bên thứ ba").toBeNull();
  });
}
