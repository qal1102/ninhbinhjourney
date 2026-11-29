import { expect, test } from "@playwright/test";
import { loginAsDirector } from "./support/erp-login";

/**
 * VN-05: màn "Chín vùng" của giám đốc. Chỉ đọc, không ghi gì xuống cơ sở dữ
 * liệu, nên chạy được cả trên production mà không phải dọn.
 */
test.describe("ERP chín vùng", () => {
  test("giám đốc thấy chín vùng và mở được một vùng", async ({ page }, testInfo) => {
    await loginAsDirector(page);
    await page.goto("/erp/vung");

    await expect(page.getByRole("heading", { level: 1, name: "Chín vùng" })).toBeVisible();
    const dong = page.locator("[data-dong-vung]");
    await expect(dong).toHaveCount(9);
    await expect(dong.first()).toHaveAttribute("data-dong-vung", "ha-giang");
    await expect(dong.last()).toHaveAttribute("data-dong-vung", "phu-quoc");
    await expect(page.locator('[data-dong-vung="ninh-binh"]').getByRole("link", { name: "Mở điều hành Ninh Bình" })).toHaveAttribute("href", "/erp");
    // Hà Nội có số khách công bố kèm nguồn.
    await expect(page.locator('[data-dong-vung="ha-noi"]')).toContainText("33,7 triệu lượt khách");

    const rong = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(rong, "không tràn ngang").toBeLessThanOrEqual(1);
    await page.screenshot({ path: testInfo.outputPath("chin-vung.png"), fullPage: true });

    await page.locator('[data-dong-vung="hue"]').getByRole("link", { name: "Huế" }).click();
    await expect(page).toHaveURL(/\/erp\/vung\/hue$/);
    await expect(page.getByRole("heading", { level: 1, name: "Huế" })).toBeVisible();
    expect(await page.locator("[data-diem-hot]").count()).toBeGreaterThanOrEqual(3);
    await expect(page.getByRole("link", { name: /Xem trang khách/ })).toHaveAttribute("href", "/vung/hue");
    await expect(page.getByRole("heading", { name: "Lượng khách có nguồn" })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("hue.png"), fullPage: true });
  });

  test("vùng không có thì quay về danh sách", async ({ page }) => {
    await loginAsDirector(page);
    await page.goto("/erp/vung/khong-co");
    await expect(page).toHaveURL(/\/erp\/vung$/);
  });
});
