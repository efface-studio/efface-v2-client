import { useTranslations } from "next-intl";

export default function FooterBusiness() {
  const t = useTranslations("Footer.business");
  const footer = useTranslations("Footer");

  return (
    <div className="footer-business">
      <h2 className="footer-business__brand">
        <svg width="24" height="24" viewBox="0 0 100 100" aria-hidden="true">
          <rect x="32" y="32" width="58" height="58" rx="10" fill="#3b6dff" />
          <rect x="12" y="12" width="58" height="58" rx="10" fill="currentColor" />
        </svg>
        {t("brand")}
      </h2>

      <dl className="footer-business__details">
        <div>
          <dt>{t("nameLabel")}</dt>
          <dd>{t("name")}</dd>
        </div>
        <div className="footer-business__representative">
          <dt>{t("representativeLabel")}</dt>
          <dd>
            <a data-profile href={t("representativeUrl")}>{t("representative")}</a>
          </dd>
        </div>
        <div className="footer-business__line">
          <dt>{t("addressLabel")}</dt>
          <dd>{t("address")}</dd>
        </div>
        <div className="footer-business__line">
          <dt>{t("registrationLabel")}</dt>
          <dd>{t("registrationNumber")}</dd>
        </div>
        <div className="footer-business__line">
          <dt>{t("emailLabel")}</dt>
          <dd><a href={`mailto:${t("email")}`}>{t("email")}</a></dd>
        </div>
      </dl>

      <p className="footer-business__rights">{footer("rights")}</p>
    </div>
  );
}
