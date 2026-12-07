import { authorship } from "@/lib/authorship";

export function Byline() {
  return (
    <div className="authorship">
      <p className="byline-name">{authorship.byline}</p>
      <p className="byline-credit">
        {authorship.creditLead}{" "}
        <a href={authorship.howPath}>{authorship.creditDesk}</a>
        {authorship.creditRest}
      </p>
    </div>
  );
}
