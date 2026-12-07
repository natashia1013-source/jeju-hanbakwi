import { redirect } from "next/navigation";

/** 웹 접속 시("/") 항상 신화 여행 페이지(/myth)로 이동합니다. */
export default function RootPage() {
  redirect("/myth");
}
