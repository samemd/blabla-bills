import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import {
  CONTACT_EMAIL,
  MEETING_RETENTION_DAYS,
  OPERATOR_NAME,
  POLICY_UPDATED,
} from "@/lib/legal";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Privacy policy - BlablaBills",
  description: "What BlablaBills stores, where, and for how long",
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  );
}

function ContactLink() {
  return (
    <a
      href={`mailto:${CONTACT_EMAIL}`}
      className="text-foreground underline underline-offset-4"
    >
      {CONTACT_EMAIL}
    </a>
  );
}

export default function PrivacyPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <Header />
      <main className="mx-auto max-w-2xl space-y-8 px-6 py-8 leading-7 text-muted-foreground md:py-12">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl">
            Privacy policy
          </h1>
          <p className="mt-2 text-sm text-subtle">
            Last updated {POLICY_UPDATED}
          </p>
        </div>

        <Section title="Who is responsible">
          <p>
            BlablaBills is a private project run by {OPERATOR_NAME} in
            Switzerland. For any question about your data, write to{" "}
            <ContactLink />.
          </p>
        </Section>

        <Section title="What BlablaBills stores">
          <p>
            When you start a meeting, BlablaBills stores its name, the number of
            participants, the average hourly wage, the currency, the start,
            pause and end times, and any changes you make to those settings. It
            needs this to calculate the cost and to show the meeting to people
            you share it with. There are no accounts, and BlablaBills does not
            ask who you are.
          </p>
          <p>
            Anyone who has the link to a meeting can see all of this. Please
            leave people&apos;s names out of the meeting name.
          </p>
          <p>
            Your light or dark theme choice is saved in your browser.
            BlablaBills sets no cookies.
          </p>
        </Section>

        <Section title="Usage statistics">
          <p>
            Vercel Web Analytics counts page views, to show how much BlablaBills
            is used. For each view it records the time, the type of page, the
            website you came from, your approximate location, and your browser,
            operating system and device type. BlablaBills removes meeting links
            before they are sent. Vercel recognises repeat views through a code
            calculated from the request, which it discards after 24 hours.
          </p>
        </Section>

        <Section title="Service providers">
          <p>
            Two companies in the USA run the service for BlablaBills. Both
            receive your IP address when you use the site.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Convex, Inc. stores the meetings, in the USA. The transfer is
              covered by the EU standard contractual clauses, which also apply
              to data from Switzerland.
            </li>
            <li>
              Vercel Inc. hosts the website and provides the usage statistics,
              on servers in Germany and a worldwide delivery network. Vercel is
              certified under the Swiss-U.S. and EU-U.S. Data Privacy
              Frameworks.
            </li>
          </ul>
          <p>
            If you write to the address above, Apple forwards your email to the
            operator&apos;s inbox. Apple Distribution International Limited in
            Ireland is responsible for this data at Apple. It may be stored in
            the USA, covered by standard contractual clauses.
          </p>
          <p>
            BlablaBills shows no ads and does not sell your data or share it for
            marketing.
          </p>
        </Section>

        <Section title="How long meetings are kept">
          <p>
            BlablaBills deletes a meeting automatically {MEETING_RETENTION_DAYS}{" "}
            days after it was started, normally within a day of that date. If
            you started the meeting, you can delete it earlier from its page, as
            long as you still have the original address with the control token.
          </p>
        </Section>

        <Section title="Your rights">
          <p>
            You can ask what data BlablaBills holds about you, receive a copy,
            have it corrected or deleted, and object to its use. Write to{" "}
            <ContactLink /> and include the meeting link, because meetings are
            not connected to a person. You get an answer within 30 days, free of
            charge.
          </p>
          <p>
            This policy follows the Swiss Federal Act on Data Protection. Where
            the GDPR applies, BlablaBills processes meetings to provide the
            service you asked for (Art. 6(1)(b)), and usage statistics based on
            its legitimate interest in improving the site (Art. 6(1)(f)). You
            can complain to the Swiss Federal Data Protection and Information
            Commissioner or, in the EU or EEA, to your local data protection
            authority.
          </p>
        </Section>
      </main>
      <Footer />
    </div>
  );
}
