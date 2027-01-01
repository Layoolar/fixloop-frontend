import { breadcrumbSchema, darkButton, PageHero, PublicPage, Related, wrap } from "@/components/site";
import { PRODUCT } from "@/lib/product";
import { pageMetadata, SUPPORT_EMAIL } from "@/lib/seo";

const N = PRODUCT.name;
const crumbs = [{ name: "WooCommerce", path: "/for/woocommerce" }];

// Waitlist until the plugin ships (fixloop-api/docs/WooCommerce-Plan.md, Checklist Phases 29–33).
// Keep `index: false` and out of the sitemap and nav until then; then replace with a full SolutionPage.
export const metadata = pageMetadata({
  title: `WooCommerce order support with AI (coming soon) | ${N}`,
  description: `${N} for WooCommerce is coming: order status and tracking answered from your shop, after checking the customer owns the order. Join the waitlist.`,
  path: "/for/woocommerce",
  og: "woocommerce",
  index: false,
});

export default function Page() {
  const subject = encodeURIComponent("WooCommerce waitlist");
  return (
    <PublicPage
      schema={[breadcrumbSchema(crumbs)]}
      hero={
        <PageHero
          crumbs={crumbs}
          title="Order questions, answered from your WooCommerce shop"
          intro={
            <p>
              Coming soon: a plugin that lets {N} answer &quot;where is my order?&quot; with the real status and tracking, only after checking the customer owns the order.
              Products, shipping and returns answered from your own shop.
            </p>
          }
          cta={false}
        />
      }
    >
      <section className={`${wrap} py-16`}>
        <a href={`mailto:${SUPPORT_EMAIL}?subject=${subject}`} className={darkButton}>
          Join the waitlist
        </a>
        <p className="mt-4 text-[15px] text-zinc-500">We&apos;ll email you when the plugin is ready.</p>
      </section>
      <Related
        links={[
          { href: "/whatsapp", label: "WhatsApp support" },
          { href: "/pricing", label: "Pricing" },
        ]}
      />
    </PublicPage>
  );
}
