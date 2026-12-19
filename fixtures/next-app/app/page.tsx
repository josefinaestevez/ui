import Link from "next/link";
import {
  Alert,
  Button,
  JsonLd,
  breadcrumbs,
  Card,
  Disclosure,
  Footer,
  Header,
  NavLink,
  Spinner,
  TextAreaField,
  TextField,
  buttonVariants,
  cardVariants,
  inputVariants,
  type FooterLink,
  type HeaderNavItem,
} from "@josefinaestevez/ui";
import { DeleteConfirm, SignInDialog } from "./dialog";
import { FormControls } from "./form-controls";
import { Languages } from "./languages";

// Typed without a link component, then rendered with next/link: must still type-check.
const navItems: HeaderNavItem[] = [{ href: "/about", label: "About" }];
const footerLinks: FooterLink[] = [{ href: "/privacy", label: "Privacy" }];

export default function Page() {
  return (
    <>
      <Header
        brand="Fixture"
        brandLabel="Fixture — return to home"
        linkComponent={Link}
        items={[
          { href: "/", label: "Home", active: true },
          {
            href: "/journal",
            label: "Journal",
            linkProps: { prefetch: false },
          },
        ]}
        actions={<Languages />}
      />
      <main className="mx-auto max-w-2xl space-y-6 p-6">
        <JsonLd data={breadcrumbs([["Home", "https://example.com/"]])} />
        <Card as="article" eyebrow="Fixture" title="Packed package">
          <p className="text-sm text-text-secondary">Rendered from the npm pack tarball.</p>
          <Disclosure summary="Details" className="mt-4">
            <Spinner />
          </Disclosure>
        </Card>
        <Button shape="pill">Primary</Button>
        <SignInDialog />
        <DeleteConfirm />
        <form>
          <Button type="submit" variant="ghost" aria-disabled>
            Unavailable submit
          </Button>
        </form>
        <Alert tone="info">Rendered in a Server Component.</Alert>
        <form className="space-y-4">
          <TextField label="Email" type="email" name="email" autoComplete="email" required hint="Hint" error="Error" />
          <select aria-label="Profile" className={inputVariants()}>
            <option>Me</option>
          </select>
          {/* A Client Component rendered from a Server Component with serializable props. */}
          <TextAreaField label="Notes" name="notes" rows={3} hint="Hint" />
          <FormControls />
        </form>
        <NavLink href="/journal" linkComponent={Link} prefetch={false}>
          Journal
        </NavLink>
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          Link as button
        </Link>
        <Link href="/" className={cardVariants({ className: "block border-text-secondary/30" })}>
          Link as card
        </Link>
      </main>
      <Footer linkComponent={Link} links={[{ href: "/feedback", label: "Feedback", linkProps: { prefetch: false } }]} />
      {/* A Server Component page passing next/link to a Header with the client menu button. */}
      <Header brand="Typed" linkComponent={Link} items={navItems} menuLabel="Menu" />
      <Footer linkComponent={Link} links={footerLinks} />
    </>
  );
}
