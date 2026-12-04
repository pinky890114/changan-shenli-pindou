# 拼豆選購站 pindou-shop

手工拼豆的線上選購站。客人在商品頁選「門派」與「特殊燙」等規格,
加入購物車後結帳,訂單寫入資料庫並可在後台管理。

## 快速開始

```bash
npm install
npx prisma migrate dev     # 建立資料庫
npm run seed               # 匯入範例商品(3 款 + 門派 21 個 + 特殊燙 7 種 + 配件 4 種)
npm run dev                # http://localhost:3000
```

後台在 `/admin/login`,密碼為 `.env` 中的 `ADMIN_PASSWORD`。

## 環境變數(.env)

| 變數 | 說明 |
| --- | --- |
| `DATABASE_URL` | SQLite 檔案位置,預設 `file:./dev.db` |
| `ADMIN_PASSWORD` | 後台登入密碼 |
| `AUTH_SECRET` | 簽 cookie 用的密鑰(請用 `openssl rand -hex 32` 產生) |
| `UPLOAD_DIR` | 圖片儲存目錄,預設 `data/uploads` |

## 資料結構

```
Product(商品,含底價)
 ├─ ProductImage(附圖,可多張)
 └─ OptionGroup(規格群組,例:門派 / 特殊燙 / 配件)
     └─ Option(選項,例:純陽 +$0、燙金 +$30、鑰匙圈特殊款 +$20;各可有圖片)

Order(訂單:暱稱 / 聯絡管道 / 聯絡方式 / 訂單備註)
 └─ OrderItem(品項,含商品與價格快照 + 此件的備註)
     └─ OrderItemOption(所選規格的快照)
```

**成交價 = 商品底價 + 所選各選項加價總和。**

備註有兩個層級:

- **每件備註**(`OrderItem.note`)—— 客人在商品頁填,針對這一件,例如「鑰匙圈希望藍色」。
  同商品、同規格但**備註不同時會分成兩筆**,因為要分別製作。
- **訂單備註**(`Order.note`)—— 結帳第二步填,針對整張訂單,例如取貨方式。

規格群組有兩個開關,後台可自由設定:

- `required` 必選 / 選填 —— 門派與配件必選,特殊燙選填
- `multiple` 單選 / 可複選 —— 三組目前皆為單選(可於後台改成複選)

範例資料的三組規格:

| 規格 | 必選 | 複選 | 選項 |
| --- | --- | --- | --- |
| 門派 | 必選 | 單選 | 氣純、劍純、萬花 … 共 21 個,皆不加價 |
| 特殊燙 | 選填 | 單選 | 毛巾燙、澡巾閃、玻璃閃、人魚姬細閃、星星細閃、銀色粗閃、菱格半桃,每種 +$5 |
| 配件 | 必選 | 單選 | 不加 +$0、普通款磁鐵 +$5、鑰匙圈普通款 +$10、鑰匙圈特殊款 +$20 |

價格一律在送出訂單時由伺服器端重新計算(不信任前端傳來的金額),
並把商品名稱、底價、各選項名稱與加價寫成快照存入訂單,
日後改價或刪除選項都不影響既有訂單的記錄。

## 頁面

### 前台

| 路徑 | 說明 |
| --- | --- |
| `/` | 首頁:商品清單與底價 |
| `/product/[id]` | 商品頁:主圖 / 附圖 / 商品說明 / 選規格 / 每件備註 / 加入購物車 |
| `/cart` | 購物車:明細、數量調整 |
| `/checkout` | 結帳(兩步):① 核對明細 + 同意購買須知 ② 填暱稱 / 聯絡管道 / 聯絡方式 / 備註,送出後訂單成立 |
| `/order/[orderNo]` | 訂單頁:訂單編號、進度、明細(聯絡方式只顯示前兩碼)。編號格式 `P20261203-0001-K7M2QX`(日期-當日流水號-隨機尾碼),尾碼讓編號無法被猜出 |
| `/lookup` | 查訂單:以訂單編號查詢 |
| `/policy` | 完整購買須知 |

購物車存在瀏覽器 `localStorage`(鍵名 `pindou_cart_v1`),下單成功後自動清空。

### 後台(需登入)

| 路徑 | 說明 |
| --- | --- |
| `/admin/login` | 登入 |
| `/admin/products` | 商品列表:上下架 / 刪除 |
| `/admin/products/new` | 新增商品 |
| `/admin/products/[id]` | 編輯商品:基本資料 / 底價 / 附圖 / 規格群組與選項 |
| `/admin/orders` | 訂單列表與統計 |
| `/admin/orders/[id]` | 訂單詳情:改狀態 / 標記收款 / 刪除 |

## 購買須知文案

手作瑕疵免責、色差、尺寸誤差、客製不退換、製作工期、運送風險等官方用語
集中在 [lib/policy.ts](lib/policy.ts),商品頁、結帳頁、購買須知頁共用同一份。
要改文案只改這個檔案。結帳時客人必須勾選同意才能送出,
是否同意會記錄在訂單的 `agreedTerms` 欄位。

## 圖片上傳

圖片存在 `data/uploads/`(不是 `public/`),透過 [app/uploads/[filename]/route.ts](app/uploads/[filename]/route.ts)
動態提供。這是因為 `next start` 只提供 build 當下就存在的靜態檔案,
執行期間才寫入 `public/` 的檔案讀不到。

限制:JPG / PNG / WebP / GIF,單檔 5MB 以內。

## 訂單狀態

`待確認 → 已確認 → 排豆中 → 熨燙中 → 待寄出 → 已寄出 → 完成`,另有 `取消`。
各狀態對客人顯示的說明文字在 [lib/orders.ts](lib/orders.ts) 的
`ORDER_STATUS_DESCRIPTIONS`。

## 技術

Next.js 16(App Router / Server Actions)、React 19、Prisma + SQLite、Tailwind CSS 4。
