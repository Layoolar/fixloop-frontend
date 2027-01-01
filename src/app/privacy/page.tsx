import Link from "next/link";
import { breadcrumbSchema, DraftNotice, PageHero, Prose, PublicPage } from "@/components/site";
import { PRODUCT } from "@/lib/product";
import { COMPANY, pageMetadata, SUPPORT_EMAIL } from "@/lib/seo";

const N = PRODUCT.name;
const crumbs = [{ name: "Privacy policy", path: "/privacy" }];

// Draft until the founder has it reviewed by a lawyer: keep `index: false` and the notice until then.
// Every fact must match docs/security, docs/data-flow and the code.
export const metadata = pageMetadata({
  title: `Privacy policy | ${N}`,
  description: `What ${N} collects, why, who processes it, how long it is kept and how to delete it.`,
  path: "/privacy",
  og: "privacy",
  index: false,
});

export default function PrivacyPage() {
  return (
    <PublicPage schema={[breadcrumbSchema(crumbs)]} hero={<PageHero crumbs={crumbs} title="Privacy policy" intro={<p>What we collect, why, and the choices you have.</p>} cta={false} />}>
      <Prose>
        <DraftNotice>Draft: requires legal review. Not yet in effect.</DraftNotice>

        <h2>Who we are</h2>
        <p>
          {N} is run by {COMPANY.name} ({COMPANY.country}), &quot;we&quot; in this policy. Contact: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
        <p>
          For your account and workspace, we decide how data is used. For the messages your customers send through {N}, your company decides, and we process them on
          your behalf and on your instructions.
        </p>

        <h2>What we collect</h2>
        <ul>
          <li><b>Your account:</b> name, email address and a hashed password (or your sign-in details), your workspace and your teammates&apos; roles.</li>
          <li><b>Support messages:</b> messages from the channels you connect (WhatsApp, Telegram, Slack, helpdesks, the chat box on a shop), and the sender details those channels provide, such as a name, phone number or user ID. Card numbers are masked before saving; emails and phone numbers can be masked too.</li>
          <li><b>Work results:</b> issues, diagnoses, draft replies, the text of database queries with their row counts, and file names of fixes.</li>
          <li><b>Your content:</b> knowledge articles, pages imported from your website, files you upload, clients and people you add.</li>
          <li><b>From a connected WooCommerce shop:</b> products, the pages the shop owner chooses, and, when a customer asks about an order and gives its number with the matching email or phone, that order&apos;s status, dates, items, shipping method, tracking and total. Never the address or payment details.</li>
          <li><b>Connection details:</b> tokens for the channels and tools you connect, encrypted at rest.</li>
          <li><b>Setup events:</b> which setup steps started, finished or failed, without personal data, so we can improve setup.</li>
          <li><b>Cookies:</b> one sign-in cookie that keeps you logged in. We use no advertising or tracking cookies. The chat box on a shop sets no cookies. It keeps a random ID in the visitor&apos;s browser after they write their first message, so they can see the reply later. Loading it gives us the visitor&apos;s IP address.</li>
        </ul>

        <h2>What we never receive</h2>
        <ul>
          <li>Your source code: it is read only inside your own GitHub Actions runner.</li>
          <li>Your database password and your own Claude or Anthropic key: they stay in your GitHub secrets.</li>
          <li>Database rows, unless you turn on sharing of query results.</li>
        </ul>

        <h2>How we use it</h2>
        <ul>
          <li>To run {N}: receive messages, sort them, suggest answers, start investigations in your GitHub and send replies your team approves.</li>
          <li>To help you finish setup, including at most two reminder emails about an unfinished step.</li>
          <li>To keep the service secure, prevent abuse and keep an audit log of important actions.</li>
        </ul>
        <p>We don&apos;t sell personal data, and we don&apos;t use your data or your customers&apos; messages to train AI models.</p>

        <h2>Who processes it for us</h2>
        <ul>
          <li><b>Anthropic</b> (Claude): sorting messages and suggested answers use our account and see message text (after masking) and your knowledge articles. The setup help chat sees your setup status, never secrets. During a trial, investigations can also use our account. Investigations on your own key go from your runner to Anthropic under your account.</li>
          <li><b>GitHub</b>: runs investigations and fixes in your repositories through our GitHub App.</li>
          <li><b>Meta (WhatsApp), Telegram and Slack</b>: deliver messages on the channels you turn on.</li>
          <li><b>Helpdesks, issue trackers, log tools and Supabase</b>: only the ones you connect.</li>
          <li><b>Resend</b>: sends our emails, such as setup reminders.</li>
          <li><b>Hosting</b>: the cloud providers that run our servers and database. The list of named providers will be published here before this policy takes effect.</li>
        </ul>

        <h2>How long we keep it</h2>
        <p>
          You choose how many days to keep conversations (Settings, Data and privacy). Every hour, older messages, sent or discarded drafts, job logs and stored job results are
          deleted. Issues, knowledge and the audit log stay until you delete the workspace. Deleting the workspace deletes every conversation, job, draft and log entry.
        </p>

        <h2>Your choices and rights</h2>
        <ul>
          <li>Owners and admins can export data as CSV or JSON, change retention and turn on masking in Settings.</li>
          <li>Owners can delete the workspace and all its data at any time.</li>
          <li>
            To access, correct or delete your personal data, or if you&apos;re a customer of a company that uses {N}, email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
            Requests about a company&apos;s support messages are passed to that company, because they decide how their messages are used.
          </li>
        </ul>

        <h2>Security</h2>
        <p>
          See <Link href="/security">Security</Link> and <Link href="/docs/data-flow">Where your data goes</Link> for how access is limited and enforced.
        </p>

        <h2>Changes</h2>
        <p>We&apos;ll post changes on this page and tell workspace owners by email before important changes take effect.</p>
      </Prose>
    </PublicPage>
  );
}
