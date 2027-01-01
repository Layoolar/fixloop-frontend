import Link from "next/link";
import { Blocks, breadcrumbSchema, darkButton, Faq, faqSchema, PageHero, PublicPage, Related, textLink, wrap } from "@/components/site";
import { PRODUCT } from "@/lib/product";
import { ORG_ID, pageMetadata, SUPPORT_EMAIL } from "@/lib/seo";
import { SOCIALS } from "@/lib/social";

const N = PRODUCT.name;
const crumbs = [{ name: "Contact", path: "/contact" }];
const BOOKING = process.env.NEXT_PUBLIC_BOOKING_URL;
const booking = BOOKING && /^https:\/\/\S+$/.test(BOOKING) ? BOOKING : null;

export const metadata = pageMetadata({
  title: `Contact ${N}`,
  description: `Questions about ${N}, setup help or partnerships: email ${SUPPORT_EMAIL}.`,
  path: "/contact",
  og: "contact",
});

const FAQ = [
  { q: "I'm stuck in setup. What's fastest?", a: `In the app, the Setup page has a help chat that knows your setup status. You can also email ${SUPPORT_EMAIL}.` },
  { q: "Can someone set it up with me?", a: "Yes. Early customers can book a short setup call with us, or send the technical steps to their developer with one link from the Setup page." },
  { q: "How do I report a security issue?", a: `Email ${SUPPORT_EMAIL} with "Security" in the subject. Please don't include secrets or customer data in the email.` },
];

const schema = [breadcrumbSchema(crumbs), { "@type": "ContactPage", name: `Contact ${N}`, about: { "@id": ORG_ID } }, faqSchema(FAQ)];

export default function ContactPage() {
  return (
    <PublicPage
      schema={schema}
      hero={
        <PageHero
          crumbs={crumbs}
          title={`Contact ${N}`}
          intro={
            <p>
              Email{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className={textLink}>
                {SUPPORT_EMAIL}
              </a>{" "}
              for setup help, questions or partnerships. A person reads every email.
            </p>
          }
          cta={false}
        />
      }
    >
      <section className={`${wrap} flex flex-wrap gap-3.5 pt-16`}>
        <a href={`mailto:${SUPPORT_EMAIL}`} className={darkButton}>
          Email us
        </a>
        {booking && (
          <a href={booking} target="_blank" rel="noopener" className={`inline-block rounded-lg border border-line bg-white px-6 py-3.5 font-semibold shadow-card hover:bg-zinc-50`}>
            Book a 15-minute setup call
          </a>
        )}
      </section>
      <Blocks
        title="Other ways to get help"
        blocks={[
          { title: "Docs", text: <Link href="/docs" className={textLink}>Setup guides, channels and troubleshooting</Link> },
          { title: "In the app", text: "The Setup page has a help chat, and every technical step can be sent to your developer with one link." },
          {
            title: "Social",
            text:
              SOCIALS.length > 0 ? (
                <span className="flex flex-wrap gap-x-4">
                  {SOCIALS.map((s) => (
                    <a key={s.key} href={s.url} target="_blank" rel="me noopener" className={textLink}>
                      {s.label}
                    </a>
                  ))}
                </span>
              ) : (
                "Email is the fastest way to reach us for now."
              ),
          },
        ]}
      />
      <Faq faq={FAQ} />
      <Related
        links={[
          { href: "/about", label: "About us" },
          { href: "/pricing", label: "Pricing" },
          { href: "/security", label: "Security" },
        ]}
      />
    </PublicPage>
  );
}
