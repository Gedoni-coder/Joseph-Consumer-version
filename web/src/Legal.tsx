import { useEffect } from "react";
import { Brand } from "./components";
import { LegalLinks } from "./LegalLinks";

export const LEGAL_PATHS = [
  "/privacy",
  "/terms",
  "/support",
  "/security",
] as const;
export type LegalPath = (typeof LEGAL_PATHS)[number];
const email = (
  <a href="mailto:support@josephai.online">support@josephai.online</a>
);
const pages = {
  "/privacy": {
    title: "Your privacy, explained.",
    content: (
      <>
        <p>
          This notice describes the current JOSEPH planning beta, operated under
          the name JOSEPH AI in Nigeria. For privacy requests, contact {email}.
        </p>
        <h2>What we collect</h2>
        <p>
          Account details include your name, email address, phone number and a
          password hash. We store the balances, purchases, categories, budgets,
          bills and goals you enter, along with calculated snapshots, consent
          records, XP entries and weekly reviews.
        </p>
        <p>
          Session records can include your IP address, browser information,
          sign-in times and hashed refresh tokens. Password recovery uses
          expiring, hashed reset tokens. Optional Mono sandbox connections store
          provider identifiers and test account metadata. Do not enter bank
          passwords or payment-card details into JOSEPH.
        </p>
        <h2>Optional WhatsApp expense logging</h2>
        <p>
          If enabled, you can opt in from Track. Meta handles your WhatsApp
          number, messages and delivery information. We check your number, store
          a keyed digest of it for linking and keep a digest of each recorded
          message ID to prevent duplicate entries. We save the purchase amount,
          category, label and date in your spending history. Do not send bank
          alerts or secrets.
        </p>
        <p>
          Pairing codes expire in five minutes. Permission to record expenses
          expires after 30 days. Disconnect in Track or send STOP to remove the
          link. Expired link records can remain until disconnection, replacement
          or plan deletion. Consent history and existing purchases are retained
          separately. Deletion in JOSEPH does not erase copies in WhatsApp.
        </p>
        <h2>Why we use it</h2>
        <p>
          We use account details to provide your account, authenticate you and
          deliver requested password-reset messages. With your manual-planning
          consent, we use your entries to calculate estimates and track your
          progress. Optional bank connections require separate consent.
        </p>
        <p>
          Security processing supports our legitimate interest in preventing
          misuse and protecting accounts. We may also retain or disclose
          information where a valid legal obligation requires it. We do not use
          your financial entries to make credit, lending or eligibility
          decisions about you.
        </p>
        <h2>Service providers and locations</h2>
        <p>
          Vercel hosts the application; Neon stores its PostgreSQL data in
          Frankfurt, Germany; Hostinger provides the JOSEPH mailbox used for
          recovery and support. Mono supplies the optional bank-testing
          connection. Their infrastructure and support operations can involve
          processing outside your country.
        </p>
        <p>
          Contact us for information about the providers and transfer
          arrangements relevant to your account. We do not sell your personal
          financial information. This release does not send your financial
          records to a generative model.
        </p>
        <h2>Cookies and tracking</h2>
        <p>
          We use essential, HTTP-only authentication cookies to keep you signed
          in. The access cookie lasts up to 15 minutes and the refresh cookie up
          to seven days. Signing out revokes the relevant session. This release
          does not include advertising trackers, Google Analytics or requests to
          Google Fonts.
        </p>
        <h2 id="deletion">Retention and deletion</h2>
        <p>
          To unlink WhatsApp, open Track and choose “Disconnect WhatsApp”.
          To remove your entire account, sign in, open Privacy & account and
          find “Delete my account”. Enter your password, type DELETE MY ACCOUNT
          and choose “Permanently delete my account”. Disconnect any linked
          sandbox banks first. If you cannot sign in, email {email} with the
          subject “Deletion request”. Never send a password or verification code.
        </p>
        <p>
          Active account and planning records remain available until you remove
          them or erase your data. Removing a purchase hides it from spending
          totals and replaces its description; its amount, date, category and
          reward metadata remain to prevent duplicate XP. You can erase those
          records through Privacy & account.
        </p>
        <p>
          Account deletion removes the live account and its related records.
          Recovery snapshots and isolated testing copies have separate
          lifecycles and may retain earlier records until they expire or are
          removed. Contact us about those copies when making a deletion request.
          We do not promise immediate removal from every backup or guaranteed
          recovery of deleted information.
        </p>
        <h2>Your choices and rights</h2>
        <p>
          Privacy & account lets you export your records, withdraw planning
          consent, erase planning data, sign out of all devices or delete your
          account. You can correct balances, commitments and purchase categories
          in the app.
        </p>
        <p>
          You can also request access, correction, deletion, restriction or
          portability, or raise an objection, where applicable law provides
          these rights. Withdrawing consent does not undo processing that was
          lawful before withdrawal. We may need to verify your identity before
          acting on a request; do not email passwords or bank credentials.
        </p>
        <p>
          You may complain to the{" "}
          <a href="https://ndpc.gov.ng/">Nigeria Data Protection Commission</a>,
          or another competent privacy regulator where applicable.
        </p>
        <h2>Changes and contact</h2>
        <p>
          New features may require an updated notice or additional choices
          before they use your information. Questions about this notice or your
          records can be sent to {email}.
        </p>
      </>
    ),
  },
  "/terms": {
    title: "Clear limits. Clear expectations.",
    content: (
      <>
        <p>
          These service terms describe the JOSEPH AI planning beta operated from
          Nigeria. Contact {email} for account or service questions. Read the{" "}
          <a href="/privacy">privacy notice</a> for information about personal
          data.
        </p>
        <h2>A planning tool</h2>
        <p>
          JOSEPH records your inputs and produces budgeting estimates. It does
          not hold, transfer or protect funds in a bank account. Safe to Spend,
          burn rate and runway depend on the information available and are not
          promises about future balances, income or returns.
        </p>
        <p>
          Check figures against your own bank records before making financial
          decisions. The service does not provide regulated investment, tax or
          legal advice. Mono connections in this release use sandbox data; they
          do not establish live bank coverage in any country.
        </p>
        <h2>Your account and records</h2>
        <p>
          Provide accurate information, keep your sign-in details private and
          use only information you are entitled to process. Do not access
          another person's account, submit harmful content, manipulate rewards
          or attempt to bypass security controls. Tell us promptly if you
          suspect unauthorized access.
        </p>
        <p>
          You can export your records and request account deletion. Keep
          independent records of financial information you need for tax, legal
          or banking purposes.
        </p>
        <h2>XP and availability</h2>
        <p>
          XP recognises recorded activity. It has no cash value and is not a
          deposit, investment or promise of a prize. Corrections can change
          earlier awards. Paid boosters, cash wagers and competitive prize
          programmes are not offered in this release.
        </p>
        <p>
          Features may change, and access can be interrupted by maintenance,
          provider failures or security incidents. We cannot promise
          uninterrupted operation or that lost information can always be
          recovered.
        </p>
        <h2>Responsibility and your legal rights</h2>
        <p>
          We remain responsible for obligations that applicable law places on
          us. These terms do not waive customers' statutory rights or exclude
          liability that cannot lawfully be excluded, including applicable
          obligations relating to personal data.
        </p>
        <p>
          Reporting a problem or keeping an export does not waive your rights.
          If something goes wrong, contact us with the affected feature and
          approximate time so we can investigate. Do not include passwords or
          recovery links.
        </p>
        <h2>Changes and disputes</h2>
        <p>
          Material changes to service terms will be communicated before they
          apply where required by law. Contact support first so we can
          investigate a dispute. These terms do not prevent you from contacting
          a regulator or using remedies available under applicable law.
        </p>
      </>
    ),
  },
  "/security": {
    title: "How we protect your account.",
    content: (
      <>
        <p>
          Security is an ongoing responsibility. These are the safeguards
          implemented in the current planning beta, not a guarantee that an
          incident can never occur.
        </p>
        <h2>Access controls</h2>
        <p>
          The server checks the signed-in account before reading or changing
          planning records. Authentication uses HTTP-only cookies rather than
          browser storage. Production cookies require HTTPS. Passwords are
          hashed, refresh tokens rotate, and password resets use expiring,
          single-use links.
        </p>
        <h2>Changes and corrections</h2>
        <p>
          Related financial changes run in database transactions. Purchase
          retries use unique request identifiers to avoid duplicate entries. XP
          corrections are recorded as adjustments. Password changes and resets
          revoke existing sessions.
        </p>
        <h2>Recovery has limits</h2>
        <p>
          Recovery facilities are limited in this beta. We cannot promise zero
          data loss or restore every deleted record. Export records you need to
          retain, and contact us quickly if you think something is missing.
          Account deletion intentionally removes live records.
        </p>
        <h2>Report a concern</h2>
        <p>
          Email {email} with the affected page, approximate time and a short
          description. Do not send passwords, bank credentials, reset links or
          other people's data. Avoid testing against accounts or information you
          do not own.
        </p>
      </>
    ),
  },
  "/support": {
    title: "Help with your money plan.",
    content: (
      <>
        <p>
          Contact {email}. This is an alias of our hello@josephai.online
          mailbox. Include the feature name, approximate time and what you
          expected to happen.
        </p>
        <h2>Can't sign in?</h2>
        <p>
          Choose “Forgot password?” on the sign-in screen. Reset links expire
          after one hour and can be used once. Check your spam folder; never
          forward a reset link to anyone.
        </p>
        <h2>Need your records?</h2>
        <p>
          Open Privacy & account and choose “Export my data”. You can also erase
          planning data or delete your account there. Bank sandbox connections
          must be disconnected before erasure.
        </p>
        <h2>Something looks wrong?</h2>
        <p>
          Confirm your balances and purchase dates, then refresh Track.
          Purchases update recorded spending; they do not automatically reduce a
          manually entered balance. If the figures still look wrong, contact us.
        </p>
        <h2>Privacy or security concerns</h2>
        <p>
          Use the same support address with “Privacy request” or “Security
          report” in the subject. Do not include passwords, full bank details or
          recovery tokens.
        </p>
      </>
    ),
  },
};
export function LegalPage({ path }: { path: LegalPath }) {
  const page = pages[path];
  useEffect(() => {
    document.title = `${page.title} — JOSEPH`;
  }, [page.title]);
  return (
    <main className="legal-page">
      <header>
        <Brand />
        <a className="text-button" href="/">
          Back to JOSEPH
        </a>
      </header>
      <article>
        <p className="eyebrow">JOSEPH · INFORMATION & SUPPORT</p>
        <h1>{page.title}</h1>
        <p className="legal-updated">
          Updated {path === "/privacy" ? "30 December 2026" : "9 November 2026"}
        </p>
        {page.content}
      </article>
      <LegalLinks />
    </main>
  );
}
// SR
