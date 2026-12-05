import Link from "next/link";
import {
  Button,
  Card,
  Disclosure,
  Footer,
  Header,
  MORE_BY_JOSEFINA,
  NavLink,
  Spinner,
  buttonVariants,
  cardVariants,
} from "@josefinaestevez/ui";
import { SignInDialog } from "./dialog";
import { Languages } from "./languages";

export default function Page() {
  return (
    <>
      <Header
        brand="Fixture"
        brandLabel="Fixture — return to home"
        linkComponent={Link}
        items={[
          { href: "/", label: "Home", active: true },
          { href: "/journal", label: "Journal", linkProps: { prefetch: false } },
        ]}
        actions={<Languages />}
      />
      <main className="mx-auto max-w-2xl space-y-6 p-6">
        <Card as="article" eyebrow="Fixture" title="Packed package">
          <p className="text-sm text-arcana-mist">Rendered from the npm pack tarball.</p>
          <Disclosure summary="Details" className="mt-4">
            <Spinner />
          </Disclosure>
        </Card>
        <Button shape="pill">Primary</Button>
        <SignInDialog />
        <form>
          <Button type="submit" variant="ghost" aria-disabled>
            Unavailable submit
          </Button>
        </form>
        <NavLink href="/journal" linkComponent={Link} prefetch={false}>
          Journal
        </NavLink>
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          Link as button
        </Link>
        <Link href="/" className={cardVariants({ className: "block border-arcana-mist/30" })}>
          Link as card
        </Link>
      </main>
      <Footer linkComponent={Link} links={[{ href: "/feedback", label: "Feedback" }]} moreBy={MORE_BY_JOSEFINA} />
    </>
  );
}
