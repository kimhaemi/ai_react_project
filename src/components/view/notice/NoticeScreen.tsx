import NoticeBoard from "./NoticeBoard";
import "@/css/screens/notice.css";

/** 공지사항 화면 */
export default function NoticeScreen() {
  return (
    <main className="page">
      <h1 className="page__title notice__title">공지사항</h1>
      <NoticeBoard />
    </main>
  );
}
