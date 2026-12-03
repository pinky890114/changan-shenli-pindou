import { redirect } from "next/navigation";

// 後台首頁導向商品管理
export default function AdminHome() {
  redirect("/admin/products");
}
