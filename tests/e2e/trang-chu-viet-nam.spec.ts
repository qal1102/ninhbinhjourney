import { expect, test } from "@playwright/test";

/**
 * Trang chủ chín vùng (góp ý chủ dự án 29/11): màn mở đầu là bản đồ thật,
 * chạm vào một nơi nên ghé thì khung bên dưới hiện đánh giá của đúng nơi ấy.
 * Đánh giá đọc từ nhánh dữ liệu trên GitHub; chưa có dữ liệu thì khung ẩn,
 * bài bỏ qua phần ấy thay vì báo hỏng.
 */
test.describe("Trang chủ chín vùng", () => {
  test("bản đồ mở đầu, chín chương, chạm điểm đổi đúng đánh giá", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /Hành trình Việt Nam/ })).toBeVisible();
    await expect(page.locator("[data-mo-dau] [data-ban-do-viet-nam]")).toBeVisible();
    await expect(page.locator("[data-chuong]")).toHaveCount(9);

    const rong = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(rong, "không tràn ngang").toBeLessThanOrEqual(1);

    const hue = page.locator("#vung-hue [data-diem-va-danh-gia]");
    await hue.scrollIntoViewIfNeeded();
    const nut = hue.locator("button[data-diem]");
    await expect(nut.first()).toHaveAttribute("aria-pressed", "true");
    const khung = hue.locator(".vn-khung-danh-gia");
    test.skip((await khung.count()) === 0, "Chưa có dữ liệu đánh giá");

    const ten1 = await nut.nth(0).locator("span").last().innerText();
    await expect(khung).toContainText(ten1);
    await nut.nth(1).click();
    await expect(nut.nth(1)).toHaveAttribute("aria-pressed", "true");
    await expect(nut.nth(0)).toHaveAttribute("aria-pressed", "false");
    const ten2 = await nut.nth(1).locator("span").last().innerText();
    await expect(hue.locator(".vn-khung-danh-gia")).toContainText(ten2);
  });
});
