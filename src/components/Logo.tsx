import Link from "next/link";
import { translate, type Locale } from "@/lib/i18n";

export function Logo({
  href = "/",
  caption = true,
  locale = "ru",
}: {
  href?: string;
  caption?: boolean;
  locale?: Locale;
}) {
  return (
    <Link href={href} className="brand" aria-label="ONETAP">
      <span className="brand-mark">
        ONETAP<span className="dot" />
      </span>
      {caption ? <span className="brand-caption">{translate(locale, "digitalIdentity")}</span> : null}
    </Link>
  );
}
