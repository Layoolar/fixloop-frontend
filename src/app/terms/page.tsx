import Link from "next/link";
import { breadcrumbSchema, DraftNotice, PageHero, Prose, PublicPage } from "@/components/site";
import { PRODUCT } from "@/lib/product";
import { COMPANY, pageMetadata, SUPPORT_EMAIL } from "@/lib/seo";

const N = PRODUCT.name;
const crumbs = [{ name: "Terms", path: "/terms" }];

// Draft until the founder has it reviewed by a lawyer: keep `index: false` and the notice until then.
export const metadata = pageMetadata({
  title: `Terms and acceptable use | ${N}`,
  description: `The terms for using ${N}: the service, your responsibilities, acceptable use and data.`,
  path: "/terms",
  og: "terms",
  index: false,
});

export default function TermsPage() {
  return (
    <PublicPage schema={[breadcrumbSchema(crumbs)]} hero={<PageHero crumbs={crumbs} title="Terms and acceptable use" intro={<p>The rules for using {N}.</p>} cta={false} />}>
      <Prose>
        <DraftNotice>Draft: requires legal review. Not yet in effect.</DraftNotice>

        <h2>The service</h2>
        <p>
          {N} is provided by {COMPANY.name}. It receives your support messages, sorts them, suggests answers, starts jobs in your GitHub Actions, and shows the results for your
          team to approve. You are responsible for the replies you approve and the pull requests you merge.
        </p>

        <h2>Early access</h2>
        <p>
          {N} is free during early access. Features may change while we improve them. We&apos;ll tell workspace owners before paid plans start; nothing is charged without your
          agreement.
        </p>

        <h2>Your responsibilities</h2>
        <ul>
          <li>Use a read-only database login and keep your secrets in GitHub secrets.</li>
          <li>Have the right to process your customers&apos; messages and data with {N} and Anthropic.</li>
          <li>Review every reply before approving it and every pull request before merging it.</li>
          <li>Keep your account details safe and tell us about any unauthorised use.</li>
        </ul>

        <h2>Acceptable use</h2>
        <ul>
          <li>No spam, harassment, or processing of data you aren&apos;t allowed to process.</li>
          <li>No attempts to access other workspaces, get around limits, or attack the service.</li>
          <li>Follow the rules of the channels you connect, such as WhatsApp&apos;s and Slack&apos;s policies.</li>
        </ul>

        <h2>Data</h2>
        <p>
          We store what is described in our <Link href="/privacy">privacy policy</Link> and <Link href="/docs/security">Security and data</Link>, and delete it when the owner
          deletes the workspace. AI usage in your own runner is governed by your own agreement with Anthropic.
        </p>

        <h2>Contact</h2>
        <p>
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
        </p>
      </Prose>
    </PublicPage>
  );
}
