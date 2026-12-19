import Link from "next/link";

export default function NotFound() {
  return (
    <div className="site-shell">
      <main className="not-found">
        <div>
          <span className="not-found-code">404 / PROFILE NOT FOUND</span>
          <h1>Профиль не найден</h1>
          <p>Проверьте ссылку на карте или обратитесь к владельцу.</p>
          <Link className="ghost-button" href="/">
            На главную
          </Link>
        </div>
      </main>
    </div>
  );
}
